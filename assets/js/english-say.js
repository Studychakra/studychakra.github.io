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

// Resolves to { heard: [what the browser thinks it heard, best first] } or { error: 'none' | 'not-allowed' | 'no-speech' | 'network' | 'stopped' | ... }
let rec = null;
export function listen(wait = 9000) {
  hush(); stop();
  return new Promise(done => {
    if (!Rec) return done({ error: 'none' });
    let heard = [], error = '', timer; const r = rec = new Rec();
    r.lang = 'en-IN'; r.interimResults = false; r.maxAlternatives = 6; r.continuous = false;
    r.onresult = e => { const all = Array.from(e.results, x => Array.from(x, a => a.transcript.trim())); heard = all.length === 1 ? all[0].filter(Boolean) : [all.map(x => x[0]).join(' ')]; };
    r.onerror = e => { error = e.error || 'error'; };
    r.onend = () => { clearTimeout(timer); if (rec === r) rec = null; done(heard.length ? { heard } : { error: r.cut ? 'stopped' : error || 'no-speech' }); };
    timer = setTimeout(() => { try { r.stop(); } catch { /* already over */ } }, wait);
    try { r.start(); } catch { clearTimeout(timer); rec = null; done({ error: 'busy' }); }
  });
}
export function stop() { const r = rec; rec = null; if (r) { r.cut = true; try { r.abort(); } catch { /* already over */ } } }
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
