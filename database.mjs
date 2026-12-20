import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
export const hashToken = s=>createHash('sha256').update(s).digest('hex');
export function passwordHash(password) {
  const salt=randomBytes(16).toString('hex');
  return salt+':'+scryptSync(password,salt,64).toString('hex');
}
export function passwordMatches(password,stored) {
  try {
    const [salt,key]=stored.split(':');
    return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(password,salt,64));
  } catch { return false; }
}
export function openDatabase(path=process.env.DATABASE_PATH||resolve('data','beyim.sqlite')) {
  if(path!==':memory:') mkdirSync(dirname(path),{recursive:true});
  const db=new DatabaseSync(path);
  db.exec(`PRAGMA foreign_keys=ON;
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('student','parent','teacher')),language TEXT DEFAULT 'en',level TEXT DEFAULT 'A1',link_code TEXT UNIQUE,demo INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS relationships(user_id INTEGER REFERENCES users(id),student_id INTEGER REFERENCES users(id),PRIMARY KEY(user_id,student_id));
  CREATE TABLE IF NOT EXISTS progress(id INTEGER PRIMARY KEY,student_id INTEGER REFERENCES users(id),kind TEXT NOT NULL,topic TEXT NOT NULL,score REAL NOT NULL,minutes INTEGER NOT NULL,details TEXT NOT NULL,created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS assignments(id INTEGER PRIMARY KEY,teacher_id INTEGER REFERENCES users(id),student_id INTEGER REFERENCES users(id),topic TEXT NOT NULL,message TEXT NOT NULL,created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS feedback(id INTEGER PRIMARY KEY,sender_id INTEGER REFERENCES users(id),student_id INTEGER REFERENCES users(id),message TEXT NOT NULL,created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS generated_topics(id TEXT PRIMARY KEY,body TEXT NOT NULL,owner_id INTEGER REFERENCES users(id));
  CREATE TABLE IF NOT EXISTS exercise_sets(student_id INTEGER REFERENCES users(id),topic_id TEXT NOT NULL,round INTEGER NOT NULL,assessment INTEGER NOT NULL,body TEXT NOT NULL,PRIMARY KEY(student_id,topic_id,round,assessment));
  CREATE TABLE IF NOT EXISTS parent_reports(student_id INTEGER PRIMARY KEY REFERENCES users(id),progress_id INTEGER NOT NULL,body TEXT NOT NULL,created TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS progress_student ON progress(student_id,created);
  `);
  return db;
}
export function seed(db) {
  if(db.prepare('SELECT id FROM users WHERE demo=1 LIMIT 1').get()) return;
  const insert=db.prepare('INSERT INTO users(name,email,password,role,level,link_code,demo) VALUES(?,?,?,?,?,?,1)');
  const hash=passwordHash(randomBytes(32).toString('hex'));
  const student=Number(insert.run('Amina','student@demo.beyim',hash,'student','A2','BEYIM-DEMO-STUDENT').lastInsertRowid);
  const parent=Number(insert.run('Amina’s parent','parent@demo.beyim',hash,'parent','A1',null).lastInsertRowid);
  const teacher=Number(insert.run('Alex Morgan','teacher@demo.beyim',hash,'teacher','C1',null).lastInsertRowid);
  const second=Number(insert.run('Daniel','daniel@demo.beyim',hash,'student','B1','BEYIM-DEMO-DANIEL').lastInsertRowid);
  const rel=db.prepare('INSERT INTO relationships VALUES(?,?)');
  rel.run(parent,student); rel.run(teacher,student); rel.run(teacher,second);
  const p=db.prepare('INSERT INTO progress(student_id,kind,topic,score,minutes,details,created) VALUES(?,?,?,?,?,?,?)');
  const now=new Date();
  const records=[
    [6,'grammar','Present Simple',95,12],[5,'reading','A new school',85,10],
    [4,'grammar','Present Continuous',90,14],[3,'listening','A morning routine',80,9],
    [2,'grammar','Past Simple',65,12],[1,'writing','Sentence writing',78,15],
    [0,'grammar','Articles',85,8]
  ];
  for(const [days,kind,topic,score,minutes] of records) {
    const d=new Date(now); d.setDate(d.getDate()-days);
    p.run(student,kind,topic,score,minutes,JSON.stringify({demo:true}),d.toISOString());
  }
  p.run(second,'grammar','Present Simple',72,12,'{}',now.toISOString());
}
export const publicUser=u=>u&&({id:u.id,name:u.name,email:u.email,role:u.role,level:u.level,language:u.language,linkCode:u.link_code,demo:!!u.demo});
