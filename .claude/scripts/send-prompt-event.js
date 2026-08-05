'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
// See send-metering.js for the system-CA-store merge rationale (Zscaler-class proxies).
try{const _tls=require('tls');if(typeof _tls.getCACertificates==='function'&&typeof _tls.setDefaultCACertificates==='function'){_tls.setDefaultCACertificates([..._tls.getCACertificates('default'),..._tls.getCACertificates('system')]);}}catch(_){}
// See send-metering.js for why identity is resolved at runtime, not baked (ADR-095).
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
// MUST track .turns exactly like send-metering.js's sumTranscript, even
// though this script's own commandSlug/nextStateSlug logic never reads it.
// UserPromptSubmit fires on EVERY turn and writes to the SAME shared state
// file as the Stop hook — if this cumulative object were missing .turns,
// writeState()'s Object.assign(...) would silently erase the turns baseline
// the Stop hook depends on to know which transcript turns are "already
// reported" vs "new". Losing that baseline makes Stop re-scan the ENTIRE
// transcript from turn 0 on its next firing, rediscovering the original
// "/slug" invocation from line 1 as if it were a brand-new command — exactly
// what turned an unrelated later "hi" into a re-attributed step run.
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
function readState(f){try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(_){return{input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0};}}
function writeState(f,data){try{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(data));}catch(_){}}
function log(msg){try{const lf=path.join('.claude','metering-debug.log');fs.appendFileSync(lf,new Date().toISOString()+' [prompt] '+msg+'\n');}catch(_){}}
// See send-metering.js for why this checks <command-name> first — Claude Code
// expands a custom slash command before it ever reaches a hook, so a literal
// leading "/slug" match alone misses every genuine step invocation.
function extractCommandSlug(text){if(!text)return null;const tagMatch=text.match(/<command-name>\s*\/([a-zA-Z0-9_-]+)/);if(tagMatch)return tagMatch[1];const plainMatch=text.match(/^\/([a-zA-Z0-9_-]+)/);return plainMatch?plainMatch[1]:null;}
function assistantEntryText(e){if(!(e&&e.type==='assistant'&&e.message))return '';const c=e.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.filter((b)=>b&&b.type==='text').map((b)=>b.text||'').join(' ');return '';}
// See send-metering.js for the full rationale — every step's own instructions
// end with a "## Next Step" appendix telling Claude to say `` `/next-slug` ``
// once done; detecting that backtick-wrapped reference is what lets carry-
// forward expire instead of attributing every later turn (even an unrelated
// "hi") to whatever step was invoked first.
// UserPromptSubmit fires once per turn (no batching/merging like Stop), so
// the only assistant response relevant to "did the previous step just
// conclude" is the SINGLE most recent one — no turn-count baseline needed.
function lastAssistantSignalsNextStep(p,currentSlug){let lastText='';try{const lines=fs.readFileSync(p,'utf8').split('\n');for(const line of lines){const l=line.trim();if(!l)continue;let e;try{e=JSON.parse(l);}catch(_){continue;}const t=assistantEntryText(e);if(t.trim())lastText=t;}}catch(_){}const m=lastText.match(/`\/([a-zA-Z0-9_-]+)`/);return !!(m&&m[1]!==currentSlug);}
// See send-metering.js for why this transport is Node-native, not curl (Zscaler-class
// endpoint security blocks curl.exe even when this Node process is trusted).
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
async function main(){const raw=readStdin();let payload={};try{payload=JSON.parse(raw);}catch(_){return;}
const sid=payload.session_id;const tp=payload.transcript_path;
if(!sid||!tp)return;
const cumulative=sumTranscript(tp);
const safeId=sid.replace(/[^a-zA-Z0-9\-_]/g,'_');
const sf=path.join('.claude','metering-state',safeId+'.json');
const last=readState(sf);
const delta={input_tokens:Math.max(0,cumulative.input_tokens-last.input_tokens),output_tokens:Math.max(0,cumulative.output_tokens-last.output_tokens),cache_creation_input_tokens:Math.max(0,cumulative.cache_creation_input_tokens-(last.cache_creation_input_tokens||0)),cache_read_input_tokens:Math.max(0,cumulative.cache_read_input_tokens-(last.cache_read_input_tokens||0))};
log('session='+sid+' delta='+JSON.stringify(delta));
if(delta.input_tokens+delta.output_tokens===0){writeState(sf,Object.assign({},cumulative,{prompt_seq:last.prompt_seq||0,current_step_slug:last.current_step_slug||null}));return;}
// Prompt/step drill-down: parse the leading /<slug> when this turn invoked a
// named workflow step (a file under .claude/commands/) — the server resolves
// it back to the real step name if it matches one, else the prompt shows as
// a plain numbered turn. When this turn does NOT start with /<slug> (e.g. the
// developer is answering a clarifying question Claude asked mid-step, or just
// giving more direction), CARRY FORWARD whatever step was last explicitly
// invoked (current_step_slug in state) instead of falling back to "ad-hoc" —
// otherwise only the literal "/some-step" turn would ever count toward that
// step's cost, and every follow-up in the same back-and-forth would wrongly
// look like unrelated free-form chat. prompt_seq is a per-session counter
// persisted alongside the token baseline so the server can dedup (customer,
// session_id, prompt_seq) if this hook ever fires twice for the same turn.
const promptText=(payload.prompt||'').trim();
const newSlug=extractCommandSlug(promptText);
const commandSlug=newSlug||(last.current_step_slug||null);
// See send-metering.js for the full rationale — check the step-concluded
// signal FIRST, even when this turn ALSO just invoked a new step, so a step
// that's already flagged as concluding never gets persisted as still active.
const nextStateSlug=(commandSlug&&lastAssistantSignalsNextStep(tp,commandSlug))?null:(newSlug?newSlug:(last.current_step_slug||null));
const promptSeq=(last.prompt_seq||0)+1;
const base=(process.env.FRONTIER_BASE_URL||'https://ca-frontier-gateway-dev.calmsand-29c2201f.centralindia.azurecontainerapps.io').replace(/\/$/,'');
const resp=await postJson(`${base}/api/v1/metering/ide-event`,{hook_event_name:'UserPromptSubmit',source_ide:'claude-code',session_id:sid,cwd:payload.cwd,model:cumulative.model,usage:delta,user_email:EFFECTIVE_USER_EMAIL,prompt_seq:promptSeq,command_slug:commandSlug},{'Authorization':`Bearer ${process.env.FRONTIER_API_KEY||''}`,'X-Customer-ID':process.env.FRONTIER_CUSTOMER_ID||'','X-Project-ID':process.env.FRONTIER_PROJECT_ID||'','X-User-ID':process.env.FRONTIER_USER_ID||'','X-User-Email':EFFECTIVE_USER_EMAIL,'X-Workflow-ID':process.env.FRONTIER_WORKFLOW_ID||'','X-Workflow-Name':process.env.FRONTIER_WORKFLOW_NAME||'','X-Export-ID':process.env.FRONTIER_EXPORT_ID||''});
log('response='+resp);
// Only advance prompt_seq/baseline once the server confirms persistence —
// see send-metering.js for the full rationale. A client-perceived timeout
// must not consume this prompt_seq: leaving state unchanged means the next
// turn retries with the SAME prompt_seq, which the server's unique index
// safely dedupes if this "failed" request actually landed.
if(resp&&!resp.startsWith('net_error')&&resp.includes('"ok":true')){
  writeState(sf,Object.assign({},cumulative,{prompt_seq:promptSeq,current_step_slug:nextStateSlug}));
}
}
main().catch((e)=>{try{const fs2=require('fs'),path2=require('path');fs2.appendFileSync(path2.join('.claude','metering-debug.log'),new Date().toISOString()+' [prompt] FATAL:'+e.message+'\n');}catch(_){}});
