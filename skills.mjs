export const levels=['A1','A2','B1','B2','C1'];
export const libraries={
  reading:[
    ['A1','Education','A new school','Aida starts school at nine. Her favorite subject is English. She reads short stories with her friend Ben. They meet in the library on Friday.','favorite|subject|library','Aida starts school at nine.','True','Where do Aida and Ben meet?','In the library','What is the best heading?','A new school','They meet on ___.','Friday'],
    ['A2','Environment','The town garden','People in the town created a garden beside the station. Volunteers plant vegetables there every spring. The garden gives families fresh food and helps neighbors meet.','volunteers|beside|fresh','The garden is beside the station.','True','What do volunteers plant?','Vegetables','What is the best heading?','The town garden','Volunteers plant vegetables every ___.','spring'],
    ['B1','Technology','Learning with technology','Mira uses a digital notebook to organize her classes. She can search her notes quickly, but she sometimes turns off notifications to concentrate. Her teacher recommends taking regular breaks from screens.','organize|notifications|concentrate','Mira always keeps notifications on.','False','Why does Mira turn off notifications?','To concentrate','What is the best heading?','Learning with technology','Her teacher recommends regular ___.','breaks'],
    ['B2','Health','The value of walking','A city introduced walking routes to encourage residents to be more active. Early surveys found that people enjoyed the routes, although some asked for more lighting. The council plans to review the feedback before expanding the program.','residents|surveys|expanding','The council has already expanded the program.','False','What did some residents request?','More lighting','What is the best heading?','The value of walking','The council will review the ___.','feedback'],
    ['C1','Science','Citizen science','Citizen science projects invite the public to collect observations that researchers can use to investigate complex questions. Although the resulting datasets can be extensive, researchers must account for uneven sampling and differences in observer experience. Careful validation can help mitigate these limitations.','datasets|sampling|mitigate','Citizen observations never require validation.','False','What can mitigate limitations?','Careful validation','What is the best heading?','Citizen science','Researchers must account for uneven ___.','sampling']
  ],
  listening:[
    ['A1','Daily Life','A morning routine','Hello, I am Sam. I wake up at seven. I have tea and bread for breakfast. I walk to school with my sister.'],
    ['A2','Travel','A weekend trip','Last weekend, I took a train to the mountains. The journey took two hours. We walked around a lake and returned home on Sunday evening.'],
    ['B1','Technology','A useful app','Our class uses an app to share notes. It saves time because everyone can find the latest materials. However, we turn off notifications during lessons.'],
    ['B2','Environment','A greener city','The city has introduced electric buses to reduce air pollution. The first routes connect residential neighborhoods with the center. Officials will assess passenger feedback before expanding the service.'],
    ['C1','Science','Research and evidence','A research team observed that the initial findings were promising, but emphasized that a larger sample would be necessary to establish whether the results were reliable.']
  ],
  writing:[
    ['A1','Sentence writing','Describe your morning in three sentences. Use the present simple.'],
    ['A2','Paragraph writing','Write a short paragraph about a place you enjoy visiting.'],
    ['B1','Opinion writing','Is learning online as useful as learning in a classroom? Give reasons and examples.'],
    ['B2','Problem and solution','Describe a problem caused by traffic in cities and propose two solutions.'],
    ['C1','IELTS-style Task 2','Some people believe universities should focus on practical skills. Discuss both views and give your opinion.']
  ],
  speaking:[
    ['A1','Daily routine','What time do you usually wake up?','What do you do after breakfast?'],
    ['A2','Family','Tell me about someone in your family.','What do you enjoy doing together?'],
    ['B1','Hobbies','What hobby do you enjoy and why?','How did you first become interested in it?'],
    ['B2','IELTS Speaking Part 2','Describe a journey you remember. Say where you went and why it was memorable.','How has travel changed in recent years?'],
    ['C1','IELTS Speaking Part 3','How might technology change education in the future?','What challenges might schools face when adopting it?']
  ]
};
libraries.reading.push(
 ['B1','History','The city archive','The city archive opened a collection of photographs from the 1920s. Visitors can compare old streets with the same places today. Entry is free on Saturdays.','archive|collection|compare','Entry is free every day.','False','When is entry free?','On Saturdays','What is the best heading?','The city archive','Visitors can compare old ___.','streets'],
 ['A2','Culture','A music festival','The town holds a music festival in June. Local musicians play in the main square. Families bring food and listen together. The festival lasts two days.','local|square|lasts','The festival lasts two days.','True','Where do musicians play?','In the main square','What is the best heading?','A music festival','The festival takes place in ___.','June'],
 ['B2','Society','A community library','A community library extended its evening hours after residents requested a quiet place to study. Attendance increased, especially among students. The library is considering adding weekend workshops, but no decision has been made.','extended|attendance|considering','Weekend workshops have already begun.','False','Who attended more often?','Students','What is the best heading?','A community library','The library extended its evening ___.','hours']
);
libraries.listening.push(
 ['A1','Education','At the library','Our class visits the library on Tuesday. We borrow two books each. The librarian helps us find stories in English.'],
 ['B1','Culture','A local museum','The museum opens a new exhibition on Saturday. It explores traditional music and clothing. Visitors can join a guided tour at eleven in the morning.']
);
libraries.writing.push(
 ['A2','Descriptive writing','Describe your favorite room. Include where things are and how the room makes you feel.'],
 ['B1','Advantages and disadvantages','Discuss the advantages and disadvantages of using phones in the classroom.'],
 ['B2','IELTS-style Task 1','A town recorded 120 library visits on Monday, 180 on Tuesday and 150 on Wednesday. Summarize and compare the figures.']
);
libraries.speaking.push(
 ['A2','Education','Which school subject do you enjoy most?','What makes a good teacher?'],
 ['B1','Technology','How do you use technology to learn?','What are the disadvantages of using screens?'],
 ['B2','Environment','Describe a place in nature you would like to visit.','How can cities protect their green spaces?'],
 ['A2','IELTS Speaking Part 1','Do you enjoy traveling? Why?','What kind of transport do you usually use?']
);
export function skillLessons(skill) {
  return (libraries[skill]||[]).map((r,i)=>({id:String(i+1),level:r[0],topic:r[1],title:skill==='reading'||skill==='listening'?r[2]:r[1],content:skill==='writing'||skill==='speaking'?r[2]:r[3],row:r}));
}
export function readingQuestions(id) {
  const r=libraries.reading[Number(id)-1];
  return [
    {type:'choice',prompt:'True or false? '+r[5],options:['True','False','Not Given'],answer:r[6]},
    {type:'text',prompt:r[7],answer:r[8],free:true},
    {type:'choice',prompt:r[9],options:[r[10],'A sports competition','A family holiday'],answer:r[10]},
    {type:'text',prompt:r[11],answer:r[12]}
  ];
}
export function listenQuestions(id) {
  const answers=[['seven','What time does Sam wake up?'],['two hours','How long did the train journey take?'],['share notes','What does the class use the app to do?'],['air pollution','What do electric buses aim to reduce?'],['a larger sample','What did the researchers say was necessary?'],['Tuesday','When does the class visit the library?'],['eleven','When does the guided tour start?']];
  const extra=[
    ['Sam walks to school with his sister.','True','Sam has tea and ___ for breakfast.','bread'],
    ['The travelers returned on Sunday evening.','True','They traveled by ___.','train'],
    ['The class keeps notifications on during lessons.','False','Students can find the latest ___.','materials'],
    ['The city has introduced electric buses.','True','The first routes connect neighborhoods with the ___.','center'],
    ['The researchers considered the initial findings conclusive.','False','The initial findings were described as ___.','promising'],
    ['Each student borrows two books.','True','The librarian helps students find stories in ___.','English'],
    ['The exhibition explores traditional music and clothing.','True','The museum opens the exhibition on ___.','Saturday']
  ];
  const [answer,prompt]=answers[Number(id)-1];
  const [statement,truth,gap,word]=extra[Number(id)-1];
  return [{type:'text',prompt,answer},{type:'choice',prompt:'True or false? '+statement,options:['True','False'],answer:truth},{type:'text',prompt:gap,answer:word}];
}
