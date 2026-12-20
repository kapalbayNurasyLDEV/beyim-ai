import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase} from '../database.mjs';
import {createApp} from '../server.mjs';
import {topics,exercises,grade} from '../curriculum.mjs';
import {skillLessons,readingQuestions,listenQuestions} from '../skills.mjs';

test('curriculum has valid varied practice and skill content',()=>{
  for(const topic of topics) {
    const a=exercises(topic,0),b=exercises(topic,1);
    assert.ok(a.length>=5&&a.length<=10);
    assert.ok(a.every(q=>q.answer&&q.rule));
    assert.ok(grade(a,a.map(q=>q.answer)).every(r=>r.correct));
    assert.notDeepEqual(a,b);
  }
  for(const skill of ['reading','listening','speaking','writing'])
    assert.ok(skillLessons(skill).every(l=>l.content));
});

test('student journey, role boundaries and persistence',async()=>{
  const db=openDatabase(':memory:');
  const server=createApp(db,{demo:true});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/api';
  async function request(path,body,cookie) {
    const res=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(cookie?{Cookie:cookie}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
    return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
  }
  try {
    assert.equal((await request('/progress')).status,401);
    const student=await request('/register',{name:'Test Student',email:'student@example.com',password:'safe-password-123',role:'student'});
    const parent=await request('/register',{name:'Test Parent',email:'parent@example.com',password:'safe-password-123',role:'parent'});
    const teacher=await request('/register',{name:'Test Teacher',email:'teacher@example.com',password:'safe-password-123',role:'teacher'});
    assert.equal(student.status,200);assert.equal(parent.status,200);assert.equal(teacher.status,200);
    assert.equal((await request('/people',undefined,student.cookie)).status,403);
    assert.equal((await request('/progress?student='+student.data.user.id,undefined,parent.cookie)).status,403);
    for(const account of [parent,teacher]) assert.equal((await request('/link',{code:student.data.user.linkCode},account.cookie)).status,200);
    const lesson=await request('/grammar/1?round=0',undefined,student.cookie);
    assert.equal(lesson.data.questions.length,9);
    assert.ok(lesson.data.questions.every(q=>q.answer===undefined));
    const answers=exercises(topics[0],0).map(q=>q.answer);
    const practice=await request('/grammar/1?round=0',{answers},student.cookie);
    assert.equal(practice.data.score,100);
    await request('/grammar/1?round=1&check=1',undefined,student.cookie);
    const q=exercises(topics[0],1);
    const check=await request('/grammar/1?round=1&check=1',{answers:[q[1].answer,q[3].answer,q[5].answer]},student.cookie);
    assert.equal(check.data.completed,true);
    await request('/skill/reading/1',undefined,student.cookie);
    assert.equal((await request('/skill/reading/1',{answers:readingQuestions('1').map(q=>q.answer)},student.cookie)).data.score,100);
    assert.equal((await request('/skill/listening/1',{answers:listenQuestions('1').map(q=>q.answer)},student.cookie)).data.score,100);
    for(const skill of ['writing','speaking']) {
      const res=await request('/skill/'+skill+'/1',{text:'I study English every day. I enjoy learning new words.'},student.cookie);
      assert.equal(res.status,200);assert.ok(res.data.score>0);
    }
    const report=await request('/progress?student='+student.data.user.id,undefined,parent.cookie);
    assert.equal(report.data.records.length,6);
    const summary=await request('/report?student='+student.data.user.id,undefined,parent.cookie);
    assert.ok(summary.data.feedback);
    assert.equal((await request('/report?student='+student.data.user.id,undefined,parent.cookie)).data.feedback,summary.data.feedback);
    assert.equal((await request('/assignments',{student:student.data.user.id,topic:'Present Simple',message:'Review the lesson.'},teacher.cookie)).status,200);
    assert.equal((await request('/feedback',{student:student.data.user.id,message:'Good work.'},teacher.cookie)).status,200);
    assert.equal((await request('/assignments',undefined,student.cookie)).data.assignments.length,1);
    assert.equal((await request('/assignments',{student:student.data.user.id,topic:'Present Simple',message:'No'},parent.cookie)).status,403);
    assert.equal((await request('/assignments?student='+student.data.user.id,undefined,parent.cookie)).data.feedback[0].message,'Good work.');
    assert.equal((await request('/speaking/turn',{question:'What do you enjoy?',answer:'I enjoy reading books.'},student.cookie)).status,200);
    const placement=await request('/placement',undefined,student.cookie);
    assert.equal(placement.data.questions.length,10);
    const selected=['1','2','3','7','5','8','9','11','12','14'];
    const levelCheck=await request('/placement',{answers:selected.map(id=>topics.find(t=>t.id===id).correct)},student.cookie);
    assert.equal(levelCheck.data.level,'C1');
    assert.equal((await request('/placement',undefined,parent.cookie)).status,403);
    const demoParent=await request('/demo',{role:'parent'});
    assert.equal((await request('/link',{code:student.data.user.linkCode},demoParent.cookie)).status,403);
    assert.equal((await request('/chat',{message:'Explain Present Simple',language:'en'},student.cookie)).status,200);
    await request('/logout',{},student.cookie);
    assert.equal((await request('/progress',undefined,student.cookie)).status,401);
    assert.equal((await request('/login',{email:'student@example.com',password:'safe-password-123'})).status,200);
  } finally {await new Promise(r=>server.close(r));db.close();}
});
