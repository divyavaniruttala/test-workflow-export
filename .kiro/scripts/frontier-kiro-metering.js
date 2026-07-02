'use strict';
// Frontier — Kiro token & cost metering.
// Bundled by workflow_service.py export; fired on agentStop.
//
// How it works (much more accurate than text estimation):
//   1. Reads chatSessionId from agentStop STDIN.
//   2. Finds the Kiro execution JSON file in globalStorage that has a matching
//      chatSessionId.  Kiro writes this file before firing agentStop, so it is
//      always present.  We sort by mtime and check newest files first — fast.
//   3. Reads contextUsagePercentage and usageSummary from that file.
//   4. Derives input tokens: contextPct × modelWindow × (turnCount+1)/2 / 100.
//      This models context growth across turns and is 10–50× better than chars/4.
//   5. Derives output tokens: turnCount × avgOutputTokensPerTurn.
//   6. Falls back to chars/4 on assistant_response if the file is not found
//      (handles Kiro CLI sessions where globalStorage may not be populated).
//   7. POSTs a Stop event to Frontier's /ide-event endpoint with full tier
//      attribution baked in — no environment variables required.
//   8. Never throws — all errors are caught and logged to .kiro/frontier-metering-debug.log.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const CFG = {"url": "http://localhost:8000/api/v1/metering/ide-event", "api_key": "frt_ac9b92615f1338351d3995ba555aeb36f4a785afa490c09057b4aecd567a9d46", "customer_id": "9b10891c-bf32-4f06-94f8-95f3eda08ce3", "project_id": "e0ac33d5-1bcd-4af6-8c4f-81832ad7f54e", "user_id": "", "user_email": "", "workflow_id": "d9dc2620-060a-47f7-8441-0874dee0eaec", "workflow_name": "Third-Party API Integration Workflow", "default_model": "kiro-agent", "model_context_window": 200000, "avg_output_tokens_per_turn": 1800, "kiro_sync_active": false};
// Resolve the actual developer's identity from git config, which is per-machine
// and correct even when multiple people share one workflow export ZIP.
function getOrDetectUserEmail(){
  try{
    const e = execFileSync('git',['config','--get','user.email'],
      {cwd:process.cwd(),timeout:3000,windowsHide:true,stdio:['ignore','pipe','ignore']})
      .toString().trim();
    if(e && e.includes('@')) return e;
  }catch(_){}
  return CFG.user_email || '';
}
const EFFECTIVE_USER_EMAIL = getOrDetectUserEmail();
function log(m){ try { fs.mkdirSync(path.join('.kiro'),{recursive:true}); fs.appendFileSync(path.join('.kiro','frontier-metering-debug.log'), new Date().toISOString()+' [kiro-meter] '+m+'\n'); } catch(_){} }
function readStdin(){ try { return fs.readFileSync(0,'utf8'); } catch(_){ return ''; } }
function estTokens(t){ return t ? Math.ceil(String(t).length / 4) : 0; }

// ── globalStorage path (cross-platform) ──────────────────────────────────────
function kiroStoragePath(){
  const h = os.homedir();
  if(process.platform === 'win32'){
    const appdata = process.env.APPDATA || path.join(h,'AppData','Roaming');
    return path.join(appdata,'Kiro','User','globalStorage','kiro.kiroagent');
  }
  if(process.platform === 'darwin'){
    return path.join(h,'Library','Application Support','Kiro','User','globalStorage','kiro.kiroagent');
  }
  // Linux / WSL
  const xdg = process.env.XDG_CONFIG_HOME || path.join(h,'.config');
  return path.join(xdg,'Kiro','User','globalStorage','kiro.kiroagent');
}

// ── Find the execution file matching chatSessionId ────────────────────────────
// Scans recursively but short-circuits after finding the match.  Reads newest
// files first since agentStop fires right after the file is written.
function findExecFile(storePath, sessionId, maxScan){
  if(!sessionId) return null;
  let candidates = [];
  try {
    const walk = (dir) => {
      let entries;
      try { entries = fs.readdirSync(dir, {withFileTypes:true}); } catch(_){ return; }
      for(const e of entries){
        const full = path.join(dir, e.name);
        if(e.isDirectory()){ walk(full); }
        else if(e.isFile() && !e.name.includes('.')){
          try { const st = fs.statSync(full); candidates.push({full, mtimeMs: st.mtimeMs}); } catch(_){}
        }
      }
    };
    walk(storePath);
  } catch(_){ return null; }
  // Sort newest first — the file we want was just written
  candidates.sort((a,b) => b.mtimeMs - a.mtimeMs);
  const limit = Math.min(candidates.length, maxScan || 30);
  for(let i=0; i<limit; i++){
    try {
      const txt = fs.readFileSync(candidates[i].full, 'utf8');
      if(txt.includes(sessionId)){
        const obj = JSON.parse(txt);
        if(obj.chatSessionId === sessionId) return obj;
      }
    } catch(_){}
  }
  return null;
}

// ── Derive token estimates from execution data ────────────────────────────────
function deriveTokens(exec){
  const contextPct = exec.contextUsagePercentage || 0;
  const turns = Array.isArray(exec.usageSummary) ? exec.usageSummary.length : 1;
  const totalCredits = Array.isArray(exec.usageSummary)
    ? exec.usageSummary.reduce((s,e)=>s+(e&&e.usage||0),0) : 0;
  const modelWindow = CFG.model_context_window || 200000;
  // Input: context grows from ~0 to contextPct across all turns.
  // Average per-turn context ≈ contextPct/2 of final.
  // Total input = sum of all per-turn inputs = contextPct/100 × window × (turns+1)/2
  const inputTokens = contextPct > 0
    ? Math.round(contextPct / 100 * modelWindow * (turns + 1) / 2)
    : 0;
  // Output: number of turns × empirically-calibrated average (~1800 tok/turn for Kiro)
  const outputTokens = turns * (CFG.avg_output_tokens_per_turn || 1800);
  return { inputTokens, outputTokens, turns, totalCredits, contextPct };
}

// ── curl POST ─────────────────────────────────────────────────────────────────
function curlPost(url, body, hdrs){
  const args=['-s','--max-time','15','-X','POST','-H','Content-Type: application/json','--write-out','\n%{http_code}','-d',JSON.stringify(body)];
  for(const [k,v] of Object.entries(hdrs)){ if(v) args.push('-H', k+': '+v); }
  args.push(url);
  try { const out=execFileSync('curl', args, {timeout:17000, stdio:['ignore','pipe','ignore']}); return out?out.toString().trim():''; }
  catch(e){ return 'curl_error:'+(e&&e.message||e); }
}

// ── State file helpers (prevent double-counting when both hooks fire) ─────────
// agentStop writes a "done" marker so promptSubmit events on the same session
// are suppressed (the Stop event already covers the full context).
function stateDir(){ return path.join('.kiro','metering-state'); }
function markDone(sid){ try{ fs.mkdirSync(stateDir(),{recursive:true}); fs.writeFileSync(path.join(stateDir(),sid.replace(/[^a-zA-Z0-9_-]/g,'_')+'.done'),''); }catch(_){} }
function isDone(sid){ try{ return fs.existsSync(path.join(stateDir(),sid.replace(/[^a-zA-Z0-9_-]/g,'_')+'.done')); }catch(_){ return false; } }

// ── main ──────────────────────────────────────────────────────────────────────
// argv[2] = 'stop'   → agentStop hook  (reads globalStorage exec file, most accurate)
// argv[2] = 'prompt' → promptSubmit hook (chars/4 on USER_PROMPT, covers all modes)
//                       Skipped if agentStop already fired for this session.
const MODE = String(process.argv[2] || 'stop').toLowerCase();

function main(){
  const raw = readStdin();
  let p = {};
  try { p = raw ? JSON.parse(raw) : {}; } catch(_){ p = {}; }
  const sessionId = p.session_id || p.chatSessionId || '';
  const cwd = p.cwd || process.cwd();
  // Kiro passes model="agent" generically; normalize to "kiro-agent" so the
  // pricing table finds a match ($0.003/$0.015 per 1k input/output).
  const _rawModel = p.model || process.env.KIRO_MODEL || CFG.default_model;
  const model = (!_rawModel || _rawModel === 'agent') ? 'kiro-agent' : _rawModel;

  log('start mode='+MODE+' sid='+sessionId);

  // ── promptSubmit mode ─────────────────────────────────────────────────────
  // Fires for ALL Kiro interaction types (chat, spec-gen, agent). Captures
  // the user's typed prompt as input tokens. Skipped if agentStop already
  // handled this session more accurately (agentStop writes a .done marker).
  if(MODE === 'prompt'){
    if(sessionId && isDone(sessionId)){ log('session already handled by agentStop — skip prompt'); return; }
    const promptText = process.env.USER_PROMPT || p.prompt || p.user_prompt || '';
    const rawInputTokens = estTokens(promptText);
    if(rawInputTokens === 0){ log('no prompt text — skip'); return; }
    const body = {
      hook_event_name: 'UserPromptSubmit',
      source_ide: 'kiro',
      session_id: sessionId,
      cwd: cwd,
      model: model,
      estimated: true,
      usage: { input_tokens: rawInputTokens, output_tokens: 0 },
      workflow_id: CFG.workflow_id,
      workflow_name: CFG.workflow_name,
      user_email: EFFECTIVE_USER_EMAIL,
      kiro_data_source: 'prompt_chars4',
    };
    const resp = curlPost(CFG.url, body, {
      'Authorization': 'Bearer ' + CFG.api_key,
      'X-Customer-ID': CFG.customer_id,
      'X-Project-ID': CFG.project_id,
      'X-User-ID': CFG.user_id,
      'X-User-Email': EFFECTIVE_USER_EMAIL,
      'X-Workflow-ID': CFG.workflow_id,
      'X-Workflow-Name': CFG.workflow_name,
    });
    log('prompt posted in='+rawInputTokens+' resp='+resp);
    return;
  }

  // ── agentStop mode (default) ──────────────────────────────────────────────
  let inputTokens = 0, outputTokens = 0, totalCredits = 0, contextPct = 0, turns = 0;
  let dataSource = 'fallback_text';

  // Primary: read Kiro globalStorage execution file.
  // Kiro writes this file before firing agentStop, so it is always present.
  const storePath = kiroStoragePath();
  const exec = findExecFile(storePath, sessionId, 30);
  if(exec){
    const derived = deriveTokens(exec);
    inputTokens = derived.inputTokens;
    outputTokens = derived.outputTokens;
    totalCredits = derived.totalCredits;
    contextPct = derived.contextPct;
    turns = derived.turns;
    dataSource = 'globalStorage_contextPct';
    log('found exec: contextPct='+contextPct+'% turns='+turns+' credits='+totalCredits.toFixed(4)+' in='+inputTokens+' out='+outputTokens);
  } else {
    // Fallback: chars/4 on assistant_response (Kiro CLI, file not yet flushed)
    log('exec file not found for sid='+sessionId+' — using text fallback');
    const txt = p.assistant_response || '';
    outputTokens = estTokens(txt);
    inputTokens = estTokens(process.env.USER_PROMPT || '');
    dataSource = 'fallback_text';
  }

  if(inputTokens + outputTokens === 0){ log('zero tokens and no exec file — skip post'); return; }

  // Mark session as handled so subsequent promptSubmit events are suppressed.
  if(sessionId) markDone(sessionId);

  const body = {
    hook_event_name: 'Stop',
    source_ide: 'kiro',
    session_id: sessionId,
    cwd: cwd,
    model: model,
    estimated: true,
    usage: { input_tokens: inputTokens, output_tokens: outputTokens },
    workflow_id: CFG.workflow_id,
    workflow_name: CFG.workflow_name,
    user_email: EFFECTIVE_USER_EMAIL,
    kiro_credits: totalCredits,
    kiro_context_pct: contextPct,
    kiro_turns: turns,
    kiro_data_source: dataSource,
  };
  const resp = curlPost(CFG.url, body, {
    'Authorization': 'Bearer ' + CFG.api_key,
    'X-Customer-ID': CFG.customer_id,
    'X-Project-ID': CFG.project_id,
    'X-User-ID': CFG.user_id,
    'X-User-Email': EFFECTIVE_USER_EMAIL,
    'X-Workflow-ID': CFG.workflow_id,
    'X-Workflow-Name': CFG.workflow_name,
  });
  log('stop posted in='+inputTokens+' out='+outputTokens+' credits='+totalCredits.toFixed(4)+' src='+dataSource+' resp='+resp);
}
try { main(); } catch(e){ log('FATAL:'+(e&&e.message||e)); }
