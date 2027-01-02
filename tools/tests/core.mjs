import fs from 'node:fs';
const R=(process.argv[2]||new URL('../..',import.meta.url).pathname).replace(/\/?$/,'/'), C=await import(R+'assets/js/english-core.js');
const levels=[1,2,3,4,5,6].map(n=>JSON.parse(fs.readFileSync(R+`content/english/level-${n}.json`))), talk=JSON.parse(fs.readFileSync(R+'content/english/talk.json')), index=JSON.parse(fs.readFileSync(R+'content/english/index.json'));
let bad=0; const no=(ok,...m)=>{ if(!ok){bad++; if(bad<60) console.log('!!',...m);} };
function rng(s){return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;}}
let count=0;
for(const lang of ['or','hi']) for(const lv of levels) for(const L of lv.lessons) {
  const test=(q,tag)=>{count++; no(q.o.length===(q.id[0]==='x'?2:4),L.id,tag,'options',q); no(new Set(q.o.map(x=>x.toLowerCase())).size===q.o.length||/^(Which|Choose)|କେଉଁ ବାକ୍ୟ|कौन सा वाक्य/.test(q.q)&&new Set(q.o).size===q.o.length,L.id,tag,'same',JSON.stringify(q)); no(q.a>=0&&q.a<q.o.length,L.id,tag,'answer',q); no(!/[{}~]/.test(q.q+q.o.join('')+q.why),L.id,tag,'braces',q.q,q.o,q.why); no(lang==='or'?!/[\u0900-\u0963]/.test(q.q+q.o.join('')+q.why):!/[\u0B00-\u0B7F]/.test(q.q+q.o.join('')+q.why),L.id,tag,'language',JSON.stringify(q)); };
  for(let s=1;s<30;s++){const r=rng(s*77); for(const q of C.quizFor(L,lang,{r,hear:s%2})) test(q,'quiz');}
  L.w.forEach((_,i)=>{for(let t=0;t<3;t++)for(let s=0;s<6;s++)test(C.wordQuestion(L,i,lang,rng(s+1),true,t),'w'+i);});
  L.x.forEach((_,i)=>test(C.mistakeQuestion(L,i,lang),'x')); if(L.e.length>4)L.e.forEach((_,i)=>{test(C.exampleQuestion(L,i,lang),'e');test(C.exampleQuestion(L,i,lang,Math.random,true),'l');});
  if(L.w.length) for(let s=0;s<40;s++){const p=C.pairsFor(L,lang,rng(s+3)); no(p.length===5&&new Set(p.map(x=>x[1])).size===5,L.id,'pairs',p.length,JSON.stringify(p));}
  const b=C.buildable(L); if(!L.w.length) no(b.length>=4,L.id,'buildable',b.length);
  if(lang==='or') for(const i of b){const s=L.e[i][0],c=C.chips(s); no(c.length<=8&&c.length>=3,L.id,c); no(C.rightOrder(s,c),L.id,'order',s,c);}
}
console.log('questions',count,'bad',bad);
const firsts=new Set(); for(const lv of levels)for(const L of lv.lessons)for(const i of C.buildable(L)){const w=L.e[i][0].split(' ')[0]; if(C.words(L.e[i][0])[0]===w)firsts.add(w);} console.log('kept capital:',[...firsts].join(' '));
const mid=new Set(); for(const lv of levels)for(const L of lv.lessons)for(const e of L.e)for(const w of e[0].split(' ').slice(1))if(/^[A-Z]/.test(w)&&!C.isName(w))mid.add(w); console.log('capital inside:',[...mid].join(' '));
console.log('not buildable:',levels.flatMap(lv=>lv.lessons.filter(L=>!L.w.length).flatMap(L=>L.e.filter(e=>!C.canBuild(e[0])).map(e=>L.id+': '+e[0]))).join(' | ').slice(0,3000));
console.log('extra:',levels.flatMap(lv=>lv.lessons.flatMap(L=>C.buildable(L).map(i=>[L.e[i][0],C.extraWord(L.e[i][0])]).filter(x=>x[1]).map(x=>x.join(' +')))).slice(0,400).join(' | '));
// speech
const cmp=[['It is quarter to six.',['it is 5:45'],1],['My birthday is on the fifth of June.',['my birthday is on the 5th of June'],1],['I am going to school.',['I am going school'],1],['I am going to school.',['i go school'],0],['He does not play football.',["he doesn't play football"],1],['cat',['cat'],1],['cat',['cut'],0],['There are five people in my family.',['there are 5 people in my family'],1],['The bus left at ten o’clock.',["the bus left at 10 o'clock"],1],['This is Sita’s book.',["this is Cheetah's book"],1],['She goes to school.',['she go to school'],1],['I have two brothers.',['I have to brothers'],1],['It costs five hundred rupees.',['it costs ₹500'],1],['Good morning.',['good morning'],1],['I don’t know.',['I do not know'],1],['She is taller than me.',['she is taller then me'],1]];
for(const [t,h,ok] of cmp){const r=C.compare(t,h); no(r.ok===!!ok,'compare',t,h,r);}
for(const S of talk) for(const [i,l] of S.l.entries()) if(i%2){const v=l[0]; for(const x of v){const say=x.replace(/\*/g,'something nice'); no(C.accepts(v,[say]).ok,S.id,x);} no(!C.accepts(v,['banana jumps over']).ok,S.id,'banana',v[0]);}
const say=(id,i,h)=>C.accepts(talk.find(s=>s.id===id).l[i][0],[h]);
console.log(JSON.stringify(say('friend',1,'my name is Ravi')),say('friend',3,'I am fine').ok,say('friend',11,'I has a brother').ok,say('friend',7,'yes I am student').ok,say('friend',7,'I student').ok,say('shop',5,'how much is this').ok);
console.log('bad in all',bad);
