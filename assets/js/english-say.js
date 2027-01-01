// The voice of the English course: reading aloud, listening to the learner, and the small sounds of the games.
// Reading aloud works in almost every browser. Listening needs Chrome, Edge or Safari: the browser itself turns speech into text.
const synth = window.speechSynthesis, Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canSay = !!synth && 'SpeechSynthesisUtterance' in window, canHear = !!Rec;

// An Indian English voice if the phone has one, then British, then American
const ORDER = ['en-in', 'en-gb', 'en-us', 'en']; let voice = null, turn = 0, keep = null;
function choose() {
  const rank = l => { const i = ORDER.findIndex(x => l.startsWith(x)); return i < 0 ? 9 : i; };
  const list = synth.getVoices().map(v => ({ v, l: (v.lang || '').toLowerCase().replace('_', '-') })).filter(x => x.l.startsWith('en')).sort((a, b) => rank(a.l) - rank(b.l));
  voice = list[0]?.v || null;
}
if (canSay) { choose(); synth.addEventListener?.('voiceschanged', choose); }

const aloud = t => t.replace(/_{2,}/g, ' blank ').replace(/\s*\/\s*/g, ', ').replace(/’/g, "'").replace(/[“”"()→+=×*]/g, ' ').replace(/…/g, ' ').replace(/\s+/g, ' ').trim();
// Resolves when the reading is over: true if it was read to the end
export function say(text, slow = false) {
  const t = aloud(text), my = ++turn; if (!canSay || !t) return Promise.resolve(false);
  const busy = synth.speaking || synth.pending; if (busy) synth.cancel();
  return new Promise(done => {
    let timer; const over = ok => { clearTimeout(timer); done(ok && my === turn); };
    const u = keep = new SpeechSynthesisUtterance(t);          // kept, because Chrome forgets to report the end of a reading it has thrown away
    if (voice) u.voice = voice; u.lang = voice ? voice.lang.replace('_', '-') : 'en-IN'; u.rate = slow ? .55 : .88;
    u.onend = () => over(true); u.onerror = () => over(false);
    timer = setTimeout(() => over(true), 2600 + t.length * (slow ? 200 : 115));   // some phones never report the end
    setTimeout(() => { if (my !== turn) return over(false); try { synth.speak(u); } catch { over(false); } }, busy ? 80 : 0);
  });
}
export function hush() { turn++; if (canSay && (synth.speaking || synth.pending)) synth.cancel(); }

// Resolves to { heard: [what the browser thinks it heard, best first] } or { error: 'none' | 'not-allowed' | 'no-speech' | 'network' | 'stopped' | ... }.
// "part" gets the words while the learner still speaks.
let rec = null;
// Some phones send every new word as a new result with all the words before it, others send piece after piece
const joined = l => l.reduce((a, t) => t.toLowerCase().startsWith(a.toLowerCase()) ? t : a.toLowerCase().endsWith(t.toLowerCase()) ? a : `${a} ${t}`, '');
export function listen({ wait = 9000, lang = 'en-IN', part } = {}) {
  hush(); stop();
  return new Promise(done => {
    if (!Rec) return done({ error: 'none' });
    let heard = [], error = '', timer, over = false; const r = rec = new Rec();
    const end = () => { if (over) return; over = true; clearTimeout(timer); if (rec === r) rec = null; done(heard.length && !r.cut ? { heard } : { error: r.cut ? 'stopped' : error || 'no-speech' }); };
    // After "time is over" a browser has three seconds to report the end, then it goes on without the report
    const close = () => { try { r.stop(); } catch { /* already over */ } timer = setTimeout(end, 3000); }, arm = ms => { clearTimeout(timer); timer = setTimeout(close, ms); };
    r.lang = lang; r.interimResults = true; r.maxAlternatives = 6; r.continuous = false; r.close = close;
    r.onstart = () => arm(wait);                               // the time in which the browser asks for the microphone does not count
    r.onresult = e => { const all = Array.from(e.results, x => Array.from(x, a => a.transcript.trim()).filter(Boolean)).filter(x => x.length); if (!all.length) return; heard = all.length === 1 ? all[0] : [joined(all.map(x => x[0]))]; part?.(heard[0]); };
    r.onerror = e => { error = e.error || 'error'; };
    r.onend = end; arm(wait + 30000);
    try { r.start(); } catch { clearTimeout(timer); rec = null; over = true; done({ error: 'busy' }); }
  });
}
export function stop() { const r = rec; rec = null; if (r) { r.cut = true; try { r.abort(); } catch { /* already over */ } } }
export function finish() { rec?.close(); }                     // the learner has finished: take what was heard so far

// Opens the microphone for a moment: 'ok' | 'denied' | 'busy' (another app or a call has it) | 'nomic'.
// A phone gives the microphone to one app only. The others get perfect silence, and a real microphone is never perfectly silent.
export async function probe(ms = 900) {
  let s, x; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { return !e || /NotAllowed|Security|TypeError/.test(e.name) ? 'denied' : e.name === 'NotFoundError' ? 'nomic' : 'busy'; }
  try {
    if (!ms) return 'ok'; x = new (window.AudioContext || window.webkitAudioContext)(); await x.resume?.(); const a = x.createAnalyser(), d = new Float32Array(a.fftSize); x.createMediaStreamSource(s).connect(a); let any = x.state !== 'running';
    for (let t = 0; t < ms && !any; t += 100) { await new Promise(r => setTimeout(r, 100)); a.getFloatTimeDomainData(d); any = d.some(v => v !== 0); }
    return any ? 'ok' : 'busy';
  } catch { return 'ok'; } finally { s.getTracks().forEach(t => t.stop()); x?.close?.(); }
}
// 'granted' | 'denied' | 'prompt' | '' when the browser does not tell
export const allowed = async () => { try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch { return ''; } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); stop(); } });
addEventListener('pagehide', () => { hush(); stop(); });

// ---------- small sounds ----------
let ctx; export const sound = { on: true };
const TUNE = { right: [[660, 0], [880, .09]], wrong: [[233, 0], [196, .13]], tap: [[520, 0]], star: [[784, 0], [988, .1], [1319, .2]], win: [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .5], [1047, .62]], ring: [[480, 0], [620, .02], [480, .5], [620, .52]] };
export function chime(name) {
  if (!sound.on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); const t = ctx.currentTime + .01, long = name === 'ring' ? .34 : name === 'tap' ? .05 : .17;
    for (const [f, at] of TUNE[name]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = name === 'wrong' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(name === 'tap' ? .05 : .13, t + at + .015); g.gain.exponentialRampToValueAtTime(.001, t + at + long); o.connect(g).connect(ctx.destination); o.start(t + at); o.stop(t + at + long + .03); }
  } catch { /* no sound on this device */ }
}
