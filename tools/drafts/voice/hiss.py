# A hiss after the last sound, where the last sound is not one: "We play football(s)". Usage: hiss.py [voice ...]; also importable: hiss(a) -> strength
import sys,json,hashlib,re,numpy as np
P='/tmp/claude-0/s/439134525963/scratchpad/tts/'
def frames(a):
    k=240; n=len(a)//k; x=a[:n*k].reshape(n,k); e=np.sqrt((x**2).mean(1)); db=20*np.log10(e/max(e.max(),1e-9)+1e-6); z=(np.abs(np.diff(np.sign(x),axis=1))>0).mean(1); return db,z
def hiss(a):
    """ms of strong hiss after the last voiced part"""
    db,z=frames(a); v=np.where((z<.2)&(db>-24))[0]     # voiced frames
    if not len(v): return 0
    t=slice(v[-1]+1,None); return int(((z[t]>.45)&(db[t]>-21)).sum()*10)
END=set('szʃʒʧʤfvθðtkpTɾʔʈɖd')   # after these a hiss is right
def last(ph): p=re.sub(r"[^\w]",'',ph); return p[-1] if p else ''
if __name__=='__main__':
    S=json.load(open(P+'sounds.json')); L=json.load(open(P+'list.json')); T=list(dict.fromkeys(t for l in L.values() for t in l)); import os
    for v in sys.argv[1:] or ['in-f','gb-f','us-f','in-m','gb-m','us-m']:
        bad=[]; n=0; 
        for t in T:
            f=f"{P}work/{v}-{hashlib.sha1(t.encode()).hexdigest()[:16]}.npy"
            if not os.path.exists(f): continue
            k={'in':0,'gb':1,'us':2}[v[:2]]; 
            if last(S[t][k]) in END: continue
            n+=1; h=hiss(np.load(f).astype(np.float32)/32768)
            if h>=40: bad.append((h,t))
        bad.sort(reverse=True); print(v,len(bad),'of',n,'|',', '.join(f'{t} {h}' for h,t in bad[:26])); json.dump([t for h,t in bad],open(f'{P}kok/hiss.{v}.json','w'))
