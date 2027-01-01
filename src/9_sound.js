// ================================================================ 소리: 파일 없이 WebAudio로 만든다
// 바탕음(파도·물·불·엔진)은 계속 울리는 음원의 크기만 바꾸고, 발소리·새·음악은 그때그때 짧은 음을 예약한다
let SN = null, sndT = 0, stepN = 0, wasH = null;
const wet = [[40, 503, 26, .16], [-276, -291, 95, .5]];   // 분수, 폭포 [x, z, 들리는 거리, 크기]
const FIRE_AT = [-122, -48], CAROUSEL = PLACES.find(p => p.id === 'park'), FARM_AT = [-462, 392];
function startSound() {
  const amb = AC.createGain(); amb.gain.value = 2.2; amb.connect(OUT);   // 바탕음 묶음 (휴대폰 스피커에서도 들리도록 중음 위주)
  const lp = (type, f, q = .7) => { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createStereoPanner(); s.buffer = NZ; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(p).connect(amb); s.start(0, Math.random() * 2); return { g: g.gain, f: b.frequency, p: p.pan }; };
  const motor = () => { const a = AC.createOscillator(), b = AC.createOscillator(), m = AC.createGain(), q = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createStereoPanner(); a.type = 'sawtooth'; b.type = 'square'; m.gain.value = .55; q.type = 'lowpass'; q.frequency.value = 300; g.gain.value = 0; a.connect(q); b.connect(m).connect(q); q.connect(g).connect(p).connect(OUT); a.start(); b.start(); return { a: a.frequency, b: b.frequency, q: q.frequency, g: g.gain, p: p.pan }; };
  const mus = AC.createGain(); mus.gain.value = 0; mus.connect(OUT);
  SN = { sea: lp('lowpass', 850), foam: lp('bandpass', 2200, .5), water: lp('bandpass', 900, .5), fire: lp('lowpass', 260), tyre: lp('bandpass', 380, .6), burner: lp('lowpass', 620), me: motor(), car: motor(), mus, tune: null, next: 0, i: 0 };
}
const ease = (p, v, t = .12) => p.setTargetAtTime(v, AC.currentTime, t), near01 = (d, R) => clamp(1 - d / R, 0, 1) ** 2;
const panOf = (x, z) => { const a = x - P.pos.x, b = z - P.pos.z, d = Math.hypot(a, b); return d < 1 ? 0 : clamp((a * Math.cos(cam.yaw) - b * Math.sin(cam.yaw)) / d, -1, 1) * Math.min(.8, d / 10); };
// 설정의 소리 크기 (PC는 X 키로 끄고 켠다)
let sndWas = opt.snd || 1;
toggleSound = (v = opt.snd ? 0 : sndWas) => { if (v) sndWas = v; opt.snd = v; muted = !v; loud = LOUD[v]; const a = v ? audio() : AC; if (a) MAS.gain.setTargetAtTime(loud, a.currentTime, .05); if (a && !v) setTimeout(() => { if (muted) AC.suspend(); }, 400); saveOpt(); showOpt(); };   // 끄면 소리 장치도 쉰다
if (AC) MAS.gain.value = loud;
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : muted || AC.resume().catch(() => {}); });
// ---------------------------------------------------------------- 엔진: [공회전 Hz, 최고 Hz, 단수, 크기]
const MOTOR = { ...MOTOR_R, kart: [62, 190, 3, .05], car: [42, 125, 4, .06], police: [44, 135, 4, .06], fire: [30, 88, 5, .075], amb: [36, 105, 5, .065], tractor: [20, 46, 2, .08], dump: [24, 70, 5, .08], mixer: [25, 74, 5, .078], dozer: [17, 40, 3, .085], digger: [22, 52, 3, .075], roller: [18, 38, 2, .075], lift: [40, 96, 2, .05], boat: [48, 128, 1, .06], bus: [28, 80, 4, .06], truck: [32, 92, 5, .07], scooter: [74, 190, 2, .032], moto: [50, 160, 4, .055], rbike: [42, 178, 6, .058], sidecar: [38, 132, 4, .058], atv: [40, 118, 4, .055], kick: [130, 270, 1, .012] };
function runMotor(m, k, v, top, vol, pan = 0) {
  if (!k) return ease(m.g, 0, .15); const [lo, hi, n, a] = MOTOR[k], r = clamp(Math.abs(v) / top, 0, 1) * n, gear = Math.min(n - 1, Math.floor(r)), t = v ? (gear ? .35 : 0) + (r - gear) * (gear ? .65 : 1) : 0, f0 = lerp(lo, hi, clamp(t, 0, 1)), f = Math.max(f0 * .8, Math.min(f0, 24)); ease(m.a, f, .06); ease(m.b, f / 2, .06); ease(m.q, 300 + f * 5.2, .1);   // 중저음 위주로 깎는다
  ease(m.g, a * vol * lerp(.55, 1, clamp(t, 0, 1)), .1); ease(m.p, pan);
}
// ---------------------------------------------------------------- 발소리: 밟는 곳에 따라 다르게
function footstep() {
  const v = .5 + Math.min(1, P.speed / 6) * .5, w = waterY(P.pos.x, P.pos.z), c = floorCol; if (P.pos.y < w - .02) return noise(.16, 900, .12 * v, 'bandpass'); if (here?.in) return void (noise(.05, 420, .16 * v), beep(150, .05, 'sine', .05 * v, 0, 90));
  if (c && P.pos.y > TY(P.pos.x, P.pos.z) + .12) return void (noise(.05, 600, .13 * v), beep(185, .06, 'sine', .07 * v, 0, 110)); const g = roadGap(P.pos.x, P.pos.z); if (g < 0) return void noise(.045, 1500, .08 * v, 'bandpass'); if (P.pos.y < 2.4) return noise(.12, 1100, .06 * v); noise(.09, 2600, .05 * v, 'bandpass');
}
// ---------------------------------------------------------------- 짧은 자연음
const chirp = v => { const p = (Math.random() - .5) * 1.4, k = 2300 + Math.random() * 1700, n = 2 + rint(4), up = Math.random() < .5; for (let i = 0; i < n; i++) tone(k * (1 + (up ? i : -i) * .05), .07, 'sine', v * .06, i * .11, k * (up ? 1.25 : .8), p); };
const gull = v => { const p = (Math.random() - .5) * 1.4; for (let i = 0; i < 2 + rint(2); i++) tone(1250, .24, 'triangle', v * .03, i * .3, 780, p); };
const cricket = v => { const p = (Math.random() - .5) * 1.6, k = 4100 + Math.random() * 500; for (let i = 0; i < 3 + rint(3); i++) tone(k, .035, 'sine', v * .03, i * .06, k, p); };
const owl = v => { const p = (Math.random() - .5) * 1.2; tone(390, .22, 'sine', v * .05, 0, 360, p); tone(400, .5, 'sine', v * .05, .36, 330, p); };
const baa = (v, p) => { for (let i = 0; i < 7; i++) tone(330 + (i % 2) * 45, .07, 'sawtooth', v * .02, i * .06, 310, p); };
function tone(f, d, type, vol, when = 0, f2 = f, pan = 0, dst = OUT) { if (vol < .0004) return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(), p = AC.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 1.4, t + Math.min(.015, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + d); p.pan.value = pan; o.connect(g).connect(p).connect(dst); o.start(t); o.stop(t + d + .02); }
// ---------------------------------------------------------------- 음악: 가게마다 다른 짧은 곡 (화음 네 개 + 씨앗으로 정한 가락을 되풀이)
const CHORD = { C: [0, 4, 7], Am: [9, 12, 16], F: [5, 9, 12], G: [7, 11, 14], Dm: [2, 5, 9], Em: [4, 7, 11] }, PROG = [['C', 'Am', 'F', 'G'], ['F', 'G', 'Em', 'Am'], ['C', 'F', 'C', 'G'], ['Am', 'F', 'C', 'G'], ['C', 'Em', 'F', 'G'], ['Dm', 'G', 'C', 'Am']], PENTA = [0, 2, 4, 7, 9, 12, 14, 16], tunes = {};
const STYLE = { mart: [128, 'square', 0], conv: [120, 'square', 2], cafe: [84, 'sine', -3], bakery: [104, 'triangle', 5], pizza: [132, 'triangle', 0], bunsik: [118, 'square', -2], book: [70, 'sine', 0], flower: [92, 'triangle', 7], hair: [116, 'triangle', 3], laundry: [96, 'sine', 5], clinic: [76, 'sine', 2], pharm: [88, 'sine', 4], bank: [80, 'sine', -2], post: [100, 'triangle', 2], school: [108, 'triangle', 0], gas: [112, 'square', -5], police: [90, 'triangle', -4], fire: [98, 'triangle', -5], park: [150, 'triangle', 2] };
function tuneOf(k) {
  return tunes[k] ??= (() => { let h = 7; for (const c of k) h = h * 31 + c.charCodeAt(0) | 0; const r = mkRng(Math.abs(h) + 1), [bpm, type, key] = STYLE[k] || [100, 'triangle', 0], beat = k === 'park' ? 3 : 4, prog = PROG[Math.abs(h) % PROG.length], half = beat * 2, mel = []; let p = 3; const bar = () => Array.from({ length: half }, (_, i) => { if (i && r() < (i % 2 ? .6 : .25)) return null; p = clamp(p + Math.round((r() - .5) * 4), 0, 7); return PENTA[p]; }), A = [bar(), bar()], B = [bar(), bar()]; for (const x of [A[0], A[1], A[0], B[0], A[0], A[1], B[1], B[0]]) mel.push(x); mel[7] = mel[7].map((n, i) => i === 0 ? 7 : i === 2 ? 4 : i === half - 2 ? 2 : null); return { dt: 30 / bpm, type, key, beat, half, prog, mel }; })();
}
const hz = n => 261.63 * 2 ** (n / 12);
function music(k, vol) {
  const s = SN; if (k && s.tune !== k) { if (s.mus.gain.value > .02 && s.tune) { ease(s.mus.gain, 0, .1); return; } s.tune = k; s.i = 0; s.next = AC.currentTime + .15; } ease(s.mus.gain, k ? vol : 0, k ? .25 : .3); if (!k) { if (s.mus.gain.value < .01) s.tune = null; return; }
  const T = tuneOf(k), v = T.type === 'square' ? .35 : 1; if (s.next < AC.currentTime) s.next = AC.currentTime + .05; while (s.next < AC.currentTime + .35) {
    const w = s.next - AC.currentTime, b = Math.floor(s.i / T.half) % 8, e = s.i % T.half, c = CHORD[T.prog[(b >> 1) % 4]], n = T.mel[b][e]; if (e === 0) tone(hz(c[0] + T.key - 24), T.dt * 3, 'triangle', .1, w, undefined, 0, s.mus);
    if (T.beat === 3 ? e === 2 || e === 4 : e % 4 === 2) for (const q of c) tone(hz(q + T.key - 12), T.dt * 1.4, 'sine', .035, w, undefined, 0, s.mus); if (n !== null) tone(hz(n + T.key), T.dt * 1.9, T.type, .06 * v, w, undefined, 0, s.mus); s.next += T.dt; s.i++;
  }
}
// ---------------------------------------------------------------- 매 프레임
updSound = dt => {
  if (!AC || AC.state !== 'running') return; if (!SN) startSound(); if (muted) return;
  if (P.ground && !P.sit && !P.kart && !P.swim && P.speed > .6) { const n = Math.floor(P.walk / Math.PI); if (n !== stepN) footstep(); stepN = n; }
  if ((sndT += dt) < .05) return; const t = sndT; sndT = 0; const x = P.pos.x, z = P.pos.z, y = P.pos.y, inn = here?.in ? .25 : 1, chance = r => Math.random() < t * r, high = clamp((y - 25) / 130, 0, 1), c = coast(x, z), day = 1 - night, V = P.veh, S = V?.S;
  // 파도·물
  const sea = inn * (c < 0 ? 1 : clamp(1 - c / 170, 0, 1) ** 2) * (1 - high * .7), sw = .5 + .5 * Math.sin(clock * .62) * Math.sin(clock * .23 + 1); ease(SN.sea.g, sea * (.05 + .13 * sw), .5); ease(SN.foam.g, sea * .035 * sw * sw, .4);
  let wv = 0, wp = 0; for (const [a, b, R, q] of wet) { const e = near01(Math.hypot(a - x, b - z), R) * q; if (e > wv) { wv = e; wp = panOf(a, b); } } { const e = near01(Math.max(0, riverGap(x, z)), 26) * .07; if (e > wv) { wv = e; wp = 0; } } if (P.swim || S?.boat) wv = Math.max(wv, .03 + P.speed * .008); ease(SN.water.g, wv * inn, .2); ease(SN.water.p, wp);
  const fd = Math.hypot(FIRE_AT[0] - x, FIRE_AT[1] - z), fv = near01(fd, 18); ease(SN.fire.g, fv * .12); if (fv > .02 && chance(9)) noise(.02, 2500, fv * .12, 'bandpass', 0, panOf(...FIRE_AT));
  // 내 탈것, 가장 가까운 다른 차
  const bus = P.sit?.bus, mk = bus ? 'bus' : V?.sink || V?.hp === 0 || !V && P.kart && (P.dip || K.hp === 0) ? null : S ? MOTOR[V.kind] ? V.kind : MOTOR[V.type] ? V.type : null : P.kart ? 'kart' : null; runMotor(SN.me, mk, bus ? bus.v : P.speed, bus ? 13 : S ? S.top : 16.5 * FAST, P.swim ? .5 : 1); ease(SN.tyre.g, mk && mk !== 'boat' || S?.ride && !V.sink ? clamp((bus ? bus.v : P.speed) / 24, 0, 1) * .035 : 0); ease(SN.burner.g, S?.air && !S.heli ? keys.Space || V.t >= 0 && V.t < 18 ? .16 : .02 : 0, .15);
  let nc = null, nd = 48; for (const o of traffic) if (o.on && o !== bus) { const e = Math.hypot(o.x - x, o.z - z); if (e < nd) { nd = e; nc = o; } } runMotor(SN.car, nc && (nc.S.hl > 3 ? 'bus' : 'car'), nc?.v || 0, 13, near01(nd, 48) * 1.3 * inn, nc ? panOf(nc.x, nc.z) : 0);
  // 새, 갈매기, 풀벌레, 부엉이, 양
  if (!here?.in && y < 150) { const land = clamp(c / 60, 0, 1) * (1 - high); if (chance(.32 * land * day * (1 + dusk))) chirp(.5 + Math.random() * .5); if (chance(.12 * day * sea * 1.4)) gull(.5 + Math.random() * .5); if (chance(1.6 * land * night)) cricket(.5 + Math.random() * .5); if (chance(.035 * land * night)) owl(1); const s = near01(Math.hypot(FARM_AT[0] - x, FARM_AT[1] - z), 75); if (chance(.25 * s * day)) baa(s + .3, panOf(...FARM_AT)); }
  // 하루의 신호: 아침 닭 울음, 정오와 저녁 6시 종
  { const h = Math.floor(tod % 24); if (wasH !== null && h !== wasH && todGo === null) { if (h === 6) [[520, .16, 0, 620], [660, .16, .2, 700], [700, .6, .4, 430]].forEach(([f, d, w, g]) => tone(f, d, 'sawtooth', .03 * inn, w, g, .4)); if (h === 12 || h === 18) for (let i = 0; i < 3; i++) for (const [q, v] of [[1, .05], [2.4, .02], [3.9, .01]]) tone(392 * q, 2.2, 'sine', v * inn, i * 1.4, 392 * q, -.3); } wasH = h; }
  // 음악: 가게 안, 놀이공원 둘레
  const pd = Math.hypot(CAROUSEL.x - x, CAROUSEL.z - z), pv = near01(Math.max(0, pd - 25), 110); if (SH.cur) music(SH.cur.k, .55); else if (!mk && pv > .02 && !here?.in || pv > .25) music('park', pv * (mk ? .3 : .6)); else music(null);
};
