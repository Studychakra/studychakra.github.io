# repair.py voice i/n : texts that were misheard or end with a hiss are spoken in every way; the best one is kept. Writes kok/way.<voice>.<i>.json
import sys,json,re,os,time; P='/tmp/claude-0/s/439134525963/scratchpad/tts'; sys.path[:0]=[P+'/py',P+'/lib','/home/user/studychakra.github.io/tools/voice']
import numpy as np,asr,judge,make,hiss,glob
src=open(P+'/py/checkall.py').read(); exec(src[src.index('NUM='):src.index('t0=time.time()')])
v,pt=sys.argv[1],sys.argv[2]; i,n=map(int,pt.split('/')); L=json.load(open(P+'/list.json')); S=json.load(open(P+'/sounds.json')); man=v.endswith('-m'); T=[]; [T.append(t) for k,l in L.items() for t in l if not man or make.spoken_by_man(k)]; T=list(dict.fromkeys(T)); ALL=[t for t in T if len(t.split())<3]; kd={'in':0,'gb':1,'us':2}[v[:2]]
load=lambda t: np.load(f'{P}/work/{make.name(v,t)}').astype(np.float32)/32768
flag=set(l.split('|')[1] for f in glob.glob(f'{P}/kok/chk.{v}.*.txt') for l in open(f) if l[:2] in ('W|','S|')); free=lambda t: hiss.last(S[t][kd]) in hiss.END
todo=[t for t in T if t in flag or (not free(t) and hiss.hiss(load(t))>=20)][i::n]; k=make.Kokoro(P+'/kdir'); R=asr.rec(1); J=judge.Judge(1); J.T=600; out={}; t0=time.time(); better=0; left=[]
def grade(t,a):
    """(no wrong hiss, understood, how clearly)"""
    d=len(a)/24000; h=0 if free(t) else hiss.hiss(a); ok=h<20
    if len(t.split())<3:
        w=re.sub(r"[^a-z' ]",'',t.lower()); z=[x for x in H if w in x]; lst=[x for x in ALL if x!=t and not (z and re.sub(r"[^a-z' ]",'',x.lower()) in z[0]) and norm(x)!=norm(t)]; r,m,b=J.best(a,lst,t); return (ok,r==0 and d<2.6,round(float(m),2),b[0],h)
    x=asr.hear(R,a)
    if norm(x)==norm(t): return (ok,True,9.0,x,h)
    J.T=max(600,min(3000,int(d*100)+150)); r,m,b=J.best(a,[x.rstrip('.')],t.rstrip('.')); J.T=600; return (ok,r==0,round(float(m),2),x,h)
for c,t in enumerate(todo):
    now=make.WAYS.get(v,{}).get(t,0); best=(grade(t,load(t)),now,None)
    for w in range(len(make.ways(v,t))):
        if w==now: continue
        a=make.say(k,v,t,S,w); g=grade(t,a)
        if g[:2]>best[0][:2] or g[:2]==best[0][:2] and g[2]>best[0][2]+(.5 if best[0][1] else .2): best=(g,w,a)
        if best[0][0] and best[0][1] and best[0][2]>=(9 if len(t.split())>2 else 1.5): break       # clear enough
    g,w,a=best
    if a is not None: better+=1; np.save(f'{P}/work/{make.name(v,t)}.tmp.npy',(np.clip(a,-1,1)*32767).astype('<i2')); os.replace(f'{P}/work/{make.name(v,t)}.tmp.npy',f'{P}/work/{make.name(v,t)}'); out[t]=w
    if not (g[0] and g[1]): left.append([t,*g[2:]])
    if c%5==4 or c==len(todo)-1: json.dump(out,open(f'{P}/kok/way.{v}.{i}.json','w'),ensure_ascii=False); json.dump(left,open(f'{P}/kok/left.{v}.{i}.json','w'),ensure_ascii=False); open(f'{P}/kok/rep.{v}.{i}.now','w').write(f'{v} {c+1} of {len(todo)} better {better} left {len(left)} {time.time()-t0:.0f} s\n')
