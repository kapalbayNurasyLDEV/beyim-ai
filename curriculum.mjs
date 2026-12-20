// Each example supplies affirmative, negative and interrogative forms.
const rows = [
  ['Present Simple','A1','Use it for habits, routines and general facts.','Күнделікті әдеттер мен жалпы фактілерді білдіреді.','Subject + base verb (s/es)','Do/Does + subject + base verb?','Use -s with he, she and it. After does, use the base verb.','He go to school.','He goes to school.','She reads every evening.','She does not read every evening.','Does she read every evening?','They play tennis on Sundays.','They do not play tennis on Sundays.','Do they play tennis on Sundays?'],
  ['Present Continuous','A1','Use it for actions happening now or around the present.','Қазір болып жатқан әрекеттерді білдіреді.','Subject + am/is/are + verb-ing','Am/Is/Are + subject + verb-ing?','Include the auxiliary be before the -ing form.','She reading now.','She is reading now.','She is reading now.','She is not reading now.','Is she reading now?','They are cooking dinner.','They are not cooking dinner.','Are they cooking dinner?'],
  ['Past Simple','A2','Use it for finished actions in the past.','Өткен шақта аяқталған әрекеттерді білдіреді.','Subject + past verb','Did + subject + base verb?','After did, use the base verb. Learn irregular past forms.','She did went home.','She did go home.','She went home yesterday.','She did not go home yesterday.','Did she go home yesterday?','They visited the museum.','They did not visit the museum.','Did they visit the museum?'],
  ['Past Continuous','A2','Use it for actions in progress at a past time.','Өткен уақыттағы жалғасып жатқан әрекетті білдіреді.','Subject + was/were + verb-ing','Was/Were + subject + verb-ing?','Use were with they and we.','They was playing.','They were playing.','She was studying at six.','She was not studying at six.','Was she studying at six?','They were playing outside.','They were not playing outside.','Were they playing outside?'],
  ['Present Perfect','B1','Use it for past experiences or actions connected to now.','Қазіргі уақытпен байланысты өткен әрекеттерді білдіреді.','Subject + have/has + past participle','Have/Has + subject + past participle?','Use the past participle after have or has.','She has went home.','She has gone home.','She has finished her homework.','She has not finished her homework.','Has she finished her homework?','They have visited London.','They have not visited London.','Have they visited London?'],
  ['Past Perfect','B1','Use it for an action completed before another past event.','Өткен шақтағы басқа әрекеттен бұрын аяқталған істі білдіреді.','Subject + had + past participle','Had + subject + past participle?','Had stays the same for every subject.','She had ate lunch.','She had eaten lunch.','She had finished lunch.','She had not finished lunch.','Had she finished lunch?','They had left the station.','They had not left the station.','Had they left the station?'],
  ['Future Forms','A2','Use will for predictions and spontaneous decisions.','Will болашақ болжамдар мен шешімдер үшін қолданылады.','Subject + will + base verb','Will + subject + base verb?','Use the base form after will.','She will goes home.','She will go home.','She will call tomorrow.','She will not call tomorrow.','Will she call tomorrow?','They will travel soon.','They will not travel soon.','Will they travel soon?'],
  ['Passive Voice','B1','Use the passive when the action or result is most important.','Ырықсыз етісте әрекетке немесе нәтижеге назар аударылады.','Subject + be + past participle','Be + subject + past participle?','Use a form of be and the past participle.','The book is write in English.','The book is written in English.','The room is cleaned daily.','The room is not cleaned daily.','Is the room cleaned daily?','The letters are sent on Monday.','The letters are not sent on Monday.','Are the letters sent on Monday?'],
  ['Reported Speech','B2','Use reported speech to tell someone what another person said.','Төлеу сөз біреудің айтқанын жеткізеді.','Subject + said that + clause','Did + subject + say that + clause?','Adjust pronouns and tense when the context requires it.','She said that I was tired. (She meant herself.)','She said that she was tired.','She said that she was tired.','She did not say that she was tired.','Did she say that she was tired?','They said that they were ready.','They did not say that they were ready.','Did they say that they were ready?'],
  ['Modal Verbs','A2','Use modals to express ability, permission and possibility.','Модаль етістіктер қабілет, рұқсат пен ықтималдықты білдіреді.','Subject + modal + base verb','Modal + subject + base verb?','Do not add to or -s after can.','She can to swim.','She can swim.','She can speak English.','She cannot speak English.','Can she speak English?','They can help today.','They cannot help today.','Can they help today?'],
  ['Conditionals','B2','The first conditional describes a possible future and its result.','Бірінші шартты сөйлем болашақтағы ықтимал жағдайды білдіреді.','If + present simple, subject + will + verb','Will + subject + verb if + present clause?','Use present simple in the if clause.','If it will rain, we will stay.','If it rains, we will stay.','If it rains, we will stay home.','If it rains, we will not go outside.','Will we stay home if it rains?','If she studies, she will improve.','If she studies, she will not fail.','Will she improve if she studies?'],
  ['Articles','A1','Use a or an for a nonspecific singular countable noun, and the for a specific one.','A/an белгісіз жекеше затқа, the нақты затқа қолданылады.','a/an/the + noun','Is/Are + subject + noun phrase?','Choose a or an by sound.','She is a engineer.','She is an engineer.','She is an engineer.','She is not an engineer.','Is she an engineer?','They have a dog.','They do not have a dog.','Do they have a dog?'],
  ['Prepositions','A2','Prepositions show relationships of place, time or movement.','Предлогтар орын, уақыт және қозғалыс байланысын көрсетеді.','Subject + verb + preposition + noun','Auxiliary + subject + verb + preposition?','Use at for a specific time.','The meeting is in six.','The meeting is at six.','The meeting is at six.','The meeting is not at six.','Is the meeting at six?','They live in the city.','They do not live in the city.','Do they live in the city?'],
  ['Relative Clauses','B2','Relative clauses add information about a noun.','Қатыстық сөйлем зат есім туралы қосымша ақпарат береді.','Noun + who/which/that + clause','Is + noun + relative clause?','Use who for people and which for things.','The person which called is here.','The person who called is here.','The student who won is here.','The student who won is not here.','Is the student who won here?','The book that we read is new.','The book that we read is not new.','Is the book that we read new?'],
  ['Phrasal Verbs','B1','A phrasal verb combines a verb and a particle to create a meaning.','Фразалық етістік етістік пен бөлшектен құралады.','Subject + verb + particle','Do/Does + subject + verb + particle?','Some phrasal verbs separate around a pronoun.','Turn off it.','Turn it off.','She turns off the light.','She does not turn off the light.','Does she turn off the light?','They look after the dog.','They do not look after the dog.','Do they look after the dog?']
];
const rulesKk=[
 'He, she, it үшін етістікке -s/-es жалғанады. Does сөзінен кейін негізгі форма қолданылады.',
 'Етістікке -ing жалғап, алдында am, is немесе are қолданыңыз.',
 'Did сөзінен кейін етістіктің негізгі формасын қолданыңыз. Бұрыс етістіктердің өткен шақ формаларын үйреніңіз.',
 'They және we сөздерімен were қолданылады.',
 'Have немесе has сөзінен кейін етістіктің үшінші формасы қолданылады.',
 'Had барлық бастауыштармен бірдей қолданылады.',
 'Will сөзінен кейін етістіктің негізгі формасын қолданыңыз.',
 'Be етістігінің тиісті формасын және негізгі етістіктің үшінші формасын қолданыңыз.',
 'Мәнмәтінге қарай есімдіктер мен шақты өзгертіңіз.',
 'Can сөзінен кейін to немесе -s қолданылмайды.',
 'If бағыныңқы сөйлемінде Present Simple қолданылады.',
 'A немесе an таңдау келесі сөздің дыбысына байланысты.',
 'Нақты уақытты көрсету үшін at қолданылады.',
 'Адамдар үшін who, заттар үшін which қолданылады.',
 'Кейбір фразалық етістіктерде есімдік етістік пен бөлшектің арасында тұрады.'
];
export const topics = rows.map((r,i)=>({id:String(i+1),name:r[0],level:r[1],definition:r[2],kk:r[3],structure:r[4],question:r[5],rule:r[6],ruleKk:rulesKk[i],wrong:r[7],correct:r[8],examples:[r.slice(9,12),r.slice(12,15)]}));
export const normalize = s => String(s??'').toLowerCase().trim()
  .replace(/’/g,"'").replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not')
  .replace(/\bcannot\b/g,'can not').replace(/\b(does|do|did|is|are|was|were|has|have|had|could|would|should|will|can)n't\b/g,'$1 not')
  .replace(/[.!?,’']/g,'').replace(/\s+/g,' ');
function variation(sentence,round) {
  const people=['She','He','Mia','Anna','Sara','Amina','Nora','Eva'];
  const plurals=['They','We','You'];
  const singular=people[round%people.length],plural=plurals[round%plurals.length];
  // Preserve subject agreement while changing the examples between practice sets.
  return sentence.replace(/\b(she|he|they|we)\b/gi,m=>{
    const replacement=/^(she|he)$/i.test(m)?singular:plural;
    const word=round===0?m:replacement;
    if(round!==0&&/^(Mia|Anna|Sara|Amina|Nora|Eva)$/.test(word)) return word;
    return /^[A-Z]/.test(m)?word[0].toUpperCase()+word.slice(1):word.toLowerCase();
  }).replace(/\b(room|book|meeting|person)\b/gi,m=>{
    const swaps=[{}, {room:'classroom',book:'story',meeting:'lesson',person:'student'}, {room:'office',book:'novel',meeting:'session',person:'teacher'}];
    return swaps[round%3][m.toLowerCase()]||m;
  }).replace(/every evening|every morning|yesterday|the museum|the station|on Sundays/gi,m=>{
    const variants={
      'every evening':['every morning','every afternoon'],
      'every morning':['every evening','every afternoon'],
      'yesterday':['last night','last week'],
      'the museum':['the gallery','the library'],
      'the station':['the airport','the office'],
      'on sundays':['on Mondays','on Fridays']
    };
    return round?variants[m.toLowerCase()][(Math.floor(round/3)-1)%2<0?0:(Math.floor(round/3)-1)%2]:m;
  });
}
export function exercises(topic, round=0) {
  const [a,b]=topic.examples.map(ex=>ex.map(s=>variation(s,round)));
  const wrong=variation(topic.wrong,round),correct=variation(topic.correct,round);
  const chosen=round%2?b:a, other=round%2?a:b;
  const words=chosen[0].replace(/[.!?]/g,'').split(' ');
  const blankWords=other[1].split(' '),blankIndex=Math.max(1,Math.floor(blankWords.length/2));
  const blankAnswer=blankWords[blankIndex].replace(/[.!?]/g,'');
  blankWords[blankIndex]='___';
  const items=[
    {type:'choice',prompt:'Which sentence is correct?',options:[wrong,correct],answer:correct,rule:topic.rule},
    {type:'order',prompt:'Put the words in the correct order.',options:[...words].reverse(),answer:chosen[0],rule:topic.structure},
    {type:'choice',prompt:'Choose the negative form of: '+chosen[0],options:[chosen[2],chosen[1],other[1]],answer:chosen[1],rule:topic.rule},
    {type:'text',prompt:'Change this sentence into a question: '+chosen[0],answer:chosen[2],rule:topic.question},
    {type:'text',prompt:'Correct this sentence: '+wrong,answer:correct,rule:topic.rule},
    {type:'choice',prompt:'Which question matches: '+other[0],options:[other[1],other[2],chosen[2]],answer:other[2],rule:topic.question},
    {type:'text',prompt:'Write the negative form: '+other[0],answer:other[1],rule:topic.rule},
    {type:'text',prompt:'Fill in the missing word: '+blankWords.join(' '),answer:blankAnswer,rule:topic.rule},
    {type:'match',prompt:'Match each sentence to its negative form.',pairs:[chosen[0],other[0]],options:[other[1],chosen[1]],answer:JSON.stringify([chosen[1],other[1]]),rule:topic.rule}
  ];
  return items.map((e,i)=>({...e,id:i,options:e.type==='choice'&&((round+i)%2===0)?[...e.options].reverse():e.options}));
}
export function grade(items,answers) {
  return items.map((e,i)=>({correct:normalize(answers[i])===normalize(e.answer),answer:e.answer,rule:e.rule,submitted:String(answers[i]??'')}));
}
