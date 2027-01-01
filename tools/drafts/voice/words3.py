import sys,json,re; sys.path[:0]=['/tmp/claude-0/s/439134525963/scratchpad/tts/py','/tmp/claude-0/s/439134525963/scratchpad/tts/lib','/home/user/studychakra.github.io/tools/voice']; import numpy as np,make,judge,time
import importlib.util; src=open('/tmp/claude-0/s/439134525963/scratchpad/tts/py/words2.py').read().split("k=Kd(KD)")[0]; exec(src)
t0=time.time(); k=Kd(KD); S=json.load(open('/tmp/claude-0/s/439134525963/scratchpad/tts/sounds.json')); J=judge.Judge(1)
ALL=[t for t in S if re.fullmatch('[a-z]{3,}',t)]; W=ALL[::max(1,len(ALL)//40)][:40]; mix,_,sp=make.VOICES.get(v,(v,0,.92)); ok=0; mg=[]; bad=[]; du=[]; H=[{'weak','week'},{'flour','flower'},{'our','hour'},{'see','sea'},{'buy','by'},{'right','write'},{'its',"it's"},{'plane','plain'},{'son','sun'},{'principal','principle'},{'new','knew'}]
for w in W:
    p=S[w][kind]; a={'0':lambda:k.part('',p,'.',mix,sp),'A':lambda:k.part('lˈɪsən. ',p,'.',mix,sp),'B':lambda:k.part('lˈɪsən. ',p,', ɡˈʊd.',mix,sp),'D':lambda:k.part('lˈɪsən. ',p,'. ɡˈʊd.',mix,sp)}[how]()
    a=make.tidy(a); du.append(len(a)/24000); h=[x for x in H if w in x]; lst=[x for x in ALL if not (h and x in h[0])]; r,m,b=J.best(a,lst,w); ok+=r==0; mg.append(m); 
    if r: bad.append(f'{w}:{b[0]}({r})')
print(f'{v} kind {kind} {how} {ok}/{len(W)} margin {np.mean(mg):.1f} length {np.mean(du):.2f} ({min(du):.2f} to {max(du):.2f})',', '.join(bad),f'{time.time()-t0:.0f} s')
