# checkall.py voice part/parts : listens to every recorded sound of one voice. Writes kok/chk.<voice>.<part>.txt : text | what was heard | margin
import sys,json,re,os,time; P='/tmp/claude-0/s/439134525963/scratchpad/tts'; sys.path[:0]=[P+'/py',P+'/lib','/home/user/studychakra.github.io/tools/voice']
import numpy as np,asr,judge,make
v,pt=sys.argv[1],sys.argv[2]; i,n=map(int,pt.split('/')); L=json.load(open(P+'/list.json')); man=v.endswith('-m'); T=[]; [T.append(t) for k,l in L.items() for t in l if not man or make.spoken_by_man(k)]; T=sorted(dict.fromkeys(T)); ALL=[t for t in T if len(t.split())<3]
R=asr.rec(1); J=judge.Judge(1); J.T=600; out=open(f'{P}/kok/chk.{v}.{i}.txt','w')
NUM=dict(zip('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(),range(21))); NUM.update(thirty=30,forty=40,fifty=50,sixty=60,seventy=70,eighty=80,ninety=90,hundred=100)
def norm(s):
    s=s.lower().replace('’',"'").replace('colour','color').replace('okay','ok'); s=re.sub(r"(\d+):(\d+)",r"\1 \2",s); s=re.sub(r"[^a-z0-9' ]+",' ',s); w=[str(NUM.get(x,x)) for x in s.split()]; return ' '.join(w).replace("i'm",'i am').replace("it's",'it is').replace("don't",'do not').replace("'",'')
H=[{'weak','week'},{'flour','flower'},{'our','hour'},{'see','sea'},{'buy','by','bye'},{'right','write'},{'its',"it's"},{'plane','plain'},{'son','sun'},{'principal','principle'},{'new','knew'},{'no','know'},{'two','to','too'},{'for','four'},{'eight','ate'},{'one','won'},{'there','their'},{'hear','here'},{'meat','meet'},{'piece','peace'},{'red','read'},{'blue','blew'},{'wait','weight'},{'whole','hole'},{'dear','deer'},{'mail','male'},{'sale','sail'},{'role','roll'},{'threw','through'},{'whose',"who's"},{'your',"you're"},{'board','bored'},{'brake','break'},{'cell','sell'},{'cent','sent','scent'},{'die','dye'},{'fair','fare'},{'pair','pear'},{'rain','reign'},{'road','rode'},{'sight','site','cite'},{'steal','steel'},{'tail','tale'},{'wear','where'},{'wood','would'},{'aloud','allowed'},{'cheque','check'},{'passed','past'},{'be','bee'},{'in','inn'},{'heel','heal'},{'stationary','stationery'},{'complement','compliment'},{'council','counsel'}]
t0=time.time(); bad=0; c=0
for t in T[i::n]:
    f=make.place(P+'/work',v,t) if hasattr(make,'place') else f"{P}/work/{v}-{__import__('hashlib').sha1(t.encode()).hexdigest()[:16]}.npy"
    a=np.load(f).astype(np.float32); a=a/32768 if np.abs(a).max()>1.5 else a; c+=1; d=len(a)/24000; words=t.split(); per=d/max(1,len(re.sub('[^A-Za-z]','',t)))
    if len(words)<3:
        k=re.sub(r"[^a-z' ]",'',t.lower()); h=[x for x in H if k in x]; lst=[x for x in ALL if x!=t and not (h and re.sub(r"[^a-z' ]",'',x.lower()) in h[0]) and norm(x)!=norm(t)]; r,m,b=J.best(a,lst,t); 
        if r or m<.3 or d>2.6: bad+=1; out.write(f'W|{t}|{b[0]}|{m:.1f}|{d:.2f}\n')
    else:
        x=asr.hear(R,a); 
        if norm(x)!=norm(t):
            J.T=max(600,min(3000,int(d*100)+150)); r,m,b=J.best(a,[x.rstrip('.')],t.rstrip('.')); J.T=600
            if r: bad+=1; out.write(f'S|{t}|{x}|{m:.1f}|{d:.2f}\n')
        if per>.14 or per<.035: out.write(f'L|{t}|{x}|{per:.3f}|{d:.2f}\n')
    if c%25==0: out.flush(); open(f'{P}/kok/chk.{v}.{i}.now','w').write(f'{c} of {len(T[i::n])} bad {bad} {time.time()-t0:.0f} s')
out.close(); open(f'{P}/kok/chk.{v}.{i}.now','w').write(f'done {c} bad {bad} {time.time()-t0:.0f} s')
