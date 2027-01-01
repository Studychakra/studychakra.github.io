import sys; sys.path.insert(0,'/tmp/claude-0/s/439134525963/scratchpad/tts/lib'); import sherpa_onnx,numpy as np,wave
W='/tmp/claude-0/s/439134525963/scratchpad/tts/whisper/package/'
def rec(th=2): return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'base-encoder.int8.onnx',decoder=W+'base-decoder.int8.onnx',tokens=W+'base-tokens.txt',language='en',task='transcribe',num_threads=th)
def hear(r,a,sr=24000):
    s=r.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(int(.3*sr)),a,np.zeros(int(.3*sr))]).astype(np.float32)); r.decode_stream(s); return s.result.text.strip()
def read(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
