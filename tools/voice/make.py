"""Makes the recorded voices of the English course with the open voice model Kokoro-82M (Apache-2.0).

  python3 tools/voice/make.py speak KOKORO list.json sounds.json WORK [part/parts]     one sound for every text and voice, kept in WORK
  python3 tools/voice/make.py pack  KOKORO list.json sounds.json WORK                  the files of the website: assets/voice/<voice>/<pack>.bin and assets/voice/index.json

list.json comes from list.mjs, sounds.json from sounds.mjs. KOKORO is a folder with kokoro.onnx, vocab.json (sound sign: number) and voices/*.bin.
Needs numpy, onnxruntime, onnx and the program ffmpeg with libopus. VOICES=in-f,gb-f makes only these voices.

A pack holds everything that one lesson or one talk reads aloud: one line of JSON [[text, bytes], ...] and then the Ogg Opus sounds one after the other.
index.json tells which packs have a text: { man: [packs that the man speaks too], packs: { pack: five letters for each of its texts } }.
"""
import hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
RATE, KBPS, STEP = 24000, 24, 600                              # STEP: samples for one unit of the length of a sound
# name: mixture of Kokoro voices
VOICES = {
    'in-f': '0.5*hf_alpha+0.5*bf_isabella', 'gb-f': '0.4*bf_emma+0.3*bf_isabella+0.3*af_heart', 'us-f': 'af_heart',
    'in-m': '0.5*hm_psi+0.5*bm_fable', 'gb-m': 'bm_george', 'us-m': 'am_michael',
}
# How a text is spoken: (which sounds: 0 Indian, 1 British, 2 American, speed, what is spoken before, what after). The first way is the usual one, the others are
# tried when a listener does not understand it. A single word comes out clearest when it stands between two others, which are then cut off.
IN_A_ROW, AND = ('lˈɪsən. ', '. ɡˈʊd.'), ('', ' ænd ɡˈʊd.')      # with AND the voice does not add a hiss at the end ("footballs")
LONG = {'in': [(0, .92), (0, .84), (1, .9), (1, .82), (0, .92, *AND), (1, .9, *AND)], 'gb': [(1, .9), (1, .82), (2, .88), (1, .9, *AND), (1, .84, *AND), (2, .88, *AND)], 'us': [(2, .9), (2, .82), (1, .88), (2, .9, *AND), (2, .84, *AND)]}
SHORT = {'in': [(1, .8, *IN_A_ROW), (1, .85, 'lˈɪsən. '), (1, .85), (2, .8, *IN_A_ROW), (1, .7, *IN_A_ROW), (2, .85)], 'gb': [(1, .88), (1, .85, 'lˈɪsən. '), (1, .8, *IN_A_ROW), (2, .85), (1, .75), (1, .85, *AND), (1, .9, *IN_A_ROW)], 'us': [(2, .88), (2, .85, 'lˈɪsən. '), (2, .8, *IN_A_ROW), (1, .85), (2, .75), (2, .85, *AND)]}
# { voice: { text: number of the way } } for the texts that need another way than the first
WAYS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ways.json')))
spoken_by_man = lambda pack: pack == 'site' or pack.startswith(('talk-', 'free'))


def mark(text):
    """Five letters that stand for a text. The page makes the same ones (english-voice.js)."""
    h = 2166136261
    for c in text.encode('utf-8'):
        h = (h ^ c) * 16777619 & 0xffffffff
    n, out = h % 36 ** 5, ''
    for _ in range(5):
        n, r = divmod(n, 36)
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
    return out


class Kokoro:
    def __init__(self, folder):
        import onnxruntime as ort
        path, more = f'{folder}/kokoro.onnx', f'{folder}/kokoro-d.onnx'
        if not os.path.exists(more):                           # the same model, which also tells how long each sound lasts
            import onnx
            m = onnx.load(path); m.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Clip_output_0', onnx.TensorProto.FLOAT, None)); onnx.save(m, more)
        o = ort.SessionOptions(); o.intra_op_num_threads = int(os.environ.get('OMP_NUM_THREADS', 4)); o.inter_op_num_threads = 1
        self.s = ort.InferenceSession(more, o, providers=['CPUExecutionProvider']); self.v = json.load(open(f'{folder}/vocab.json')); self.dir = f'{folder}/voices'; self.styles = {}

    def style(self, mix):
        if mix not in self.styles:
            self.styles[mix] = sum(float(w) * np.fromfile(f'{self.dir}/{n}.bin', dtype=np.float32).reshape(-1, 1, 256) for w, n in ((p.split('*') if '*' in p else (1, p)) for p in mix.split('+'))).astype(np.float32)
        return self.styles[mix]

    def speak(self, sounds, mix, speed, before='', after=''):
        """The sound of a text. "before" and "after" are spoken too, so that the melody is right, and then cut off."""
        ids = [self.v[c] for c in before + sounds + after if c in self.v]; a, b = (sum(c in self.v for c in x) for x in (before, before + sounds))
        w, d = self.s.run(None, {'input_ids': np.array([[0, *ids, 0]], dtype=np.int64), 'style': self.style(mix)[min(len(ids), 509)], 'speed': np.array([speed], dtype=np.float32)})
        w, at = w.reshape(-1), np.cumsum(d.reshape(-1)).astype(int) * STEP
        end = len(w)
        if after:      # the cut is at the quietest place of the pause between the text and what comes after it
            k, i, j = RATE // 100, at[max(0, b - 1)], min(len(w), at[b] + STEP); end = i + k * int(np.argmin([np.abs(w[x:x + k]).mean() for x in range(i, max(i + k, j - k), k)]))
        return w[max(0, at[a] - STEP) if before else 0:end]


def tidy(a):
    """Cuts the silence, makes all sounds equally loud and lets the ends fade."""
    k = int(.01 * RATE); m = np.sqrt(np.convolve(a ** 2, np.ones(k) / k, 'same')); i = np.where(m > max(.006, m.max() * .02))[0]
    if len(i): a = a[max(0, i[0] - int(.05 * RATE)):i[-1] + int(.12 * RATE)]
    m = np.sqrt(np.convolve(a ** 2, np.ones(k) / k, 'same')); loud = np.sqrt((a[m > m.max() * .15] ** 2).mean()); a = a * min(.1 / loud, .95 / np.abs(a).max())
    f = int(.02 * RATE); a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a


def opus(pcm):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libopus', '-b:a', f'{KBPS}k', '-f', 'ogg', '-'], input=pcm.tobytes(), stdout=subprocess.PIPE, check=True).stdout


def name(voice, text): return f'{voice}-{hashlib.sha1(text.encode()).hexdigest()[:16]}.npy'


def ways(voice, text): return (LONG if text[-1] in '.?!' or len(text.split()) > 3 else SHORT)[voice[:2]]


def say(k, voice, text, sounds, way=None):
    w = ways(voice, text)[WAYS.get(voice, {}).get(text, 0) if way is None else way]; kind, speed, before, after = (*w, '', '')[:4]; s = sounds[text][kind]
    return tidy(k.speak(s if s[-1] in '.?!' or after else s + '.', VOICES[voice], speed, before, after))


def main():
    what, folder, lst, snd, work = sys.argv[1:6]; packs, sounds = json.load(open(lst)), json.load(open(snd)); os.makedirs(work, exist_ok=True)
    only = os.environ.get('VOICES', ','.join(VOICES)).split(','); wanted = lambda v: {p: t for p, t in packs.items() if v.endswith('f') or spoken_by_man(p)}
    if what == 'speak':
        i, n = map(int, (sys.argv[6] if len(sys.argv) > 6 else '0/1').split('/')); k = Kokoro(folder); made = 0
        for v in only:
            for t in list(dict.fromkeys(t for p in wanted(v).values() for t in p))[i::n]:
                f = f'{work}/{name(v, t)}'
                if not os.path.exists(f): np.save(f + '.tmp.npy', (np.clip(say(k, v, t, sounds), -1, 1) * 32767).astype('<i2')); os.replace(f + '.tmp.npy', f); made += 1
        return print('made', made)
    texts = list(dict.fromkeys(t for p in packs.values() for t in p)); marks = {t: mark(t) for t in texts}
    if len(set(marks.values())) != len(texts): raise SystemExit('two texts have the same mark')
    for v in only:
        os.makedirs(f'{ROOT}/assets/voice/{v}', exist_ok=True); need = wanted(v); mine = list(dict.fromkeys(t for p in need.values() for t in p)); size = 0
        with ThreadPoolExecutor(4) as pool: sound = dict(zip(mine, pool.map(lambda t: opus(np.load(f'{work}/{name(v, t)}')), mine)))
        for p, ts in need.items():
            data = json.dumps([[t, len(sound[t])] for t in ts], ensure_ascii=False, separators=(',', ':')).encode() + b'\n' + b''.join(sound[t] for t in ts); size += len(data); open(f'{ROOT}/assets/voice/{v}/{p}.bin', 'wb').write(data)
        print(v, len(mine), 'texts', round(size / 1e6, 1), 'MB')
    json.dump({'man': [p for p in packs if spoken_by_man(p)], 'packs': {p: ''.join(marks[t] for t in ts) for p, ts in packs.items()}}, open(f'{ROOT}/assets/voice/index.json', 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
