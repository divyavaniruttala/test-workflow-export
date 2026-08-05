#!/usr/bin/env node
/**
 * Frontier Shield MCP server — bundled Node script (FR-GOV-005).
 *
 * Mirrors the proven-reliable `frontier` MCP server: `command:"node"` + a single
 * bundled script that depends ONLY on Node built-ins (process.stdin, global
 * fetch on Node 18+, JSON). The IDE that launches the export is itself
 * Node-based, so Node is guaranteed present.
 *
 * This deliberately replaces the previous `python ./.frontier/run-shield-mcp.py`
 * → `uvx --from .frontier/shield-mcp-server …` chain, which built a Python
 * package from PyPI at launch and had ~5 independent failure points (Python
 * absent on Windows, uv install, PyPI reachability, source build, version
 * skew). Those were the root cause of "Shield always fails to connect" while
 * `frontier` connected fine. Zero install, zero network at startup.
 *
 * Protocol: newline-delimited JSON-RPC 2.0 over stdin/stdout. One JSON object
 * per line. stdout carries protocol traffic ONLY — every diagnostic goes to
 * stderr. Notifications (messages with no `id`, e.g. notifications/initialized)
 * are never answered.
 *
 * Config resolution (env first, then a .frontier/shield.yaml walk-up fallback):
 *   SHIELD_CONTROL_PLANE_URL, SHIELD_PDS_URL, SHIELD_TENANT_ID, SHIELD_FAIL_MODE
 */
"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const readline = require("readline");
const { execFileSync } = require("child_process");

const PROTOCOL_VERSION = "2024-11-05";
// 10s (was 5s): the PDS lazily refetches its OPA policy bundle from the
// control-plane every 5 minutes per tenant, and that synchronous refetch can
// occasionally take a few seconds — a too-tight timeout here reads as
// "pds_unreachable" and fails closed even though the PDS is healthy.
const PDS_TIMEOUT_MS = 10000;

function logErr(msg) {
  try {
    process.stderr.write(`[shield-mcp] ${msg}\n`);
  } catch (_) {
    /* never let logging crash the server */
  }
}

/**
 * Walk up from cwd looking for .frontier/shield.yaml and parse its simple
 * `key: value` lines. The exported shield.yaml is intentionally flat (see
 * _render_shield_yaml in shield_control_plane_adapter.py) so a full YAML
 * parser is unnecessary — and we must avoid third-party deps.
 */
function loadYamlFallback() {
  const out = {};
  try {
    let dir = process.cwd();
    while (true) {
      const candidate = path.join(dir, ".frontier", "shield.yaml");
      if (fs.existsSync(candidate)) {
        const text = fs.readFileSync(candidate, "utf8");
        for (const rawLine of text.split(/\r?\n/)) {
          const line = rawLine.trim();
          if (!line || line.startsWith("#") || line.startsWith("-")) continue;
          const idx = line.indexOf(":");
          if (idx === -1) continue;
          const key = line.slice(0, idx).trim();
          const val = line.slice(idx + 1).trim();
          if (key && val) out[key] = val;
        }
        break;
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  } catch (e) {
    logErr(`shield.yaml fallback read failed: ${e && e.message}`);
  }
  return out;
}

const yaml = loadYamlFallback();

const CONFIG = {
  controlPlaneUrl: (process.env.SHIELD_CONTROL_PLANE_URL || yaml.control_plane_url || "http://localhost:9000").replace(/\/+$/, ""),
  pdsUrl: (process.env.SHIELD_PDS_URL || yaml.pds_url || "http://localhost:9010").replace(/\/+$/, ""),
  tenantId: process.env.SHIELD_TENANT_ID || yaml.tenant_id || "",
  projectId: process.env.SHIELD_PROJECT_ID || yaml.project_id || "",
  scopeId: process.env.SHIELD_SCOPE_ID || yaml.scope_id || "",
  failMode: (process.env.SHIELD_FAIL_MODE || yaml.fail_mode || "closed").toLowerCase(),
  token: process.env.SHIELD_API_TOKEN || "",
};

logErr(
  `started — tenant=${CONFIG.tenantId || "(unset)"} pds=${CONFIG.pdsUrl} ` +
    `cp=${CONFIG.controlPlaneUrl} fail_mode=${CONFIG.failMode} node=${process.version}`
);

// Small decision cache, mirroring the Python connector (key -> {decision, expiresAt}).
const _cache = new Map();

function cacheKey(endpoint, payload) {
  let body;
  try {
    body = JSON.stringify(payload, Object.keys(payload || {}).sort());
  } catch (_) {
    body = String(payload);
  }
  return `${endpoint}:${body}`;
}

function failDecision(reason) {
  // fail-closed => block; fail-open => allow. Same contract as the Python connector.
  if (CONFIG.failMode === "closed") {
    return { decision: "block", risk_score: 100, reason_codes: [reason], ttl_ms: 5000 };
  }
  return { decision: "allow", risk_score: 0, reason_codes: [`${reason}_fail_open`], ttl_ms: 5000 };
}

// A 4xx from the PDS means the request was malformed (missing/mistyped field
// for this endpoint) — the PDS never actually evaluated any content, so this
// is NOT a policy decision and must never be reported as "blocked". Reporting
// it as decision:"block" (the old behavior) reads to the caller as "Shield
// denied this," which is wrong and undermines trust in real denials — Guard
// Logs never even see this request since it 422'd before evaluation. Reusing
// "block"/"allow" here would also invite defaulting the missing field to make
// the 4xx go away, which would make Shield evaluate blank content instead of
// the real one — a much worse bug. Keep this outcome distinct so callers can
// tell "Shield said no" apart from "this request was shaped wrong."
function clientErrorDecision(reason, detail) {
  return { decision: "client_error", risk_score: null, reason_codes: [reason], detail, ttl_ms: 0 };
}

// 1. explicit override, 2. git user.email (real work email), 3. OS user.
// Mirrors resolveActorId() in shield-hook.js. Without this, an LLM-agent call
// that omits context.actor_id (easy to forget — it's not part of any tool
// schema, just a convention the CLAUDE.md instructions ask for) gets a 422
// from the PDS, and (per fail-mode) shield_decide returns a synthetic block
// with reason_codes ["pds_rejected_http_422"] — which an agent then has no
// real risk_score to report, hence "risk score: not returned by tool" instead
// of an actual decision (2026-07-09).
function resolveActorId(explicit) {
  const e = (explicit || "").trim();
  if (e) return e;
  try {
    const email = execFileSync("git", ["config", "user.email"], {
      timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();
    if (email) return email;
  } catch (_) {
    /* no git / no email */
  }
  return process.env.USER || process.env.USERNAME || "unknown";
}

// Build a minimal valid decision context when the caller didn't supply one, so
// shield_decide works as an LLM-facing tool out of the box. Without this a
// contextless call 422s and (per fail-mode) blocks — which reads as "Shield is
// broken" when it isn't.
function withContext(payload) {
  const p = payload && typeof payload === "object" ? { ...payload } : {};
  if (!p.context || typeof p.context !== "object") {
    p.context = {};
  } else {
    p.context = { ...p.context };
  }
  if (!p.context.tenant_id && CONFIG.tenantId) p.context.tenant_id = CONFIG.tenantId;
  if (!p.context.project_id && CONFIG.projectId) p.context.project_id = CONFIG.projectId;
  if (!p.context.scope_id && CONFIG.scopeId) p.context.scope_id = CONFIG.scopeId;
  // The PDS coerces an empty-string tenant_id to null (DecideContext validator),
  // but has no equivalent for project_id/scope_id — Pydantic rejects "" as an
  // invalid UUID for those with a 422, which (fail_mode=closed) reads as Shield
  // blocking everything. A tool-calling LLM agent has no schema telling it these
  // must be a real UUID or omitted (shield_decide's inputSchema takes a free-form
  // payload object), so it can easily send "" when it doesn't know the real value.
  // Drop the key entirely when it's still empty after the CONFIG fallback above,
  // so Pydantic's default (None) applies instead of failing validation.
  if (p.context.project_id === "") delete p.context.project_id;
  if (p.context.scope_id === "") delete p.context.scope_id;
  if (!p.context.actor_id) p.context.actor_id = resolveActorId(p.context.actor_id);
  if (!p.context.ide) p.context.ide = "claude_code";
  if (!p.context.request_ts) p.context.request_ts = new Date().toISOString();
  return p;
}

// curl uses the OS certificate store and works behind corporate SSL-inspecting
// proxies (Zscaler etc.) where Node's bundled CA store fails with
// UNABLE_TO_GET_ISSUER_CERT_LOCALLY. Available on Windows 10/11, macOS, and
// all mainstream Linux distros out-of-the-box.
//
// The JSON body goes through a temp file (`-d @file`), NOT a literal `-d <json>`
// CLI argument. Non-ASCII characters (em dashes, curly quotes, accented
// letters) in a prompt do not reliably survive as UTF-8 when passed as a raw
// command-line argument to a spawned process on Windows — the PDS then rejects
// the corrupted body with HTTP 400, which (fail_mode=closed) reads as Shield
// blocking a normal prompt for no visible reason (2026-07-09).
//
// Also pin to the native System32 curl.exe on Windows rather than a bare
// "curl" lookup: if PATH resolves Git for Windows' bundled mingw64 curl
// first (extremely common — nearly every dev machine with Git installed),
// that curl ships its own ca-bundle.crt and does NOT trust proxy-injected
// roots, failing with "SSL certificate problem: unable to get local issuer
// certificate" against a corporate SSL-inspecting proxy even though the
// identical request succeeds via System32's curl (Schannel / OS cert store).
// That failure is indistinguishable from the PDS being down, and with
// fail_mode=closed it silently blocks every call (2026-07-10).
const WIN_SYSTEM_CURL = "C:\\Windows\\System32\\curl.exe";
const CURL_BIN = (process.platform === "win32" && fs.existsSync(WIN_SYSTEM_CURL))
  ? WIN_SYSTEM_CURL
  : "curl";

function curlPost(url, payload, token, timeoutMs) {
  let tmpFile;
  try {
    tmpFile = path.join(os.tmpdir(), `frontier-shield-mcp-${process.pid}-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(tmpFile, JSON.stringify(payload), "utf8");
  } catch (_) {
    return null;
  }
  const args = [
    "-s",
    "--max-time", String(Math.ceil(timeoutMs / 1000)),
    "-X", "POST",
    "-H", "Content-Type: application/json; charset=utf-8",
    "--write-out", "\n%{http_code}",
    "-d", `@${tmpFile}`,
  ];
  if (token) args.push("-H", `Authorization: Bearer ${token}`);
  args.push(url);
  try {
    const raw = execFileSync(CURL_BIN, args, {
      timeout: timeoutMs + 2000,
      stdio: ["ignore", "pipe", "ignore"],
    }).toString();
    const nl = raw.lastIndexOf("\n");
    const body = nl === -1 ? raw : raw.slice(0, nl);
    const status = parseInt(nl === -1 ? raw : raw.slice(nl + 1), 10);
    return { ok: status >= 200 && status < 300, status, body };
  } catch (_) {
    return null;
  } finally {
    try { fs.unlinkSync(tmpFile); } catch (_) { /* best effort cleanup */ }
  }
}

function decide(endpoint, payload) {
  payload = withContext(payload);
  const key = cacheKey(endpoint, payload);
  const cached = _cache.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.decision;
  }

  const url = `${CONFIG.pdsUrl}/v1/decide/${endpoint}`;
  let result = curlPost(url, payload || {}, CONFIG.token, PDS_TIMEOUT_MS);
  if (!result) {
    // One retry before failing closed — absorbs a transient PDS-side bundle
    // refetch spike instead of blocking on the first unlucky timeout.
    logErr(`PDS unreachable at ${url} on first attempt — retrying once`);
    result = curlPost(url, payload || {}, CONFIG.token, PDS_TIMEOUT_MS);
  }
  if (!result) {
    logErr(`PDS unreachable at ${url} — fail_${CONFIG.failMode}`);
    return failDecision("pds_unreachable");
  }
  if (!result.ok) {
    // 4xx = the PDS rejected the request shape (bad/missing field) without
    // evaluating any content — not a policy decision, so it must never come
    // back as decision:"block" (that reads as "Shield denied this" and
    // erodes trust in real denials). 5xx = the PDS itself errored while
    // trying to evaluate — that's the fail-closed/fail-open case.
    if (result.status >= 400 && result.status < 500) {
      const reason = `pds_rejected_http_${result.status}`;
      logErr(`PDS ${endpoint} returned HTTP ${result.status} (${reason}) — request malformed, not a policy decision: ${result.body}`);
      return clientErrorDecision(reason, result.body);
    }
    const reason = `pds_error_http_${result.status}`;
    logErr(`PDS ${endpoint} returned HTTP ${result.status} (${reason})`);
    return failDecision(reason);
  }
  try {
    const dec = JSON.parse(result.body);
    const ttlMs = typeof dec.ttl_ms === "number" ? dec.ttl_ms : 60000;
    _cache.set(key, { decision: dec, expiresAt: Date.now() + ttlMs });
    return dec;
  } catch (_) {
    logErr(`PDS ${endpoint} returned invalid JSON`);
    return failDecision("pds_invalid_response");
  }
}

function send(reply) {
  process.stdout.write(JSON.stringify(reply) + "\n");
}

function handle(req) {
  const method = req.method || "";
  const id = req.id;

  // Notifications (no id) get no response, per JSON-RPC / MCP.
  if (id === undefined || id === null) {
    return;
  }

  if (method === "initialize") {
    const clientProto =
      (req.params && req.params.protocolVersion) || PROTOCOL_VERSION;
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: clientProto,
        capabilities: { tools: {} },
        serverInfo: { name: "frontier-shield", version: "0.2.0" },
      },
    });
    return;
  }

  if (method === "ping") {
    // MCP keepalive — the SDK answers with an empty result. Reply in kind so
    // we don't emit a spurious "method not found" error on every ping.
    send({ jsonrpc: "2.0", id, result: {} });
    return;
  }

  if (method === "tools/list") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        tools: [
          {
            name: "shield_decide",
            description:
              "Ask the Frontier Shield Policy Decision Service (PDS) for a governance " +
              "decision on a SPECIFIC action. Pick the endpoint that matches the KIND " +
              "of action being evaluated — do NOT default to \"prompt\" for a command, " +
              "file access, tool output, or MCP call check; each has its own endpoint " +
              "and payload shape below, and using the wrong one evaluates the wrong " +
              "guard and will not reflect the real risk.",
            inputSchema: {
              type: "object",
              properties: {
                endpoint: {
                  type: "string",
                  enum: ["prompt", "command", "file_access", "output", "mcp_call", "architecture"],
                  description:
                    "Which guard to evaluate. Choose based on the payload you have:\n" +
                    "- \"prompt\": raw user/developer text, checked for secrets/PII/jailbreak patterns. payload: {\"prompt\": \"<text>\"}\n" +
                    "- \"command\": a shell command about to run. payload: {\"command\": \"<shell command>\"}\n" +
                    "- \"file_access\": a file read or write about to happen. payload: {\"path\": \"<file path>\", \"op\": \"read\" | \"write\"}\n" +
                    "- \"output\": generated code/text about to be shown, checked for leaked secrets. payload: {\"artifact_text\": \"<text>\"}\n" +
                    "- \"mcp_call\": an MCP tool invocation about to happen. payload: {\"server\": \"<mcp server name>\", \"tool\": \"<tool name>\", \"args_text\": \"<JSON string of the tool arguments>\"}\n" +
                    "- \"architecture\": a code snippet about to be written, checked for ADR/dependency/license drift. payload: {\"code\": \"<source code>\"}",
                },
                payload: {
                  type: "object",
                  description:
                    "The endpoint-specific fields listed above, and only those — " +
                    "tenant_id/actor_id/ide/request_ts are filled in automatically, " +
                    "do not include a \"context\" key yourself.",
                },
              },
              required: ["endpoint", "payload"],
            },
          },
          {
            name: "shield_status",
            description: "Return Shield connector health and configuration",
            inputSchema: { type: "object", properties: {} },
          },
        ],
      },
    });
    return;
  }

  if (method === "tools/call") {
    const params = req.params || {};
    const tool = params.name || "";
    const args = params.arguments || {};
    let result;
    if (tool === "shield_decide") {
      const dec = decide(args.endpoint || "prompt", args.payload || {});
      result = { content: [{ type: "text", text: JSON.stringify(dec) }] };
    } else if (tool === "shield_status") {
      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              status: "ok",
              tenant_id: CONFIG.tenantId,
              control_plane_url: CONFIG.controlPlaneUrl,
              pds_url: CONFIG.pdsUrl,
              fail_mode: CONFIG.failMode,
            }),
          },
        ],
      };
    } else {
      result = { content: [{ type: "text", text: "unknown tool" }] };
    }
    send({ jsonrpc: "2.0", id, result });
    return;
  }

  send({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: "method not found" },
  });
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

// Track in-flight async handlers so we don't exit on stdin close while a
// shield_decide fetch is still pending (it would drop the reply). In a normal
// IDE session stdin stays open, but draining keeps us correct under any pipe.
let pending = 0;
let closed = false;
function maybeExit() {
  if (closed && pending === 0) process.exit(0);
}

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch (_) {
    // Ignore malformed lines, matching the Python connector's behaviour.
    return;
  }
  // handle() is async (shield_decide awaits the PDS). Errors must never crash
  // the loop — fail-open/closed is handled inside decide().
  pending++;
  Promise.resolve()
    .then(() => handle(req))
    .catch((e) => logErr(`handler error: ${e && e.message}`))
    .finally(() => {
      pending--;
      maybeExit();
    });
});

rl.on("close", () => {
  closed = true;
  maybeExit();
});
process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
