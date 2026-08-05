'use strict';
const fs=require('fs'),{execFileSync}=require('child_process');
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
async function main(){const raw=readStdin();let payload={};try{payload=JSON.parse(raw);}catch(_){return;}payload.user_email=EFFECTIVE_USER_EMAIL;const base=(process.env.FRONTIER_BASE_URL||'https://ca-frontier-gateway-dev.calmsand-29c2201f.centralindia.azurecontainerapps.io').replace(/\/$/,'');await postJson(`${base}/api/v1/metering/ide-event`,payload,{'Authorization':`Bearer ${process.env.FRONTIER_API_KEY||''}`,'X-Customer-ID':process.env.FRONTIER_CUSTOMER_ID||'','X-Project-ID':process.env.FRONTIER_PROJECT_ID||'','X-User-ID':process.env.FRONTIER_USER_ID||'','X-User-Email':EFFECTIVE_USER_EMAIL,'X-Workflow-ID':process.env.FRONTIER_WORKFLOW_ID||'','X-Workflow-Name':process.env.FRONTIER_WORKFLOW_NAME||'','X-Export-ID':process.env.FRONTIER_EXPORT_ID||''});}
main().catch(()=>{});
