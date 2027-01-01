import sys; sys.path.insert(0,'/tmp/claude-0/s/439134525963/scratchpad/tts/lib'); import numpy as np,onnxruntime as ort
from scipy.signal import resample_poly
M='/tmp/claude-0/s/439134525963/scratchpad/tts/mos/x/speechmos/dnsmos_models/'; o=ort.SessionOptions(); o.intra_op_num_threads=1
A=ort.InferenceSession(M+'sig_bak_ovr.onnx',o); B=ort.InferenceSession(M+'model_v8.onnx',o)
# the same mel picture as librosa makes it (Slaney scale and norm)
N,H,K=321,160,120
def _mel(f): f=np.asarray(f,float); return np.where(f>=1000,15+np.log(np.maximum(f,1e-9)/1000)/(np.log(6.4)/27),f/(200/3))
def _hz(m): return np.where(m>=15,1000*np.exp((np.log(6.4)/27)*(m-15)),m*(200/3))
_f=np.linspace(0,8000,1+N//2); _e=_hz(np.linspace(_mel(0),_mel(8000),K+2)); _d=np.diff(_e); _r=np.subtract.outer(_e,_f); FB=np.maximum(0,np.minimum(-_r[:-2]/_d[:-1,None],_r[2:]/_d[1:,None]))*(2/(_e[2:K+2]-_e[:K]))[:,None]
WIN=.5-.5*np.cos(2*np.pi*np.arange(N)/N)
def mel(y):
    y=np.pad(y,N//2); n=1+(len(y)-N)//H; F=np.lib.stride_tricks.sliding_window_view(y,N)[::H][:n]*WIN; S=np.abs(np.fft.rfft(F,axis=1))**2@FB.T; d=10*np.log10(np.maximum(1e-10,S))-10*np.log10(max(1e-10,S.max())); return (np.maximum(d,d.max()-80)+40)/40
def mos(a,sr=24000):
    x=resample_poly(a,2,3).astype(np.float32) if sr==24000 else a; n=int(9.01*16000)
    while len(x)<n: x=np.append(x,x)
    R=[]
    for i in range(0,len(x)-n+1,16000):
        s=x[i:i+n]; sig,bak,ovr=A.run(None,{'input_1':s[None]})[0][0]; R.append((B.run(None,{'input_1':mel(s[:-160]).astype(np.float32)[None]})[0][0][0],np.poly1d([-0.06766283,1.11546468,0.04602535])(ovr),np.poly1d([-0.08397278,1.22083953,0.0052439])(sig)))
    return np.mean(R,0)
