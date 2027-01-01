// Real English sentences from the tests of this website (not the English tests, they hold mistakes on purpose): any "mistake" found there is most likely a false alarm
import fs from 'node:fs'; const R='/home/user/studychakra.github.io/content/'; const c=JSON.parse(fs.readFileSync(R+'catalog.json')); const out=new Set();
for(const t of c.tests){ if(!t.file||/english|spelling|grammar/i.test(t.id+t.title+t.topic)||t.section==='english'||!fs.existsSync(R.replace('content/','')+t.file)) continue; let j; try{ j=JSON.parse(fs.readFileSync(R.replace('content/','')+t.file)); }catch{ continue; } const qs=j.questions||j; if(!Array.isArray(qs)) continue;
  for(const q of qs) for(const x of [q.q,q.x]) if(typeof x==='string') for(const s of x.replace(/\s+/g,' ').split(/(?<=[a-z)][.?!]) (?=[A-Z])/)) if(/^[A-Z][A-Za-z ,'’-]+[.?!]$/.test(s)&&s.split(' ').length>3&&s.split(' ').length<26) out.add(s); }
fs.writeFileSync('corpus.txt',[...out].join('\n')); console.log(out.size,'sentences');
