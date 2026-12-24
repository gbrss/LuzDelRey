// Música chiptune original y efectos, sintetizados en vivo.
// "Himno de la Luz" es el tema principal; los reinos lo varían o tienen su propia melodía.
const SND = { on: true,  ctx: null, song: null, next: 0, bar: 0 };
const VOL = .55, N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }, hz = n => 440 * 2 ** ((n - 69) / 12);

/* Cada compás: "acorde/bajo | nota:pulsos ..." ; '-' es silencio */
const A1 = ['C|G4:1 E5:1.5 D5:.5 C5:1', 'G/B|D5:2 B4:1 G4:1', 'Am|A4:1 C5:1 E5:1.5 D5:.5', 'Em/G|B4:3 G4:1', 'F|A4:1 F5:1.5 E5:.5 D5:1', 'C/E|E5:2 C5:1 G4:1', 'Dm|F4:1 A4:1 D5:1.5 C5:.5', 'Gsus|C5:2 B4:2'];
const A2 = [...A1.slice(0, 5), 'C/E|G5:2 E5:1 C5:1', 'Fm|F5:1.5 Eb5:.5 D5:1 C5:1', 'C|C5:3 -:1'];
const B1 = ['F|C5:1 A5:2 G5:1', 'G|G5:1.5 F5:.5 D5:2', 'Em|B4:1 G5:2 F5:1', 'Am|E5:3 C5:1', 'Dm|D5:1 F5:1 A5:1.5 G5:.5', 'Fm|F5:1 Ab5:2 G5:1', 'C/G|E5:1.5 G5:.5 C6:2', 'G|B5:1.5 A5:.5 G5:2'];
const NANA = ['Am|E5:2 C5:1', 'F|A4:2 C5:1', 'C|G5:2 E5:1', 'G|D5:3', 'Dm|F5:1.5 E5:.5 D5:1', 'Am|E5:1 C5:1 A4:1', 'E|B4:1 G#4:1 B4:1', 'Am|A4:3', 'F|A5:2 F5:1', 'G|G5:2 D5:1', 'C|E5:1 G5:1 C6:1', 'Am|A5:3', 'Dm|F5:1.5 G5:.5 A5:1', 'Am/E|E5:2 C5:1', 'E|D5:1 C5:1 B4:1', 'Am|A4:3'];
const CAMINO = ['Am|A4:1 B4:.5 C5:.5 E5:2', 'G|D5:1.5 C5:.5 B4:2', 'F|C5:1 D5:.5 E5:.5 A5:2', 'C|G5:2 E5:2', 'F|F5:1.5 E5:.5 C5:2', 'C/E|E5:1.5 D5:.5 C5:2', 'Dm|D5:1 F5:1 E5:1 D5:1', 'E|E5:2 G#4:1 B4:1', 'F|A5:2 G5:1 F5:1', 'G|G5:1.5 A5:.5 B5:2', 'Em|G5:1 E5:1 B4:2', 'Am|C5:3 E5:1', 'F|F5:1 A5:2 G5:1', 'C/G|E5:2 G5:2', 'E|D5:1 C5:1 B4:2', 'Am|A4:3 -:1'];
const PRADO_A = ['C|E5:1 G5:.5 E5:.5 C5:1 D5:1', 'F|F5:1 A5:1 G5:1 F5:1', 'C/E|E5:1.5 D5:.5 C5:1 G4:1', 'G|D5:2 B4:1 G4:1', 'Am|C5:1 E5:.5 C5:.5 A4:1 B4:1', 'F|C5:1 F5:1.5 E5:.5 D5:1', 'G|D5:1.5 E5:.5 D5:1 B4:1', 'C|C5:3 G4:1'];
const PRADO_B = ['Am|A5:1.5 G5:.5 E5:2', 'Em|G5:1.5 E5:.5 B4:2', 'F|A4:1 C5:1 F5:1 E5:1', 'C|E5:1 D5:.5 C5:.5 G4:2', 'Am|A4:1 C5:1 E5:1 A5:1', 'D|F#5:1.5 E5:.5 D5:2', 'G|B4:1 D5:1 G5:1.5 F5:.5', 'G|E5:.5 D5:.5 B4:1 D5:2'];
const VUELO = ['C|G5:2 E5:1', 'D/C|F#5:2 D5:1', 'C|E5:1 G5:1 B5:1', 'G/B|D5:3', 'Am|C6:2 B5:1', 'Em|G5:2 E5:1', 'F|A5:1 G5:1 F5:1', 'G|D5:3', 'C|E5:2 C5:1', 'Em/B|B4:1 E5:1 G5:1', 'F|A5:2 G5:1', 'Fm|Ab5:2 F5:1', 'C/G|G5:2 E5:1', 'Am|C5:1 E5:1 A5:1', 'G|G5:1 F5:1 D5:1', 'C|C5:3'];
const GLORIA_A = ['C|C5:1 E5:1 G5:2', 'F/C|A5:1.5 G5:.5 F5:2', 'G/B|D5:1 G5:1 B5:2', 'Am|C6:3 B5:1', 'F|A5:1 C6:1 A5:1 F5:1', 'C/E|G5:2 E5:2', 'Dm|F5:1 E5:1 D5:1 A5:1', 'G|G5:4'];
const GLORIA_B = ['Am|A5:1 C6:1 E6:2', 'Em/G|D6:1.5 B5:.5 G5:2', 'F|A5:1 F5:1 C6:2', 'C/E|G5:1 C6:1 G5:2', 'Dm|F5:1 A5:1 D6:2', 'Fm|C6:1.5 Ab5:.5 F5:2', 'C/G|G5:1 C6:1 E6:1 D6:1', 'G|D6:2 B5:2'];
const GLORIA = [...GLORIA_A, ...GLORIA_B, ...GLORIA_A.slice(0, 6), 'G|G5:2 B5:2', 'C|C6:4'];
// jefes: el himno en menor, un galope y un final épico
const PRUEBA = ['Cm|G4:1 Eb5:1.5 D5:.5 C5:1', 'Gm/Bb|D5:2 Bb4:1 G4:1', 'Ab|Ab4:1 C5:1 Eb5:1.5 D5:.5', 'Eb/G|Bb4:3 G4:1', 'Fm|Ab4:1 F5:1.5 Eb5:.5 D5:1', 'Cm|Eb5:2 C5:1 G4:1', 'Ab|C5:1 Eb5:1 Ab5:1.5 G5:.5', 'G|G5:2 B4:2'];
const GALOPE = ['Am|A4:.5 C5:.5 E5:1 D5:.5 C5:.5 B4:1', 'F|A4:.5 C5:.5 F5:1 E5:1 C5:1', 'Dm|D5:.5 F5:.5 A5:1 G5:.5 F5:.5 E5:1', 'E|E5:1 G#5:1 B5:2', 'Am|C6:1 B5:.5 A5:.5 E5:2', 'F|A5:1 G5:.5 F5:.5 C5:2', 'Dm|F5:1 E5:1 D5:1 F5:1', 'E|E5:2 G#4:1 B4:1'];
const CAIDA = ['Am|E5:3 D5:1', 'G|D5:3 C5:1', 'F|C5:2 A4:2', 'E|B4:2 G#4:2', 'Am|A5:3 G5:1', 'G|G5:3 F5:1', 'F|F5:2 A5:2', 'E|G#5:2 B5:2'];
const HIELO = ['Am|A5:.5 E5:.5 C5:1 A5:.5 E5:.5 B4:1', 'Dm|A5:.5 F5:.5 D5:1 F5:1 E5:1', 'E|G#5:.5 E5:.5 B4:1 D5:1 C5:1', 'Am|C5:1 B4:1 A4:2', 'F|C5:1 F5:1 A5:1 F5:1', 'C|E5:1 G5:1 C6:2', 'Dm|A5:1 F5:1 D5:1 F5:1', 'E|E5:1 D5:.5 C5:.5 B4:2'];
const ARENA = ['Am|E5:1 F5:.5 E5:.5 D5:.5 C5:.5 B4:1', 'E|G#4:1 B4:1 D5:1 C5:.5 B4:.5', 'Am|A4:1 C5:1 E5:2', 'G|D5:1 F5:.5 E5:.5 D5:2', 'F|C5:1 A5:1.5 G5:.5 F5:1', 'E|E5:1 F5:.5 E5:.5 D5:1 B4:1', 'Dm|D5:1 F5:1 A5:1 F5:1', 'E|G#5:1 F5:.5 E5:.5 E5:2'];
// expediciones
const SELVA = ['C|G4:.5 A4:.5 C5:1 A4:.5 G4:.5 E4:1', 'F|A4:.5 C5:.5 D5:1 C5:.5 A4:.5 F4:1', 'C|G4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1', 'G|B4:1 D5:1 G4:2', 'Am|E5:.5 D5:.5 C5:1 A4:.5 C5:.5 E5:1', 'F|D5:.5 C5:.5 A4:1 C5:1 F5:1', 'C/G|E5:1 G5:1 E5:.5 D5:.5 C5:1', 'G|D5:3 -:1'], SELVA_B = ['F|A5:1 G5:.5 F5:.5 E5:1 C5:1', 'C/E|G5:1.5 E5:.5 C5:2', 'Dm|F5:1 E5:.5 D5:.5 A4:1 D5:1', 'Am|E5:1 C5:1 A4:2', 'F|C5:.5 D5:.5 F5:1 A5:1 G5:1', 'G|B5:1 A5:.5 G5:.5 D5:2', 'Em|G5:1 E5:1 B4:2', 'G|D5:1 E5:.5 D5:.5 B4:2'];
const CRISTAL = ['Em|E5:1 B4:.5 G5:.5 F#5:1 E5:1', 'C|G5:1 E5:1 C5:2', 'Am|A4:1 C5:1 E5:1 A5:1', 'B|F#5:1.5 D#5:.5 B4:2', 'Em|B5:1 G5:.5 E5:.5 B4:1 E5:1', 'D|A5:1 F#5:1 D5:2', 'C|E5:1 G5:1 C6:1 B5:1', 'B|D#5:2 F#5:2', 'G|D5:1 G5:1 B5:2', 'D/F#|A5:1.5 F#5:.5 D5:2', 'Em|G5:1 F#5:.5 E5:.5 B4:2', 'C|C5:1 E5:1 G5:2', 'Am|C6:1 B5:.5 A5:.5 E5:2', 'Em/G|B5:1 G5:1 E5:2', 'B|D#5:1 F#5:1 A5:1 F#5:1', 'Em|E5:3 -:1'];
const MAREA = ['C|G4:1 C5:1 E5:1', 'C|G5:2 E5:1', 'F|A5:1 G5:1 F5:1', 'C/E|E5:2 C5:1', 'Am|A4:1 C5:1 E5:1', 'F|F5:2 D5:1', 'G|D5:1 E5:1 D5:1', 'G|B4:2 G4:1', 'C|G4:1 C5:1 E5:1', 'Em|G5:2 B5:1', 'F|A5:1 C6:1 A5:1', 'C/E|G5:2 E5:1', 'Dm|F5:1 E5:1 D5:1', 'G|B4:1 D5:1 F5:1', 'C|E5:1 D5:1 C5:1', 'C|C5:3'], MAREA_B = ['Am|C6:2 B5:1', 'Em|G5:2 E5:1', 'F|A5:1 G5:1 F5:1', 'C|E5:3', 'F|F5:1 A5:1 C6:1', 'C/E|G5:2 E5:1', 'D|F#5:1 A5:1 D6:1', 'G|B5:3', 'Am|E5:1 A5:1 C6:1', 'Em|B5:2 G5:1', 'F|A5:1 C6:1 D6:1', 'C|C6:2 G5:1', 'Dm|A5:1 F5:1 D5:1', 'Fm|Ab5:2 F5:1', 'G|D5:1 F5:1 B5:1', 'G|G5:3'];
const ABISMO = ['Am|E5:2 A5:2', 'F|C5:1 F5:1 A5:2', 'C|G5:3 E5:1', 'G/B|D5:4', 'Dm|F5:2 A5:1 G5:1', 'Am/C|E5:2 C5:2', 'E|B4:1 E5:1 G#5:2', 'Am|A5:4', 'F|A5:1 C6:2 A5:1', 'G|B5:2 G5:2', 'Em|G5:1 B5:2 G5:1', 'Am|E5:4', 'Dm|D5:1 F5:1 A5:1 F5:1', 'Am/E|E5:2 A5:2', 'E|G#5:1 B5:1 E5:2', 'Am|A4:4'];
const FUEGO = ['Am|A4:1 E5:1 D5:.5 C5:.5 B4:1', 'F|C5:1 A5:1 G5:.5 F5:.5 E5:1', 'G|D5:1 B5:1 A5:.5 G5:.5 D5:1', 'Am|E5:3 -:1', 'Dm|D5:1 A5:1 G5:.5 F5:.5 E5:1', 'Am/C|E5:1 C6:1 B5:.5 A5:.5 E5:1', 'F|A5:1 G5:1 F5:1 E5:1', 'E|G#5:2 B5:2', 'C|E5:1 G5:1 C6:2', 'G/B|D6:1.5 B5:.5 G5:2', 'Am|C6:1 A5:1 E5:2', 'Em|G5:1 B5:1 E5:2', 'F|A5:1 C6:1 F5:2', 'C/E|G5:1.5 E5:.5 C5:2', 'Dm|F5:1 A5:1 D6:1 C6:1', 'E|B5:2 G#5:2'];
// portada: el motivo del himno, en tono de coronación
const CORONA = ['Am|A4:1.5 B4:.5 C5:1 E5:1', 'F|A5:3 G5:1', 'C|E5:1.5 F5:.5 G5:1 C5:1', 'G|D5:3 E5:1', 'Am|C5:1.5 D5:.5 E5:1 A5:1', 'F|C6:3 B5:1', 'Dm|A5:1 F5:1 D5:1 F5:1', 'E|E5:2 G#5:2',
  'F|A5:1.5 C6:.5 C6:2', 'G|B5:1.5 D6:.5 D6:2', 'Em|E6:1 D6:1 B5:1 G5:1', 'Am|A5:3 C6:1', 'F|D6:1 C6:1 A5:1 F5:1', 'C/G|G5:1.5 C6:.5 E6:2', 'Dm|D6:1 C6:1 A5:1 D6:1', 'G|D6:2 B5:2',
  'C|G5:1 C6:1 E6:2', 'G/B|D6:1.5 C6:.5 B5:2', 'Am|C6:1 B5:1 A5:1 E5:1', 'Em/G|G5:3 B5:1', 'F|A5:1 C6:1 F5:1 A5:1', 'C/E|G5:2 C6:2', 'Dm|D6:1.5 C6:.5 A5:1 D6:1', 'G|B5:1 C6:1 D6:2',
  'C|E6:3 D6:1', 'G/B|D6:1 B5:1 G5:2', 'Am|C6:1 E6:1 C6:1 A5:1', 'F|A5:3 C6:1', 'Fm|C6:1 Ab5:1 F5:1 Ab5:1', 'C/G|G5:2 E6:2', 'G|D6:3 B5:1', 'C|C6:4'];
// menú y reino propio: una pieza entera, con introducción, tema, subida, coro, puente y coro final un tono arriba
const M_INTRO = ['Cadd9|E4:1 G4:1 C5:2', 'G/B|D5:2 B4:1 G4:1', 'Am7|C5:1.5 B4:.5 A4:1 E5:1', 'Fmaj7|E5:2 C5:2', 'Cadd9|G4:1 C5:1 E5:2', 'G/B|D5:1.5 E5:.5 D5:1 B4:1', 'Ab|C5:1 Eb5:2 Ab5:1', 'Bb|F5:2 Bb5:2'];
const M_TEMA = ['C|G4:.5 C5:.5 E5:1 G5:1.5 E5:.5', 'Fmaj7|A5:1.5 G5:.5 E5:1 C5:1', 'G/B|D5:1 G5:1 B5:1.5 A5:.5', 'Am7|G5:1 E5:1 C5:2', 'F|A4:.5 C5:.5 F5:1 A5:1.5 G5:.5', 'C/E|G5:1 E5:1 C6:2', 'Dm7|A5:1 F5:1 D5:1 C6:1', 'G|C6:1 D6:1 B5:2'];
const M_SUBE = ['Fmaj7|C6:1.5 B5:.5 A5:2', 'G|B5:1.5 A5:.5 G5:2', 'Em7|G5:1 B5:1 D6:1 B5:1', 'Am7|C6:2 E5:1 A5:1', 'Dm7|F5:1 A5:1 C6:1 A5:1', 'E7|G#5:1 B5:1 D6:2', 'Am|C6:1 B5:.5 A5:.5 E6:2', 'G/B|D6:2 G5:.5 A5:.5 B5:1'];
const M_CORO = ['C|E6:1.5 D6:.5 C6:1 G5:1', 'G|D6:1.5 C6:.5 B5:1 G5:1', 'Am7|C6:1 D6:.5 E6:.5 C6:1 A5:1', 'Fmaj7|A5:1.5 C6:.5 C6:2', 'C/E|G5:1 C6:1 E6:1.5 D6:.5', 'F|C6:1 A5:1 F5:1 A5:1', 'Dm7|D6:1 C6:.5 A5:.5 F5:1 C6:1', 'G|B5:1 C6:.5 B5:.5 D6:2'];
const M_CORO2 = [...M_CORO.slice(0, 1), 'G/B|D6:1.5 C6:.5 B5:1 G5:1', M_CORO[2], 'Em7|B5:1 G5:1 E5:1 G5:1', 'Fmaj7|A5:1 C6:1 E6:1 C6:1', 'Fm|C6:1.5 Ab5:.5 F5:1 Ab5:1'];
const M_PUENTE = ['Am7|E5:2 C5:1 D5:1', 'Em7|B4:2 E5:1 G5:1', 'Fmaj7|A5:2 G5:1 E5:1', 'C/E|G5:3 E5:1', 'Dm7|F5:1.5 E5:.5 D5:1 A5:1', 'Am/C|E5:2 A5:2', 'Bb|D5:1 F5:1 Bb5:1.5 A5:.5', 'Gsus|G5:4'];
const M_ALZA = ['Ab|C5:1 Eb5:1 Ab5:2', 'Bb|D5:1 F5:1 Bb5:2', 'Gsus|C6:2 D6:2', 'A|C#6:1 E6:3'], M_FIN = ['Ab|C6:2 Eb6:2', 'Bb|D6:3 Bb5:1', 'C|C6:4', 'F|A5:2 C6:1 A5:1'];
// de cada parte: compases, voz principal, fuerza, arpegio, batería (0 nada, 1 suave, 2 marcha, 3 redoble que crece), bajo, cuerdas y tono
const M_PARTES = [
  { n: 8, voz: 'corno', f: .7, arp: 1, bat: 0, bajo: 'largo', cuerdas: .8, sube: 1 }, { n: 8, voz: 'metal', f: .85, arp: 1, bat: 2, bajo: 'octava', cuerdas: .7 }, { n: 8, voz: 'cuerda', f: .88, arp: 2, bat: 1, bajo: 'octava', cuerdas: 1, sube: 1 }, { n: 16, voz: 'metal', f: 1, arp: 2, bat: 2, bajo: 'galope', cuerdas: 1.1, coro: 1 },
  { n: 8, voz: 'piano', f: .62, arp: 3, bat: 0, bajo: 'largo', cuerdas: .9 }, { n: 4, voz: 'cuerda', f: .85, arp: 2, bat: 3, bajo: 'octava', cuerdas: 1.2, coro: 1, sube: 1 }, { n: 16, voz: 'metal', f: 1.08, arp: 2, bat: 2, bajo: 'galope', cuerdas: 1.2, coro: 1, alta: 1, k: 2 }, { n: 4, voz: 'metal', f: 1.05, arp: 1, bat: 1, bajo: 'largo', cuerdas: 1.3, coro: 1, k: 2 }];
const SONGS = [
  { m: [...PRADO_A, ...PRADO_A, ...PRADO_B, ...PRADO_A], bpm: 98, key: 2, beats: 4, lead: 'dulce', arp: 1, drum: 1.1 },           // Bosque del Gozo
  { m: NANA, bpm: 84, key: 0, beats: 3, lead: 'caja', oct: 12, arp: 1, pad: 1.2, echo: 1.4 },                                   // Cumbres de la Fe
  { m: CAMINO, bpm: 80, key: -2, beats: 4, lead: 'flauta', arp: 1, drum: .7 },                                                 // Desierto de la Esperanza
  { m: VUELO, bpm: 106, key: -2, beats: 3, lead: 'arpa', arp: 1, pad: 1.3, echo: 1.3, second: 1 },                              // Nubes de la Humildad
  { m: GLORIA, bpm: 74, key: -4, beats: 4, lead: 'coral', arp: 1, pad: 1.8, second: 1, drum: .7 },                              // Ciudad de Luz
  { m: [...M_INTRO, ...M_TEMA, ...M_SUBE, ...M_CORO, ...M_CORO2, 'G|D6:2 B5:2', 'C|C6:3 -:1', ...M_PUENTE, ...M_ALZA, ...M_CORO, ...M_CORO2, 'C/G|G5:1 C6:1 E6:1 D6:1', 'G|D6:3 B5:1', ...M_FIN], bpm: 116, key: 0, beats: 4, epica: 1, partes: M_PARTES }, // Inicio
  { m: [...A2, ...B1, ...A2], bpm: 78, key: 5, beats: 4, lead: 'caja', arp: 1, pad: 1.4, echo: 1.2 },                           // Reino bendecido
  { m: [...A1, ...A2], bpm: 52, key: -3, beats: 4, lead: 'nada', arp: .5, pad: 1.8 },                                           // Narración
  { m: PRUEBA, bpm: 124, key: 0, beats: 4, lead: 'dulce', arp: 1, drum: 1.6, boss: 1 },                                         // El Miedo
  { m: HIELO, bpm: 118, key: 2, beats: 4, lead: 'caja', arp: 1, drum: 1.6, boss: 1 },                                           // El Rencor
  { m: ARENA, bpm: 122, key: -2, beats: 4, lead: 'flauta', arp: 1, drum: 1.6, boss: 1 },                                        // La Amargura
  { m: GALOPE, bpm: 130, key: 1, beats: 4, lead: 'dulce', arp: 1, drum: 1.6, boss: 1 },                                         // La Envidia
  { m: [...GALOPE, ...CAIDA], bpm: 138, key: -1, beats: 4, lead: 'coral', arp: 1, drum: 1.8, second: 1, boss: 1 },              // El Orgullo
  { m: [...SELVA, ...SELVA, ...SELVA_B, ...SELVA], bpm: 112, key: 0, beats: 4, lead: 'arpa', arp: 1, drum: 1.8, echo: .8 },    // Selva Viva
  { m: CRISTAL, bpm: 92, key: 0, beats: 4, lead: 'caja', arp: 1, pad: 1.2, drum: .8, echo: 1.5 },                              // Cavernas de Cristal
  { m: [...MAREA, ...MAREA, ...MAREA_B, ...MAREA], bpm: 132, key: 2, beats: 3, lead: 'flauta', arp: 1, pad: .9, drum: 1.1 },    // Mar Abierto
  { m: ABISMO, bpm: 66, key: -3, beats: 4, lead: 'arpa', arp: 1, pad: 1.9, echo: 1.6, second: 1 },                              // Fondo del Mar
  { m: [...FUEGO, ...FUEGO], bpm: 126, key: -2, beats: 4, lead: 'coral', arp: 1, drum: 1.5, second: 1, boss: 1 },               // Volcán de Fuego
  { m: CORONA, bpm: 88, key: 0, beats: 4, lead: 'coral', arp: 1.1, pad: 2.6, second: 1, epica: 1 }                              // Portada
];
const TRI = { '': [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], add9: [0, 4, 7, 14] };
function chord(s) { const [c, b] = s.split('/'), m = c.match(/^([A-G][#b]?)(maj7|add9|m7|m|sus|7)?$/), pc = midi(m[1] + '0') % 12; return { pc, t: TRI[m[2] || ''].map(i => pc + i), bass: b ? midi(b + '0') % 12 : pc }; }
const SCORE = SONGS.map(s => s.m.map(l => { const [c, r] = l.split('|'); let t = 0; return { c: chord(c), n: r.split(' ').map(x => { const [p, d] = x.split(':'), o = { t, d: +d, n: p === '-' ? null : midi(p) }; t += +d; return o; }) }; }));

function build_(a) {
  const G = (v, to) => { const g = a.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, lim = a.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.release.value = .15; lim.connect(a.destination);
  // la música va directo a la salida: un efecto fuerte ya no le baja el volumen
  SND.mg = G(1, a.destination); SND.g = G(VOL, lim); SND.fg = G(1, SND.g); SND.fx = G(1.15, SND.fg); SND.voz = G(1, a.destination);
  const wave = d => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * d); return a.createPeriodicWave(re, im); }; SND.w = { p12: wave(.125), p25: wave(.25), p50: wave(.5) };
  const r2 = a.createConvolver(); r2.buffer = sala(a, 1.4, 3.4); r2.connect(G(.55, SND.fg)); SND.fxr = G(1, r2);
  const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; SND.noise = nb; volumen();
}
function sala(a, seg, cae) { const len = a.sampleRate * seg | 0, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const t = i / a.sampleRate; y += ((Math.random() * 2 - 1) - y) * (.5 * Math.exp(-t * 1.2) + .05); d[i] = y * Math.exp(-t * cae) * Math.min(1, t * 40); } } return ir; }
/** Solo si no se pudo bajar una canción: se toca en vivo */
function buildVivo(a) {
  if (SND.mus) return; const G = (v, to) => { const g = a.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }; SND.mus = G(1, G(VOL * 1.3, SND.mg));
  const rev = a.createConvolver(); rev.buffer = sala(a, 3, 2.1); rev.connect(G(.9, SND.mus)); SND.rev = G(1, rev); const dl = a.createDelay(2), fb = G(.34), lp = a.createBiquadFilter(), eg = G(.4, SND.mus); lp.frequency.value = 2200; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(eg); lp.connect(SND.rev); SND.dl = dl; SND.echo = G(1, dl);
}
function audio() {
  if (!SND.ctx) try { SND.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' }); build_(SND.ctx); SND.ctx.onstatechange = despierta; if (SND.song) suenaPista(SND.song.id); } catch (e) {} despierta();
}
// El navegador solo permite sonido tras un toque, y el teléfono puede pausarlo (una llamada, otra app). Se retoma solo.
function despierta() { const a = SND.ctx; if (a && a.state !== 'running' && a.state !== 'closed' && !document.hidden) a.resume().catch(() => {}); }
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => audio(), { capture: true, passive: true });
document.addEventListener('visibilitychange', despierta); addEventListener('focus', despierta); setInterval(despierta, 1000);
/** Una nota: onda, ataque, caída hasta 's', soltura, vibrato que entra tarde, brillo, paneo y envíos a sala y eco. */
function note(f, t, d, o) {
  const a = SND.ctx, v = a.createGain(), end = t + d + (o.r || .1), pan = a.createStereoPanner ? a.createStereoPanner() : null, lp = a.createBiquadFilter(); lp.frequency.value = o.lp || 6000; lp.Q.value = .3;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(o.v, t + o.a); v.gain.setTargetAtTime(o.v * o.s, t + o.a, o.k || .15); v.gain.setTargetAtTime(0, t + Math.max(o.a, d), (o.r || .1) / 3);
  for (const dt of o.det || [0]) { const s = a.createOscillator(); if (SND.w[o.w]) s.setPeriodicWave(SND.w[o.w]); else s.type = o.w; s.frequency.value = f; s.detune.value = dt; if (o.vib && d > .45) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + .28); lg.gain.linearRampToValueAtTime(o.vib, t + .7); l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(end); } s.connect(lp); s.start(t); s.stop(end); }
  lp.connect(v); let out = v; if (pan) { pan.pan.value = o.pan || 0; v.connect(pan); out = pan; } out.connect(SND.mus); if (o.rv) { const g = a.createGain(); g.gain.value = o.rv; out.connect(g); g.connect(SND.rev); } if (o.ec) { const g = a.createGain(); g.gain.value = o.ec; out.connect(g); g.connect(SND.echo); }
}
function hiss(t, d, v, f) { const a = SND.ctx, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = SND.noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); g.connect(SND.mus); s.start(t, Math.random() * .5, d + .05); }
const LEAD = {
  dulce: { w: 'p25', a: .025, s: .62, r: .22, v: .105, vib: 13, lp: 3000, rv: .32, ec: .3 }, flauta: { w: 'p50', a: .05, s: .75, r: .25, v: .085, vib: 17, lp: 2300, rv: .4, ec: .32 },
  caja: { w: 'triangle', a: .006, s: .18, k: .35, r: .7, v: .26, vib: 0, lp: 5000, rv: .5, ec: .42 },
  arpa: { w: 'p50', a: .005, s: .3, k: .3, r: .6, v: .13, vib: 0, lp: 2600, rv: .5, ec: .38 }, coral: { w: 'p25', det: [-6, 6], a: .04, s: .75, r: .3, v: .06, vib: 11, lp: 2700, rv: .45, ec: .28 }, nada: null
};
/* ---------- la pieza del menú ---------- */
/** Golpe con caída de tono: bombo, timbal o tambor */
function golpe(t, v, f = 130, f2 = 44, d = .32, rv = .15) { v *= .55; const a = SND.ctx, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d * .5); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(SND.mus); if (rv) { const e = a.createGain(); e.gain.value = rv; g.connect(e); e.connect(SND.rev); } o.start(t); o.stop(t + d + .02); }
/** Soplo largo: platillo que cae, o viento que sube si f2 es mayor que f */
function soplo(t, d, v, f, f2, crece) { const a = SND.ctx, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = SND.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = .6; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(crece ? .0005 : v, t); g.gain.exponentialRampToValueAtTime(crece ? v : .0005, t + d); s.connect(b); b.connect(g); g.connect(SND.mus); const e = a.createGain(); e.gain.value = .35; g.connect(e); e.connect(SND.rev); s.start(t); s.stop(t + d + .02); }
const VOCES = {
  corno: { w: 'p50', det: [-5, 5], a: .06, s: .85, k: .2, r: .35, v: .07, vib: 7, lp: 1500, rv: .6, ec: .15 }, metal: { w: 'p25', det: [-7, 0, 7], a: .022, s: .75, k: .18, r: .25, v: .05, vib: 11, lp: 3600, rv: .42, ec: .26 },
  cuerda: { w: 'p25', det: [-9, 9], a: .07, s: .9, k: .3, r: .4, v: .055, vib: 15, lp: 2600, rv: .55, ec: .25 }, piano: { w: 'triangle', a: .005, s: .22, k: .5, r: .9, v: .27, vib: 0, lp: 4200, rv: .6, ec: .4 }
};
function suite(s, i, t) {
  let j = i, k = 0; const Ps = s.partes; while (j >= Ps[k].n) j -= Ps[k++].n; const P = Ps[k], b = SCORE[SONGS.indexOf(s)][i], q = 60 / s.bpm, K = s.key + (P.k || 0), c = b.c, F = P.f, ult = j === P.n - 1, bar = 4 * q, pc = x => (x + K + 120) % 12, N_ = (n, at, d, o) => note(hz(n), t + at * q, d * q, o);
  const bass = 36 + pc(c.bass) - (pc(c.bass) > 7 ? 12 : 0) + 0, ac = c.t.map(x => 48 + pc(x)).sort((x, y) => x - y);
  // bajo
  if (P.bajo === 'largo') { N_(bass, 0, 3.9, { w: 'triangle', a: .03, s: .85, r: .4, v: .115 * F, lp: 700 }); N_(bass + 12, 0, 3.9, { w: 'p50', det: [-4, 4], a: .12, s: .8, r: .4, v: .03 * F, lp: 700, rv: .3 }); }
  else for (let m = 0; m < (P.bajo === 'galope' ? 12 : 8); m++) { const at = P.bajo === 'galope' ? (m / 3 | 0) + [0, .5, .75][m % 3] : m / 2, up = P.bajo === 'galope' ? m % 6 === 5 : m % 2; N_(bass + (up ? 12 : 0), at, P.bajo === 'galope' && m % 3 ? .2 : .42, { w: 'triangle', a: .008, s: .7, r: .07, v: .1 * F, lp: 1000 }); N_(bass + (up ? 12 : 0), at, .3, { w: 'p25', a: .006, s: .5, r: .06, v: .026 * F, lp: 900 }); }
  // cuerdas que sostienen el acorde, abiertas a los lados
  ac.forEach((n, m) => { const y = n < 52 ? n + 12 : n; N_(y, 0, 3.9, { w: 'p25', det: [-8, 8], a: P.bat === 2 ? .12 : .5, s: .9, r: .7, v: .026 * P.cuerdas * F, lp: 1700 + 500 * F, pan: (m - 1) * .55, rv: .6 }); });
  // coro: vocales anchas una octava arriba
  if (P.coro) ac.slice(0, 3).forEach((n, m) => N_(n + 12, 0, 3.9, { w: 'triangle', det: [-11, 0, 11], a: .22, s: .95, r: .8, v: .034 * F, vib: 9, lp: 1900, pan: (1 - m) * .6, rv: .9 }));
  // arpegios: 1 corcheas que respiran, 2 semicorcheas en cascada con eco cruzado, 3 arpa íntima
  const esc = [...ac.slice(0, 3), ...ac.map(n => n + 12), ac[0] + 24, ac[1] + 24].filter(n => n > 50);
  if (P.arp === 1) [0, 2, 4, 5, 6, 5, 4, 2].forEach((m, z) => N_(esc[m % esc.length], z / 2, .45, { w: 'p12', a: .006, s: .35, k: .12, r: .25, v: .06 * F, lp: 3200, pan: z % 2 ? .45 : -.45, rv: .35, ec: .3 }));
  if (P.arp === 2) { const L = esc.length; for (let z = 0; z < 16; z++) { const m = z % (2 * L - 2), n = esc[m < L ? m : 2 * L - 2 - m] + (z > 11 && ult ? 12 : 0); N_(n, z / 4, .2, { w: z % 2 ? 'p12' : 'p25', a: .004, s: .3, k: .07, r: .12, v: (z % 4 ? .036 : .055) * F, lp: 2400 + (P.sube ? 300 * j : 900), pan: Math.sin(z / 16 * 6.28) * .6, rv: .22, ec: .22 }); } }
  if (P.arp === 3) [0, 2, 3, 5, 6, 5, 3, 2].forEach((m, z) => N_(esc[m % esc.length], z / 2, .9, { w: 'triangle', a: .006, s: .2, k: .3, r: .7, v: .085, lp: 3200, pan: z % 2 ? .4 : -.4, rv: .55, ec: .35 }));
  // melodía, con cornos abajo, octava brillante y segunda voz
  const V_ = VOCES[P.voz]; for (const m of b.n) if (m.n != null) {
    const n = m.n + K, d = m.d * .96; N_(n, m.t, d, { ...V_, v: V_.v * F * 1.6 }); if (P.voz === 'metal') { N_(n - 12, m.t, d, { ...VOCES.corno, v: .055 * F, pan: -.25 }); N_(n + 12, m.t, .12, { w: 'sine', a: .004, s: .15, k: .25, r: .6, v: .04 * F, pan: .3, rv: .5, ec: .3 }); }
    if (P.alta) N_(n, m.t, d, { ...VOCES.cuerda, v: .04 * F, pan: .35 }); if (m.d >= 1 && P.voz !== 'corno') { let h = null; for (const x of c.t) for (let o = 3; o < 8; o++) { const y = 12 * o + pc(x); if (y <= n - 3 && (h == null || y > h)) h = y; } if (h != null && n - h < 10) N_(h, m.t, d, { ...VOCES.cuerda, v: .026 * F, pan: -.35 }); }
  }
  // contracanto: una línea que baja por el acorde y emociona el coro
  if (P.coro && P.bat === 2) [2, 1].forEach((m, z) => N_(ac[m % ac.length] + 12, z * 2 + .5, 1.45, { w: 'p50', det: [-6, 6], a: .1, s: .9, r: .4, v: .032 * F, vib: 10, lp: 2000, pan: .4, rv: .5 }));
  // batería
  const caja = (at, v) => { hiss(t + at * q, .17, .12 * v, 1900); hiss(t + at * q, .1, .06 * v, 5200); golpe(t + at * q, .12 * v, 230, 150, .12); }, tim = (at, v) => golpe(t + at * q, v, hz(bass + 14), hz(bass + 12) * .92, .6, .5), hat = (at, v) => hiss(t + at * q, .035, v, 7800);
  if (P.bat === 2) { for (const at of [0, 1.5, 2, 3.5]) golpe(t + at * q, at % 1 ? .24 : .4); caja(1, .8); caja(3, .9); caja(3.75, .3); for (let z = 0; z < 16; z++) hat(z / 4, z % 4 === 2 ? .03 : z % 2 ? .009 : .016); tim(0, .22); if (ult || j % 4 === 3) { for (let z = 0; z < 4; z++) caja(3 + z / 4, .35 + z * .14); [170, 140, 110, 85].forEach((f, z) => golpe(t + (3 + z / 4) * q, .26, f, f * .55, .26, .3)); } }
  if (P.bat === 1) { golpe(t, .32); golpe(t + 2 * q, .26); for (let z = 0; z < 8; z++) hat(z / 2, z % 2 ? .02 : .01); caja(3, .4); tim(0, .2); if (ult) for (let z = 0; z < 8; z++) caja(2 + z / 4, .2 + z * .09); }
  if (P.bat === 3) { const e = j / P.n, n = j < 2 ? 8 : 16; for (let z = 0; z < n; z++) caja(z * 4 / n, .2 + .6 * (e + z / n / P.n)); for (let z = 0; z < 4; z++) golpe(t + z * q, .22 + .2 * e); tim(0, .3); tim(2, .3); }
  if (!P.bat && P.voz === 'corno') { tim(0, .2); if (j > 3) tim(2.5, .14); if (ult) for (let z = 0; z < 8; z++) tim(2 + z / 4, .08 + z * .035); }
  // entradas: golpe profundo y platillo; antes de cada cima, un viento que sube
  if (j === 0) { if (P.voz !== 'piano') { soplo(t, 2.6, .17 * F, 7000, 4200); golpe(t, .5 * F, 90, 30, 1.3, .5); } else soplo(t, 2, .05, 5200, 3000); } else if (j % 8 === 0) soplo(t, 2, .12 * F, 6800, 4200); if (P.sube && j === P.n - 2) soplo(t, bar * 2, .15, 500, 7500, 1); if (k === 4 && j === 4) for (let z = 0; z < 6; z++) N_(ac[z % 3] + 36, z / 4, .1, { w: 'sine', a: .004, s: .1, k: .3, r: 1, v: .03, rv: .8, ec: .4, pan: z / 3 - 1 });
  return bar;
}
function playBar(id, i, t, first) {
  if (SONGS[id].partes) return suite(SONGS[id], i, t);
  const s = SONGS[id], B = SCORE[id], b = B[i], q = 60 / s.bpm, K = s.key, L = LEAD[s.lead], pass = Math.floor(i / 8), c = b.c, intro = first < (s.boss || s.epica ? 0 : 2);
  // bajo de triángulo, cálido
  const bass = 36 + (c.bass + K + 24) % 12 + ((c.bass + K + 24) % 12 < 3 ? 12 : 0), bn = (m, at, d, v = .24) => note(hz(m), t + at * q, d * q, { w: 'triangle', a: .012, s: .6, r: .16, v, lp: 900 });
  if (s.boss) for (let k = 0; k < 8; k++) bn(bass + (k % 4 === 3 ? 12 : 0), k / 2, .4, .22); else if (s.beats === 3) { bn(bass, 0, 2.6); } else { bn(bass, 0, 2.3); bn(bass + (c.bass === c.pc ? 7 : 12), 2.5, 1.3, .15); }
  // arpegio en corcheas que sube y baja, como agua
  const base = 60, tones = c.t.map(x => { let n = base + (x + K + 120) % 12; return n < 62 ? n + 12 : n; }).sort((x, y) => x - y), up = [tones[0] - 12, tones[1] - 12, tones[2] - 12, tones[0], tones[1], tones[0], tones[2] - 12, tones[1] - 12], n = s.beats * 2;
  for (let k = 0; k < n; k++) note(hz(up[k % 8]), t + k * q / 2, q * .42, { w: 'p12', a: .008, s: .3, k: .1, r: .16, v: (.038 + (k ? 0 : .01)) * s.arp * (k % 2 ? .82 : 1), lp: 2300, pan: k % 2 ? .32 : -.32, rv: .25, ec: .14 });
  // coro suave
  if (s.pad) for (const [j, m] of tones.entries()) note(hz(m), t, s.beats * q * .98, { w: 'triangle', det: [-7, 7], a: .5, s: .9, r: .9, v: .022 * s.pad, lp: 1500, pan: (j - 1) * .5, rv: .7 });
  if (!intro && L) for (const m of b.n) if (m.n != null) {
    const at = t + m.t * q, d = m.d * q * .95, soft = pass % 2 ? 1 : .92; note(hz(m.n + K + (s.oct || 0)), at, d, { ...L, v: L.v * soft * (s.boss ? .85 : 1), ec: L.ec * (s.echo || 1) });
    // segunda voz: la nota del acorde que queda debajo de la melodía
    if ((s.second || pass === 2 || pass === 3) && m.d >= 1) { const u = m.n + K; let h = null; for (const x of c.t) for (let o = 3; o < 8; o++) { const y = 12 * o + (x + K + 120) % 12; if (y <= u - 3 && (h == null || y > h)) h = y; } if (h != null && u - h < 10) note(hz(h), at, d, { w: 'p50', a: .05, s: .7, r: .25, v: .032, lp: 1900, pan: .25, rv: .4 }); }
  }
  // portada: timbales, cornos una octava abajo, bajo profundo y platillo al abrir cada parte
  if (s.epica) {
    const fz = [.7, .85, 1, 1.1][Math.min(3, pass)], timb = (at, v) => { note(hz(bass), t + at * q, .12, { w: 'sine', a: .003, s: .3, k: .12, r: .5, v: v * fz, lp: 500, rv: .5 }); hiss(t + at * q, .09, .05 * v * fz, 240); };
    timb(0, .42); timb(2, .3); if (pass) { timb(1.5, .16); timb(3, .24); timb(3.5, .2); } if (i % 8 === 7) for (let k = 0; k < 8; k++) timb(3 + k / 8, .1 + k * .035);
    if (pass) for (let k = 0; k < 8; k++) hiss(t + k * q / 2, .05, k % 2 ? .012 : .02, k % 2 ? 5200 : 3000); if (pass > 1) { hiss(t + q, .16, .045, 1700); hiss(t + 3 * q, .18, .055, 1700); }
    for (const m of b.n) if (m.n != null) note(hz(m.n + K - 12), t + m.t * q, m.d * q * .96, { w: 'p50', det: [-5, 5], a: .045, s: .8, k: .2, r: .22, v: .042 * fz, vib: 6, lp: 1300, rv: .5, pan: -.2 });
    for (const x of [bass - 12, bass]) note(hz(x), t, s.beats * q * .97, { w: 'p25', det: [-6, 6], a: .08, s: .8, r: .3, v: .03 * fz, lp: 520, rv: .3 }); if (i % 8 === 0) { hiss(t, 1.7, .075, 6200); hiss(t, 1.1, .05, 3400); }
  }
  // destello de campana al abrir cada frase
  if (i % 8 === 0 && !s.boss) [12, 19, 24].forEach((x, k) => note(hz(tones[0] + x), t + k * q * .25, .1, { w: 'sine', a: .004, s: .05, k: .3, r: 1.2, v: .035, pan: .4 - k * .4, rv: .8, ec: .3 }));
  if (s.drum && !intro) for (let k = 0; k < s.beats; k++) { if (s.boss) { if (k % 2 === 0) note(70, t + k * q, .06, { w: 'sine', a: .003, s: .2, r: .12, v: .3, lp: 400 }); else hiss(t + k * q, .13, .05, 1800); hiss(t + (k + .5) * q, .03, .02, 7000); } else { hiss(t + (k + .5) * q, .045, .011 * s.drum, 7500); if (k === 2) hiss(t + k * q, .1, .013 * s.drum, 2600); } }
  return s.beats * q;
}
const GAIN = [2.93, 1.58, 3.1, 2.42, 2.36, 1.7, 1.79, 1.14, 2.22, 1.5, 2.18, 2.23, 2.22, 2.24, 1.47, 2.05, 1.85, 1.78, 1.6]; // iguala el volumen entre canciones
const PORTADA = 18, HOME = 5, FIN = 6, NARR = 7, BOSSM = 8;

/* ---------- canciones grabadas ---------- */
// Cada canción es un archivo ya mezclado que el sistema repite solo: no depende de lo ocupado que esté el juego.
const LOOP = [[4.948, 83.3153], [4.3357, 38.6214], [6.05, 54.05], [3.4462, 30.616], [6.5365, 84.3743], [0.05, 149.0155], [6.2039, 80.05], [9.2808, 83.1269], [0.05, 15.5339], [0.05, 16.3212], [0.05, 15.7877], [0.05, 14.8192], [0.05, 27.8761], [4.3357, 72.9071], [5.2674, 47.0065], [2.7773, 90.05], [7.3227, 65.5045], [0.05, 61.0024], [0.05, 87.3228]], PISTAS = new Map();
function pista(id) {
  const ya = PISTAS.get(id); if (ya) { PISTAS.delete(id); PISTAS.set(id, ya); return ya; }
  const p = fetch('/musica/' + (id === HOME ? 'menu' : id) + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const dec = (c, d) => new Promise((ok, no) => { const q = c.decodeAudioData(d, ok, no); q?.catch?.(no); }); let o; try { o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 24000); } catch (e) { return dec(SND.ctx, b); } return dec(o, b.slice(0)).catch(() => dec(SND.ctx, b)); });
  PISTAS.set(id, p); p.catch(() => PISTAS.delete(id)); for (const k of PISTAS.keys()) { if (PISTAS.size <= 4) break; if (k !== SND.song?.id && k !== id) PISTAS.delete(k); } return p;
}
function calla(seg = .4) { const c = SND.cur; SND.cur = null; SND.vivo = false; if (!c) return; const t = SND.ctx.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + seg); c.s.stop(t + seg + .05); }
function suenaPista(id) {
  const n = SND.tok = (SND.tok || 0) + 1; pista(id).then(b => { if (n !== SND.tok || !SND.song || SND.song.id !== id) return; calla(); const a = SND.ctx, s = a.createBufferSource(), g = a.createGain(), t = a.currentTime; s.buffer = b; s.loop = true; s.loopStart = LOOP[id][0] + .15; s.loopEnd = LOOP[id][1] + .15; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .35); s.connect(g); g.connect(SND.mg); s.start(t); SND.cur = { id, s, g }; })
    .catch(() => { if (n !== SND.tok) return; calla(); buildVivo(SND.ctx); SND.mus.gain.value = GAIN[id]; SND.bar = 0; SND.next = SND.ctx.currentTime + .1; SND.vivo = true; });
}
function music(k, root, boss) {
  const id = k == null ? null : boss ? BOSSM + k : root === 0 && k === 3 && mode !== 'play' ? HOME : k; if (id == null) { SND.song = null; SND.tok = (SND.tok || 0) + 1; if (SND.ctx) calla(.6); return; }
  if (SND.song && SND.song.id === id) return; SND.song = { id }; if (SND.ctx) suenaPista(id);
}
const prepara = (...ids) => { if (SND.ctx) ids.forEach(id => pista(id).catch(() => {})); };
setInterval(() => {
  const a = SND.ctx, s = SND.song; if (!SND.vivo || !a || !s || document.hidden || a.state !== 'running') return; if (SND.next < a.currentTime) SND.next = a.currentTime + .06;
  while (SND.next < a.currentTime + .9) { const B = SCORE[s.id], w = SONGS[s.id].boss || SONGS[s.id].epica ? 0 : 2, f = SND.bar++, i = f < w ? 0 : (f - w) % B.length; SND.dl.delayTime.value = 45 / SONGS[s.id].bpm; SND.next += playBar(s.id, i, SND.next, f); }
}, 120);
function volumen() { if (SND.mg) { SND.mg.gain.value = (OPC.mus / 10) ** 1.4; SND.fg.gain.value = (OPC.fx / 10) ** 1.4; SND.voz.gain.value = OPC.voz * .11; } }
