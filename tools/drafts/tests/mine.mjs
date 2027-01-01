// Every alarm of the new rules (when…, who…) in a list of right sentences
import fs from 'node:fs'; const K=await import('/home/user/studychakra.github.io/assets/js/english-check.js?'+Date.now()); const l=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean); let n=0;
for(const s of l){ for(const f of K.check(s).found) if(/^(when|who)/.test(f.rule)){ n++; console.log(`[${f.rule}] ${s.slice(0,190)}  =>  ${f.from} > ${f.to}`); break; } } console.log(l.length,'sentences,',n,'with an alarm of the new rules');
