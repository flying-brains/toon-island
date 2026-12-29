// ================================================================ 구급차, 숲에 숨은 튜닝카(니트로), 소방차 물대포, 속도 집중선
EMG.amb = () => {
  const W = '#fffdf5', R = '#e8433b', D = '#33364a', T = '#2b2e3d', GL = '#7fc4e6', SL = '#e9edf0', CH = '#dfe5ea';
  extrude(W, [[.5, .4], [2.5, .4], [2.56, .66], [2.46, 1.02], [1.8, 1.16], [1.16, 1.92], [.5, 1.98]], 'x', -.92, .92); cb(D, 0, .28, 0, 1.6, .2, 4.9); cb(W, 0, .44, -1, 1.94, 1.62, 3.1); cb(SL, 0, 2.06, -1, 1.8, .07, 2.96);
  extrude(GL, [[.68, 1.14], [1.72, 1.14], [1.12, 1.8], [.68, 1.8]], 'x', -.935, .935); extrude(GL, [[1.76, 1.16], [1.86, 1.12], [1.2, 1.88], [1.1, 1.88]], 'x', -.8, .8);
  cb(R, 0, .84, -1, 1.955, .2, 3.115); cb('#ffd45e', 0, .76, -1, 1.953, .05, 3.113); cb(D, 0, .56, 2.52, 1.02, .24, .07); for (let i = 0; i < 2; i++) cb(SL, 0, .62 + i * .09, 2.56, .94, .03, .03); cb(CH, 0, .3, 2.56, 1.92, .2, .12); cb(CH, 0, .3, -2.58, 1.92, .16, .1);
  cb(D, 0, .5, -2.555, .025, 1.5, .02); for (const s of [-1, 1]) {
    cb(R, s * .925, .84, 1.42, .014, .2, 1.86); cb(D, s * .926, .5, 1.52, .012, 1.34, .022); cb(D, s * .926, .5, .62, .012, 1.34, .022); cb(SL, s * .94, 1.02, .82, .03, .045, .17); cb(GL, s * .48, 1.36, -2.56, .66, .46, .03); cb(SL, s * .12, 1.02, -2.575, .04, .2, .04); cb(R, s * .86, .62, -2.56, .16, .42, .04); cb('#ffb347', s * .86, 1.08, -2.56, .16, .12, .04); cb(GL, s * .975, 1.42, -.1, .02, .36, .8);
    cb(R, s * .98, 1.3, -1.5, .014, .6, .19); cb(R, s * .98, 1.505, -1.5, .014, .19, .6); beam(D, V3(s * .9, 1.18, 1.62), V3(s * 1.06, 1.24, 1.74), .035); cb(D, s * 1.07, 1.1, 1.74, .06, .3, .14); cyl(SL, s * .7, .7, 2.5, .15, .08, .15, 14, 'z'); mesh(new THREE.CylinderGeometry(.11, .11, .08, 12).rotateX(Math.PI / 2), headMat, s * .7, .7, 2.52);
    for (const z of [1.6, -1.6]) { cyl(D, s * .87, .4, z, .48, .14, .48, 18, 'x'); cyl(T, s * .86, .38, z, .38, .24, .38, 16, 'x'); cyl(SL, s * .88, .38, z, .2, .24, .2, 12, 'x'); } mesh(new THREE.BoxGeometry(.62, .16, .24), s < 0 ? sirenA : sirenB, s * .36, 2.05, .86); mesh(new THREE.BoxGeometry(.16, .1, .12), s > 0 ? sirenA : sirenB, s * .82, 2.1, -2.42); }
  cb(D, 0, 1.95, .86, 1.5, .03, .28);
};
{ const q = shops.find(q => q.k === 'clinic'), [x, z] = toW(q, 5.9, 3.7), m0 = matSet; matSet = 'w'; addVeh('amb', part(EMG.amb), x, yardY(q, x, z), z, q.a, { c: '#fffdf5' }); matSet = m0; }
// ---------------------------------------------------------------- 튜닝카: 낮고 넓은 차체, 큰 뒷날개, 바닥 네온.  경적 버튼이 니트로
SPEC.tuned = [20.5, .45, 20, 1.2]; MOTOR_R.tuned = [62, 225, 6, .065];
CARS.tuned = { ...VS.car, n: '튜닝카', i: '🏎️', acc: 1.1, minR: 4, w: 1.6, gl: 13.5, off: 1.15, r: .96, hw: .98, hl: 2.15, h: 1.16, seat: [.46, -.4], eye: 1.7, zoom: 7.6, cab: [.66, -1.3, .75] };
INN.tuned = { in: '#241f3a', dk: '#14121f', dash: '#1d1930', face: '#0d0b16', ink: '#3df0ff', nd: '#ff4fa3', g: 'digital', wh: [3, .155, .022, '#14121f'] };
const NEON = glow('#3df0ff'), FLAME = [glow('#ffb03c'), glow('#8fe9ff')];
const TUNC = '#6a35c9';
function tunedVeh(C, X0, Y0, Z0, yaw) {   // 창고에 있는 것과 오토샵에서 산 것이 같은 모형을 쓴다
  const m0 = matSet; matSet = 'w'; const D = '#23212f', Y = '#ffd45e', GL = '#7fc4e6', T = '#2b2e3d', CH = '#dfe5ea', fl = [], g = part(() => {
  cb(C, 0, .22, -.35, 1.8, .42, 3.45); extrude(C, [[1.3, .2], [2.12, .18], [2.14, .42], [1.3, .66]], 'x', -.9, .9); cb(D, 0, .14, 0, 1.7, .1, 4); extrude(C, [[-1.5, .64], [.78, .64], [.14, 1.09], [-.95, 1.09]], 'x', -.74, .74); extrude(GL, [[-1.24, .68], [.62, .68], [.08, 1.04], [-.88, 1.04]], 'x', -.755, .755); extrude(GL, [[.44, .68], [.8, .64], [.17, 1.08], [.04, 1.08]], 'x', -.64, .64); rearGlass(-1.5, .64, -.95, 1.09, .62); cb(C, 0, .68, -.42, 1.53, .38, .09);
  cb(D, 0, .12, 2.14, 1.94, .04, .3); cb(D, 0, .24, 2.135, 1.2, .17, .04); cb(CH, 0, .16, -2.13, 1.8, .1, .1); extrude(Y, [[.86, .652], [2.13, .435], [2.13, .425], [.86, .63]], 'x', -.19, .19); cb(Y, 0, 1.09, -.42, .38, .012, 1.02); cb(D, 0, .66, 1.12, .46, .09, .5); cb('#ff4fa3', 0, .68, 1.375, .4, .05, .02);
  for (const s of [-1, 1]) { for (const z of [1.3, -1.32]) { extrude(C, [[z - .52, .3], [z - .42, .6], [z - .2, .73], [z + .2, .73], [z + .42, .6], [z + .52, .3]], 'x', s > 0 ? .8 : -.98, s > 0 ? .98 : -.8); cyl(D, s * .92, .35, z, .39, .13, .39, 18, 'x'); cyl(T, s * .86, .34, z, .34, .26, .34, 16, 'x'); cyl(Y, s * .88, .34, z, .21, .26, .21, 10, 'x'); cyl(D, s * .89, .34, z, .07, .26, .07, 8, 'x'); }
    cb(D, s * .93, .15, 0, .1, .1, 1.7); extrude(Y, [[-.7, .34], [.7, .34], [.45, .42], [-.7, .47]], 'x', s > 0 ? .9 : -.912, s > 0 ? .912 : -.9); beam(D, V3(s * .58, .62, -1.86), V3(s * .62, 1.12, -1.98), .07); cb(D, s * .9, 1.02, -2, .035, .26, .46); cyl(CH, s * .66, .46, 2.08, .14, .06, .11, 12, 'z'); mesh(new THREE.CylinderGeometry(.1, .1, .07, 12).rotateX(Math.PI / 2), headMat, s * .66, .46, 2.11); cb('#ff4a3c', s * .55, .46, -2.09, .62, .07, .03); for (const x of [.3, .48]) cyl(CH, s * x, .28, -2.17, .065, .16, .065, 10, 'z'); mesh(new THREE.BoxGeometry(.05, .035, 2), NEON, s * .84, .13, 0); }
  extrude(C, [[-2.24, 1.13], [-1.76, 1.1], [-1.76, 1.13], [-2.24, 1.19]], 'x', -.89, .89); mirrors(C, .82, .68, .5); mesh(new THREE.BoxGeometry(1.5, .035, .05), NEON, 0, .13, 2.02);
  for (const s of [-1, 1]) for (const k of [0, 1]) { const m = mesh(new THREE.ConeGeometry(k ? .07 : .12, 1, 8).translate(0, .5, 0).rotateX(-Math.PI / 2), FLAME[k], s * .39, .28, -2.2 + k * .02); m.scale.setScalar(.001); m.castShadow = false; fl.push(m); }
}); g.children.unshift(g.children.pop()); matSet = m0; const v = addVeh('car', g, X0, Y0, Z0, yaw, { S: CARS.tuned, kind: 'tuned', c: C });
  v.act = () => { if (v.hp === 0 || v.sink || v.tp) return; if (v.cool > clock) { say(`니트로 충전 중 · ${Math.ceil(v.cool - clock)}초`); return; } v.ni = clock + 2.6; v.cool = clock + 10; say('🔥 니트로!'); noise(2.5, 900, .16, 'bandpass'); noise(.35, 300, .3); beep(140, 2.3, 'sawtooth', .035, 0, 420); if (opt.shake) FX.a = Math.max(FX.a, .22); };
  v.spc = () => v.ni > clock ? '니트로!' : v.cool > clock ? '충전 ' + Math.ceil(v.cool - clock) : '니트로';
  v.wk = () => { const on = v.ni > clock, k = on ? Math.min(1, (v.ni - clock) * 4) : 0; fl.forEach((m, i) => on ? m.scale.set(1, 1, k * (i % 2 ? .5 : .95) * (.8 + Math.random() * .5)) : m.scale.setScalar(.001)); };
  return v;
}
{
  // 창고는 서쪽(-x)을 보고 열려 있다.  지역 좌표의 앞은 +z
  LM(TUNE.x, TUNE.z, TUNE.a, (g0, s0) => { const Y = localY(s0), W1 = '#a5713f', W2 = '#8a5c34', RF = '#7a5548', IV = '#4f9a4c';
    box('#8d8a92', -2.7, -.7, -3.4, 2.7, .03, 3.5, 1); const wall = (x0, z0, x1, z1, h) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .55); for (let i = 0; i < n; i++) { if (hash(i, x0 * 3 + z1) > .93) continue; const x = lerp(x0, x1, (i + .5) / n), z = lerp(z0, z1, (i + .5) / n), v = x0 === x1; cb(i % 3 ? W1 : W2, x, 0, z, v ? .09 : .52, h - hash(i, 7) * .12, v ? .52 : .09); } col(Math.min(x0, x1) - .06, -.5, Math.min(z0, z1) - .06, Math.max(x0, x1) + .06, h, Math.max(z0, z1) + .06, true); };
    wall(-2.6, -3.3, -2.6, 3.3, 2.5); wall(2.6, -3.3, 2.6, 3.3, 2.5); wall(-2.6, -3.3, 2.6, -3.3, 2.6); for (const x of [-2.55, 2.55]) for (const z of [-3.2, 3.2]) cb('#6b4630', x, 0, z, .2, 2.7, .2); cb('#6b4630', 0, 2.42, 3.2, 5.3, .24, .22);
    for (const s of [-1, 1]) { extrude(RF, [[0, 3.55], [s * 3, 2.42], [s * 3, 2.54], [0, 3.69]], 'z', -3.7, 3.8); for (let i = 0; i < 4; i++) cb('#6b4630', s * 1.45, 2.92, -2.8 + i * 1.9, .1, .1, .1); }
    extrude(W2, [[-2.6, 2.6], [2.6, 2.6], [0, 3.55]], 'z', -3.36, -3.28); extrude(W2, [[-2.6, 2.6], [2.6, 2.6], [0, 3.55]], 'z', 3.2, 3.28);
    // 담쟁이와 덤불, 폐타이어, 드럼통
    blobN(8, () => { for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, a = hash(i, 1), b = hash(i, 2); if (i < 14) blob(i % 3 ? IV : '#66b356', s * (.4 + a * 2.7), 3.62 - (.4 + a * 2.7) * .37, -3.5 + b * 7, .5 + a * .3, .14, .5 + b * .35); else blob(i % 3 ? IV : '#66b356', s * 2.72, .4 + a * 1.9, -3 + b * 6, .12, .42, .5); } for (const [x, z, r] of [[-3.5, 3.4, .8], [3.5, 3.1, .9], [-3.4, -1, .7], [3.4, -2.4, .8], [0, -4.1, .9], [-2, -4, .7]]) blob('#58a552', x, Y(x, z) + r * .4, z, r, r * .8, r); });
    for (let i = 0; i < 3; i++) addGeo(new THREE.TorusGeometry(.26, .11, 6, 14).rotateX(Math.PI / 2), new THREE.Matrix4().setPosition(-2.05, .14 + i * .22, -2.75), '#2b2e3d'); cyl('#4d86c4', 2.1, .03, -2.8, .28, .85, .28, 14); cyl('#e8433b', 1.5, .03, -2.95, .28, .85, .28, 14); mesh(new THREE.BoxGeometry(1.3, .06, .1), NEON, 0, 2.3, -3.2); cb(W1, 2.2, .03, .8, .5, .8, 1.6); cb('#8f98a8', 2.2, .83, .8, .3, .12, .6); col(1.9, 0, -.05, 2.5, .9, 1.65); col(-2.4, 0, -3.1, -1.7, .8, -2.4); col(1.2, 0, -3.25, 2.4, .9, -2.5);
  });
  tunedVeh(TUNC, TUNE.x + .2, TY(TUNE.x, TUNE.z) + .03, TUNE.z, TUNE.a); }
// ---------------------------------------------------------------- 물줄기: 방울 하나하나가 포물선을 그리고, 떨어진 자리에서 잠깐 퍼진다
let BLAZE = null;   // 불난 건물 (8c_events.js): { hit(x, y, z) } 물방울이 닿으면 참
const waterM = basic({ color: '#c8efff', transparent: true, opacity: .82, depthWrite: false }, false), dropG = new THREE.IcosahedronGeometry(1, 0);
const mkJet = n => ({ im: fxPool(dropG, waterM, n), q: Array.from({ length: n }, () => ({ t: 9, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0 })), i: 0, e: 0, live: 0 }), _jv = V3(), _jz = V3(0, 0, 1);
function jet(J, dt, from, v) {   // from, v가 있으면 뿜는다
  if (from) { J.e = Math.min(3, J.e + dt * 30); while (J.e > 1) { J.e--; const q = J.q[J.i = (J.i + 1) % J.q.length], j = () => (Math.random() - .5) * .9, h = Math.random() * dt; Object.assign(q, { t: 0, s: 0, u: v.x + j(), v: v.y + j(), w: v.z + j() }); q.x = from.x + v.x * h; q.y = from.y + v.y * h; q.z = from.z + v.z * h; } J.live = 3; } else if ((J.live -= dt) < 0) { J.im.visible = false; return; }
  J.im.visible = true; const m = J.im; J.q.forEach((q, i) => {
    q.t += dt; if (!q.s && q.t < 3) { q.v -= 9.8 * dt; q.x += q.u * dt; q.y += q.v * dt; q.z += q.w * dt; if (BLAZE?.hit(q.x, q.y, q.z) || q.y < Math.max(TY(q.x, q.z), waterY(q.x, q.z)) + .05) { q.s = 1; q.t = 0; } }
    if (q.s ? q.t > .28 : q.t > 3) _fo.scale.setScalar(0); else if (q.s) { const k = q.t / .28; _fo.scale.set(.2 + k * .5, .14 * (1 - k), .2 + k * .5); _fo.quaternion.identity(); } else { const r = .07 + Math.min(q.t, 1.2) * .1; _fo.quaternion.setFromUnitVectors(_jz, _jv.set(q.u, q.v, q.w).normalize()); _fo.scale.set(r, r, r + .3); }
    _fo.position.set(q.x, q.y, q.z); _fo.updateMatrix(); m.setMatrixAt(i, _fo.matrix); }); m.instanceMatrix.needsUpdate = true; _fo.quaternion.identity(); _fo.scale.setScalar(1);
}
const _wp_ = V3(), _wv_ = V3(), _wq_ = new THREE.Quaternion();
function aimMon(g, v) { const m = g.children.find(c => c.name === 'mon'); g.updateMatrixWorld(); _wq_.setFromRotationMatrix(g.matrixWorld).invert(); _jv.copy(v).normalize().applyQuaternion(_wq_); m.children[0].rotation.set(-Math.asin(clamp(_jv.y, -1, 1)), Math.atan2(_jv.x, _jv.z), 0, 'YXZ'); return _wp_.set(0, 0, .72).applyEuler(m.children[0].rotation).add(m.position).applyMatrix4(g.matrixWorld); }
const JETS = [mkJet(64), mkJet(64)];   // 플레이어, 사건의 소방차
{ const v = vehs.find(v => v.type === 'fire'); v.act = () => { if (v.hp === 0 || v.sink || v.tp) return; v.wa = !v.wa; say(v.wa ? '💦 물 뿌리기! 보는 쪽으로 나가요 · 시점을 위아래로 돌리면 거리가 바뀌어요' : '물을 잠갔어요'); msgT = 2.6; beep(v.wa ? 240 : 420, .25, 'sawtooth', .04, 0, v.wa ? 420 : 200); }; v.spc = () => v.wa ? '물 끄기' : '물 뿌리기'; v.jt = 0;
  worldAnims.push({ x: 0, z: 0, far: true, fns: [dt => { if (v.wa && (v !== P.veh || v.hp === 0 || v.sink || v.tp)) v.wa = false; if (!v.wa && JETS[0].live <= 0) return; let p = null; if (v.wa) { const y = cam.yaw + Math.PI, e = clamp(cam.fpv ? .35 - cam.pitch : .72 - cam.pitch, .02, 1.05), s = 17.5; _wv_.set(Math.sin(y) * Math.cos(e) * s, Math.sin(e) * s, Math.cos(y) * Math.cos(e) * s); p = aimMon(v.g, _wv_); _wv_.x += Math.sin(P.yaw) * v.v; _wv_.z += Math.cos(P.yaw) * v.v; if ((v.jt -= dt) < 0) { v.jt = .3; noise(.42, 1900, .05, 'bandpass'); } } jet(JETS[0], dt, p, _wv_); }] }); }
// ---------------------------------------------------------------- 속도 집중선: 한 번 그린 그림 한 장을 흐리게 겹치고, 뒤집기만 해서 떨리게 한다
const RUSH = { k: 0, t: 0, i: 0, el: (() => { const c = document.createElement('canvas'); c.width = 960; c.height = 480; c.id = 'rush'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;display:none;will-change:transform,opacity'; const g = c.getContext('2d'); g.fillStyle = '#fff'; const R = mkRng(77); for (let i = 0; i < 92; i++) { const a = (i + R() * .9) / 92 * Math.PI * 2, r0 = .56 + R() * .34, w = .005 + R() * .013, p = (b, r) => [480 + Math.cos(b) * 480 * r, 240 + Math.sin(b) * 240 * r]; g.globalAlpha = .45 + R() * .55; g.beginPath(); g.moveTo(...p(a, r0)); g.lineTo(...p(a - w, 1.6)); g.lineTo(...p(a + w, 1.6)); g.fill(); } document.getElementById('c').after(c); return c; })() };
function updRush(dt) {
  const v = P.veh, s = v && (v.S.boat || v.S.air || v.sink || v.tp) ? 0 : v || P.kart ? P.speed : 0, ni = v?.ni > clock, want = Math.min(1, sm(17.5 * FAST, 22.5 * FAST, s) + (ni ? .45 : 0)); RUSH.k = lerp(RUSH.k, want, 1 - Math.exp(-dt * (want > RUSH.k ? 5 : 3.5))); if (want === 0 && RUSH.k < .02) RUSH.k = 0;
  const e = RUSH.el, on = RUSH.k > 0; if (RUSH.on !== on) { RUSH.on = on; e.style.display = on ? 'block' : 'none'; } if (!on || (RUSH.t -= dt) > 0) return; RUSH.t = .06; const i = RUSH.i = (RUSH.i + 1 + rint3()) % 8; e.style.transform = `scale(${(i & 1 ? -1 : 1) * (1.02 + (i >> 2) * .09)},${(i & 2 ? -1 : 1) * (1.02 + (i >> 2) * .09)})`; e.style.opacity = (RUSH.k * .62).toFixed(2);
}
function rint3() { return Math.random() * 3 | 0; }
{ const d = addWork('dozer', -402, -735, -2.2); d.hint = 1; }   // 연구소로 들어가는 길목에 세워 둔 불도저
