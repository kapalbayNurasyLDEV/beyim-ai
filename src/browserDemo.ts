import {topics,exercises,grade,normalize} from '../curriculum.mjs';
import {levels,skillLessons,readingQuestions,listenQuestions} from '../skills.mjs';

// This mode is deliberately confined to this browser. It is never used for
// server accounts or as a substitute for a configured database.
const key='beyim-browser-demo-v1';
function initial() {
 const users=[
  {id:1,name:'Amina',email:'student@demo.beyim',role:'student',level:'A2',language:'en',linkCode:'DEMO-STUDENT',demo:true},
  {id:2,name:'Amina’s parent',email:'parent@demo.beyim',role:'parent',level:'A1',language:'en',demo:true},
  {id:3,name:'Alex Morgan',email:'teacher@demo.beyim',role:'teacher',level:'C1',language:'en',demo:true}
 ];
 const records=[[6,'grammar','Present Simple',95],[5,'reading','A new school',85],[4,'grammar','Present Continuous',90],[3,'listening','A morning routine',80],[2,'grammar','Past Simple',65],[1,'writing','Sentence writing',78],[0,'grammar','Articles',85]].map(([days,kind,topic,score],i)=>({
  id:i+1,student_id:1,kind,topic,score,minutes:10,details:{demo:true},created:new Date(Date.now()-Number(days)*86400000).toISOString()
 }));
 return {users,records,links:[[2,1],[3,1]],assignments:[],feedback:[],sets:{},current:0};
}
function load():any {try {const s=localStorage.getItem(key);return s?JSON.parse(s):initial();}catch{return initial();}}
function persist(s:any){localStorage.setItem(key,JSON.stringify(s));}
function publicUser(u:any){if(!u)return null;const {passwordHash,salt,...rest}=u;return rest;}
async function hash(password:string,salt:string) {
 const enc=new TextEncoder();
 const k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},k,256);
 return Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function browserDemoApi(path:string,body?:any):Promise<any> {
 const s=load(),url=new URL(path,'https://demo.local'),p=url.pathname;
 const u=s.users.find((x:any)=>x.id===s.current);
 const reply=(v:any)=>{persist(s);return v;};
 const auth=(account:any)=>{s.current=account.id;return reply({user:publicUser(account),demo:true,ai:false,browserDemo:true});};
 const canView=(id:number)=>u&&(u.role==='student'?u.id===id:s.links.some(([a,b]:number[])=>a===u.id&&b===id));
 const save=(kind:string,topic:string,score:number,details:any)=>{s.records.unshift({id:Date.now()+Math.random(),student_id:u.id,kind,topic,score,minutes:8,details,created:new Date().toISOString()});persist(s);};
 if(p==='/session')return reply({user:publicUser(u),demo:true,ai:false,browserDemo:true});
 if(p==='/demo'&&body){const account=s.users.find((x:any)=>x.demo&&x.role===body.role);if(!account)throw Error('Choose a role');return auth(account);}
 if(p==='/register'&&body) {
  const email=String(body.email||'').trim().toLowerCase(),name=String(body.name||'').trim();
  if(!name||!/^\S+@\S+\.\S+$/.test(email)||String(body.password||'').length<8||!['student','parent','teacher'].includes(body.role))throw Error('Enter a name, valid email and password of at least 8 characters.');
  if(s.users.some((x:any)=>x.email===email))throw Error('Email already registered in this browser.');
  const salt=crypto.randomUUID(),account={id:Math.max(...s.users.map((x:any)=>x.id))+1,name,email,role:body.role,level:'A1',language:'en',demo:false,salt,passwordHash:await hash(body.password,salt),linkCode:body.role==='student'?crypto.randomUUID().slice(0,12).toUpperCase():undefined};
  s.users.push(account);return auth(account);
 }
 if(p==='/login'&&body){const account=s.users.find((x:any)=>!x.demo&&x.email===String(body.email).trim().toLowerCase());if(!account||await hash(String(body.password),account.salt)!==account.passwordHash)throw Error('Invalid email or password');return auth(account);}
 if(p==='/logout'){s.current=0;return reply({ok:true});}
 if(!u)throw Error('Please sign in');
 if(p==='/catalog')return reply({topics,skills:Object.fromEntries(['listening','reading','speaking','writing'].map(k=>[k,skillLessons(k).map(({row,...l}:any)=>l)]))});
 if(p==='/settings'&&body){if(['en','kk','ru'].includes(body.language))u.language=body.language;if(u.role==='student'&&levels.includes(body.level))u.level=body.level;return reply({user:publicUser(u)});}
 if(p==='/people')return reply({people:s.links.filter(([a]:number[])=>a===u.id).map(([,b]:number[])=>publicUser(s.users.find((x:any)=>x.id===b)))});
 if(p==='/link'&&body&&u.role!=='student'){const child=s.users.find((x:any)=>x.role==='student'&&x.linkCode===String(body.code).toUpperCase());if(!child)throw Error('Student code not found');if(!canView(child.id))s.links.push([u.id,child.id]);return reply({ok:true});}
 const target=Number(url.searchParams.get('student')||u.id);
 if(p==='/progress'||p==='/report') {
  if(!canView(target))throw Error('Access denied');
  const records=s.records.filter((r:any)=>r.student_id===target);
  if(p==='/progress')return reply({records});
  const strong=records.find((r:any)=>r.score>=80),weak=records.find((r:any)=>r.score<80);
  return reply({feedback:strong?'Strong understanding in '+strong.topic+'.':'More activity is needed.',recommendation:weak?'Practice '+weak.topic+' again.':'Continue with a new topic.',mode:'Browser demo'});
 }
 if(p==='/assignments'&&!body){if(url.searchParams.has('student')&&!canView(target))throw Error('Access denied');return reply({assignments:s.assignments.filter((a:any)=>u.role==='teacher'&&!url.searchParams.has('student')?a.teacher_id===u.id:a.student_id===target),feedback:s.feedback.filter((f:any)=>f.student_id===target)});}
 if((p==='/assignments'||p==='/feedback')&&body&&u.role==='teacher'&&canView(Number(body.student))){const item={id:Date.now(),teacher_id:u.id,sender:u.name,student_id:Number(body.student),topic:body.topic,message:body.message};(p==='/assignments'?s.assignments:s.feedback).push(item);return reply({ok:true});}
 const gm=p.match(/^\/grammar\/(\d+)$/);
 if(gm&&u.role==='student') {
  const topic=topics.find((t:any)=>t.id===gm[1]);if(!topic)throw Error('Topic not found');
  const round=Number(url.searchParams.get('round')||0),check=url.searchParams.get('check')==='1',setKey=[u.id,topic.id,round,check].join(':');
  if(!s.sets[setKey]){const all=exercises(topic,round);s.sets[setKey]=check?[all[1],all[3],all[5]]:all;}
  const qs=s.sets[setKey];
  if(!body)return reply({topic,questions:qs.map(({answer,rule,...q}:any)=>q)});
  if(!Array.isArray(body.answers)||body.answers.length!==qs.length)throw Error('Answer every question');
  const results=grade(qs,body.answers),score=Math.round(results.filter((r:any)=>r.correct).length*100/qs.length);
  save(check?'assessment':'grammar',topic.name,score,{results,round});
  const next=topics[(Number(topic.id))%topics.length];return reply({results,score,completed:check&&score>=80,weak:[...new Set(results.filter((r:any)=>!r.correct).map((r:any)=>r.rule))],recommendation:next.name,recommendationId:next.id});
 }
 const sm=p.match(/^\/skill\/(reading|listening|speaking|writing)\/(\d+)$/);
 if(sm&&u.role==='student') {
  const [,skill,id]=sm,lesson=skillLessons(skill).find((l:any)=>l.id===id);if(!lesson)throw Error('Lesson not found');
  const qs=skill==='reading'?readingQuestions(id):skill==='listening'?listenQuestions(id):[];
  if(!body)return reply({lesson:{...lesson,row:undefined,vocabulary:skill==='reading'?lesson.row[4]:undefined},questions:qs.map(({answer,rule,free,...q}:any)=>q)});
  if(skill==='writing'||skill==='speaking') {
   const text=String(body.text||'');if(text.length<10)throw Error('Write at least 10 characters');
   const words=text.trim().split(/\s+/).length,score=Math.min(95,35+words*2),criteria={'Task response':score,Coherence:score,Vocabulary:score,Grammar:score};
   const result={score,criteria,corrections:[],mode:'Browser heuristic',feedback:'Add examples and check verb agreement. Pronunciation cannot be assessed from text.'};
   save(skill,lesson.title,score,{text,...result});return reply(result);
  }
  const results=qs.map((q:any,i:number)=>({correct:normalize(body.answers?.[i])===normalize(q.answer)||!!q.free&&normalize(body.answers?.[i]).includes(normalize(q.answer)),answer:q.answer,rule:'Review the lesson passage.'}));
  const score=Math.round(results.filter((r:any)=>r.correct).length*100/qs.length);save(skill,lesson.title,score,{results});return reply({results,score});
 }
 if(p==='/placement') {
  const qs=['1','2','3','7','5','8','9','11','12','14'].map(id=>{const t=topics.find((x:any)=>x.id===id);return {type:'choice',prompt:'Choose the correct sentence.',options:[t.wrong,t.correct],answer:t.correct,rule:t.rule};});
  if(!body)return reply({questions:qs.map(({answer,rule,...q}:any)=>q)});
  const results=grade(qs,body.answers),score=Math.round(results.filter((r:any)=>r.correct).length*10);
  let level='A1';for(let i=0;i<5;i++){if(results.slice(i*2,i*2+2).every((r:any)=>r.correct))level=levels[i];else break;}u.level=level;save('assessment','Grammar level check',score,{results,level});return reply({results,score,level});
 }
 if(p==='/chat'&&body){const topic=topics.find((t:any)=>normalize(body.message).includes(normalize(t.name)));return reply({mode:'Browser demo',reply:topic?topic.definition+'\n'+topic.structure+'\nExample: '+topic.examples[0][0]:'Name a grammar topic, such as Present Simple, and we can practice it.'});}
 if(p==='/speaking/turn'&&body)return reply({question:'Can you give me a specific example?',mode:'Browser demo'});
 throw Error('This action is unavailable in browser demo mode.');
}
