# Which of these words was spoken? Whisper compares the sound with every word of a list.
import sys,base64; sys.path[:0]=['/tmp/claude-0/s/439134525963/scratchpad/tts/lib']; import numpy as np,onnxruntime as ort
from scipy.signal import resample_poly
W='/tmp/claude-0/s/439134525963/scratchpad/tts/whisper/package/'
def _mel(f): f=np.asarray(f,float); return np.where(f>=1000,15+np.log(np.maximum(f,1e-9)/1000)/(np.log(6.4)/27),f/(200/3))
def _hz(m): return np.where(m>=15,1000*np.exp((np.log(6.4)/27)*(m-15)),m*(200/3))
_f=np.linspace(0,8000,201); _e=_hz(np.linspace(_mel(0),_mel(8000),82)); _d=np.diff(_e); _r=np.subtract.outer(_e,_f); FB=np.maximum(0,np.minimum(-_r[:-2]/_d[:-1,None],_r[2:]/_d[1:,None]))*(2/(_e[2:82]-_e[:80]))[:,None]
WIN=.5-.5*np.cos(2*np.pi*np.arange(400)/400)
class Judge:
    def __init__(s,th=1):
        o=ort.SessionOptions(); o.intra_op_num_threads=th; o.inter_op_num_threads=1; s.e=ort.InferenceSession(W+'base-encoder.int8.onnx',o); s.d=ort.InferenceSession(W+'base-decoder.int8.onnx',o)
        s.rank={}; 
        for l in open(W+'base-tokens.txt'):
            p=l.split(); 
            if len(p)==2: s.rank[base64.b64decode(p[0])]=int(p[1])
        md=s.d.get_modelmeta().custom_metadata_map or s.e.get_modelmeta().custom_metadata_map; s.md=s.e.get_modelmeta().custom_metadata_map or md; s.L,s.C=int(s.md['n_text_layer']),int(s.md['n_text_state']); s.ctx=int(s.md['n_text_ctx'])
        s.sot=[int(x) for x in s.md['sot_sequence'].split(',')]; s.sot=[s.sot[0],int(s.md['sot'])+1,int(s.md['transcribe']),int(s.md['no_timestamps'])]; s.eot=int(s.md['eot'])
    def bpe(s,t):
        p=[bytes([b]) for b in t.encode()]
        while len(p)>1:
            r=[s.rank.get(p[i]+p[i+1],1<<30) for i in range(len(p)-1)]; i=int(np.argmin(r))
            if r[i]==1<<30: break
            p[i:i+2]=[p[i]+p[i+1]]
        return [s.rank[x] for x in p]
    def encode(s,a,sr=24000):
        x=resample_poly(a,2,3) if sr==24000 else a; x=np.concatenate([np.zeros(4800),x]); N=getattr(s,"T",3000)*160; x=np.pad(x[:N],(0,max(0,N-len(x)))); y=np.pad(x,200,mode='reflect'); F=np.lib.stride_tricks.sliding_window_view(y,400)[::160][:getattr(s,"T",3000)]*WIN; S=np.abs(np.fft.rfft(F,axis=1))**2@FB.T; l=np.log10(np.maximum(S,1e-10)); l=np.maximum(l,l.max()-8); l=((l+4)/4).T.astype(np.float32)[None]
        return s.e.run(None,{s.e.get_inputs()[0].name:l})
    def logits(s,toks,kv):
        z=np.zeros((s.L,1,s.ctx,s.C),np.float32); i=[q.name for q in s.d.get_inputs()]; out=[]
        for t in toks:
            o=s.d.run(None,dict(zip(i,[np.array([t],np.int64),z,z,kv[0],kv[1],np.array([0],np.int64)])))[0][0]; o=o-o.max(-1,keepdims=True); out.append(o-np.log(np.exp(o).sum(-1,keepdims=True)))
        return out
    def best(s,a,words,target,top=5):
        kv=s.encode(a); first=s.logits([s.sot],kv)[0][-1]; c=[]
        for w in dict.fromkeys([*words,target]):
            for f in (' '+w[0].upper()+w[1:],' '+w): c.append((w,s.bpe(f)))
        c.sort(key=lambda x:-first[x[1][0]]); keep=[]; seen={}
        for w,t in c:
            if w==target or (len(seen)<top): keep.append((w,t)); seen[w]=1
        m=max(len(t) for _,t in keep)+1; dot=s.rank[b'.']; T=[s.sot+t for _,t in keep]; lp=s.logits(T,kv); sc={}; b=len(s.sot)-1
        for i,(w,t) in enumerate(keep):
            q=sum(lp[i][b+j,x] for j,x in enumerate(t)); q+=np.logaddexp(lp[i][b+len(t),dot],lp[i][b+len(t),s.eot]); sc[w]=max(sc.get(w,-99),q)
        r=sorted(sc,key=lambda w:-sc[w]); return r.index(target),sc[target]-max(v for w,v in sc.items() if w!=target),r[:3]
