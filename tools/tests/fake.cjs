// speech for the tests: the browser "says" things at once, and "hears" what the test tells it.
// window.__hear: null (silence) | ['best', 'second'] | { error } | { parts: ['my', 'my name'], then: ['my name is Ravi'] } | function that gives one of these
// window.__hold = true: listening goes on until stop() or abort(). window.__mic: 'ok' | 'denied' | 'busy' | 'mute' | 'nomic'. window.__perm: 'granted' | 'prompt' | 'denied'
module.exports = () => {
  if (!window.__recorded) HTMLMediaElement.prototype.canPlayType = () => '';   // without the recorded voices: everything is read by the phone
  window.__said = []; window.__hear = null; window.__listens = 0; window.__mics = 0; window.__mic = 'ok'; window.__perm = 'granted'; window.__slow = 15; window.__cancels = 0;
  let cur = null;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, getVoices: () => window.__voices || [{ lang: 'en_US', name: 'English United States' }, { lang: 'en-IN', name: 'English India' }], addEventListener() { }, cancel() { window.__cancels++; const u = cur; cur = null; this.speaking = false; u?.onend?.({}); }, speak(u) { window.__said.push(u.text); window.__last = u; cur = u; this.speaking = true; setTimeout(() => { if (cur !== u) return; cur = null; this.speaking = false; u.onend?.({}); }, window.__slow); } } });
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const res = (...l) => ({ results: l.map(a => a.map(t => ({ transcript: t }))) });
  window.webkitSpeechRecognition = class {
    start() {
      window.__listens++; window.__lang = this.lang; window.__rec = this; const h = window.__hear; this.live = true;
      setTimeout(() => {
        if (!this.live) return; const v = typeof h === 'function' ? h() : h; this.v = v; this.ready = true; this.onstart?.({});
        if (v && v.parts) v.parts.forEach(t => this.onresult?.(res([t])));
        if (!window.__hold) this.end();
      }, 30);
    }
    end() { if (!this.live) return; this.live = false; const v = this.v; if (v && v.error) this.onerror?.({ error: v.error }); else if (v && v.then) this.onresult?.(res(v.then)); else if (Array.isArray(v)) this.onresult?.(res(v)); this.onend?.(); }
    stop() { this.end(); } abort() { if (this.live) { this.live = false; this.onerror?.({ error: 'aborted' }); this.onend?.(); } }
  };
  window.SpeechRecognition = undefined;
  const perm = navigator.permissions?.query?.bind(navigator.permissions);
  if (navigator.permissions) navigator.permissions.query = d => d.name === 'microphone' ? Promise.resolve({ state: window.__perm }) : perm(d);
  const media = { getUserMedia: async () => { window.__mics++; const k = window.__mic; if (k === 'denied') throw new DOMException('no', 'NotAllowedError'); if (k === 'nomic') throw new DOMException('no', 'NotFoundError'); if (k === 'busy') throw new DOMException('no', 'NotReadableError'); window.__perm = 'granted'; const x = new AudioContext(), d = x.createMediaStreamDestination(); if (k === 'ok') { const o = x.createOscillator(), g = x.createGain(); g.gain.value = .01; o.connect(g).connect(d); o.start(); } const t = d.stream.getTracks()[0], s = t.stop.bind(t); t.stop = () => { window.__freed = (window.__freed || 0) + 1; s(); }; return d.stream; } };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: media });
};
