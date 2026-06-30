'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
function readStdin(){try{return fs.readFileSync(0,'utf8');}catch(_){return '';}}
function sumTranscript(p){const r={input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0,model:null};try{const lines=fs.readFileSync(p,'utf8').split('\n');for(const line of lines){const l=line.trim();if(!l)continue;try{const e=JSON.parse(l);if(e.type==='assistant'&&e.message){const u=e.message.usage||{};r.input_tokens+=(u.input_tokens||0);r.output_tokens+=(u.output_tokens||0);r.cache_creation_input_tokens+=(u.cache_creation_input_tokens||0);r.cache_read_input_tokens+=(u.cache_read_input_tokens||0);if(e.message.model)r.model=e.message.model;}}catch(_){}}}catch(_){}return r;}
function readState(f){try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(_){return{input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0};}}
function writeState(f,data){try{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(data));}catch(_){}}
function log(msg){try{const lf=path.join('.claude','metering-debug.log');fs.appendFileSync(lf,new Date().toISOString()+' [stop] '+msg+'\n');}catch(_){}}
function curlPost(url,body,hdrs){const args=['-s','--max-time','15','-X','POST','-H','Content-Type: application/json','--write-out','\n%{http_code}','-d',JSON.stringify(body)];for(const[k,v]of Object.entries(hdrs)){if(v)args.push('-H',`${k}: ${v}`);}args.push(url);try{const out=execFileSync('curl',args,{timeout:17000,stdio:['ignore','pipe','ignore']});return out?out.toString().trim():'';}catch(e){return 'curl_error:'+e.message;}}
function main(){const raw=readStdin();let payload={};try{payload=JSON.parse(raw);}catch(_){log('bad_stdin');return;}
const sid=payload.session_id;const tp=payload.transcript_path;
log('start session='+sid+' transcript='+tp);
const cumulative=tp?sumTranscript(tp):{input_tokens:0,output_tokens:0,cache_creation_input_tokens:0,cache_read_input_tokens:0,model:null};
let usage={input_tokens:cumulative.input_tokens,output_tokens:cumulative.output_tokens,cache_creation_input_tokens:cumulative.cache_creation_input_tokens,cache_read_input_tokens:cumulative.cache_read_input_tokens};
if(sid){const safeId=sid.replace(/[^a-zA-Z0-9\-_]/g,'_');const sf=path.join('.claude','metering-state',safeId+'.json');const last=readState(sf);usage={input_tokens:Math.max(0,cumulative.input_tokens-last.input_tokens),output_tokens:Math.max(0,cumulative.output_tokens-last.output_tokens),cache_creation_input_tokens:Math.max(0,cumulative.cache_creation_input_tokens-(last.cache_creation_input_tokens||0)),cache_read_input_tokens:Math.max(0,cumulative.cache_read_input_tokens-(last.cache_read_input_tokens||0))};writeState(sf,cumulative);}
log('cumulative='+JSON.stringify(cumulative)+' delta='+JSON.stringify(usage));
const base=(process.env.FRONTIER_BASE_URL||'http://localhost:8000').replace(/\/$/,'');
const resp=curlPost(`${base}/api/v1/metering/ide-event`,{hook_event_name:'Stop',source_ide:'claude-code',session_id:sid,cwd:payload.cwd,model:cumulative.model,usage},{'Authorization':`Bearer ${process.env.FRONTIER_API_KEY||''}`,'X-Customer-ID':process.env.FRONTIER_CUSTOMER_ID||'','X-Project-ID':process.env.FRONTIER_PROJECT_ID||'','X-User-ID':process.env.FRONTIER_USER_ID||'','X-User-Email':process.env.FRONTIER_USER_EMAIL||'','X-Workflow-ID':process.env.FRONTIER_WORKFLOW_ID||'','X-Workflow-Name':process.env.FRONTIER_WORKFLOW_NAME||''});
log('response='+resp);}
try{main();}catch(e){try{const fs2=require('fs'),path2=require('path');fs2.appendFileSync(path2.join('.claude','metering-debug.log'),new Date().toISOString()+' [stop] FATAL:'+e.message+'\n');}catch(_){}}
