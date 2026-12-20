import test from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@libsql/client';
import {wrapLibsqlClient} from '../database.mjs';
import {createApp} from '../server.mjs';

test('asynchronous libSQL adapter supports sessions and saved progress',async()=>{
  const db=await wrapLibsqlClient(createClient({url:'file::memory:',intMode:'number'}));
  const server=createApp(db,{demo:true});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    const login=await fetch(base+'/api/demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'student'})});
    assert.equal(login.status,200);
    const cookie=login.headers.get('set-cookie').split(';')[0];
    const progress=await fetch(base+'/api/progress',{headers:{Cookie:cookie}});
    assert.equal(progress.status,200);
    assert.ok((await progress.json()).records.length>0);
    const register=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'test@example.com',password:'test-password-123',role:'student'})});
    assert.equal(register.status,200);
    assert.equal((await register.json()).user.role,'student');
  } finally {await new Promise(r=>server.close(r));db.close();}
});
