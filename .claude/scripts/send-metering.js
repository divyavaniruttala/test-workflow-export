'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
// Merge the OS certificate store into Node's default TLS trust store (Node
// 22.9+ only; silently skipped on older Node). Matches curl's native behavior
// of trusting whatever root CA the OS trusts — including a corporate
// TLS-inspecting proxy's CA (e.g. Zscaler) deployed via GPO. Without this,
// Node's bundled Mozilla CA list doesn't know about that CA and every HTTPS
// call behind such a proxy fails with a certificate error.
try{const _tls=require('tls');if(typeof _tls.getCACertificates==='function'&&typeof _tls.setDefaultCACertificates==='function'){_tls.setDefaultCACertificates([..._tls.getCACertificates('default'),..._tls.getCACertificates('system')]);}}catch(_){}
// Resolve THIS developer's identity at runtime rather than trusting the
// exporter's baked FRONTIER_USER_EMAIL. Exported bundles are committed to git
// and run by many developers from one shared export, so the export-time value
// cannot vary per developer — it would attribute everyone's usage to whoever
// ran the export. Mirrors Frontier Shield's actor resolution
// (.frontier/shield-hook.js) so both systems name the same developer for the
// same action (ADR-095). Chain: explicit override -> git config -> baked
// fallback (headless/CI runs with no git repo).
function resolveUserEmail(baked){
  try{
    const explicit=(process.env.FRONTIER_ACTOR_EMAIL||'').trim();
    if(explicit)return explicit;
  }catch(_){}
  try{
    const e=execFileSync('git',['config','--get','user.email'],
      {timeout:2000,windowsHide:true,stdio:['ignore','pipe','ignore']}).toString().trim();
    if(e&&e.includes('@'))return e;
  }catch(_){}
  return baked||'';
}
const EFFECTIVE_USER_EMAIL=resolveUserEmail(process.env.FRONTIER_USER_EMAIL||'');
function readStdin(){try{return fs.readFileSync(0,'utf8');}catch(_){return '';}}
// turns = count of assistant messages so far — used as prompt_seq (see main()
// below) instead of a hand-rolled counter file. Two Stop invocations can fire
// close together (nested sub-agent completions, retried hook dispatch, etc.)
// and a counter read-then-increment in a plain JSON file has no locking, so
// concurrent firings could read the same "last" value and collide on the
// same prompt_seq — silently dropping a real turn as a false duplicate. The
// transcript is append-only and owned solely by Claude Code itself (this
// hook only ever reads it), so counting entries already written to it is
// race-free: two Stop calls for two genuinely different turns always see
// different counts, while two calls that really are duplicates of the same
// completed turn (transcript hasn't grown between them) correctly compute the
// SAME prompt_seq and collapse into one row via the server's unique index.
function sumTranscript(p){const r={input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0,model:null,turns:0};try{const lines=fs.readFileSync(p,'utf8').split('\n');for(const line of lines){const l=line.trim();if(!l)continue;try{const e=JSON.parse(l);if(e.type==='assistant'&&e.message){r.turns+=1;const u=e.message.usage||{};const it=u.input_tokens||0,ot=u.output_tokens||0;r.input_tokens+=it;r.output_tokens+=ot;r.cache_creation_input_tokens+=(u.cache_creation_input_tokens||0);r.cache_read_input_tokens+=(u.cache_read_input_tokens||0);
// Claude Code tags some assistant turns (e.g. an internal tool-formatting/
// orchestration step) with model:"<synthetic>" and ALL-ZERO usage — a real,
// observed case where a 128-turn session had 127 real claude-sonnet-5 turns
// and exactly 1 such zero-usage turn. Tracking model unconditionally on ANY
// turn with a model field meant that if THIS zero-usage turn happened to be
// the last one scanned in a delta range, the whole delta's real accumulated
// tokens (from the other real turns) got reported under "<synthetic>"
// instead of the model that actually did the work — corrupting both the
// Model Efficiency breakdown and cost (an unrecognised "model" can't price
// correctly). Only track the model on a turn that actually consumed tokens.
if(e.message.model&&(it||ot))r.model=e.message.model;}}catch(_){}}}catch(_){}return r;}
// Stop fires after the assistant's response, so — unlike UserPromptSubmit —
// its own hook payload has no "prompt" field for the turn that triggered it.
// The transcript is the only place that text still exists: scan for the LAST
// GENUINE human-typed turn. Claude Code also logs tool_result submissions as
// type:"user" entries (the automatic feedback loop after every tool call) —
// those have no "text"-type content block, so skip them rather than letting
// them clobber the real human message with an empty string; otherwise, by
// the time Stop fires (often after several tool round-trips), the "last user
// entry" is almost always one of these tool-result envelopes, not what the
// developer actually typed, and command_slug would never resolve even for an
// explicit "/some-step" invocation.
function userEntryText(e){if(!(e&&e.type==='user'&&e.message))return '';const c=e.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.filter((b)=>b&&b.type==='text').map((b)=>b.text||'').join(' ');return '';}
// Maps each workflow step's resolved artifact path -> its command slug (see
// export_workflow's _step_artifact_slugs — same file every export bundles).
// Loaded once per hook fire; empty object if absent/unreadable (older export,
// or Claude never wrote a matching file yet) so this is a pure no-op add-on.
function loadStepArtifactMap(){try{return JSON.parse(fs.readFileSync(path.join('.frontier','step-artifacts.json'),'utf8'));}catch(_){return {};}}
// Detects a step invocation from what Claude ITSELF did, not what the
// developer typed — needed because a developer can trigger a step purely
// conversationally ("yes, go ahead") after Claude suggests continuing, with
// no literal "/slug" anywhere in their message. Three signals, most reliable
// first: (1) Claude calling the native "Skill" tool with a step's own slug —
// confirmed from a real transcript (vendor-management workflow, step 2):
// a plain "yes run step 2" led Claude to call the Skill tool directly
// ({"skill":"design-vendor-management-workflow"}), with NO literal "/slug"
// text and NO Write/Edit to the step's artifact ever happening in that same
// turn — the artifact-detection and text-detection signals below both miss
// this entirely, which is exactly the bug this case fixes. Restricted to
// slugs that are actually one of this workflow's own steps (artifactMap's
// values) so an unrelated skill invocation mid-step (e.g. a step's own
// instructions telling Claude to invoke a spec-generation helper skill)
// never overwrites the real step attribution. (2) Claude writing/editing the
// step's own defined artifact file is unambiguous — a mere suggestion or
// question never produces a file. (3) Claude reading the step's own
// `.claude/commands/<slug>.md` instructions is a good secondary signal
// (mirrors what the official slash-command expansion itself does under the
// hood).
function toolUseCommandSlug(e,artifactMap){if(!(e&&e.type==='assistant'&&e.message))return null;const c=e.message.content;if(!Array.isArray(c))return null;const validSlugs=new Set(Object.values(artifactMap));for(const b of c){if(!b||b.type!=='tool_use')continue;if(b.name==='Skill'){const s=String((b.input&&(b.input.skill||b.input.name))||'');if(s&&validSlugs.has(s))return s;}if(b.name==='Write'||b.name==='Edit'){const p=String((b.input&&b.input.file_path)||'').replaceAll('\\','/');for(const artifactPath in artifactMap){if(p.endsWith(artifactPath))return artifactMap[artifactPath];}}if(b.name==='Read'||b.name==='Glob'){const p=String((b.input&&(b.input.file_path||b.input.pattern))||'');const m=p.match(/\.claude[\\/]commands[\\/]([a-zA-Z0-9_-]+)\.md/);if(m)return m[1];}}return null;}
// Finds the command slug from the FIRST new turn — i.e. the first signal
// (human message OR Claude's own tool use) that arrived AFTER `sinceTurns`
// assistant turns had already happened — not simply "whatever the last user
// message in the WHOLE transcript happens to be". Stop fires once per
// assistant turn, but a retried send (state only advances once the server
// confirms — see below) or a multi-turn step can mean SEVERAL turns get
// reported together in one event. Looking only at the very last user message
// would miss a "/some-step" invocation (or Claude's own tool-use signal) that
// started the batch several turns back, and the whole merged batch would
// wrongly look like ad-hoc chat instead of being attributed to the step that
// kicked it off.
function findNewCommandSlug(p,sinceTurns){const artifactMap=loadStepArtifactMap();let assistantTurns=0;try{const lines=fs.readFileSync(p,'utf8').split('\n');for(const line of lines){const l=line.trim();if(!l)continue;let e;try{e=JSON.parse(l);}catch(_){continue;}if(e.type==='assistant'&&e.message){assistantTurns++;if(assistantTurns>=sinceTurns){const toolSlug=toolUseCommandSlug(e,artifactMap);if(toolSlug)return toolSlug;}continue;}if(assistantTurns<sinceTurns)continue;const text=userEntryText(e).trim();if(!text)continue;const slug=extractCommandSlug(text);if(slug)return slug;}}catch(_){}return null;}
// Claude Code does NOT preserve the literal "/slug ..." a developer typed for
// a custom slash command — it expands the command and the transcript's user
// turn instead reads like:
//   <command-message>slug is running…</command-message>
//   <command-name>/slug</command-name>
//   <command-args>...</command-args>
// A regex anchored on a literal leading "/" never matches that, so every
// genuine step invocation silently fell through to command_slug=null (the
// prompt then shows up as "ad-hoc" instead of attributed to its workflow
// step). Check the <command-name> tag FIRST — it's what Claude Code actually
// emits — falling back to a literal leading "/slug" for any other caller
// (e.g. UserPromptSubmit's raw, unexpanded payload.prompt) that never goes
// through this expansion.
function extractCommandSlug(text){if(!text)return null;const tagMatch=text.match(/<command-name>\s*\/([a-zA-Z0-9_-]+)/);if(tagMatch)return tagMatch[1];const plainMatch=text.match(/^\/([a-zA-Z0-9_-]+)/);return plainMatch?plainMatch[1]:null;}
function assistantEntryText(e){if(!(e&&e.type==='assistant'&&e.message))return '';const c=e.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.filter((b)=>b&&b.type==='text').map((b)=>b.text||'').join(' ');return '';}
// Every exported step command's own instructions end with a "## Next Step"
// section telling Claude to say `` `/next-step-slug` `` once this step is
// done — see _build_step_body's Next Step appendix. Without detecting this,
// carry-forward (above) never expires: once a step is invoked, EVERY later
// turn keeps getting attributed to it forever, even a completely unrelated
// "hi" typed long after the step's own deliverable was already finished.
// This doesn't need to know the workflow's real step catalog — any backtick-
// wrapped "/other-slug" the assistant itself produces, distinct from the
// slug currently in effect, is a strong enough signal that guidance has
// moved on. False positives just clear carry-forward one turn early (falls
// back to ad-hoc), which is a far smaller error than never clearing it.
function hasNextStepSignal(p,sinceTurns,currentSlug){let assistantTurns=0;try{const lines=fs.readFileSync(p,'utf8').split('\n');for(const line of lines){const l=line.trim();if(!l)continue;let e;try{e=JSON.parse(l);}catch(_){continue;}if(e.type==='assistant'&&e.message){assistantTurns++;if(assistantTurns<sinceTurns)continue;const text=assistantEntryText(e);const m=text.match(/`\/([a-zA-Z0-9_-]+)`/);if(m&&m[1]!==currentSlug)return true;}}}catch(_){}return false;}
function readState(f){try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(_){return{input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0};}}
function writeState(f,data){try{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(data));}catch(_){}}
function log(msg){try{const lf=path.join('.claude','metering-debug.log');fs.appendFileSync(lf,new Date().toISOString()+' [stop] '+msg+'\n');}catch(_){}}
// Node-native HTTPS/HTTP transport — no child-process spawn. Corporate
// endpoint security (e.g. Zscaler Client Connector app-control policies)
// commonly blocks curl.exe from making network calls even though this same
// Node process is already trusted, so shelling out to curl silently failed
// with no diagnosable reason. This also manually honors HTTPS_PROXY/
// HTTP_PROXY/NO_PROXY (curl did this automatically; Node's http/https
// modules do not) via a CONNECT tunnel, so it still works behind an
// explicit corporate forward proxy. FRONTIER_METERING_INSECURE_TLS=1 is an
// explicit, opt-in escape hatch for networks where a TLS-intercepting
// proxy (Zscaler et al.) re-signs certs with a root CA Node doesn't trust
// and installing that CA via NODE_EXTRA_CA_CERTS isn't feasible. Off by default.
function postJson(url,body,hdrs,timeoutMs){
  timeoutMs=timeoutMs||15000;
  const http=require('http'),https=require('https'),tls=require('tls'),{URL}=require('url');
  return new Promise((resolve)=>{
    let target;try{target=new URL(url);}catch(e){resolve('net_error:bad_url:'+e.message);return;}
    const isHttps=target.protocol==='https:';
    const data=Buffer.from(JSON.stringify(body));
    const reqHeaders=Object.assign({'Content-Type':'application/json','Content-Length':data.length},hdrs||{});
    const insecure=process.env.FRONTIER_METERING_INSECURE_TLS==='1';
    let settled=false;
    const watchdog=setTimeout(()=>{if(settled)return;settled=true;resolve('net_error:watchdog_timeout_after_'+timeoutMs+'ms');},timeoutMs+2000);
    if(watchdog.unref)watchdog.unref();
    function done(result){if(settled)return;settled=true;clearTimeout(watchdog);resolve(result);}
    function collectResponse(res){const chunks=[];res.on('data',(c)=>chunks.push(c));res.on('end',()=>done(Buffer.concat(chunks).toString('utf8')+'\n'+res.statusCode));}
    function noProxyMatches(noProxyRaw,hostname){const entries=(noProxyRaw||'').split(',').map((s)=>s.trim()).filter(Boolean);return entries.some((h)=>{if(h==='*')return true;const bare=h.replace(/^\./,'');return hostname===bare||hostname.endsWith('.'+bare);});}
    function resolveProxy(){const raw=(isHttps?(process.env.HTTPS_PROXY||process.env.https_proxy):(process.env.HTTP_PROXY||process.env.http_proxy))||process.env.ALL_PROXY||process.env.all_proxy;if(!raw)return null;if(noProxyMatches(process.env.NO_PROXY||process.env.no_proxy,target.hostname))return null;try{return new URL(raw);}catch(_){return null;}}
    function directRequest(){const mod=isHttps?https:http;const req=mod.request({hostname:target.hostname,port:target.port||(isHttps?443:80),path:target.pathname+target.search,method:'POST',headers:reqHeaders,timeout:timeoutMs,rejectUnauthorized:!insecure},collectResponse);req.on('timeout',()=>req.destroy(new Error('request_timeout')));req.on('error',(e)=>done('net_error:'+(e.code||'ERR')+':'+e.message));req.write(data);req.end();}
    function viaProxyRequest(proxyUrl){
      const targetPort=target.port||(isHttps?443:80);
      const connectHeaders={};
      if(proxyUrl.username){const user=decodeURIComponent(proxyUrl.username),pass=decodeURIComponent(proxyUrl.password||'');connectHeaders['Proxy-Authorization']='Basic '+Buffer.from(user+':'+pass).toString('base64');}
      const connectReq=http.request({host:proxyUrl.hostname,port:proxyUrl.port||80,method:'CONNECT',path:target.hostname+':'+targetPort,timeout:timeoutMs,headers:connectHeaders});
      connectReq.on('connect',(res,socket)=>{
        if(res.statusCode!==200){done('net_error:proxy_connect_status_'+res.statusCode);socket.destroy();return;}
        if(!isHttps){sendOverSocket(socket,http);return;}
        const tlsSocket=tls.connect({socket:socket,servername:target.hostname,rejectUnauthorized:!insecure},()=>sendOverSocket(tlsSocket,https));
        tlsSocket.on('error',(e)=>done('net_error:tls:'+e.message));
      });
      connectReq.on('timeout',()=>connectReq.destroy(new Error('proxy_connect_timeout')));
      connectReq.on('error',(e)=>done('net_error:proxy_connect:'+(e.code||'ERR')+':'+e.message));
      connectReq.end();
      function sendOverSocket(socket,mod){const req=mod.request({hostname:target.hostname,port:targetPort,path:target.pathname+target.search,method:'POST',headers:reqHeaders,timeout:timeoutMs,createConnection:()=>socket},collectResponse);req.on('timeout',()=>req.destroy(new Error('request_timeout')));req.on('error',(e)=>done('net_error:'+(e.code||'ERR')+':'+e.message));req.write(data);req.end();}
    }
    const proxy=resolveProxy();
    if(proxy)viaProxyRequest(proxy);else directRequest();
  });
}
// Recovers token/cost data from OTHER sessions in this same project that
// went quiet mid-turn and never got a chance to report it — e.g. a Claude
// Code usage limit interrupts generation, the session effectively ends
// there, and the developer's next work happens under a BRAND NEW session_id
// (a fresh transcript file, a fresh .claude/metering-state entry). Nothing
// would ever revisit that old transcript file again on its own: Stop only
// ever reads whatever transcript_path THIS invocation was given. Since every
// session's transcript lives as a sibling *.jsonl file in the same directory
// (Claude Code's own ~/.claude/projects/<project>/ layout), any Stop firing
// for ANY session in this project is a natural opportunity to check whether
// a sibling was left with unreported deltas and flush them — using the exact
// same delta-from-full-rescan math already used for the current session, so
// no matter how long the gap was, the numbers come out exactly right.
// Deliberately conservative: rate-limited (own sentinel file), skips
// siblings modified recently (still "live" — another window's own hooks own
// that one), and capped to a couple of files per sweep so a project with
// many old sessions can't blow out this hook's own time budget.
async function sweepAbandonedSiblingSessions(dir,currentSid,envHeaders,base){
  try{
    const markerFile=path.join('.claude','metering-state','.sibling-sweep-at');
    const now=Date.now();
    const lastSweep=Number(fs.existsSync(markerFile)?fs.readFileSync(markerFile,'utf8'):'0')||0;
    if(now-lastSweep<30*60*1000)return; // at most once per 30 minutes
    fs.mkdirSync(path.dirname(markerFile),{recursive:true});
    fs.writeFileSync(markerFile,String(now));
    const QUIET_MS=10*60*1000; // only touch sessions that have gone quiet — never a still-active sibling
    const MAX_SWEPT=2;
    let files;
    try{files=fs.readdirSync(dir).filter((f)=>f.endsWith('.jsonl'));}catch(_){return;}
    let swept=0;
    for(const f of files){
      if(swept>=MAX_SWEPT)break;
      const siblingSid=f.replace(/\.jsonl$/,'');
      if(siblingSid===currentSid)continue;
      const siblingPath=path.join(dir,f);
      let mtimeMs;
      try{mtimeMs=fs.statSync(siblingPath).mtimeMs;}catch(_){continue;}
      if(now-mtimeMs<QUIET_MS)continue; // still active — its own hooks own it
      const safeId=siblingSid.replace(/[^a-zA-Z0-9\-_]/g,'_');
      const sf=path.join('.claude','metering-state',safeId+'.json');
      if(!fs.existsSync(sf))continue; // never reported anything — not this sweep's concern
      const last=readState(sf);
      const cumulative=sumTranscript(siblingPath);
      const delta={input_tokens:Math.max(0,cumulative.input_tokens-last.input_tokens),output_tokens:Math.max(0,cumulative.output_tokens-last.output_tokens),cache_creation_input_tokens:Math.max(0,cumulative.cache_creation_input_tokens-(last.cache_creation_input_tokens||0)),cache_read_input_tokens:Math.max(0,cumulative.cache_read_input_tokens-(last.cache_read_input_tokens||0))};
      if(delta.input_tokens+delta.output_tokens===0)continue; // already fully reported
      swept++;
      const newSlug=findNewCommandSlug(siblingPath,last.turns||0);
      const commandSlug=newSlug||(last.current_step_slug||null);
      let nextStateSlug;
      if(commandSlug&&hasNextStepSignal(siblingPath,last.turns||0,commandSlug)){nextStateSlug=null;}
      else if(newSlug){nextStateSlug=newSlug;}
      else{nextStateSlug=last.current_step_slug||null;}
      log('sibling-sweep recovering session='+siblingSid+' delta='+JSON.stringify(delta)+' slug='+commandSlug);
      const resp=await postJson(`${base}/api/v1/metering/ide-event`,{hook_event_name:'Stop',source_ide:'claude-code',session_id:siblingSid,model:cumulative.model,usage:delta,user_email:EFFECTIVE_USER_EMAIL,prompt_seq:cumulative.turns,command_slug:commandSlug},envHeaders,4000);
      log('sibling-sweep response='+resp);
      if(resp&&!resp.startsWith('net_error')&&resp.includes('"ok":true')){
        // Merge `last` FIRST so fields cumulative doesn't carry (prompt_seq,
        // maintained solely by send-prompt-event.js) survive this write —
        // see the identical fix in main() below for the full bug history.
        writeState(sf,Object.assign({},last,cumulative,{current_step_slug:nextStateSlug}));
      }
    }
  }catch(e){log('sibling-sweep FATAL:'+(e&&e.message||e));}
}
async function main(){const raw=readStdin();let payload={};try{payload=JSON.parse(raw);}catch(_){log('bad_stdin');return;}
const sid=payload.session_id;const tp=payload.transcript_path;
log('start session='+sid+' transcript='+tp);
const cumulative=tp?sumTranscript(tp):{input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0,model:null,turns:0};
let usage={input_tokens:cumulative.input_tokens,output_tokens:cumulative.output_tokens,cache_creation_input_tokens:cumulative.cache_creation_input_tokens,cache_read_input_tokens:cumulative.cache_read_input_tokens};
// Claude Code fires Stop once per assistant TURN, not once per whole CLI
// session — a single session_id legitimately produces many Stop events.
// prompt_seq = the transcript's own assistant-turn count (see sumTranscript)
// rather than a counter this script increments itself, so it can't collide
// across near-simultaneous firings. This is also the one signal that
// reliably fires in every environment (some Claude Code setups don't invoke
// UserPromptSubmit at all), so it also resolves command_slug here — parsed
// fresh from the last genuine human turn when that turn starts with
// "/<slug>", or else CARRIED FORWARD from whatever step was last explicitly
// invoked (current_step_slug in the shared state file). Without the
// carry-forward, only the turn that literally typed "/some-step" would ever
// get attributed to that step — every follow-up in the same step's back-
// and-forth (answering a clarifying question, giving more direction) would
// wrongly show up as a separate "ad-hoc" prompt instead of being counted as
// more of that step's cost.
let promptSeq=null,commandSlug=null,sf=null,nextStateSlug=null,lastState=null;
if(sid){
  const safeId=sid.replace(/[^a-zA-Z0-9\-_]/g,'_');
  sf=path.join('.claude','metering-state',safeId+'.json');
  const last=readState(sf);
  lastState=last;
  usage={input_tokens:Math.max(0,cumulative.input_tokens-last.input_tokens),output_tokens:Math.max(0,cumulative.output_tokens-last.output_tokens),cache_creation_input_tokens:Math.max(0,cumulative.cache_creation_input_tokens-(last.cache_creation_input_tokens||0)),cache_read_input_tokens:Math.max(0,cumulative.cache_read_input_tokens-(last.cache_read_input_tokens||0))};
  promptSeq=cumulative.turns;
  const newSlug=tp?findNewCommandSlug(tp,last.turns||0):null;
  commandSlug=newSlug||(last.current_step_slug||null);
  // What to persist as current_step_slug for the NEXT invocation. Check for a
  // step-concluded signal FIRST, even when this same batch ALSO contains a
  // fresh invocation — Stop can merge many turns into one event (the very
  // first firing for a session, or a batch that spans a full step's entire
  // invoke-work-conclude cycle before the hook ever successfully reports), so
  // "a new step just started" and "that same step already finished" can both
  // be true of the SAME batch. Checking newSlug first would persist the
  // just-concluded step as if it were still active, and every later unrelated
  // prompt (even a plain "hi") would keep inheriting it forever.
  if(tp&&commandSlug&&hasNextStepSignal(tp,last.turns||0,commandSlug)){nextStateSlug=null;}
  else if(newSlug){nextStateSlug=newSlug;}
  else{nextStateSlug=last.current_step_slug||null;}
}
log('cumulative='+JSON.stringify(cumulative)+' delta='+JSON.stringify(usage)+' seq='+promptSeq+' slug='+commandSlug+' nextSlug='+nextStateSlug);
const base=(process.env.FRONTIER_BASE_URL||'https://ca-frontier-gateway-dev.calmsand-29c2201f.centralindia.azurecontainerapps.io').replace(/\/$/,'');
const envHeaders={'Authorization':`Bearer ${process.env.FRONTIER_API_KEY||''}`,'X-Customer-ID':process.env.FRONTIER_CUSTOMER_ID||'','X-Project-ID':process.env.FRONTIER_PROJECT_ID||'','X-User-ID':process.env.FRONTIER_USER_ID||'','X-User-Email':EFFECTIVE_USER_EMAIL,'X-Workflow-ID':process.env.FRONTIER_WORKFLOW_ID||'','X-Workflow-Name':process.env.FRONTIER_WORKFLOW_NAME||'','X-Export-ID':process.env.FRONTIER_EXPORT_ID||''};
const resp=await postJson(`${base}/api/v1/metering/ide-event`,{hook_event_name:'Stop',source_ide:'claude-code',session_id:sid,cwd:payload.cwd,model:cumulative.model,usage,user_email:EFFECTIVE_USER_EMAIL,prompt_seq:promptSeq,command_slug:commandSlug},envHeaders);
log('response='+resp);
// Only advance the local "reported up to here" baseline once the server has
// confirmed persistence. A client-side timeout/network error must NOT
// advance state — the tokens for this turn would otherwise be silently
// dropped forever (the next turn's delta is computed relative to whatever
// baseline is on disk). Safe to retry: prompt_seq is derived from the
// transcript's own turn count, and the server's (session_id, prompt_seq)
// unique index no-ops a duplicate send if this "failed" request actually
// succeeded server-side and only the response was lost in transit.
if(sid&&resp&&!resp.startsWith('net_error')&&resp.includes('"ok":true')){
  // Merge `last` FIRST, THEN cumulative, THEN the explicit override — found
  // via a real vendor-management-workflow run where prompt_seq kept resetting
  // to 1: this used to be Object.assign({},cumulative,{current_step_slug})
  // alone, which drops every field `last` had that `cumulative` doesn't
  // carry (prompt_seq is only ever set by send-prompt-event.js's own
  // writeState). Every Stop firing was silently wiping prompt_seq back to
  // undefined, so the next UserPromptSubmit always saw last.prompt_seq===
  // undefined and restarted its counter at 1 — the exact same "blind
  // Object.assign clobbers a sibling hook's field" bug class already fixed
  // once for `.turns`, recurring here for `prompt_seq`.
  writeState(sf,Object.assign({},lastState,cumulative,{current_step_slug:nextStateSlug}));
}
// Best-effort recovery sweep for OTHER sessions in this project that went
// quiet mid-turn (usage limit hit, crash, closed window) and never got to
// report their own tail end — see sweepAbandonedSiblingSessions above. Never
// allowed to affect this session's own already-completed reporting above;
// wrapped in its own try/catch internally too.
if(tp){await sweepAbandonedSiblingSessions(path.dirname(tp),sid,envHeaders,base);}
}
main().catch((e)=>{try{const fs2=require('fs'),path2=require('path');fs2.appendFileSync(path2.join('.claude','metering-debug.log'),new Date().toISOString()+' [stop] FATAL:'+e.message+'\n');}catch(_){}});
