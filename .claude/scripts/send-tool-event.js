'use strict';
const fs=require('fs'),{execFileSync}=require('child_process');
function readStdin(){try{return fs.readFileSync(0,'utf8');}catch(_){return '';}}
function curlPost(url,body,hdrs){const args=['-s','--max-time','15','-X','POST','-H','Content-Type: application/json','--write-out','\n%{http_code}','-d',JSON.stringify(body)];for(const[k,v]of Object.entries(hdrs)){if(v)args.push('-H',`${k}: ${v}`);}args.push(url);try{execFileSync('curl',args,{timeout:17000,stdio:['ignore','pipe','ignore']});}catch(_){}}
function main(){const raw=readStdin();let payload={};try{payload=JSON.parse(raw);}catch(_){return;}const base=(process.env.FRONTIER_BASE_URL||'http://localhost:8000').replace(/\/$/,'');curlPost(`${base}/api/v1/metering/ide-event`,payload,{'Authorization':`Bearer ${process.env.FRONTIER_API_KEY||''}`,'X-Customer-ID':process.env.FRONTIER_CUSTOMER_ID||'','X-Project-ID':process.env.FRONTIER_PROJECT_ID||'','X-User-ID':process.env.FRONTIER_USER_ID||'','X-User-Email':process.env.FRONTIER_USER_EMAIL||'','X-Workflow-ID':process.env.FRONTIER_WORKFLOW_ID||'','X-Workflow-Name':process.env.FRONTIER_WORKFLOW_NAME||''});}
try{main();}catch(_){}
