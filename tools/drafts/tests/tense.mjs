import fs from 'node:fs'; const M=await import('/home/user/studychakra.github.io/assets/js/english-tense.js');
const all=[]; for(let v=0;v<M.VERBS.length;v++)for(const t of M.TIMES)for(let a=0;a<4;a++)for(let i=0;i<6;i++)for(const k of ['+','-','?'])all.push({v,t,a,i,k,...M.make(i,v,t,a,k)});
fs.writeFileSync('/tmp/claude-0/s/439134525963/scratchpad/eng/t/tense.json',JSON.stringify(all)); console.log(all.length);
const show=(v,i)=>{for(const t of M.TIMES)for(let a=0;a<4;a++){console.log(M.nameOf(t,a),'|',M.rule(t,a,'+'),'|',M.rule(t,a,'-'),'|',M.rule(t,a,'?'));for(const k of ['+','-','?']){const m=M.make(i,v,t,a,k);console.log('   ',m.en,'|',m.or,'|',m.hi);}}};
show(0,4); show(2,0); show(1,5); show(7,2);
