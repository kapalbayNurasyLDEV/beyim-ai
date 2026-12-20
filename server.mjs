import http from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,join,sep} from 'node:path';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {openDatabase,seed,hashToken,passwordHash,passwordMatches,publicUser} from './database.mjs';
import {topics,exercises,grade,normalize} from './curriculum.mjs';
import {levels,skillLessons,readingQuestions,listenQuestions} from './skills.mjs';
import {aiEnabled,tutor,evaluateWriting,evaluateSpeaking,speakingTurn,generateExercises,summarizeReport} from './ai.mjs';

const demoEnabled=()=>process.env.DEMO_MODE==='true' || (process.env.DEMO_MODE!=='false' && process.env.NODE_ENV!=='production');
const token=()=>randomBytes(32).toString('hex');
const now=()=>new Date().toISOString();
const clean=(s,max=500)=>String(s??'').trim().slice(0,max);
const publicQuestions=qs=>qs.map(({answer,rule,free,...q})=>q);
function selectExercises(topic,round,assessment,weakRules=[]) {
  const all=exercises(topic,round);
  if(assessment) return [all[1],all[3],all[5]].map((q,id)=>({...q,id}));
  if(round&&weakRules.length) all.sort((a,b)=>Number(weakRules.includes(b.rule))-Number(weakRules.includes(a.rule)));
  return all.map((q,id)=>({...q,id}));
}
export function createApp(db,{demo=demoEnabled()}={}) {
  const ready=demo?seed(db):Promise.resolve();
  const attempts=new Map();
  const userById=async id=>await db.prepare('SELECT * FROM users WHERE id=?').get(id);
  const canView=async (u,id)=>u.role==='student'?u.id===Number(id):!!(await db.prepare('SELECT 1 FROM relationships WHERE user_id=? AND student_id=?').get(u.id,Number(id)));
  const history=async id=>(await db.prepare('SELECT * FROM progress WHERE student_id=? ORDER BY created DESC,id DESC').all(id)).map(p=>({...p,details:JSON.parse(p.details)}));
  const save=async (u,kind,topic,score,minutes,details)=>{
    await db.prepare('INSERT INTO progress(student_id,kind,topic,score,minutes,details,created) VALUES(?,?,?,?,?,?,?)').run(u.id,kind,topic,score,minutes,JSON.stringify(details),now());
  };
  async function session(res,u) {
    const t=token();
    await db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hashToken(t),u.id,Date.now()+7*86400000);
    res.setHeader('Set-Cookie','beyim_session='+t+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800'+(process.env.COOKIE_SECURE==='true'||process.env.VERCEL?'; Secure':''));
  }
  return http.createServer(async(req,res)=>{
    const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj));};
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','same-origin');
    res.setHeader('X-Frame-Options','DENY');
    try {
      await ready;
      const url=new URL(req.url,'http://'+(req.headers.host||'localhost'));
      if(!url.pathname.startsWith('/api/')) {
        const root=resolve('dist');
        let file=resolve(root,'.'+decodeURIComponent(url.pathname));
        if(file!==root&&!file.startsWith(root+sep)) return send(403,{error:'Forbidden'});
        if(!existsSync(file)||!statSync(file).isFile()) {
          if(extname(url.pathname)) return send(404,{error:'File not found'});
          file=join(root,'index.html');
        }
        if(!existsSync(file)) return send(503,{error:'Run npm run build first.'});
        const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.mp4':'video/mp4','.woff2':'font/woff2'};
        const data=readFileSync(file),headers={'Content-Type':mime[extname(file)]||'application/octet-stream'};
        if(['.wav','.mp4'].includes(extname(file))) {
          headers['Accept-Ranges']='bytes';
          const range=String(req.headers.range||'').match(/^bytes=(\d+)-(\d*)$/);
          if(range) {
            const start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):data.length-1,data.length-1);
            if(start>end||start>=data.length) {res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return;}
            res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+data.length,'Content-Length':end-start+1});res.end(data.subarray(start,end+1));return;
          }
        }
        res.writeHead(200,{...headers,'Content-Length':data.length});res.end(data);return;
      }
      if(!['GET','POST'].includes(req.method)) return send(405,{error:'Method not allowed'});
      if(req.method==='POST' && req.headers.origin && new URL(req.headers.origin).host!==req.headers.host) return send(403,{error:'Invalid origin'});
      let body={};
      if(req.method==='POST') {
        if(!String(req.headers['content-type']||'').includes('application/json')) return send(415,{error:'JSON required'});
        try {
          if(req.body!==undefined) body=typeof req.body==='string'?JSON.parse(req.body):req.body;
          else {
            let raw=''; for await(const chunk of req) {raw+=chunk;if(raw.length>100000) return send(413,{error:'Request too large'});}
            body=JSON.parse(raw||'{}');
          }
          if(!body||typeof body!=='object') return send(400,{error:'Invalid JSON'});
        } catch {return send(400,{error:'Invalid JSON'});}
      }
      const cookie=String(req.headers.cookie||'').match(/(?:^|;\s*)beyim_session=([a-f0-9]{64})/);
      const u=cookie?await db.prepare('SELECT users.* FROM users JOIN sessions ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?').get(hashToken(cookie[1]),Date.now()):null;
      const path=url.pathname;
      if(path==='/api/session'&&req.method==='GET') return send(200,{user:publicUser(u)||null,demo,ai:aiEnabled()});
      if(['/api/login','/api/register','/api/demo'].includes(path)&&req.method==='POST') {
        const ip=req.socket.remoteAddress||'local', a=attempts.get(ip)||{count:0,until:Date.now()+60000};
        if(a.until<Date.now()){a.count=0;a.until=Date.now()+60000;} a.count++;attempts.set(ip,a);
        if(a.count>40) return send(429,{error:'Too many attempts. Try again in a minute.'});
        let account;
        if(path==='/api/demo') {
          if(!demo) return send(403,{error:'Demo is disabled'});
          if(!['student','parent','teacher'].includes(body.role)) return send(400,{error:'Choose a role'});
          account=await db.prepare('SELECT * FROM users WHERE role=? AND demo=1 ORDER BY id LIMIT 1').get(body.role);
        } else if(path==='/api/register') {
          const name=clean(body.name,80),email=clean(body.email,254).toLowerCase(),password=String(body.password||'');
          if(!name||!/^\S+@\S+\.\S+$/.test(email)||password.length<8||password.length>128||!['student','parent','teacher'].includes(body.role)) return send(400,{error:'Enter a name, valid email, role and password of 8–128 characters.'});
          if(await db.prepare('SELECT id FROM users WHERE email=?').get(email)) return send(409,{error:'Email already registered'});
          const code=body.role==='student'?randomBytes(6).toString('hex').toUpperCase():null;
          const id=Number((await db.prepare('INSERT INTO users(name,email,password,role,link_code) VALUES(?,?,?,?,?)').run(name,email,passwordHash(password),body.role,code)).lastInsertRowid);
          account=await userById(id);
        } else {
          account=await db.prepare('SELECT * FROM users WHERE email=? AND demo=0').get(clean(body.email,254).toLowerCase());
          if(!account||String(body.password||'').length>128||!passwordMatches(String(body.password||''),account.password)) return send(401,{error:'Invalid email or password'});
        }
        await session(res,account);return send(200,{user:publicUser(account),demo,ai:aiEnabled()});
      }
      if(path==='/api/logout'&&req.method==='POST') {
        if(cookie) await db.prepare('DELETE FROM sessions WHERE token=?').run(hashToken(cookie[1]));
        res.setHeader('Set-Cookie','beyim_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send(200,{ok:true});
      }
      if(!u) return send(401,{error:'Please sign in'});
      if(path==='/api/catalog'&&req.method==='GET') {
        const skills=Object.fromEntries(['listening','reading','speaking','writing'].map(s=>[s,skillLessons(s).map(({row,...l})=>l)]));
        return send(200,{topics,skills});
      }
      if(path==='/api/progress'&&req.method==='GET') {
        const id=Number(url.searchParams.get('student')||u.id);
        if(!await canView(u,id)) return send(403,{error:'Access denied'});
        return send(200,{records:await history(id)});
      }
      if(path==='/api/report'&&req.method==='GET') {
        const id=Number(url.searchParams.get('student')||u.id);
        if(!await canView(u,id)) return send(403,{error:'Access denied'});
        const records=await history(id),last=records[0]?.id||0;
        const cached=await db.prepare('SELECT * FROM parent_reports WHERE student_id=? AND progress_id=?').get(id,last);
        if(cached) return send(200,JSON.parse(cached.body));
        const report=await summarizeReport(records);
        await db.prepare('INSERT OR REPLACE INTO parent_reports VALUES(?,?,?,?)').run(id,last,JSON.stringify(report),now());
        return send(200,report);
      }
      if(path==='/api/people'&&req.method==='GET') {
        if(u.role==='student') return send(403,{error:'Access denied'});
        const people=(await db.prepare('SELECT users.* FROM users JOIN relationships ON users.id=relationships.student_id WHERE relationships.user_id=?').all(u.id)).map(publicUser);
        return send(200,{people});
      }
      if(path==='/api/link'&&req.method==='POST') {
        if(u.role==='student'||u.demo) return send(403,{error:'Demo accounts cannot link real students'});
        const student=await db.prepare("SELECT * FROM users WHERE role='student' AND link_code=? AND demo=0").get(clean(body.code,40).toUpperCase());
        if(!student) return send(404,{error:'Student code not found'});
        await db.prepare('INSERT OR IGNORE INTO relationships VALUES(?,?)').run(u.id,student.id);
        return send(200,{ok:true});
      }
      if(path==='/api/settings'&&req.method==='POST') {
        if(!['en','kk','ru'].includes(body.language)) return send(400,{error:'Invalid language'});
        const level=levels.includes(body.level)&&u.role==='student'?body.level:u.level;
        await db.prepare('UPDATE users SET language=?,level=? WHERE id=?').run(body.language,level,u.id);
        return send(200,{user:publicUser(await userById(u.id))});
      }
      if(path==='/api/placement') {
        if(u.role!=='student') return send(403,{error:'Student account required'});
        const selected=[['1','2'],['3','7'],['5','8'],['9','11'],['12','14']];
        const qs=selected.flatMap((ids,i)=>ids.map(id=>{
          const t=topics.find(x=>x.id===id);
          return {level:levels[i],prompt:'Choose the correct sentence.',options:[t.wrong,t.correct],answer:t.correct,rule:t.rule,type:'choice'};
        })).map((q,id)=>({...q,id,options:id%2?q.options:[...q.options].reverse()}));
        if(req.method==='GET') return send(200,{questions:publicQuestions(qs)});
        if(!Array.isArray(body.answers)||body.answers.length!==qs.length) return send(400,{error:'Answer every question'});
        const results=grade(qs,body.answers),score=Math.round(results.filter(r=>r.correct).length*100/qs.length);
        let level='A1';
        for(let i=0;i<levels.length;i++) {
          if(results.slice(i*2,i*2+2).every(r=>r.correct)) level=levels[i]; else break;
        }
        await db.prepare('UPDATE users SET level=? WHERE id=?').run(level,u.id);
        await save(u,'assessment','Grammar level check',score,8,{results,level});
        return send(200,{results,score,level});
      }
      if(path==='/api/assignments'&&req.method==='GET') {
        const student=url.searchParams.get('student');
        if(student&&!await canView(u,student)) return send(403,{error:'Access denied'});
        const rows=student?await db.prepare('SELECT * FROM assignments WHERE student_id=? ORDER BY id DESC').all(Number(student)):u.role==='teacher'?await db.prepare('SELECT * FROM assignments WHERE teacher_id=? ORDER BY id DESC').all(u.id):u.role==='student'?await db.prepare('SELECT * FROM assignments WHERE student_id=? ORDER BY id DESC').all(u.id):[];
        const feedback=await db.prepare('SELECT feedback.*,users.name AS sender FROM feedback JOIN users ON users.id=feedback.sender_id WHERE student_id=? ORDER BY feedback.id DESC').all(Number(student)||u.id);
        return send(200,{assignments:rows,feedback});
      }
      if(['/api/assignments','/api/feedback'].includes(path)&&req.method==='POST') {
        const id=Number(body.student);
        if(u.role!=='teacher'||!await canView(u,id)) return send(403,{error:'Access denied'});
        const message=clean(body.message,2000);
        if(!message) return send(400,{error:'Enter a message'});
        if(path==='/api/assignments') {
          const topic=topics.find(t=>t.name===body.topic);
          if(!topic) return send(400,{error:'Choose a topic'});
          await db.prepare('INSERT INTO assignments(teacher_id,student_id,topic,message,created) VALUES(?,?,?,?,?)').run(u.id,id,topic.name,message,now());
        } else await db.prepare('INSERT INTO feedback(sender_id,student_id,message,created) VALUES(?,?,?,?)').run(u.id,id,message,now());
        return send(200,{ok:true});
      }
      const gm=path.match(/^\/api\/grammar\/(\d+)$/);
      if(gm) {
        if(u.role!=='student') return send(403,{error:'Student account required'});
        const topic=topics.find(t=>t.id===gm[1]);if(!topic) return send(404,{error:'Topic not found'});
        const round=Math.max(0,Math.min(10000,Number(url.searchParams.get('round')||0)|0));
        const assessment=url.searchParams.get('check')==='1';
        const cached=await db.prepare('SELECT body FROM exercise_sets WHERE student_id=? AND topic_id=? AND round=? AND assessment=?').get(u.id,topic.id,round,Number(assessment));
        let qs=cached?JSON.parse(cached.body):null;
        if(!qs) {
          if(req.method!=='GET') return send(400,{error:'Open the lesson before submitting answers'});
          const weakRules=[...new Set((await history(u.id)).filter(p=>p.topic===topic.name).flatMap(p=>(p.details.results||[]).filter(r=>!r.correct).map(r=>r.rule)))].slice(0,6);
          qs=await generateExercises(topic,u.level,weakRules,assessment)||selectExercises(topic,round,assessment,weakRules);
          await db.prepare('INSERT OR REPLACE INTO exercise_sets VALUES(?,?,?,?,?)').run(u.id,topic.id,round,Number(assessment),JSON.stringify(qs));
        }
        if(req.method==='GET') return send(200,{topic,questions:publicQuestions(qs)});
        if(!Array.isArray(body.answers)||body.answers.length!==qs.length) return send(400,{error:'Answer every question'});
        const results=grade(qs,body.answers),score=Math.round(100*results.filter(r=>r.correct).length/qs.length);
        await save(u,assessment?'assessment':'grammar',topic.name,score,assessment?4:8,{results,round});
        if(assessment&&score>=80) {
          const old=levels.indexOf(u.level), next=levels.indexOf(topic.level);
          if(next>old) await db.prepare('UPDATE users SET level=? WHERE id=?').run(topic.level,u.id);
        }
        const next=topics.filter(t=>t.id!==topic.id).sort((a,b)=>{
          const rank=t=>Math.max(0,levels.indexOf(t.level)-levels.indexOf(topic.level))||99;
          return rank(a)-rank(b);
        })[0];
        return send(200,{results,score,weak:[...new Set(results.filter(r=>!r.correct).map(r=>r.rule))],completed:assessment&&score>=80,recommendation:next.name,recommendationId:next.id});
      }
      const sm=path.match(/^\/api\/skill\/(reading|listening|speaking|writing)\/(\d+)$/);
      if(sm) {
        if(u.role!=='student') return send(403,{error:'Student account required'});
        const [,skill,id]=sm,lesson=skillLessons(skill).find(l=>l.id===id);
        if(!lesson) return send(404,{error:'Lesson not found'});
        const qs=skill==='reading'?readingQuestions(id):skill==='listening'?listenQuestions(id):[];
        if(req.method==='GET') return send(200,{lesson:{...lesson,row:undefined,vocabulary:skill==='reading'?lesson.row[4]:undefined},questions:publicQuestions(qs),followup:skill==='speaking'?lesson.row[3]:undefined});
        if(skill==='writing'||skill==='speaking') {
          const text=clean(body.text,12000);
          if(text.length<10) return send(400,{error:'Write at least 10 characters'});
          const result=skill==='speaking'?await evaluateSpeaking(text,lesson.content,u.level):await evaluateWriting(text,lesson.content,u.level);
          await save(u,skill,lesson.title,result.score,10,{text,...result});
          return send(200,{...result});
        }
        if(!Array.isArray(body.answers)||body.answers.length!==qs.length) return send(400,{error:'Answer every question'});
        const results=qs.map((q,i)=>{
          const a=normalize(body.answers[i]),expected=normalize(q.answer);
          const correct=a===expected||(q.free&&a.includes(expected))||(skill==='listening'&&a.includes(expected));
          return {correct,answer:q.answer,submitted:clean(body.answers[i]),rule:'The answer follows from the lesson content.'};
        });
        const score=Math.round(100*results.filter(r=>r.correct).length/qs.length);
        await save(u,skill,lesson.title,score,8,{results});return send(200,{results,score});
      }
      if(path==='/api/chat'&&req.method==='POST') {
        if(u.role!=='student') return send(403,{error:'Student account required'});
        const message=clean(body.message,3000);if(!message) return send(400,{error:'Enter a message'});
        return send(200,await tutor(message,u.level,['en','kk','ru'].includes(body.language)?body.language:'en'));
      }
      if(path==='/api/speaking/turn'&&req.method==='POST') {
        if(u.role!=='student') return send(403,{error:'Student account required'});
        const answer=clean(body.answer,3000),question=clean(body.question,500);
        if(!answer||!question) return send(400,{error:'A question and answer are required'});
        return send(200,await speakingTurn(answer,question,u.level));
      }
      return send(404,{error:'Not found'});
    } catch(err) {
      console.error(err);if(!res.headersSent) send(500,{error:'Something went wrong. Please try again.'});else res.end();
    }
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const db=openDatabase(),server=createApp(db),port=Number(process.env.PORT||3000);
  server.listen(port,'0.0.0.0',()=>console.log('Beyim AI is running at http://localhost:'+port));
}
