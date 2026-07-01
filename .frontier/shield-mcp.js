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
const readline = require("readline");
const { execFileSync } = require("child_process");

const PROTOCOL_VERSION = "2024-11-05";
const PDS_TIMEOUT_MS = 5000;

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

// Build a minimal valid decision context when the caller didn't supply one, so
// shield_decide works as an LLM-facing tool out of the box. The PDS requires a
// UUID tenant_id + ide + request_ts; without this a contextless call 422s and
// (per fail-mode) blocks — which reads as "Shield is broken" when it isn't.
function withContext(payload) {
  const p = payload && typeof payload === "object" ? { ...payload } : {};
  if (!p.context || typeof p.context !== "object") {
    p.context = {};
  } else {
    p.context = { ...p.context };
  }
  if (!p.context.tenant_id && CONFIG.tenantId) p.context.tenant_id = CONFIG.tenantId;
  if (!p.context.ide) p.context.ide = "claude_code";
  if (!p.context.request_ts) p.context.request_ts = new Date().toISOString();
  return p;
}

// curl uses the OS certificate store and works behind corporate SSL-inspecting
// proxies (Zscaler etc.) where Node's bundled CA store fails with
// UNABLE_TO_GET_ISSUER_CERT_LOCALLY. Available on Windows 10/11, macOS, and
// all mainstream Linux distros out-of-the-box.
function curlPost(url, payload, token, timeoutMs) {
  const args = [
    "-s",
    "--max-time", String(Math.ceil(timeoutMs / 1000)),
    "-X", "POST",
    "-H", "Content-Type: application/json",
    "--write-out", "\n%{http_code}",
    "-d", JSON.stringify(payload),
  ];
  if (token) args.push("-H", `Authorization: Bearer ${token}`);
  args.push(url);
  try {
    const raw = execFileSync("curl", args, {
      timeout: timeoutMs + 2000,
      stdio: ["ignore", "pipe", "ignore"],
    }).toString();
    const nl = raw.lastIndexOf("\n");
    const body = nl === -1 ? raw : raw.slice(0, nl);
    const status = parseInt(nl === -1 ? raw : raw.slice(nl + 1), 10);
    return { ok: status >= 200 && status < 300, status, body };
  } catch (_) {
    return null;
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
  const result = curlPost(url, payload || {}, CONFIG.token, PDS_TIMEOUT_MS);
  if (!result) {
    logErr(`PDS unreachable at ${url} — fail_${CONFIG.failMode}`);
    return failDecision("pds_unreachable");
  }
  if (!result.ok) {
    // Distinguish a reachable-but-rejecting PDS (4xx = bad request/config,
    // e.g. malformed payload) from server errors (5xx). Mislabeling a 422 as
    // "pds_unreachable" sends developers chasing connectivity when the PDS is
    // healthy and the request was malformed.
    const reason =
      result.status >= 400 && result.status < 500
        ? `pds_rejected_http_${result.status}`
        : `pds_error_http_${result.status}`;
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
            description: "Ask the Frontier Shield PDS for a governance decision",
            inputSchema: {
              type: "object",
              properties: {
                endpoint: { type: "string" },
                payload: { type: "object" },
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
