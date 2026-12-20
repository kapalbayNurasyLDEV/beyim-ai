import React,{createContext,useContext,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Home,BookOpen,Headphones,BookText,Mic,PenLine,ChartNoAxesCombined,Sparkles,UserRound,Settings,LayoutDashboard,Users,ClipboardList,BarChart3,FileText,Lightbulb,Search,ChevronDown,ChevronRight,Menu,X,LogOut,Globe,Bell,ArrowRight,Send,MessageCircle,GraduationCap,Target,Activity,CheckCircle2,Clock,BookMarked,Flame,Plus,ShieldCheck,Filter,Volume2,RotateCcw,MicOff,Link2,PanelLeft,School,NotebookPen,ClipboardCheck,ArrowLeft,Play,Check,AlertCircle} from 'lucide-react';
import {translate,Lang} from './i18n';
import './style.css';

type User={id:number,name:string,email:string,role:string,level:string,language:Lang,linkCode?:string,demo:boolean};
type RecordItem={id:number,student_id:number,kind:string,topic:string,score:number,minutes:number,created:string,details:any};
const icons:Record<string,any>={Home,Grammar:BookOpen,Listening:Headphones,Reading:BookText,Speaking:Mic,Writing:PenLine,'My Progress':ChartNoAxesCombined,'AI Assistant':Sparkles,Profile:UserRound,Settings,Dashboard:LayoutDashboard,"Child’s Progress":ChartNoAxesCombined,'Weekly Reports':FileText,'AI Recommendations':Lightbulb,'My Students':Users,Assignments:ClipboardList,'Performance Analytics':BarChart3,Reports:FileText};
const navs:Record<string,[string,string[]][]>={
 student:[['Learning workspace',['Home','Grammar','Listening','Reading','Speaking','Writing']],['',['My Progress','AI Assistant']],['Account',['Profile','Settings']]],
 parent:[['Learning workspace',['Dashboard','Child’s Progress','Weekly Reports','AI Recommendations']],['Account',['Profile']]],
 teacher:[['Learning workspace',['Dashboard','My Students','Assignments','Performance Analytics','Reports']],['Account',['Profile']]]
};
let browserDemoMode=false;
async function api(path:string,body?:any):Promise<any> {
  if(browserDemoMode){const {browserDemoApi}=await import('./browserDemo');return browserDemoApi(path,body);}
  const r=await fetch('/api'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const contentType=r.headers.get('content-type')||'';
  if(path==='/session'&&location.hostname.endsWith('.vercel.app')&&!contentType.includes('application/json')){
    browserDemoMode=true;const {browserDemoApi}=await import('./browserDemo');return browserDemoApi(path);
  }
  if(!contentType.includes('application/json'))throw new Error('API unavailable. Please check the deployment settings.');
  const data=await r.json();
  if(!r.ok) throw new Error(data.error||'Request failed');
  if(path==='/session'&&data.browserDemo){browserDemoMode=true;const {browserDemoApi}=await import('./browserDemo');return browserDemoApi(path);}
  return data;
}
const AppContext=createContext<any>(null);
const useApp=()=>useContext(AppContext);
const initialRoute=()=>location.hash.replace(/^#\/?/,'')||'home';
const routeNames:Record<string,string>={'home':'Home','grammar':'Grammar','listening':'Listening','reading':'Reading','speaking':'Speaking','writing':'Writing','progress':'My Progress','chat':'AI Assistant','profile':'Profile','settings':'Settings','dashboard':'Dashboard','child-progress':'Child’s Progress','weekly':'Weekly Reports','recommendations':'AI Recommendations','students':'My Students','assignments':'Assignments','analytics':'Performance Analytics','reports':'Reports'};
const navPaths:Record<string,string>=Object.fromEntries(Object.entries(routeNames).map(([k,v])=>[v,k]));
const dateText=(d:string,lang:Lang)=>new Date(d).toLocaleDateString(lang==='kk'?'kk-KZ':lang==='ru'?'ru-RU':'en-GB',{day:'numeric',month:'short'});
const avg=(rs:RecordItem[])=>rs.length?Math.round(rs.reduce((a,r)=>a+r.score,0)/rs.length):0;
const firstName=(s:string)=>s.split(' ')[0];
const initials=(s:string)=>s.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
function Logo({small=false}:{small?:boolean}) {
 return <div className={'brand '+(small?'brand-small':'')}><span className="brand-mark"><svg viewBox="0 0 32 32" fill="none"><path d="M5 8.5c4-1 7-.4 11 2.4 4-2.8 7-3.4 11-2.4v14c-4-1-7-.4-11 2.4-4-2.8-7-3.4-11-2.4z" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/><path d="M16 11v13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg></span><span>Beyim<span className="brand-ai"> AI</span></span></div>;
}
function LanguageSelect({lang,onChange}:{lang:Lang,onChange:(l:Lang)=>void}) {
 return <label className="language-select"><Globe size={17}/><select aria-label="Interface language" value={lang} onChange={e=>onChange(e.target.value as Lang)}><option value="en">English</option><option value="kk">Қазақша</option><option value="ru">Русский</option></select><ChevronDown size={14}/></label>;
}
function Auth({onAuth,demo,lang,setLang}:{onAuth:(v:any)=>void,demo:boolean,lang:Lang,setLang:(v:Lang)=>void}) {
 const [register,setRegister]=useState(false),[role,setRole]=useState('student'),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const t=(s:string)=>translate(s,lang);
 async function submit(e:React.FormEvent) {e.preventDefault();setBusy(true);setError('');try {onAuth(await api(register?'/register':'/login',{name,email,password,role}));}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 async function demoLogin(r:string) {setBusy(true);setError('');try{onAuth(await api('/demo',{role:r}));}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return <div className="auth-page">
   <header className="auth-header"><Logo/><LanguageSelect lang={lang} onChange={setLang}/></header>
   <main className="auth-main">
    <section className="auth-art"><div className="auth-art-copy"><div className="eyebrow"><Sparkles size={15}/> {t('English Learning Studio')}</div><h1>{t('Learn English.')}<br/><span>{t('Grow with AI.')}</span></h1><p>{t('Your personal learning space for grammar, listening, reading, speaking and writing.')}</p></div>
      <div className="auth-mascot"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><img src="/mascot.svg" alt="Beyim, the friendly robot tutor, reading a book"/></div>
      <div className="auth-art-footer"><span><ShieldCheck size={17}/> {t('Personalized learning')}</span><span><Activity size={17}/> {t('Progress tracking')}</span></div>
    </section>
    <section className="auth-form"><div className="auth-form-inner"><div className="auth-icon"><GraduationCap size={25}/></div>
     <h2>{register?t('Create account'):t('Welcome to Beyim AI')}</h2><p className="muted">{register?t('Start your learning journey.'):t('Sign in to your learning workspace.')}</p>
     {browserDemoMode&&<div className="demo-warning">Browser demo. Accounts and progress stay on this device. Do not use a real password.</div>}
     <form onSubmit={submit}>
      {register&&<><label>{t('Choose your account type')}</label><div className="role-picker">{['student','parent','teacher'].map(r=><button type="button" className={role===r?'selected':''} onClick={()=>setRole(r)} key={r}>{t(r[0].toUpperCase()+r.slice(1))}</button>)}</div><label>{t('Full name')}<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" maxLength={80}/></label></>}
      <label>{t('Email')}<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
      <label>{t('Password')}<input type="password" required minLength={register?8:1} value={password} onChange={e=>setPassword(e.target.value)} placeholder={register?'At least 8 characters':'Enter your password'}/></label>
      {error&&<div className="error">{error}</div>}
      <button className="primary full" disabled={busy}>{register?t('Create account'):t('Sign in')} <ArrowRight size={17}/></button>
     </form>
     <div className="auth-switch">{t(register?'Already have an account?':'New to Beyim AI?')} <button className="text-button" onClick={()=>{setRegister(!register);setError('');}}>{register?t('Sign in'):t('Create account')}</button></div>
     {demo&&<div className="demo-entry"><div className="divider"><span>{t('Explore a demo')}</span></div><div className="demo-buttons">{['student','parent','teacher'].map(r=><button disabled={busy} key={r} onClick={()=>demoLogin(r)}>{t(r[0].toUpperCase()+r.slice(1))}</button>)}</div></div>}
    </div></section>
   </main><footer className="auth-footer">Beyim AI <span>{t('English Learning Studio')}</span></footer>
 </div>;
}
function App() {
 const [user,setUser]=useState<User|null>(null),[demo,setDemo]=useState(false),[ai,setAi]=useState(false),[loading,setLoading]=useState(true),[lang,setLangState]=useState<Lang>(()=>(localStorage.getItem('beyim-lang') as Lang)||'en');
 const [route,setRoute]=useState(initialRoute),[catalog,setCatalog]=useState<any>({topics:[],skills:{}}),[records,setRecords]=useState<RecordItem[]>([]),[people,setPeople]=useState<User[]>([]),[error,setError]=useState(''),[toast,setToast]=useState(''),[mobile,setMobile]=useState(false),[chatOpen,setChatOpen]=useState(false),[search,setSearch]=useState(''),[notice,setNotice]=useState(false),[accountOpen,setAccountOpen]=useState(false);
 const t=(s:string)=>translate(s,lang);
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),3500);};
 const go=(p:string)=>{location.hash='/'+p;setRoute(p);setMobile(false);setSearch('');setNotice(false);setAccountOpen(false);window.scrollTo(0,0);};
 useEffect(()=>{const fn=()=>{setRoute(initialRoute());setMobile(false);};window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn);},[]);
 useEffect(()=>{api('/session').then(d=>{setUser(d.user);setDemo(d.demo);setAi(d.ai);if(d.user)setLangState(d.user.language);}).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 async function refresh(u:User|null=user) {
   if(!u)return;
   try{if(u.role==='student'){setRecords((await api('/progress')).records);setPeople([]);}else{setPeople((await api('/people')).people);setRecords([]);}}catch(e:any){setError(e.message);}
 }
 useEffect(()=>{if(user){api('/catalog').then(setCatalog).catch(e=>setError(e.message));refresh(user);}},[user?.id]);
 function onAuth(d:any){setUser(d.user);setDemo(d.demo);setAi(d.ai);setLangState(d.user.language);setError('');go(d.user.role==='student'?'home':'dashboard');}
 async function changeLang(l:Lang){setLangState(l);localStorage.setItem('beyim-lang',l);if(user){try{const d=await api('/settings',{language:l});setUser(d.user);}catch(e:any){notify(e.message);}}}
 async function logout(){await api('/logout',{});setUser(null);setRecords([]);setPeople([]);setChatOpen(false);setAccountOpen(false);location.hash='';}
 if(loading)return <div className="loading-screen"><Logo/><span>{t('Loading...')}</span></div>;
 if(!user)return <>{error&&<div className="global-error">{error}</div>}<Auth onAuth={onAuth} demo={demo} lang={lang} setLang={changeLang}/></>;
 const section=route.split('/')[0], active=routeNames[section]||'Home';
 const allowed=navs[user.role].flatMap(x=>x[1]);
 const valid=allowed.includes(active)||(user.role==='student'&&['grammar','placement'].includes(section))||(user.role!=='student'&&section==='student');
 const context={user,setUser,lang,t,go,route,catalog,records,people,refresh,notify,api,ai,demo,setChatOpen,changeLang,logout};
 const matches=search.trim()?catalog.topics.filter((x:any)=>x.name.toLowerCase().includes(search.toLowerCase())).slice(0,6):[];
 return <AppContext.Provider value={context}><div className="app-shell">
  {mobile&&<div className="mobile-overlay" onClick={()=>setMobile(false)}/>}
  <aside className={'sidebar '+(mobile?'sidebar-open':'')}><div className="sidebar-brand"><Logo/><button className="icon-button mobile-close" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={20}/></button></div>
   <div className="sidebar-nav">{navs[user.role].map(([label,items],i)=><div className="nav-group" key={i}>{label&&<div className="nav-label">{t(label)}</div>}{items.map(n=>{const I=icons[n];return <button key={n} className={'nav-item '+(active===n?'active':'')} onClick={()=>go(navPaths[n])}><I size={19} strokeWidth={1.8}/><span>{t(n)}</span>{active===n&&<span className="active-dot"/>}</button>})}</div>)}</div>
   <div className="sidebar-bottom">{user.role==='student'&&!ai&&<div className="mode-note"><Sparkles size={14}/> {t('Local practice mode')}</div>}<button className="sidebar-user" onClick={()=>go('profile')}><span className="avatar">{initials(user.name)}</span><span><strong>{user.name}</strong><small>{t(user.role[0].toUpperCase()+user.role.slice(1))}{user.demo?' · Demo':''}</small></span><ChevronRight size={16}/></button></div>
  </aside>
  <div className="main-column"><header className="topbar"><button className="icon-button menu-toggle" onClick={()=>setMobile(true)} aria-label="Open menu"><Menu size={22}/></button>
   <div className="search-wrap"><Search size={19}/><input placeholder={t('Search English topics...')} value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&matches[0]&&user.role==='student')go('grammar/'+matches[0].id);if(e.key==='Escape')setSearch('');}}/><span className="search-key">⌕</span>
    {search&&<div className="dropdown search-results">{matches.length?matches.map((x:any)=><button key={x.id} onClick={()=>go('grammar/'+x.id)} disabled={user.role!=='student'}><BookOpen size={17}/><span>{x.name}</span><small>{x.level}</small></button>):<p>No matching topics. Try “Present”.</p>}</div>}
   </div>
   <div className="top-actions"><LanguageSelect lang={lang} onChange={changeLang}/><div className="popover-anchor"><button className="icon-button bell" aria-label="Notifications" onClick={()=>{setNotice(!notice);setAccountOpen(false);}}><Bell size={20}/></button>
    {notice&&<Notifications/>}</div><div className="top-divider"/><div className="popover-anchor"><button className="top-user" onClick={()=>{setAccountOpen(!accountOpen);setNotice(false);}}><span className="avatar avatar-sm">{initials(user.name)}</span><span className="top-user-name">{firstName(user.name)}</span><ChevronDown size={15}/></button>
    {accountOpen&&<div className="dropdown account-menu"><button onClick={()=>go('profile')}><UserRound size={16}/>{t('Profile')}</button><button onClick={logout}><LogOut size={16}/>{t('Sign out')}</button></div>}</div>
   </div></header>
   <main className="content">{browserDemoMode&&<div className="demo-warning">Browser demo · Progress is stored on this device only.</div>}{error&&<div className="error">{error}</div>}{valid?<Page key={route}/>:<div className="empty">This page is unavailable for your account. <button className="text-button" onClick={()=>go(user.role==='student'?'home':'dashboard')}>Return to dashboard</button></div>}</main>
  </div>
  {user.role==='student'&&<><button className="chat-fab" aria-label={t('AI Assistant')} onClick={()=>setChatOpen(!chatOpen)}>{chatOpen?<X size={24}/>:<MessageCircle size={24}/>}</button>{chatOpen&&<Chat close={()=>setChatOpen(false)}/>}</>}
  {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
 </div></AppContext.Provider>;
}
function Notifications() {
 const {api,t,go}=useApp();const [data,setData]=useState<any>(null);
 useEffect(()=>{api('/assignments').then(setData).catch(()=>setData({}));},[]);
 return <div className="dropdown notification-menu"><strong>{t('Notifications')}</strong>{!data?<p>Loading...</p>:<>{(data.assignments||[]).slice(0,3).map((a:any)=><button key={a.id} onClick={()=>{api('/catalog').then(d=>{const x=d.topics.find((x:any)=>x.name===a.topic);if(x)go('grammar/'+x.id);});}}>{a.topic} · {a.message}</button>)}{(data.feedback||[]).slice(0,3).map((f:any)=><p key={f.id}>{f.sender}: {f.message}</p>)}{!data.assignments?.length&&!data.feedback?.length&&<p>You're all caught up.</p>}</>}</div>;
}
function Chat({close,inline=false}:{close?:()=>void,inline?:boolean}) {
 const {api,t,lang,ai}=useApp();
 const [messages,setMessages]=useState<any[]>([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false);
 async function send(s=input){if(!s.trim()||busy)return;setMessages(m=>[...m,{role:'student',text:s}]);setInput('');setBusy(true);try{const d=await api('/chat',{message:s,language:lang});setMessages(m=>[...m,{role:'tutor',text:d.reply,mode:d.mode}]);}catch(e:any){setMessages(m=>[...m,{role:'tutor',text:e.message}]);}finally{setBusy(false);}}
 return <section className={inline?'chat-panel chat-inline':'chat-panel'}><header><img src="/mascot.svg" alt=""/><div><strong>{t('AI Assistant')}</strong><small>{ai?'AI connected':t('Local practice mode')}</small></div>{close&&<button className="icon-button" onClick={close} aria-label="Close chat"><X size={19}/></button>}</header>
  <div className="chat-body"><div className="chat-bubble tutor">Hi! I’m Beyim, your English tutor. What would you like to practice today?</div>
  {!messages.length&&<div className="chat-suggestions">{['Explain Present Simple','Help me with Past Simple','Explain articles'].map(s=><button key={s} onClick={()=>send(s)}>{s}</button>)}</div>}
  {messages.map((m,i)=><div key={i} className={'chat-bubble '+m.role}>{m.text}{m.mode&&<small>{m.mode}</small>}</div>)}{busy&&<div className="chat-bubble tutor">Thinking...</div>}</div>
  <form className="chat-input" onSubmit={e=>{e.preventDefault();send();}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask in English or Kazakh..." maxLength={3000}/><button disabled={busy||!input.trim()} aria-label="Send message"><Send size={18}/></button></form>
 </section>;
}
const skillInfo=[
 {name:'Listening',icon:Headphones,sub:'Train your ear',color:'blue'},
 {name:'Reading',icon:BookText,sub:'Build comprehension',color:'mint'},
 {name:'Speaking',icon:Mic,sub:'Speak with confidence',color:'peach'},
 {name:'Writing',icon:PenLine,sub:'Improve your writing',color:'pink'}
];
function Page() {
 const {route,t}=useApp(),[section,id]=route.split('/');
 if(section==='home')return <Dashboard/>;
 if(section==='grammar')return id?<GrammarLesson id={id}/>:<GrammarLibrary/>;
 if(['listening','reading','speaking','writing'].includes(section))return id?<SkillLesson skill={section} id={id}/>:<SkillLibrary skill={section}/>;
 if(section==='progress')return <ProgressPage/>;
 if(section==='chat')return <><PageTitle title={t('AI Assistant')}/><Chat inline/></>;
 if(section==='placement')return <Placement/>;
 if(section==='profile'||section==='settings')return <Profile settings={section==='settings'}/>;
 if(['dashboard','child-progress','weekly','recommendations','students','student','assignments','analytics','reports'].includes(section))return <Supervisor section={section} id={id}/>;
 return <Dashboard/>;
}
function Dashboard() {
 const {user,records,catalog,t,go}=useApp();
 const {api}=useApp();const [assigned,setAssigned]=useState<any[]>([]);
 useEffect(()=>{api('/assignments').then(d=>setAssigned(d.assignments||[])).catch(()=>{});},[]);
 const today=new Date().toDateString(),minutes=records.filter((r:RecordItem)=>new Date(r.created).toDateString()===today).reduce((a:number,r:RecordItem)=>a+r.minutes,0);
 const grammar=records.filter((r:RecordItem)=>r.kind==='grammar'||r.kind==='assessment').filter((r:RecordItem,i:number,a:RecordItem[])=>a.findIndex(x=>x.topic===r.topic)===i);
 const weak=[...grammar].filter((r:RecordItem)=>r.score<80).sort((a:RecordItem,b:RecordItem)=>a.score-b.score)[0];
 const next=catalog.topics.find((x:any)=>x.name===weak?.topic)||catalog.topics.find((x:any)=>!grammar.some((r:RecordItem)=>r.topic===x.name))||catalog.topics[0];
 const recs=[next,...catalog.topics.filter((x:any)=>x.id!==next?.id&&!grammar.some((r:RecordItem)=>r.topic===x.name))].filter(Boolean).slice(0,3);
 const stats=[
  {icon:GraduationCap,label:'English level',value:user.level,color:'violet',note:'CEFR'},
  {icon:Target,label:'Average score',value:records.length?avg(records)+'%':'—',color:'blue',note:''},
  {icon:BookMarked,label:'Lessons completed',value:new Set(records.filter((r:RecordItem)=>r.score>=80).map((r:RecordItem)=>r.topic)).size,color:'mint',note:''},
  {icon:Clock,label:'Daily goal',value:Math.min(minutes,15)+'/15',color:'peach',note:'min'}
 ];
 return <>
  <div className="page-heading dashboard-heading"><div><div className="overline">{t('Student dashboard')}</div><h1>{t('Welcome back')}, {firstName(user.name)} <span className="wave">✦</span></h1><p>{t('Here’s your learning overview for today.')}</p></div><div className="date-pill"><Clock size={15}/>{new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</div></div>
  {next&&<section className="hero-card"><div className="hero-pattern"/><div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> {t('Your next lesson')}</div><h2>{next.name}</h2><p>{next.definition}</p><div className="hero-bottom"><button className="primary" onClick={()=>go('grammar/'+next.id)}>{t('Continue learning')} <ArrowRight size={17}/></button><span><BookOpen size={15}/> {next.level} · Grammar</span></div></div>
   <div className="hero-art"><img src="/mascot.svg" alt="Beyim, your robot tutor, reading a book"/></div>
  </section>}
  <div className="stats-grid">{stats.map(({icon:I,label,value,color,note})=>{const Tag:any=label==='English level'?'button':'div';return <Tag className="stat-card" key={label} onClick={label==='English level'?()=>go('placement'):undefined} title={label==='English level'?'Take a grammar level check':undefined}><span className={'stat-icon '+color}><I size={21}/></span><div><span className="stat-label">{t(label)}</span><strong>{value} <small>{note}</small></strong></div></Tag>})}</div>
  <section className="section-block"><div className="section-heading"><div><h2>{t('Explore your skills')}</h2><p>{t('Practice in each area of English.')}</p></div></div>
   <div className="skills-grid">{skillInfo.map(({name,icon:I,sub,color})=><button className={'skill-card '+color} key={name} onClick={()=>go(name.toLowerCase())}><span className="skill-illustration"><I size={31} strokeWidth={1.9}/></span><span className="skill-arrow"><ArrowRight size={16}/></span><strong>{t(name)}</strong><small>{t(sub)}</small></button>)}</div>
  </section>
  <div className="dashboard-lower"><section className="panel recommended"><div className="section-heading"><h2>{t('Recommended lessons')}</h2><button className="link-button" onClick={()=>go('grammar')}>{t('View all')} <ChevronRight size={15}/></button></div>
   {recs.map((x:any,i:number)=><button className="lesson-row" key={x.id} onClick={()=>go('grammar/'+x.id)}><span className={'row-icon '+['violet','blue','mint'][i]}><BookOpen size={19}/></span><span className="row-title"><strong>{x.name}</strong><small>{t('Grammar lesson')} · {x.level}</small></span><ChevronRight size={18}/></button>)}
  </section><section className="panel activity-panel"><div className="section-heading"><h2>{t('Your learning activity')}</h2><button className="link-button" onClick={()=>go('progress')}>{t('View all')} <ChevronRight size={15}/></button></div><ActivityChart records={records}/></section></div>
  {assigned.length>0&&<section className="panel history"><h2>{t('Assignments')}</h2>{assigned.map(a=><button className="lesson-row" key={a.id} onClick={()=>{const x=catalog.topics.find((x:any)=>x.name===a.topic);if(x)go('grammar/'+x.id);}}><span className="row-icon violet"><ClipboardList size={18}/></span><span className="row-title"><strong>{a.topic}</strong><small>{a.message}</small></span><ChevronRight size={16}/></button>)}</section>}
 </>;
}
function ActivityChart({records}:{records:RecordItem[]}) {
 const {t,lang}=useApp();
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {label:d.toLocaleDateString(lang==='kk'?'kk-KZ':lang==='ru'?'ru-RU':'en',{weekday:'short'}),n:records.filter(r=>new Date(r.created).toDateString()===d.toDateString()).reduce((a,r)=>a+r.minutes,0)};});
 const max=Math.max(15,...days.map(d=>d.n));
 return <div className="chart"><div className="chart-bars">{days.map((d,i)=><div className="chart-col" key={i}><span className={'bar '+(i===6?'bar-today':'')} style={{height:Math.max(3,d.n/max*100)+'%'}} title={d.n+' min'}/></div>)}</div><div className="chart-labels">{days.map((d,i)=><span key={i}>{d.label}</span>)}</div></div>;
}
function GrammarLibrary() {
 const {catalog,go,t,records}=useApp();const [filter,setFilter]=useState('');
 return <><PageTitle title={t('Grammar')} subtitle={t('Explore structured lessons and practice at your own pace.')}/><div className="filter-input"><Search size={18}/><input placeholder={t('Search English topics...')} value={filter} onChange={e=>setFilter(e.target.value)}/></div>
  <div className="library-grid">{catalog.topics.filter((x:any)=>x.name.toLowerCase().includes(filter.toLowerCase())).map((x:any)=>{const r=records.find((r:RecordItem)=>r.topic===x.name);return <button className="library-card" key={x.id} onClick={()=>go('grammar/'+x.id)}><span className="row-icon violet"><BookOpen size={22}/></span><span className="level-chip">{x.level}</span><h3>{x.name}</h3><p>{x.definition}</p><span className="card-footer">{r?(r.score>=80?t('Completed'):t('Needs practice')):t('Start lesson')} <ArrowRight size={16}/></span></button>})}</div>
 </>;
}
function PageTitle({title,subtitle}:{title:string,subtitle?:string}) {const {t}=useApp();return <div className="page-heading"><div className="overline">{t('BEYIM AI LEARNING STUDIO')}</div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>;}
function Questions({questions,submit,label}:{questions:any[],submit:(a:string[])=>Promise<any>,label:string}) {
 const {t}=useApp();
 const [answers,setAnswers]=useState<string[]>(()=>questions.map(()=>'')),[result,setResult]=useState<any>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const set=(i:number,v:string)=>setAnswers(a=>a.map((x,j)=>j===i?v:x));
 async function run(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');try{setResult(await submit(answers));}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return <><form className="questions" onSubmit={run}>{questions.map((q,i)=><div className="question-card" key={i}><div className="question-title"><span>{i+1}</span><strong>{q.prompt}</strong></div>
   {q.type==='choice'?<div className="options">{q.options.map((o:string,j:number)=><label key={j} className={answers[i]===o?'chosen':''}><input type="radio" name={'question'+i} checked={answers[i]===o} onChange={()=>set(i,o)} required disabled={!!result}/>{o}</label>)}</div>
   :q.type==='match'?<MatchInput pairs={q.pairs} options={q.options} disabled={!!result} onChange={v=>set(i,v)}/>
   :q.type==='order'?<div><div className="word-bank">{q.options.map((o:string,j:number)=><button type="button" key={j} disabled={!!result} onClick={()=>set(i,(answers[i]+' '+o).trim())}>{o}</button>)}</div><input value={answers[i]} onChange={e=>set(i,e.target.value)} placeholder={t('Choose words or type the sentence')} required disabled={!!result}/></div>
   :<input value={answers[i]} onChange={e=>set(i,e.target.value)} placeholder={t('Your response')} required disabled={!!result}/>}
   {result?.results?.[i]&&<div className={'answer-feedback '+(result.results[i].correct?'correct':'incorrect')}>{result.results[i].correct?<><CheckCircle2 size={16}/> {t('Correct')}</>:<><AlertCircle size={16}/> {result.results[i].answer} · {result.results[i].rule}</>}</div>}
  </div>)}
  {error&&<div className="error">{error}</div>}
  {!result&&<button className="primary" disabled={busy||answers.some(a=>!a.trim())}>{busy?'Checking...':t(label)} <ArrowRight size={17}/></button>}
 </form>
 {result&&<div className="result-banner"><span className="stat-icon violet"><Target size={22}/></span><div><strong>{result.score}% · {t('Score')}</strong><p>{t(result.completed?'Topic completed.':result.score>=80?'Strong understanding. Keep going.':'Review the explanations and practice the rules again.')}</p>{result.weak?.map((r:string)=><p key={r}>{r}</p>)}</div></div>}
 </>;
}
function MatchInput({pairs,options,disabled,onChange}:{pairs:string[],options:string[],disabled:boolean,onChange:(v:string)=>void}) {
 const [values,setValues]=useState<string[]>(pairs.map(()=>''));
 const {t}=useApp();
 return <div className="match-list">{pairs.map((p,j)=><label key={j}><span>{p}</span><select value={values[j]} disabled={disabled} onChange={e=>{const v=values.map((x,i)=>i===j?e.target.value:x);setValues(v);onChange(v.every(Boolean)?JSON.stringify(v):'');}}><option value="">{t('Choose a match')}</option>{options.map(o=><option key={o}>{o}</option>)}</select></label>)}</div>;
}
function Placement() {
 const {api,t,go,user,setUser,refresh}=useApp();const [questions,setQuestions]=useState<any[]>([]),[level,setLevel]=useState(''),[error,setError]=useState('');
 useEffect(()=>{api('/placement').then(d=>setQuestions(d.questions)).catch(e=>setError(e.message));},[]);
 return <><button className="back-link" onClick={()=>go('home')}><ArrowLeft size={16}/> {t('Home')}</button><PageTitle title={t('Grammar level check')} subtitle={t('Answer ten questions to estimate your grammar level.')}/>{error&&<div className="error">{error}</div>}
  {level&&<div className="result-banner"><GraduationCap size={22}/> {t('Estimated grammar level')}: <strong>{level}</strong></div>}
  {questions.length>0&&<Questions questions={questions} label="Submit answers" submit={async answers=>{const d=await api('/placement',{answers});setLevel(d.level);setUser({...user,level:d.level});await refresh();return d;}}/>}
 </>;
}
function GrammarLesson({id}:{id:string}) {
 const {api,t,go,refresh,notify,lang,records,catalog}=useApp();
 const name=catalog.topics.find((x:any)=>x.id===id)?.name;
 const initialRound=Math.max(-1,...records.filter((r:RecordItem)=>r.topic===name&&Number.isInteger(r.details?.round)).map((r:RecordItem)=>r.details.round))+1;
 const [data,setData]=useState<any>(null),[stage,setStage]=useState(0),[round,setRound]=useState(initialRound),[error,setError]=useState(''),[showKk,setShowKk]=useState(lang==='kk'),[outcome,setOutcome]=useState<any>(null);
 useEffect(()=>{setData(null);setError('');api('/grammar/'+id+'?round='+round+'&check='+(stage===2?1:0)).then(setData).catch(e=>setError(e.message));},[id,round,stage]);
 if(error)return <div className="error">{error}</div>;if(!data)return <div className="empty">{t('Loading...')}</div>;
 const x=data.topic;
 async function submit(answers:string[]){const r=await api('/grammar/'+id+'?round='+round+'&check='+(stage===2?1:0),{answers});setOutcome(r);await refresh();notify(t('Progress saved'));return r;}
 return <><button className="back-link" onClick={()=>go('grammar')}><ArrowLeft size={16}/> {t('Grammar')}</button>
  <PageTitle title={x.name} subtitle={x.level+' · '+t('Grammar lesson')}/>
  <div className="step-tabs">{['Theory','Practice','Understanding check'].map((s,i)=><button className={stage===i?'selected':''} key={s} onClick={()=>{setOutcome(null);setStage(i);}}><span>{i+1}</span>{t(s)}</button>)}</div>
  {stage===0?<section className="panel theory"><div className="section-heading"><h2>{t('Theory')}</h2><button className="secondary" onClick={()=>setShowKk(!showKk)}>{showKk?'English':'Қазақша'}</button></div>
   <p>{showKk?x.kk:x.definition}</p><h3>{t('Sentence structure')}</h3><div className="formula">{x.structure}</div><div className="formula">{x.question}</div>
   <h3>{t('Examples')}</h3><div className="example-list">{x.examples.map((ex:string[],i:number)=><div key={i}><span>+</span><p>{ex[0]}</p><span>−</span><p>{ex[1]}</p><span>?</span><p>{ex[2]}</p></div>)}</div>
   <h3>{t('Common mistake')}</h3><p><del>{x.wrong}</del> <Check size={16}/> <strong>{x.correct}</strong></p><p className="muted">{showKk?x.ruleKk:x.rule}</p>
   <div className="compare"><strong>{t('Compare')}</strong><p>{showKk?'Жоғарыдағы құрылымдар арқылы болымды, болымсыз және сұраулы сөйлемдерді салыстырыңыз.':x.name==='Present Simple'?'Present Simple describes habits. Present Continuous describes actions happening now.':x.name==='Past Simple'?'Past Simple describes a finished time. Present Perfect connects a past action to now.':x.name==='Present Perfect'?'Present Perfect connects the past to now. Past Simple usually names a finished past time.':'Use the structure above to compare positive, negative and question forms.'}</p></div>
   <button className="primary" onClick={()=>setStage(1)}>{t('Start practice')} <ArrowRight size={16}/></button>
  </section>:<><Questions key={stage+'-'+round} questions={data.questions} submit={submit} label="Submit answers"/>
   <div className="action-row"><button className="secondary" onClick={()=>{setOutcome(null);setRound(r=>r+1);}}><RotateCcw size={16}/> {t('New practice set')}</button>
   {stage===1?<button className="primary" disabled={!outcome} onClick={()=>{setOutcome(null);setStage(2);setRound(r=>r+1);}}>{t('Understanding check')} <ArrowRight size={16}/></button>:outcome?.completed?<button className="primary" onClick={()=>go('grammar/'+outcome.recommendationId)}>{t('Next step')} · {outcome.recommendation} <ArrowRight size={16}/></button>:<button className="primary" onClick={()=>{setOutcome(null);setStage(1);setRound(r=>r+1);}}>{t('Practice')} <ArrowRight size={16}/></button>}</div></>}
 </>;
}
function SkillLibrary({skill}:{skill:string}) {
 const {catalog,t,go}=useApp();const [level,setLevel]=useState('All');
 const items=catalog.skills[skill]||[];
 return <><PageTitle title={t(skill[0].toUpperCase()+skill.slice(1))} subtitle={t('Choose a lesson that matches your level.')}/>
  <div className="filter-bar"><Filter size={17}/>{['All','A1','A2','B1','B2','C1'].map(l=><button className={level===l?'selected':''} key={l} onClick={()=>setLevel(l)}>{l}</button>)}</div>
  <div className="library-grid">{items.filter((x:any)=>level==='All'||x.level===level).map((x:any)=><button className="library-card" key={x.id} onClick={()=>go(skill+'/'+x.id)}><span className="row-icon blue">{React.createElement(icons[skill[0].toUpperCase()+skill.slice(1)],{size:22})}</span><span className="level-chip">{x.level}</span><h3>{x.title}</h3><p>{x.topic}</p><span className="card-footer">{t('Start lesson')} <ArrowRight size={16}/></span></button>)}</div>
 </>;
}
function SkillLesson({skill,id}:{skill:string,id:string}) {
 const {api,t,go,refresh,notify}=useApp();
 const [data,setData]=useState<any>(null),[error,setError]=useState(''),[text,setText]=useState(''),[result,setResult]=useState<any>(null),[busy,setBusy]=useState(false),[transcript,setTranscript]=useState(false),[listening,setListening]=useState(false),[turns,setTurns]=useState<{question:string,answer:string}[]>([]),[question,setQuestion]=useState(''),[video,setVideo]=useState(false);
 const recognizer=React.useRef<any>(null);
 useEffect(()=>{api('/skill/'+skill+'/'+id).then(setData).catch(e=>setError(e.message));return()=>recognizer.current?.stop();},[skill,id]);
 if(error&&!data)return <div className="error">{error}</div>;if(!data)return <div className="empty">{t('Loading...')}</div>;
 const lesson=data.lesson;
 async function submitText(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');try{const response=skill==='speaking'?[...turns.map(v=>v.answer),text].join(' '):text;setResult(await api('/skill/'+skill+'/'+id,{text:response}));await refresh();notify('Progress saved');}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 async function nextQuestion(){if(!text.trim())return;setBusy(true);try{const q=question||lesson.content;const d=await api('/speaking/turn',{question:q,answer:text});setTurns(v=>[...v,{question:q,answer:text}]);setQuestion(d.question);setText('');setError('');}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 function startMic(){
  const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){setError('Speech recognition is unavailable in this browser. You can type your response instead.');return;}
  const r=new SR();recognizer.current=r;r.lang='en-US';r.interimResults=false;
  r.onresult=(e:any)=>setText(v=>(v+' '+e.results[0][0].transcript).trim());
  r.onerror=(e:any)=>{setError('Microphone: '+e.error+'. You can type your response instead.');setListening(false);};
  r.onend=()=>setListening(false);
  try{r.start();setListening(true);setError('');}catch{setError('Unable to start microphone.');}
 }
 function speak(s:string){if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='en-US';speechSynthesis.speak(u);}}
 return <><button className="back-link" onClick={()=>go(skill)}><ArrowLeft size={16}/> {t(skill[0].toUpperCase()+skill.slice(1))}</button><PageTitle title={lesson.title} subtitle={lesson.level+' · '+lesson.topic}/>
  {skill==='reading'&&<section className="panel theory"><h2>{t('Reading passage')}</h2><p className="reading-text">{lesson.content}</p><h3>{t('Key vocabulary')}</h3><div className="vocab">{String(lesson.vocabulary||'').split('|').filter(Boolean).map((w:string)=><span key={w}>{w}</span>)}</div></section>}
  {skill==='listening'&&<section className="panel theory"><h2>{t('Listen to the passage')}</h2>{video?<video controls preload="metadata" src={'/video/listening-'+id+'.mp4'}/>:<audio controls preload="metadata" src={'/audio/listening-'+id+'.wav'}/>}<div className="action-row"><button className="secondary" onClick={()=>setVideo(!video)}>{video?<Volume2 size={16}/>:<Play size={16}/>} {t(video?'Audio lesson':'Video lesson')}</button><button className="secondary" onClick={()=>setTranscript(!transcript)}>{t(transcript?'Hide transcript':'Show transcript')}</button></div>{transcript&&<p>{lesson.content}</p>}</section>}
  {['reading','listening'].includes(skill)?<Questions questions={data.questions} label="Submit answers" submit={async a=>{const r=await api('/skill/'+skill+'/'+id,{answers:a});await refresh();notify('Progress saved');return r;}}/>:
   <section className="panel theory"><h2>{t(skill==='speaking'?'Speaking tutor':'Writing task')}</h2><p>{lesson.content}</p>
    {skill==='speaking'&&<>{turns.map((v,i)=><div className="compare" key={i}><strong>{v.question}</strong><p>{v.answer}</p></div>)}{question&&<p className="formula">{question}</p>}<button className="secondary" onClick={()=>speak(question||lesson.content)}><Volume2 size={16}/> {t('Read question')}</button><p className="muted">{t('Microphone recognition may be processed by your browser’s speech service. Feedback uses the transcript.')}</p></>}
    <form onSubmit={submitText}><label className="field-label">{t('Your response')}<textarea value={text} onChange={e=>setText(e.target.value)} placeholder={skill==='writing'?'Write your response here...':'Speak or type your answer...'} minLength={10} maxLength={12000} required rows={skill==='writing'?10:5}/></label>
     <div className="action-row">{skill==='speaking'&&<><button type="button" className="secondary" onClick={()=>listening?recognizer.current?.stop():startMic()}>{listening?<MicOff size={17}/>:<Mic size={17}/>} {t(listening?'Stop recording':'Use microphone')}</button><button type="button" className="secondary" disabled={busy||!text.trim()} onClick={nextQuestion}>{t('Follow-up question')}</button></>}<button className="primary" disabled={busy}>{busy?'Evaluating...':t('Submit')} <ArrowRight size={16}/></button></div>
    </form>{error&&<div className="error">{error}</div>}
    {result&&<div className="evaluation"><h3>{t('Feedback')} · {result.score}%</h3><small>{result.mode}</small><p>{result.feedback}</p><div className="criteria">{Object.entries(result.criteria||{}).map(([k,v])=><span key={k}>{k} <strong>{String(v)}%</strong></span>)}</div>{result.corrections?.map((c:string,i:number)=><p key={i}>{c}</p>)}</div>}
   </section>}
 </>;
}
function ProgressContent({records,weekly=false}:{records:RecordItem[],weekly?:boolean}) {
 const {t,lang}=useApp();const [expanded,setExpanded]=useState<number|null>(null);
 const cutoff=Date.now()-7*86400000,rs=weekly?records.filter(r=>new Date(r.created).getTime()>=cutoff):records;
 const kinds=['grammar','listening','reading','speaking','writing'];
 return <>
  <div className="summary-grid">{[
   [BookMarked,t('Lessons completed'),new Set(rs.filter(r=>r.score>=80).map(r=>r.topic)).size],
   [Target,t('Average score'),rs.length?avg(rs)+'%':'—'],
   [Clock,'Learning time',rs.reduce((n,r)=>n+r.minutes,0)+' min']
  ].map(([I,label,value]:any)=><div className="stat-card" key={label}><span className="stat-icon violet"><I size={21}/></span><div><span className="stat-label">{label}</span><strong>{value}</strong></div></div>)}</div>
  <div className="dashboard-lower"><section className="panel"><h2>{t('Your learning activity')}</h2><ActivityChart records={rs}/></section>
   <section className="panel"><h2>Performance by skill</h2><div className="skill-progress">{kinds.map(k=>{const group=rs.filter(r=>r.kind===k||(k==='grammar'&&r.kind==='assessment'));return <div key={k}><div><span>{t(k[0].toUpperCase()+k.slice(1))}</span><strong>{group.length?avg(group)+'%':'—'}</strong></div><div className="progress-track"><i style={{width:avg(group)+'%'}}/></div></div>})}</div></section></div>
  <section className="panel history"><h2>{t('Learning history')}</h2>{rs.length?rs.map(r=><div className="history-item" key={r.id}><button className="history-row" onClick={()=>setExpanded(expanded===r.id?null:r.id)}><span className="row-icon violet"><FileText size={18}/></span><span className="row-title"><strong>{r.topic}</strong><small>{r.kind} · {dateText(r.created,lang)}</small></span><span className={'score-chip '+(r.score>=80?'good':'review')}>{r.score}%</span><ChevronDown size={16}/></button>
   {expanded===r.id&&<div className="history-details">{r.details?.text&&<p>{r.details.text}</p>}{r.details?.feedback&&<p>{r.details.feedback}</p>}{r.details?.results?.filter((x:any)=>!x.correct).map((x:any,i:number)=><p key={i}><strong>{x.answer}</strong> · {x.rule}</p>)}{r.details?.demo&&<p>Sample learning activity</p>}</div>}</div>):<div className="empty">{t('No activity yet')}</div>}</section>
 </>;
}
function ProgressPage(){const {records,t}=useApp();return <><PageTitle title={t('My Progress')} subtitle="Track your learning activity and understanding."/><ProgressContent records={records}/></>;}
function TopicReport({records}:{records:RecordItem[]}) {
 const {catalog,t}=useApp();
 return <section className="panel history"><h2>{t('Topic understanding')}</h2><div className="skill-progress">{catalog.topics.map((x:any)=>{
  const r=records.find(p=>p.topic===x.name&&(p.kind==='assessment'||p.kind==='grammar'));
  return <div key={x.id}><div><span>{x.name}</span><strong>{r?r.score+'%':t('Not studied')}</strong></div><div className="progress-track"><i style={{width:(r?.score||0)+'%'}}/></div></div>;
 })}</div></section>;
}
function ParentInsights({records,name}:{records:RecordItem[],name:string}) {
 const {t,api}=useApp();const [report,setReport]=useState<any>(null);
 useEffect(()=>{setReport(null);if(records[0]?.student_id)api('/report?student='+records[0].student_id).then(setReport).catch(()=>{});},[records]);
 const latest=records.filter((r,i,a)=>a.findIndex(x=>x.topic===r.topic)===i);
 const strong=latest.filter(r=>r.score>=80).sort((a,b)=>b.score-a.score)[0];
 const weak=latest.filter(r=>r.score<80).sort((a,b)=>a.score-b.score)[0];
 const rule=weak?.details?.results?.find((r:any)=>!r.correct)?.rule;
 return <section className="panel history"><h2>{t('Recommendations')}</h2><div className="compare">
  {records.length?<>{report?<><p>{report.feedback}</p><p>{report.recommendation}</p><small>{report.mode}</small></>:<><p>{strong?name+' is showing strong understanding in '+strong.topic+' ('+strong.score+'%).':'There is not enough evidence of a strong topic yet.'}</p>
   <p>{weak?'Additional practice is recommended for '+weak.topic+' ('+weak.score+'%).':'Continue with a new topic at the current level.'}</p>{rule&&<p>{rule}</p>}</>}</>:<p>{t('No activity yet')}</p>}
 </div></section>;
}
function Profile({settings}:{settings:boolean}) {
 const {user,t,lang,changeLang,api,setUser,notify,logout}=useApp();
 const [level,setLevel]=useState(user.level),[language,setLanguage]=useState<Lang>(lang);
 async function save(e:React.FormEvent){e.preventDefault();try{const d=await api('/settings',{language,level});setUser(d.user);await changeLang(language);notify('Settings saved');}catch(e:any){notify(e.message);}}
 return <><PageTitle title={t(settings?'Settings':'Profile')} subtitle="Manage your account and preferences."/><section className="panel profile-panel"><div className="profile-identity"><span className="avatar avatar-lg">{initials(user.name)}</span><div><h2>{user.name}</h2><p>{user.email} · {t(user.role[0].toUpperCase()+user.role.slice(1))}</p></div></div>
  {user.role==='student'&&<div className="compare"><strong>{t('Student code')}</strong><p className="link-code">{user.linkCode}</p><small>Share this code with a parent or teacher to link their account.</small></div>}
  <form onSubmit={save}><label className="field-label">{t('Language')}<select value={language} onChange={e=>setLanguage(e.target.value as Lang)}><option value="en">English</option><option value="kk">Қазақша</option><option value="ru">Русский</option></select></label>
   {user.role==='student'&&<label className="field-label">{t('English level')}<select value={level} onChange={e=>setLevel(e.target.value)}>{['A1','A2','B1','B2','C1'].map(l=><option key={l}>{l}</option>)}</select></label>}
   <div className="action-row"><button className="primary">{t('Save changes')}</button><button type="button" className="secondary" onClick={logout}><LogOut size={16}/> {t('Sign out')}</button></div></form>
 </section></>;
}
function Supervisor({section,id}:{section:string,id?:string}) {
 const {user,people,setUser,api,t,go,refresh,notify,catalog}=useApp();
 const [selected,setSelected]=useState<number>(Number(id)||people[0]?.id||0),[rs,setRs]=useState<RecordItem[]>([]),[err,setErr]=useState(''),[code,setCode]=useState(''),[filter,setFilter]=useState(''),[sort,setSort]=useState('name'),[action,setAction]=useState('assignment'),[topic,setTopic]=useState('Present Simple'),[message,setMessage]=useState(''),[assign,setAssign]=useState<any[]>([]),[all,setAll]=useState<Record<number,RecordItem[]>>({}),[feedback,setFeedback]=useState<any[]>([]);
 useEffect(()=>{if(!selected&&people[0])setSelected(people[0].id);},[people,selected]);
 useEffect(()=>{if(selected){api('/progress?student='+selected).then(d=>setRs(d.records)).catch(e=>setErr(e.message));api('/assignments?student='+selected).then(d=>setFeedback(d.feedback||[])).catch(e=>setErr(e.message));}},[selected]);
 useEffect(()=>{Promise.all(people.map(async p=>[p.id,(await api('/progress?student='+p.id)).records] as const)).then(v=>setAll(Object.fromEntries(v))).catch(e=>setErr(e.message));},[people]);
 useEffect(()=>{if(section==='assignments'||section==='reports')api('/assignments').then(d=>setAssign(d.assignments||[])).catch(e=>setErr(e.message));},[section]);
 useEffect(()=>{const timer=window.setInterval(()=>{if(selected)api('/progress?student='+selected).then(d=>setRs(d.records)).catch(()=>{});},30000);return()=>clearInterval(timer);},[selected]);
 const student=people.find(p=>p.id===selected);
 async function link(e:React.FormEvent){e.preventDefault();try{await api('/link',{code});setCode('');await refresh();notify('Student linked');}catch(e:any){setErr(e.message);}}
 async function send(e:React.FormEvent){e.preventDefault();try{await api(action==='assignment'?'/assignments':'/feedback',{student:selected,topic,message});setMessage('');notify('Sent successfully');const d=await api('/assignments');setAssign(d.assignments||[]);}catch(e:any){setErr(e.message);}}
 const title=routeNames[section]||'Dashboard';
 const linkForm=<form className="link-form" onSubmit={link}><label className="field-label">{t('Student code')}<input value={code} onChange={e=>setCode(e.target.value)} required placeholder="Code from student profile"/></label><button className="secondary"><Link2 size={16}/> {t('Link a student')}</button></form>;
 const picker=<div className="student-picker"><label>{t('Student')} <select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>;
 const weak=rs.filter((r,i,a)=>a.findIndex(x=>x.topic===r.topic)===i&&r.score<80).sort((a,b)=>a.score-b.score)[0];
 return <><PageTitle title={t(title)} subtitle={user.role==='parent'?'Stay connected to your child’s learning journey.':'Monitor learning and support your students.'}/>
  {err&&<div className="error">{err}</div>}
  {!people.length?<section className="panel"><div className="empty">Link a student to view learning reports.</div>{linkForm}</section>:<>
   {section==='dashboard'&&user.role==='teacher'&&<div className="stats-grid">{[
    [Users,'Total students',people.length],[Activity,'Active this week',people.filter(p=>(all[p.id]||[]).some(r=>Date.now()-new Date(r.created).getTime()<7*86400000)).length],
    [Target,'Needs support',people.filter(p=>(all[p.id]||[]).length&&avg(all[p.id])<80).length],[BarChart3,'Class average',avg(Object.values(all).flat())+'%']
   ].map(([I,label,v]:any)=><div className="stat-card" key={label}><span className="stat-icon violet"><I size={21}/></span><div><span className="stat-label">{label}</span><strong>{v}</strong></div></div>)}</div>}
   {section==='analytics'&&<div className="dashboard-lower"><section className="panel"><h2>{t('Your learning activity')}</h2><ActivityChart records={Object.values(all).flat()}/></section>
    <section className="panel"><h2>{t('Performance by skill')}</h2><div className="skill-progress">{['grammar','listening','reading','speaking','writing'].map(k=>{const group=Object.values(all).flat().filter(r=>r.kind===k||(k==='grammar'&&r.kind==='assessment'));return <div key={k}><div><span>{t(k[0].toUpperCase()+k.slice(1))}</span><strong>{group.length?avg(group)+'%':'—'}</strong></div><div className="progress-track"><i style={{width:avg(group)+'%'}}/></div></div>})}</div></section></div>}
   {(section==='students'||(section==='dashboard'&&user.role==='teacher')||section==='analytics')&&<section className="panel"><div className="section-heading"><h2>{t('My Students')}</h2></div>
    <div className="filter-bar"><Search size={16}/><input placeholder="Filter students" value={filter} onChange={e=>setFilter(e.target.value)}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Name</option><option value="score">Score</option></select></div>
    {people.filter(p=>p.name.toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):avg(all[b.id]||[])-avg(all[a.id]||[])).map(p=><button className="lesson-row" key={p.id} onClick={()=>go('student/'+p.id)}><span className="avatar">{initials(p.name)}</span><span className="row-title"><strong>{p.name}</strong><small>{p.level} · {avg(all[p.id]||[])}%</small></span><ChevronRight size={18}/></button>)}
    {section==='students'&&!user.demo&&linkForm}</section>}
   {['child-progress','weekly','recommendations','student'].includes(section)||(section==='dashboard'&&user.role==='parent')||section==='reports'?<>
    {picker}
   {section==='recommendations'?<ParentInsights records={rs} name={student?.name||''}/>:
     <ProgressContent records={rs} weekly={section==='weekly'||section==='reports'}/>}
    {section==='dashboard'&&user.role==='parent'&&<ParentInsights records={rs} name={student?.name||''}/>}
    {['child-progress','student','weekly'].includes(section)||(section==='dashboard'&&user.role==='parent')?<TopicReport records={rs}/>:null}
    {feedback.length>0&&<section className="panel history"><h2>{t('Feedback')}</h2>{feedback.map(f=><div className="history-details" key={f.id}><strong>{f.sender}</strong><p>{f.message}</p></div>)}</section>}
    {section==='reports'&&<button className="secondary" onClick={()=>window.print()}>Print report</button>}
    {section==='student'&&user.role==='teacher'&&<section className="panel"><h2>Support this student</h2><form onSubmit={send}><div className="step-tabs">{['assignment','feedback'].map(a=><button type="button" className={action===a?'selected':''} key={a} onClick={()=>setAction(a)}>{a==='assignment'?t('Assign lesson'):t('Send feedback')}</button>)}</div>
      {action==='assignment'&&<label className="field-label">{t('Topic')}<select value={topic} onChange={e=>setTopic(e.target.value)}>{catalog.topics.map((x:any)=><option key={x.id}>{x.name}</option>)}</select></label>}
      <label className="field-label">{t('Message')}<textarea required value={message} onChange={e=>setMessage(e.target.value)} rows={3}/></label><button className="primary">{t('Send')} <Send size={16}/></button></form></section>}
   </>:null}
   {section==='assignments'&&<section className="panel"><h2>{t('Assignments')}</h2><form onSubmit={e=>{setAction('assignment');send(e);}}>{picker}
    <label className="field-label">{t('Topic')}<select value={topic} onChange={e=>setTopic(e.target.value)}>{catalog.topics.map((x:any)=><option key={x.id}>{x.name}</option>)}</select></label>
    <label className="field-label">{t('Message')}<textarea required value={message} onChange={e=>setMessage(e.target.value)}/></label><button className="primary">{t('Assign lesson')}</button></form>
    {assign.length?assign.map(a=><div className="history-details" key={a.id}><strong>{a.topic}</strong><p>{a.message}</p></div>):<div className="empty">No assignments yet.</div>}</section>}
  </>}
 </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
