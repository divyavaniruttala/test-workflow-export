'use strict';
// Frontier — Kiro session watcher.
// Polls Kiro's globalStorage every 30s for new execution files and posts them
// to Frontier's metering endpoint.
//
// AUTO-STARTED by the Frontier MCP server (frontier-mcp.js) whenever Kiro
// opens this workspace — zero manual steps required. The MCP server detects
// this script on startup and spawns it as a detached child process.
// post-install.bat / post-install.sh provide a manual fallback.
//
// Workspace-scoped: excludes sessions confirmed to belong to other Kiro
// workspaces (via workspace-sessions/<key>/sessions.json). Safe to restart.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const CFG={"url": "http://localhost:8000/api/v1/metering/ide-event", "api_key": "frt_ac9b92615f1338351d3995ba555aeb36f4a785afa490c09057b4aecd567a9d46", "customer_id": "9b10891c-bf32-4f06-94f8-95f3eda08ce3", "project_id": "e0ac33d5-1bcd-4af6-8c4f-81832ad7f54e", "user_id": "", "user_email": "", "workflow_id": "d9dc2620-060a-47f7-8441-0874dee0eaec", "workflow_name": "Third-Party API Integration Workflow", "default_model": "kiro-agent", "model_context_window": 200000, "avg_output_tokens_per_turn": 1800, "kiro_sync_active": false};
// Resolve the effective user identity at startup.
// Prefer git config user.email because it is per-machine and per-developer —
// correct even when multiple people share one workflow export ZIP.
// Falls back to the Frontier identity baked in at export time.
function getOrDetectUserEmail(){
  try{
    const e=execFileSync('git',['config','--get','user.email'],
      {cwd:process.cwd(),timeout:3000,windowsHide:true,stdio:['ignore','pipe','ignore']})
      .toString().trim();
    if(e&&e.includes('@'))return e;
  }catch(_){}
  return CFG.user_email||'';
}
const EFFECTIVE_USER_EMAIL=getOrDetectUserEmail();
const LOG=path.join('.kiro','watcher.log');
const SEEN=path.join('.kiro','metering-state','synced-sessions.json');
const PID_FILE=path.join('.kiro','watcher.pid');
const POLL_MS=30000;
function log(m){try{fs.mkdirSync(path.dirname(LOG),{recursive:true});fs.appendFileSync(LOG,new Date().toISOString()+' [watcher] '+m+'\n');}catch(_){}}
// PID guard
try{
  if(fs.existsSync(PID_FILE)){
    const old=parseInt(fs.readFileSync(PID_FILE,'utf8').trim(),10);
    if(old&&old!==process.pid){try{process.kill(old,0);log('already running as PID '+old+', exiting');process.exit(0);}catch(_){}}
  }
  fs.mkdirSync(path.dirname(PID_FILE),{recursive:true});
  fs.writeFileSync(PID_FILE,String(process.pid));
}catch(_){}
process.on('exit',()=>{try{fs.unlinkSync(PID_FILE);}catch(_){}});
// Seen-session state
function loadSeen(){try{const d=JSON.parse(fs.readFileSync(SEEN,'utf8'));if(Array.isArray(d)){const o={};d.forEach(function(s){o[s]=-1;});return o;}return d||{};}catch(_){return {};}}
function saveSeen(s){try{fs.mkdirSync(path.dirname(SEEN),{recursive:true});fs.writeFileSync(SEEN,JSON.stringify(s));}catch(_){}}
// Kiro globalStorage path (cross-platform)
function storagePath(){
  const h=os.homedir();
  if(process.platform==='win32')return path.join(process.env.APPDATA||path.join(h,'AppData','Roaming'),'Kiro','User','globalStorage','kiro.kiroagent');
  if(process.platform==='darwin')return path.join(h,'Library','Application Support','Kiro','User','globalStorage','kiro.kiroagent');
  return path.join(process.env.XDG_CONFIG_HOME||path.join(h,'.config'),'Kiro','User','globalStorage','kiro.kiroagent');
}
const STORE=storagePath();
// Returns a Set of session IDs that belong to OTHER workspaces (not this one),
// or null if workspace-sessions directory doesn't exist. A session NOT in this
// set may be from this workspace or simply not yet indexed — include it.
function getOtherWorkspaceSids(){
  try{
    var myCwd=process.cwd().replace(/\\/g,'/').toLowerCase();
    var wsDir=path.join(STORE,'workspace-sessions');
    var dirs;try{dirs=fs.readdirSync(wsDir,{withFileTypes:true});}catch(_){return null;}
    var otherSids=new Set();
    for(var i=0;i<dirs.length;i++){
      if(!dirs[i].isDirectory())continue;
      var sf=path.join(wsDir,dirs[i].name,'sessions.json');
      try{
        var arr=JSON.parse(fs.readFileSync(sf,'utf8'));
        var isMine=arr.some(function(s){
          return (s.workspaceDirectory||'').replace(/\\/g,'/').toLowerCase()===myCwd;
        });
        if(!isMine){arr.forEach(function(s){if(s.sessionId)otherSids.add(s.sessionId);})}  // closes if(!isMine);}
      }catch(_){}
    }
    return otherSids;
  }catch(_){return null;}
}
// Walk execution files (no extension, contain chatSessionId + contextUsagePercentage)
function scan(dir){
  const results=[];
  const walk=function(d){
    let entries;try{entries=fs.readdirSync(d,{withFileTypes:true});}catch(_){return;}
    for(const e of entries){
      const full=path.join(d,e.name);
      if(e.isDirectory()){walk(full);}
      else if(e.isFile()&&!e.name.includes('.')){
        try{
          const txt=fs.readFileSync(full,'utf8');
          if(txt.includes('chatSessionId')&&txt.includes('contextUsagePercentage')){
            const obj=JSON.parse(txt);
            if(obj.chatSessionId)results.push(obj);
          }
        }catch(_){}
      }
    }
  };
  try{walk(dir);}catch(_){}
  return results;
}
// Derive tokens from execution data
function derive(exec){
  const pct=exec.contextUsagePercentage||0;
  const turns=Array.isArray(exec.usageSummary)?Math.max(1,exec.usageSummary.length):1;
  const credits=Array.isArray(exec.usageSummary)?exec.usageSummary.reduce(function(s,e){return s+(e&&e.usage||0);},0):0;
  const win=CFG.model_context_window||200000;
  const inp=pct>0?Math.round(pct/100*win*(turns+1)/2):0;
  const out=turns*(CFG.avg_output_tokens_per_turn||1800);
  return{inp,out,turns,credits,pct};
}
// Read currently selected model from Kiro settings.json
function kiroModel(){
  try{
    const base=process.platform==='win32'?(process.env.APPDATA||path.join(os.homedir(),'AppData','Roaming')):
               process.platform==='darwin'?path.join(os.homedir(),'Library','Application Support'):
               (process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config'));
    const s=JSON.parse(fs.readFileSync(path.join(base,'Kiro','User','settings.json'),'utf8'));
    const m=s['kiroAgent.modelSelection'];
    if(m&&m!=='agent')return m;
  }catch(_){}
  return CFG.default_model||'kiro-agent';
}
function curlPost(url,body,hdrs){
  const args=['-s','--max-time','15','-X','POST','-H','Content-Type: application/json','--write-out','\n%{http_code}','-d',JSON.stringify(body)];
  for(const[k,v]of Object.entries(hdrs)){if(v)args.push('-H',k+': '+v);}
  args.push(url);
  try{const o=execFileSync('curl',args,{timeout:17000,stdio:['ignore','pipe','ignore'],windowsHide:true});return o?o.toString().trim():'';}
  catch(e){return'curl_error:'+(e&&e.message||e);}
}
function postSession(exec,seen,others){
  const sid=exec.chatSessionId;
  if(!sid)return false;
  if(others!==null&&others.has(sid))return false;
  const{inp,out,turns,credits,pct}=derive(exec);
  if(inp+out===0)return false;
  const prevPct=seen.hasOwnProperty(sid)?seen[sid]:undefined;
  if(prevPct===-1){seen[sid]=pct;return false;}
  if(prevPct!==undefined&&pct-prevPct<0.01)return false;
  const model=kiroModel();
  const norm=(!model||model==='agent')?'kiro-agent':model;
  let dInp,dOut,dTurns;
  if(prevPct===undefined||prevPct<0){dInp=inp;dOut=out;dTurns=turns;}
  else{
    const win=CFG.model_context_window||200000;
    dInp=Math.max(0,Math.round((pct-prevPct)/100*win));
    dTurns=Math.max(1,Math.round((pct-prevPct)/Math.max(pct,0.001)*turns));
    dOut=dTurns*(CFG.avg_output_tokens_per_turn||1800);
  }
  const postSid=(prevPct===undefined||prevPct<0)?sid:sid+'_d'+Math.round(pct*1000);
  const body={
    hook_event_name:'Stop',source_ide:'kiro',session_id:postSid,
    model:norm,estimated:true,
    usage:{input_tokens:dInp,output_tokens:dOut},
    workflow_id:CFG.workflow_id,workflow_name:CFG.workflow_name,user_email:EFFECTIVE_USER_EMAIL,
    kiro_credits:credits,kiro_context_pct:pct,kiro_turns:dTurns,
    kiro_data_source:'globalStorage_watcher',
    kiro_workflow_type:exec.workflowType||'',kiro_status:exec.status||'',
  };
  const resp=curlPost(CFG.url,body,{
    'Authorization':'Bearer '+CFG.api_key,
    'X-Customer-ID':CFG.customer_id,'X-Project-ID':CFG.project_id,
    'X-User-ID':CFG.user_id,'X-User-Email':EFFECTIVE_USER_EMAIL,
    'X-Workflow-ID':CFG.workflow_id,'X-Workflow-Name':CFG.workflow_name,
  });
  log('posted sid='+postSid.slice(0,8)+' pct='+(prevPct>=0?prevPct.toFixed(2)+'->':'')+pct.toFixed(2)+' in='+dInp+' out='+dOut+' turns='+dTurns+' resp='+resp);
  seen[sid]=pct;
return true;
}
log('started pid='+process.pid+' store='+STORE+' cwd='+process.cwd()+' poll='+POLL_MS+'ms');
function poll(){
  const seen=loadSeen();
  const others=getOtherWorkspaceSids();
  const allExecs=scan(STORE);
  // Keep only highest-pct exec file per session (Kiro updates same file per turn)
  const best={};
  for(const e of allExecs){const sid=e.chatSessionId;if(!sid)continue;const p=e.contextUsagePercentage||0;if(!best[sid]||p>(best[sid].contextUsagePercentage||0))best[sid]=e;}
  const execs=Object.values(best);
  let n=0;
  for(const e of execs){if(postSession(e,seen,others))n++;}
  saveSeen(seen);
  if(n>0){log('poll: '+n+' new turn(s) posted');}
  else{log('poll: '+allExecs.length+' exec(s), '+execs.length+' sessions, '+Object.keys(seen).length+' tracked');}
}
poll();
setInterval(poll,POLL_MS);
