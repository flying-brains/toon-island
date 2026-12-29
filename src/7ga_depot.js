// ================================================================ 재활용센터의 쓰레기 수거차·청소차, 카센터의 렉카, 오토샵의 운반 트럭
Object.assign(VS, {
  trash: { n: '쓰레기 수거차', i: '🚛', top: 13, rev: 5, acc: .6, minR: 6, w: 1, off: 2.05, r: 1.08, hw: 1.06, hl: 3.12, h: 2.6, seat: [1.1, 2.25], eye: 2.9, zoom: 11.5, slope: .75, shut: 1, cab: [1.55, 1.55, 2.8], nose: 3.05, near: 1 },
  sweep: { n: '청소차', i: '🧹', top: 9, rev: 4, acc: .9, minR: 4.2, w: 1.2, off: 1.3, r: 1, hw: 1.02, hl: 2.35, h: 2.35, seat: [1.1, 1.35], eye: 2.8, zoom: 9.6, slope: .75, shut: 1, cab: [1.55, .65, 1.9], nose: 2.15, near: 1 },
});
SPEC.trash = [13, .5, 19, 2]; SPEC.sweep = [9, .55, 19, 1.5]; MOTOR_R.trash = [28, 84, 5, .075]; MOTOR_R.sweep = [40, 88, 3, .06];
INN.trash = { in: '#6f8578', dk: '#26352d', dash: '#3f6b54', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'three', wh: [2, .21, .018, '#26352d'] };
INN.sweep = { in: '#d9cfae', dk: '#4a4334', dash: '#b98f35', face: '#fffdf5', ink: '#4a4334', nd: '#e8433b', g: 'pod', wh: [3, .19, .018, '#4a4334'] };
{ const { cabin, whl, arch } = TRKB, D = '#33364a', SL = '#e9edf0', CH = '#dfe5ea', W_ = '#fffdf5', Y = '#ffd45e';
  EMG.trash = () => { const C = '#3f9a6b', K_ = '#2f7d54'; cabin(C, .55); arch(2.25); whl(.88, 2.25, .4); whl(.86, -1.2, .4); whl(.86, -2.08, .4); cb(D, 0, .42, -.25, 1.2, .3, 5.6); cb(CH, 0, .36, 3.14, 2.02, .24, .12);
    extrude(C, [[1.15, .84], [-2.15, .84], [-2.15, 2.56], [1, 2.56], [1.15, 2.42]], 'x', -1.01, 1.01); cb(W_, 0, .9, -.5, 2.05, .13, 3.2);
    for (const s of [-1, 1]) { for (const z of [-1.95, .95]) cb(K_, s * 1.02, 1.08, z, .05, 1.36, .12); beam(Y, V3(s * .97, 1.05, -3.02), V3(s * .97, 1.75, -3.02), .045); cb('#8c1f22', s * .84, .47, -3.09, .24, .13, .05); cb('#ffb347', s * .56, .47, -3.09, .14, .11, .05); extrude(K_, [[-2.15, .66], [-3.08, .66], [-3.08, 1.05], [-2.8, 1.95], [-2.15, 1.95]], 'x', s > 0 ? .84 : -.94, s > 0 ? .94 : -.84); }
    extrude(K_, [[-2.15, 1.95], [-2.8, 1.95], [-2.68, 2.34], [-2.15, 2.46]], 'x', -.94, .94); cb(D, 0, .66, -2.6, 1.68, .1, .84); cb(Y, 0, .66, -3.04, 1.68, .34, .06); cb('#23283a', 0, .76, -2.2, 1.68, 1.19, .08); blobN(7, () => { for (const [x, z, r, c] of [[-.45, -2.6, .3, '#5b6478'], [.12, -2.66, .27, '#4d7f6a'], [.55, -2.58, .3, '#5b6478']]) blob(c, x, .96, z, r, r * .82, r * .8); });
    const m = board(1.9, .74, (g, w, h) => { g.fillStyle = W_; g.fillRect(0, 0, w, h); g.fillStyle = K_; g.font = `800 ${h * .5}px ${FONT}`; g.fillText('♻ 깨끗한 섬', w / 2, h * .54, w * .92); }); for (const k of [1, 3]) at(0, 0, 0, k, () => mesh(new THREE.PlaneGeometry(1.9, .74), m, k === 1 ? .5 : -.5, 1.62, 1.018)); };
  EMG.sweep = () => { const C = '#f2b63c', O = '#d9902a'; cabin(C, -.35); arch(1.35); whl(.88, 1.35, .4); arch(-1.55); whl(.88, -1.55, .4); cb(D, 0, .42, -.2, 1.3, .3, 4.2); cb(CH, 0, .36, 2.23, 1.96, .24, .12); cb(CH, 0, .36, -2.32, 1.9, .16, .1);
    extrude(W_, [[.25, .74], [-2.28, .74], [-2.28, 1.72], [-1.98, 2.16], [.1, 2.16], [.25, 2]], 'x', -.97, .97); cb(C, 0, .98, -1.02, 1.97, .2, 2.4); cb(D, 0, 1.24, -2.29, 1.3, .4, .03); for (let i = 0; i < 3; i++) cb(SL, 0, 1.3 + i * .11, -2.31, 1.2, .035, .02); cyl('#8d93a8', .5, 2.16, -1.1, .22, .16, .22, 14); beam(D, V3(-.6, 2.2, -1.5), V3(-.6, 2.2, -.1), .16);
    for (const s of [-1, 1]) { cb('#8c1f22', s * .84, .8, -2.29, .22, .14, .04); cb('#ffb347', s * .84, .97, -2.29, .22, .08, .04); beam(D, V3(s * .8, .66, -.3), V3(s * 1.04, .34, -.3), .07); }
    cyl('#5b8fd0', 0, .27, -.75, .24, 1.8, .24, 14, 'x');
    for (const s of [-1, 1]) { const b = part(() => { cyl(D, 0, .2, 0, .14, .1, .14, 10); cyl(O, 0, .13, 0, .3, .08, .24, 14); for (let i = 0; i < 9; i++) { const a = i * .698; beam('#5b8fd0', V3(Math.cos(a) * .24, .15, Math.sin(a) * .24), V3(Math.cos(a) * .44, .02, Math.sin(a) * .44), .075); } }); b.name = 'br'; b.position.set(s * 1.04, .02, -.3); G.add(b); } };
}
function parkDepot(k, q, x, z, turn = 0) { const [a, b] = toW(q, x, z), m0 = matSet; matSet = 'w'; const v = addVeh(k, part(EMG[k]), a, yardY(q, a, b), b, q.a + turn, { c: k === 'trash' ? '#3f9a6b' : '#f2b63c' }); matSet = m0; return v; }
{ const S = k => shops.find(q => q.k === k), R = S('recy'), F = S('cfix'), A = S('auto'), lift = (q, v) => { v.home.y = v.pos.y = yardY(q, v.pos.x, v.pos.z); vsync(v); pose(v); };
  if (R) { parkDepot('trash', R, -9.9, 4.9); const v = parkDepot('sweep', R, -6.7, 4.2), B = v.g.children.filter(c => c.name === 'br'); let t = 0;
    v.wk = (v, dt) => { const on = v === P.veh && !v.sink && v.hp !== 0, w = on ? 3 + Math.min(6, Math.abs(v.v)) * 1.6 : 0; v.bw = lerp(v.bw || 0, w, 1 - Math.exp(-dt * 3)); if (v.bw > .02) B.forEach((b, i) => { b.rotation.y += (i ? 1 : -1) * v.bw * dt; }); if (on && Math.abs(v.v) > .5 && (t -= dt) < 0) { t = .22; noise(.24, 1500, .035, 'bandpass'); } }; }
  if (F) { const [x, z] = toW(F, 8.7, 5.2); lift(F, parkHaul('tow', x, z, F.a)); }
  if (A) { const [x, z] = toW(A, -5.6, 4.4); lift(A, parkHaul('haul', x, z, A.a + HPI)); } }
