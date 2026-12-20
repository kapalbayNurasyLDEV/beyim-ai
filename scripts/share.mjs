import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
// Keep public previews isolated from the local database and API credentials.
const env={...process.env,PORT:'3001',DATABASE_PATH:':memory:',NODE_ENV:'development',COOKIE_SECURE:'true',OPENAI_API_KEY:'',DEMO_MODE:'true'};
const server=spawn(process.execPath,[resolve('server.mjs')],{env,stdio:['ignore','pipe','inherit']});
let tunnel,stopping=false;
function stop(code=0) {
  if(stopping)return;
  stopping=true;
  tunnel?.kill();
  server.kill();
  process.exitCode=code;
}
server.stdout.on('data',chunk=>{
  process.stdout.write(chunk);
  if(!tunnel&&String(chunk).includes('Beyim AI is running')) {
    console.log('Starting a temporary Cloudflare public link. Press Ctrl+C to stop.');
    const local=resolve('.tools',process.platform==='win32'?'cloudflared.exe':'cloudflared');
    const command=existsSync(local)?local:'cloudflared';
    tunnel=spawn(command,['tunnel','--url','http://127.0.0.1:3001'],{stdio:'inherit'});
    tunnel.on('error',e=>{console.error(e.message);stop(1);});
    tunnel.on('exit',code=>stop(code||0));
  }
});
server.on('error',e=>{console.error(e.message);stop(1);});
server.on('exit',code=>stop(code||0));
process.on('SIGINT',()=>stop());
process.on('SIGTERM',()=>stop());
