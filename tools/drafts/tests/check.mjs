import fs from 'node:fs';
const R='/home/user/studychakra.github.io/', K=await import(R+'assets/js/english-check.js?'+Date.now()), C=await import(R+'assets/js/english-core.js'), M=await import(R+'assets/js/english-tense.js');
const levels=[1,2,3,4,5,6].map(n=>JSON.parse(fs.readFileSync(R+`content/english/level-${n}.json`))), talk=JSON.parse(fs.readFileSync(R+'content/english/talk.json'));
const good=new Set(), bad=[];
for(const lv of levels) for(const L of lv.lessons){ for(const e of L.e) good.add(e[0]); for(const x of L.x){ for(const g of C.inLang(x[1],'or').split(' / ')) good.add(g); bad.push([C.inLang(x[0],'or'),C.inLang(x[1],'or'),L.id]); } }
for(const s of talk) s.l.forEach((l,i)=>{ if(i%2) l[0].filter(x=>!x.includes('*')).forEach(x=>good.add(x)); else good.add(l[0]); });
for(let v=0;v<M.VERBS.length;v++)for(const t of M.TIMES)for(let a=0;a<4;a++)for(let i=0;i<6;i++)for(const k of ['+','-','?']) good.add(M.make(i,v,t,a,k).en);
const own=fs.existsSync(process.argv[2]||'')?fs.readFileSync(process.argv[2],'utf8').split('\n').map(x=>x.trim()).filter(Boolean):[]; own.forEach(x=>good.add(x));
let fa=0; for(const g of good){ const r=K.check(g); if(r.found.length){ fa++; if(fa<80) console.log('FALSE',g,'=>',r.found.map(f=>`${f.from} > ${f.to} [${f.rule}]`).join(' ; ')); } }
console.log('right sentences',good.size,'false alarms',fa);
let caught=0, exact=0; const miss=[]; const norm=x=>C.normal(x).join(' ');
for(const [b,g,id] of bad){ const r=K.check(b); if(r.found.length){ caught++; const ok=g.split(' / ').some(y=>norm(y)===norm(r.fixed)); if(ok) exact++; else console.log('OTHER',b,'| got:',r.fixed,'| course:',g); } else miss.push(`${id}: ${b}  →  ${g}`); }
console.log('wrong sentences',bad.length,'caught',caught,'same as the course',exact); console.log('MISSED\n'+miss.join('\n'));
console.log('--- own wrong sentences'); let o=0,x2=0; const own2=fs.readFileSync('/tmp/claude-0/s/439134525963/scratchpad/eng/t/wrong.txt','utf8').split('\n').filter(Boolean).map(l=>l.split('|'));
for(const [b,g] of own2){ const r=K.check(b); if(norm(r.fixed)===norm(g)) o++; else console.log(r.found.length?'OTHER':'MISSED',b,'| got:',r.fixed,'| want:',g,'|',r.found.map(f=>f.rule).join(' ; ')); }
console.log('own wrong',own2.length,'as wanted',o);
