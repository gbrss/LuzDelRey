// Voz que lee las reglas y, si se activa, los avisos del juego. Usa la voz en español del teléfono.
const VOZ = { on: false, es: null, run: 0 };
const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
try { VOZ.on = localStorage.getItem('ldr-voz') === '1'; } catch (e) {}
function pickVoice() { if (!canSpeak()) return; const v = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)), score = q => (/es[-_](CL|419|US|MX)/i.test(q.lang) ? 4 : 0) + (/natural|neural|premium|enhanced|google/i.test(q.name) ? 3 : 0) + (/paulina|mónica|monica|angelica|francisca|catalina|dalia|sabina|helena|elvira|female|mujer/i.test(q.name) ? 2 : 0); VOZ.es = v.sort((a, b) => score(b) - score(a))[0] || null; }
if (canSpeak()) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
const clean = t => t.replace(/[★☆✦▲▼◀▶↻⌂♪·]/g, ' ').replace(/\s+/g, ' ').trim();
const duck = q => { if (SND.g) SND.g.gain.value = SND.on ? q ? .1 : .5 : 0; };
function stopVoice() { VOZ.run++; if (canSpeak()) speechSynthesis.cancel(); duck(0); }
/** Lee una lista en orden. each(i) avisa qué línea va; end() al terminar. Devuelve false si el teléfono no tiene voz. */
function readAloud(list, each, end) {
  stopVoice(); if (!canSpeak()) return false; const run = VOZ.run; let i = 0; duck(1);
  const next = () => { if (run !== VOZ.run) return; if (i >= list.length) { duck(0); end?.(); return; } const u = new SpeechSynthesisUtterance(clean(list[i])); u.lang = VOZ.es?.lang || 'es-CL'; if (VOZ.es) u.voice = VOZ.es; u.rate = .96; u.pitch = 1.08; u.onend = () => { if (run === VOZ.run) { i++; setTimeout(next, 180); } }; u.onerror = () => { if (run === VOZ.run) { duck(0); end?.(1); } }; each?.(i); VOZ.u = u; speechSynthesis.speak(u); };
  next(); return true;
}
function guide(t) { if (VOZ.on) readAloud([t]); }
function toggleVoice() { VOZ.on = !VOZ.on; try { localStorage.setItem('ldr-voz', VOZ.on ? '1' : '0'); } catch (e) {} if (VOZ.on) readAloud(['Voz activada.']); else stopVoice(); }
