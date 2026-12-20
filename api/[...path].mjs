import {openRemoteDatabase} from '../database.mjs';
import {createApp} from '../server.mjs';

let handlerPromise;
async function getHandler() {
  if(!handlerPromise) {
    handlerPromise=(async()=>{
      const db=await openRemoteDatabase(process.env.TURSO_DATABASE_URL,process.env.TURSO_AUTH_TOKEN);
      const app=createApp(db,{demo:process.env.DEMO_MODE==='true'});
      return app.listeners('request')[0];
    })().catch(error=>{handlerPromise=undefined;throw error;});
  }
  return handlerPromise;
}
export default async function handler(req,res) {
  if(!process.env.TURSO_DATABASE_URL||!process.env.TURSO_AUTH_TOKEN) {
    res.statusCode=200;
    res.setHeader('Content-Type','application/json');
    res.setHeader('Cache-Control','no-store');
    res.end(JSON.stringify(req.url?.split('?')[0]==='/api/session'
      ? {user:null,demo:true,ai:false,browserDemo:true}
      : {error:'Connect a database to enable server accounts.'}));
    return;
  }
  try {
    const handle=await getHandler();
    await handle(req,res);
  } catch(error) {
    console.error('Database initialization failed',error);
    if(!res.headersSent) {
      res.statusCode=503;
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({error:'Database unavailable. Check the server database settings.'}));
    }
  }
}
