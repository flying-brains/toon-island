const seats = [];
const hlAt = (k, x, y, z, bx, bz) => (G.hl ??= []).push([k, wpos(x, y, z), wpos(bx, y, bz)]);   // 주민이 쓰는 자리와 바라보는 점 (8m_homelife)
const legs = (c, w, d, h, r = .05) => { for (const x of [-1, 1]) for (const z of [-1, 1]) cb(c, x * w / 2, 0, z * d / 2, r, h, r); };
const rug = (x0, y, z0, x1, z1, c, c2) => { box(c, x0, y, z0, x1, y + .012, z1); box(c2, x0 + .15, y, z0 + .15, x1 - .15, y + .018, z1 - .15); box(c, x0 + .3, y, z0 + .3, x1 - .3, y + .024, z1 - .3); };
const picture = (x, y, z, w, h, k, fn) => at(x, y, z, k, () => { cb('#6b4630', 0, 0, .02, w, h, .04); cb('#fff8e8', 0, .05, .03, w - .1, h - .1, .04); fn(w - .1, h - .1); });
function sofa(w, c, c2, n) {
  cb(c, 0, .08, 0, w, .3, .9); cb(c, 0, .38, -.34, w, .5, .22); for (const s of [-1, 1]) cb(c, s * (w / 2 - .1), .38, .05, .2, .24, .8); legs('#4a3428', w - .2, .7, .08, .07);
  const iw = (w - .4) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + .2 + iw * (i + .5); cb(c2, x, .38, .1, iw - .03, .12, .68); cb(c2, x, .5, -.17, iw - .05, .36, .14); hlAt('sofa', x, .5, .12, x, 1); }
  col(-w / 2, 0, -.45, w / 2, .5, .45); col(-w / 2, .5, -.45, w / 2, .88, -.22);
  const p = wpos(0, .5, .12), e = wpos(0, 0, .85), d = e.clone().sub(p); (item(wpos(0, .75, .3), () => '앉기', null, { seat: { p, e, yaw: Math.atan2(d.x, d.z) }, r: 1.3, id: '소파' }));
}
function chair(x, z, k, c = '#a5653a') { at(x, 0, z, k, () => { legs(c, .38, .38, .45); cb(c, 0, .43, 0, .45, .05, .45); for (const s of [-1, 1]) cb(c, s * .19, .48, -.2, .05, .5, .05); cb(c, 0, .72, -.2, .4, .22, .035); col(-.22, 0, -.22, .22, .5, .22); }); }
function shelf(w, h, c = '#a5653a', rows = 4) {
  box(c, -w / 2, 0, -.17, w / 2, h, -.14); for (const s of [-1, 1]) cb(c, s * (w / 2 - .02), 0, 0, .04, h, .34); col(-w / 2, 0, -.17, w / 2, h, .17);
  for (let i = 0; i <= rows; i++) { const y = i * (h - .04) / rows; cb(c, 0, y, 0, w, .04, .34); if (i === rows) break; let x = -w / 2 + .07; while (x < w / 2 - .14) { const bw = .035 + rnd() * .035, bh = (h / rows) * (.55 + rnd() * .25); if (rnd() > .14) box(['#e8705a', '#4d86c4', '#f2c14e', '#5aa37c', '#8a6bbf', '#f5efe2'][rnd() * 6 | 0], x, y + .04, -.12, x + bw, y + .04 + bh, .1); x += bw + .006; } }
}
function plant(x, y, z, s = 1, pot = '#d9774f') { cyl(pot, x, y, z, .15 * s, .3 * s, .2 * s); cyl('#5a4030', x, y + .3 * s, z, .17 * s, .01, .17 * s); for (let i = 0; i < 7; i++) { const a = i * .9; blob(i % 2 ? '#4f9d58' : '#69b866', x + Math.cos(a) * .15 * s, y + (.5 + (i % 3) * .16) * s, z + Math.sin(a) * .15 * s, .13 * s, .2 * s); } col(x - .17 * s, y, z - .17 * s, x + .17 * s, y + .9 * s, z + .17 * s); }
function bed(w, l, c, c2) {
  cb('#8a5a3a', 0, 0, .04, w + .1, 1.05, .08); cb('#8a5a3a', 0, .1, l / 2, w + .08, .22, l); cb('#fffdf5', 0, .32, l / 2 + .04, w, .2, l - .06); cb(c, 0, .36, l * .62, w + .06, .2, l * .74); cb(c2, 0, .37, l * .3, w + .065, .2, .24); legs('#5a3b28', w - .1, 0, .12, .08);
  for (const s of w > 1.2 ? [-1, 1] : [0]) cb('#ffffff', s * w * .24, .52, .28, w > 1.2 ? w * .4 : w * .7, .13, .36), hlAt('bed', s * w * .24, .72, .14, s * w * .24, 2); col(-w / 2 - .05, 0, 0, w / 2 + .05, .56, l + .02);
}
const drawers = (c, w, h, d, r, n = 1) => { cb(c, 0, 0, 0, w, h, d, 1); for (let i = 0; i < r; i++) for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * w / n, y = .05 + i * (h - .07) / r; cb(WHITE, x, y, d / 2 + .008, w / n - .05, (h - .07) / r - .03, .016); blob('#ffcf4d', x, y + (h - .07) / r / 2 - .02, d / 2 + .035, .02); } };
// 섬의 시계: 실제 1초 = 섬의 1분 (하루 24분).  night 0 낮 ~ 1 밤, dusk 노을빛 세기
let night = 0, dusk = 0, tod = 9, todGo = null; const skipTo = h => { todGo = tod + (((h - tod) % 24 + 24) % 24 || 24); };


const CAB = '@cab*.75', TOP = '#f0e2cb';
let CH = 2.7, carGroup = 's0';   // 현재 방 천장 높이
function rearGlass(z0, y0, z1, y1, w, c = '#7fc4e6') { const z = z1 - z0, y = y1 - y0, l = Math.hypot(z, y), p = (t, o) => [z0 + z * t - y / l * o, y0 + y * t + z / l * o]; extrude(c, [p(.12, -.02), p(.88, -.02), p(.88, .016), p(.12, .016)], 'x', -w, w); }   // 뒤로 기운 지붕 뒷면(아래 z0,y0 → 위 z1,y1)의 유리
function carBody(c) {
  cb(c, 0, .3, 0, 1.75, .5, 4.1); cb('#33364a', 0, .22, 0, 1.6, .12, 3.9); extrude(c, [[-1.6, .8], [.85, .8], [.35, 1.35], [-1.3, 1.35]], 'x', -.78, .78); extrude('#7fc4e6', [[-1.45, .84], [.7, .84], [.27, 1.29], [-1.22, 1.29]], 'x', -.795, .795); extrude('#7fc4e6', [[.55, .84], [.87, .8], [.38, 1.33], [.3, 1.33]], 'x', -.68, .68); rearGlass(-1.6, .8, -1.3, 1.35, .66); cb(c, 0, .82, -.35, 1.6, .5, .1);
  for (const x of [-.82, .82]) for (const z of [-1.3, 1.3]) { cyl('#2b2e3d', x, .32, z, .32, .22, .32, 22, 'x'); cyl('#dfe5ea', x + Math.sign(x) * .02, .32, z, .17, .22, .17, 16, 'x'); } cb('#dfe5ea', 0, .32, 2.08, 1.7, .14, .1); cb('#dfe5ea', 0, .32, -2.08, 1.7, .14, .1); cb('#33364a', 0, .5, 2.05, .8, .18, .04);
}
const headMat = glow('#fff7d0');

const F = {
  fireplace: () => {   // 벽난로
  for (const s of [-1, 1]) cb(BRICK, s * .62, 0, .2, .36, 1.1, .4, 0, 'brick'); cb(BRICK, 0, .75, .2, .9, .35, .4, 0, 'brick'); cb('#3a3038', 0, 0, .03, .9, .8, .06); cb('#8d8a92', 0, 0, .3, 1.8, .06, .75, 1);
  cb('#8a5a3a', 0, 1.1, .22, 1.8, .1, .52); cb(BRICK, 0, 1.2, .14, 1.3, CH - 1.2, .28, 0, 'brick'); col(-.8, 0, 0, .8, CH, .42);
  for (const [x, z, k] of [[0, .16, 0], [0, .28, .05]]) cyl('#6d4630', x, .14 + k, z, .06, .6, .06, 10, 'x'); picture(0, 1.45, .28, .9, .6, 0, (w, h) => { cb('#8fd0ee', 0, .05, .04, w, h, .04); cb('#ffd45e', .2, .36, .05, .1, .1, .04); cb('#5aa37c', 0, .05, .05, w, .17, .04); });
  cb('#ffcf4d', -.65, 1.2, .3, .09, .22, .09); cyl('#8fd0ee', .65, 1.2, .3, .06, .2, .04);
  const fl = part(() => { }); const mats = [glow('#ff7a2e'), glow('#ffc13b'), glow('#fff3b0')];
  const fs = [[0, .3, .5, 0], [-.18, .2, .36, 0], [.18, .2, .34, 0], [0, .19, .34, 1], [-.17, .11, .2, 1], [.17, .11, .2, 1], [0, .09, .18, 2]].map(([x, r, h, m], i) => { const g = new THREE.ConeGeometry(r * .6, h, 8); g.translate(0, h / 2, 0); return mesh(g, mats[m], x, .16, .2 + m * .06, fl); });
  fl.visible = true; G.add(fl); const st = S({ on: true }); let t = 0;
  anims.push(dt => { t += dt; fl.visible = st.on; fs.forEach((f, i) => f.scale.set(1 + .12 * Math.sin(t * 9 + i * 2), 1 + .28 * Math.sin(t * 11 + i * 1.7), 1)); });
  item(wpos(0, .7, .5), () => st.on ? '벽난로 끄기' : '벽난로 켜기', () => { st.on = !st.on; noise(.5, st.on ? 1200 : 400, .2); }, { id: '벽난로' });
},
  coffee: () => { legs('#6d4630', .5, .9, .36); cb('#a5653a', 0, .36, 0, .65, .06, 1.1); cb('#4d86c4', .08, .42, .2, .22, .04, .3); cyl('#f5efe2', -.1, .42, -.25, .05, .1); col(-.32, 0, -.55, .32, .42, .55); },
  piano: () => {   // 피아노
  cb('#5b3a4a', 0, 0, 0, 1.45, 1.15, .4); cb('#5b3a4a', 0, .6, .3, 1.45, .1, .3); cb('#fffdf5', 0, .7, .33, 1.3, .03, .2); for (let i = 0; i < 18; i++) if (![2, 6, 9, 13, 16].includes(i)) cb('#23283a', -.6 + i * .07, .73, .28, .035, .025, .11);
  for (const s of [-1, 1]) cb('#5b3a4a', s * .66, 0, .38, .08, .62, .08); cb('#fff8e8', 0, .88, .21, .5, .24, .02); col(-.72, 0, -.2, .72, 1.15, .45);
  const notes = [], st = S({ t: -1 }); for (let i = 0; i < 4; i++) { const n = part(() => { blob('#23283a', 0, 0, 0, .055, .042, .02); cb('#23283a', .045, 0, 0, .016, .2, .016); cb('#23283a', .08, .16, 0, .08, .04, .016); }); n.visible = false; G.add(n); notes.push(n); } const o = wpos(0, 1.2, .1);
  anims.push(dt => { if (st.t < 0) return; st.t += dt; notes.forEach((n, i) => { const p = (st.t * .6 + i * .25) % 1; n.visible = st.t < 4; n.position.set(o.x + Math.sin(p * 7 + i) * .15 + (i - 1.5) * .25, o.y + p * .8, o.z + .2); n.scale.setScalar(Math.sin(p * Math.PI)); }); if (st.t >= 4) st.t = -1; });
  item(wpos(0, .95, .5), () => '피아노 연주', () => { if (st.t >= 0) return; st.t = 0; [523, 523, 784, 784, 880, 880, 784, 0, 698, 698, 659, 659, 587, 587, 523].forEach((f, i) => f && beep(f, .4, 'triangle', .13, i * .25)); }, { id: '피아노' });
},
  diningSet: () => {
  legs('#6d4630', 1.6, .75, .72, .08); cb('#a5653a', 0, .72, 0, 1.9, .06, 1); col(-.95, 0, -.5, .95, .78, .5); cb('#f5e3c0', 0, .78, 0, .4, .008, 1.0);
  for (const [x, z] of [[-.5, .3], [.5, .3], [-.5, -.3], [.5, -.3]]) { cyl('#fff', x, .78, z, .13, .015, .15); cyl('#8fd0ee', x + .22, .78, z, .035, .11, .045); }
  cyl('#e8dccb', 0, .78, 0, .1, .07, .19); for (const [c, x, z] of [['#e8433b', -.06, .02], ['#f2c14e', .06, .04], ['#69b866', 0, -.07]]) blob(c, x, .88, z, .065);
  for (const x of [-.5, .5]) { chair(x, .78, 2); chair(x, -.78, 0); for (const s of [-1, 1]) hlAt('eat', x, .48, s * .78, x, 0); }
},
  sideboard: () => { drawers('#8a5a3a', 1.6, .85, .4, 2, 3); cyl('#e8705a', -.5, .85, 0, .08, .3, .05); for (let i = 0; i < 5; i++) blob(['#ffd45e', '#ff9db0', '#fff'][i % 3], -.5 + Math.cos(i * 1.3) * .1, 1.27 + (i % 2) * .08, Math.sin(i * 1.3) * .08, .06); },
  counters: () => {   // 싱크·가스레인지 라인: x -1.7 ~ 1.7
  cb(CAB, 0, .1, -.02, 3.4, .8, .58); cb('#33364a', 0, 0, -.05, 3.4, .1, .5); cb(TOP, 0, .9, 0, 3.4, .05, .64); col(-1.7, 0, -.33, 1.7, .95, .32); for (let i = 0; i < 6; i++) if (i !== 4) { const x = -1.42 + i * .567; cb('@cab', x, .15, .28, .5, .7, .025); cb('#ffcf4d', x + .18, .65, .3, .025, .13, .03); }
  cb('#c6d0d6', -.4, .955, .02, .72, .012, .42); cb('#77858f', -.4, .957, .02, .62, .014, .34); cyl('#c6d0d6', -.4, .95, -.22, .022, .3); cb('#c6d0d6', -.4, 1.23, -.13, .035, .035, .22);
  const w = mesh(new THREE.CylinderGeometry(.018, .025, .26, 8), glow('#7fd4ff'), -.4, 1.1, -.03), st = S({ on: false }); let t = 0; anims.push(dt => { t += dt; w.visible = st.on; w.scale.x = w.scale.z = 1 + .3 * Math.sin(t * 30); if (st.on && Math.random() < dt * 5) noise(.2, 2500, .025); });
  item(wpos(-.4, 1.15, .1), () => st.on ? '수도 잠그기' : '수도 틀기', () => { st.on = !st.on; beep(400, .05); }, { id: '수도', on: () => st.on, set: v => { st.on = !!v; } });
  // 켜 둔 가스불: 냄비 밑 불꽃과 김
  const gs = S({ on: false }), fl = part(() => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const [c, h, r] of [['#4fb4ff', .1, .032], ['#ffb347', .06, .02]]) addGeo(new THREE.ConeGeometry(r, h, 5), new THREE.Matrix4().makeTranslation(Math.cos(a) * .125, h / 2, Math.sin(a) * .125 + (c === '#ffb347' ? .012 : 0)), c); } }), sv = basic({ color: '#fff', transparent: true, opacity: .5, depthWrite: false }, false), sm = [0, 1, 2, 3].map(() => mesh(new THREE.IcosahedronGeometry(.09, 1), sv, .7, 1.3, -.14)), o = wpos(.7, 1.12, -.14); place(fl, .7, .965, -.14); let gt = 0; const show = () => { fl.visible = gs.on; for (const s of sm) s.visible = gs.on; }; show();
  anims.push(dt => { if (!gs.on) return; gt += dt; fl.scale.y = 1 + .25 * Math.sin(gt * 23); sm.forEach((s, i) => { const p = (gt * .5 + i / 4) % 1; s.position.set(o.x + Math.sin(p * 5 + i) * .07, o.y + p * .45, o.z); s.scale.setScalar(.4 + p * 1.2 * (1 - p * .4)); }); if (Math.random() < dt * 4) noise(.2, 700, .02); });
  item(wpos(.85, 1.15, .1), () => gs.on ? '가스불 끄기' : '요리하기', () => { if (!gs.on) return cookAt(); gs.on = false; show(); noise(.08, 1800, .15); beep(300, .07, 'sine', .07); }, { id: '가스레인지', on: () => gs.on, set: v => { gs.on = !!v; show(); } }); hlAt('cook', .85, 0, .72, .85, 0); hlAt('sink', -.4, 0, .72, -.4, 0);
  // 가스레인지
  cb('#e9edf0', .85, .02, .02, .66, .9, .62); cb('#33364a', .85, .25, .33, .5, .36, .02); cb('#c6d0d6', .85, .68, .35, .5, .03, .03); cb('#33364a', .85, .95, 0, .64, .015, .56); for (const [x, z] of [[.7, .14], [1, .14], [.7, -.14], [1, -.14]]) cyl('#6b7186', x, .965, z, .1, .012); for (let i = 0; i < 4; i++) cyl('#e8433b', .64 + i * .14, .83, .34, .025, .03, .025, 12, 'z');
  cyl('#e8433b', .7, .98, -.14, .1, .13, .11); cyl('#e8433b', .7, 1.11, -.14, .115, .02, .115); cb('#e9edf0', .85, 1.6, -.1, .66, .12, .46); cb('#e9edf0', .85, 1.72, -.16, .3, 1, .3);
  for (const [x, ww] of [[-1.42, .5], [1.45, .46]]) { cb(CAB, x, 1.5, -.15, ww, .85, .34); cb('@cab', x, 1.55, .03, ww - .08, .75, .02); cb('#ffcf4d', x + (x < 0 ? .15 : -.13), 1.6, .05, .025, .13, .03); }
  cb('#e39a3b', -1.35, .95, -.1, .24, .2, .2); cyl('#5aa37c', 1.45, .95, -.05, .08, .22);
},
  fridge: () => {   // 냉장고
  const c = '@fridge', W = .76, H = 1.8; box(c, -W / 2, 0, -.33, W / 2, H, -.29); for (const s of [-1, 1]) box(c, s > 0 ? W / 2 - .05 : -W / 2, 0, -.33, s > 0 ? W / 2 : -W / 2 + .05, H, .28); for (const [a, b] of [[0, .08], [1.2, 1.26], [H - .05, H]]) box(c, -W / 2, a, -.33, W / 2, b, .28); col(-W / 2, 0, -.33, W / 2, H, .33);
  box('#eafaff', -W / 2 + .05, .08, -.29, W / 2 - .05, 1.2, -.28); for (const y of [.42, .78]) box('#cfe9f2', -W / 2 + .05, y, -.28, W / 2 - .05, y + .02, .2);
  for (const [k, x, y, w, h] of [['#fff', -.22, .8, .1, .26], ['#e8433b', -.05, .8, .12, .14], ['#69b866', .15, .8, .16, .12], ['#ffcf4d', -.18, .44, .2, .1], ['#ff9db0', .12, .44, .16, .17], ['#69b866', -.12, .08, .3, .16], ['#e39a3b', .2, .08, .13, .22]]) cb(k, x, y, 0, w, h, .16);
  const li = mesh(new THREE.BoxGeometry(.3, .03, .1), glow('#fffbe0'), 0, 1.18, 0);
  const d1 = part(() => { box(c, 0, .02, 0, W, 1.2, .06); box('#fff3d6', .04, .06, -.02, W - .04, 1.16, 0); box('#e9edf0', W - .09, .7, .06, W - .05, 1.1, .1); }), d2 = part(() => { box(c, 0, 1.23, 0, W, H, .06); box('#e9edf0', W - .09, 1.3, .06, W - .05, 1.55, .1); for (const [k, x, y] of [['#e8433b', .2, 1.6], ['#4d86c4', .35, 1.5], ['#69b866', .25, 1.42]]) box(k, x, y, .06, x + .07, y + .07, .07); });
  place(d1, -W / 2, 0, .28); place(d2, -W / 2, 0, .28); const a = tween(v => { swing(d1, 'y', -v * 1.5); li.visible = v > .05; }, 2.8);
  item(wpos(0, 1, .4), () => a.to ? '냉장고 닫기' : '냉장고 열기', () => { a.to = 1 - a.to; noise(.1, 500, .25); if (a.to) beep(1200, .06, 'sine', .05, .15); }, { id: '냉장고', open: () => !!a.to });
},
  island: () => { cb(CAB, 0, .08, 0, 1.6, .82, .6); cb('#33364a', 0, 0, 0, 1.5, .08, .5); cb(TOP, 0, .9, .05, 1.8, .06, .85); col(-.9, 0, -.38, .9, .96, .48); cyl('#fff', .5, .96, .1, .08, .04, .16); for (let i = 0; i < 3; i++) blob('#f2c14e', .45 + i * .06, 1.03, .1 + (i % 2) * .06, .045); cb('#a5653a', -.3, .96, .1, .4, .03, .26); cb('#e39a3b', -.33, .99, .1, .24, .09, .11);
  for (const x of [-.55, 0, .55]) { cyl('#e8705a', x, .62, .75, .17, .07); cyl('#33364a', x, 0, .75, .025, .62); cyl('#33364a', x, 0, .75, .16, .02); col(x - .15, 0, .6, x + .15, .69, .9); } },
  tv: () => {   // TV
  drawers('#a5653a', 1.8, .45, .42, 1, 3); cb('#23283a', 0, .45, 0, .5, .04, .22); cb('#23283a', 0, .47, -.02, .1, .1, .06); cb('#23283a', 0, .55, 0, 1.5, .88, .07);
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const st = S({ ch: 0, t: 0, d: 0 }), m = basic({ map: t }); mesh(new THREE.PlaneGeometry(1.42, .8), m, 0, .99, .04);
  const draw = () => {
    const T = st.t; if (!st.ch) { g.fillStyle = '#39405a'; g.fillRect(0, 0, 256, 144); g.fillStyle = '#4b5474'; g.beginPath(); g.moveTo(150, 0); g.lineTo(200, 0); g.lineTo(110, 144); g.lineTo(60, 144); g.fill(); }
    if (st.ch === 1) { g.fillStyle = '#8fd8ff'; g.fillRect(0, 0, 256, 144); g.fillStyle = '#ffd45e'; g.beginPath(); g.arc(210, 32, 17, 0, 7); g.fill(); g.fillStyle = '#69b866'; g.fillRect(0, 108, 256, 36); for (let i = 0; i < 4; i++) { const x = 280 - (T * 70 + i * 85) % 340; g.fillStyle = '#d8433b'; g.fillRect(x, 88, 18, 20); } const y = 74 - Math.abs(Math.sin(T * 3.2)) * 44; g.fillStyle = '#ff7a3c'; g.fillRect(60, y + 14, 28, 20); g.fillRect(63, y - 6, 22, 17); g.fillStyle = '#23283a'; g.fillRect(70, y - 1, 5, 6); g.fillRect(79, y - 1, 5, 6); }
    if (st.ch === 2) { ['#fff', '#ffd45e', '#58c8d8', '#69b866', '#c86bbf', '#d8433b', '#4d6fc4'].forEach((k, i) => { g.fillStyle = k; g.fillRect(i * 37, 0, 37, 144); }); g.fillStyle = '#23283a'; g.fillRect(58, 54, 140, 36); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('화면 조정 중', 128, 79); }
    t.needsUpdate = true;
  }; draw(); t.wrapS = THREE.RepeatWrapping; onMove.push(mir => { t.repeat.x = mir ? -1 : 1; t.offset.x = mir ? 1 : 0; draw(); }); anims.push(dt => { st.t += dt; st.d += dt; if (st.ch && st.d > .05) { st.d = 0; draw(); } });
  item(wpos(0, 1, .4), () => ['TV 켜기', 'TV 채널 바꾸기', 'TV 끄기'][st.ch], () => { st.ch = (st.ch + 1) % 3; draw(); beep(st.ch ? 700 : 300, .08, 'sine', .08); }, { r: 2, id: 'TV', on: () => st.ch > 0, set: v => { st.ch = v ? 2 : 0; draw(); } });
},
  patio: () => { cyl('#fff', 0, .68, 0, .5, .04); cyl('#8a8fa0', 0, 0, 0, .04, .68); cyl('#8a8fa0', 0, 0, 0, .25, .03); cyl('#8a8fa0', 0, .7, 0, .025, 1.55); extrude('#e8433b', [[-1.05, 1.95], [1.05, 1.95], [0, 2.4]], 'x', -.02, .02); addGeo(new THREE.ConeGeometry(1.15, .42, 8), new THREE.Matrix4().makeTranslation(0, 2.2, 0), '#e8433b'); col(-.4, 0, -.4, .4, .72, .4); chair(0, .85, 2, WHITE); chair(.85, 0, 3, WHITE); },
  grill: () => { // 바비큐 그릴
  legs('#33364a', .6, .4, .6); cb('#33364a', 0, .55, 0, .8, .22, .55); cb('#a5653a', .58, .72, 0, .34, .04, .5); col(-.4, 0, -.28, .75, .9, .28); for (let i = 0; i < 6; i++) cb('#c6d0d6', -.3 + i * .12, .775, 0, .02, .015, .48); for (const [x, c] of [[-.15, '#8a4a30'], [.12, '#c4463f']]) cb(c, x, .79, 0, .18, .05, .14);
  const ld = () => { box('#e8433b', -.4, 0, 0, .4, .24, .54); box('#c6d0d6', -.2, .1, .54, .2, .13, .6); }; use('idle'); at(0, .78, -.27, 0, ld); use('f0'); const lid = part(ld); place(lid, 0, .78, -.27); const a = tween(v => swing(lid, 'x', -v * 1.5), 3), sm = []; const mat = basic({ color: '#fff', transparent: true, opacity: .5, depthWrite: false }, false); for (let i = 0; i < 5; i++) { const s = mesh(new THREE.IcosahedronGeometry(.1, 1), mat, 0, 1, 0); sm.push(s); } const o = wpos(0, .9, 0); let t = 0;
  anims.push(dt => { t += dt; sm.forEach((s, i) => { const p = (t * .4 + i / 5) % 1; s.visible = a.v > .5; s.position.set(o.x + Math.sin(p * 5 + i) * .12, o.y + p * 1.3, o.z); s.scale.setScalar(.5 + p * 1.3 * (1 - p * .5)); }); });
  item(wpos(0, .95, .3), () => a.to ? '그릴 닫기' : '그릴 열기', () => { a.to = 1 - a.to; noise(.7, 3500, .06); }, { id: '그릴', open: () => !!a.to });
},
  car: () => { use('f0'); },   // 자동차는 6b_vehicles.js에서 따로 만든다
  workbench: () => { cb('#a5653a', 0, 0, 0, 2.4, .85, .5, 1); cb('#6d4630', 0, .85, 0, 2.5, .06, .55); cb('#e8433b', -.7, .91, 0, .5, .25, .28); cb('#c6d0d6', .3, .91, .05, .12, .12, .3); },
  bigBed: () => { bed(1.7, 2.05, '@bed', '#ffd45e'); item(wpos(0, .8, 1.6), () => night > .5 ? '아침까지 자기' : '밤까지 자기', () => { rested(); skipTo(night > .5 ? 7.5 : 21.5); [660, 550, 440].forEach((f, i) => beep(f, .4, 'sine', .08, i * .22)); }, { r: 2, id: '침대' }); },
  nightstand: () => { drawers('#8a5a3a', .46, .5, .4, 2); cyl('#ffcf4d', 0, .5, 0, .04, .16); cyl('#fff3d6', 0, .64, 0, .13, .18, .08); },
  dresser: () => { drawers('#8a5a3a', 1.5, .85, .42, 3, 2); cb('#6b4630', 0, 1.05, -.18, .9, .95, .04); cb('#d6f1fa', 0, 1.1, -.165, .8, .85, .04); cyl('#ff9db0', -.5, .85, 0, .05, .16, .03); },
  wardrobe: () => { cb('#8a5a3a', 0, 0, 0, 1.3, 2.1, .52, 1); for (const s of [-1, 1]) { cb('#a5703f', s * .32, .08, .265, .58, 1.92, .02); cb('#ffcf4d', s * .07, 1, .285, .025, .2, .03); } },
  toyShelf: () => { shelf(1.3, .8, WHITE, 2); cb('#ffd45e', -.35, .8, 0, .2, .2, .2); cb('#4d86c4', -.35, 1, 0, .15, .15, .15); addGeo(new THREE.ConeGeometry(.1, .2, 12), new THREE.Matrix4().makeTranslation(.35, 1.3, 0), '#e8433b'); cyl('#fff', .35, .85, 0, .1, .35); for (let i = 0; i < 3; i++) cb('#e8433b', .35 + (i - 1) * .11, .8, 0, .05, .14, .05); },
  blocks: () => { for (const [c, x, y, z] of [['#e8433b', 0, 0, 0], ['#69b866', .28, 0, .05], ['#4d86c4', .13, .22, .02], ['#ffd45e', -.05, 0, -.3]]) cb(c, x, y, z, .22, .22, .22, 1); },
  tub: () => { // 욕조
  for (const [a, b, c, d] of [[-.9, .9, -.4, -.32], [-.9, .9, .32, .4], [-.9, -.8, -.32, .32], [.8, .9, -.32, .32]]) box('#ffffff', a, 0, c, b, .55, d); box('#ffffff', -.8, 0, -.32, .8, .1, .32); col(-.9, 0, -.4, .9, .55, .4); cb('#c6d0d6', -.78, .55, 0, .05, .2, .05); cb('#c6d0d6', -.72, .72, 0, .16, .04, .05);
  const w = mesh(new THREE.BoxGeometry(1.6, .02, .64), glow('#7fd4ff'), 0, .2, 0), ds = []; for (let i = 0; i < 9; i++) ds.push(mesh(new THREE.IcosahedronGeometry(.07 + (i % 3) * .025, 1), glow(i % 2 ? '#ffffff' : '#e6f7ff'), -.6 + i * .15, .47, ((i * 7) % 5 - 2) * .1)); const duck = part(() => { blob('#ffd45e', 0, 0, 0, .09, .07, .12); blob('#ffd45e', 0, .1, .06, .06); box('#ff7a3c', -.025, .08, .11, .025, .11, .17); }); place(duck, .1, .5, 0); const by = wpos(0, 0, 0).y, st = tween(v => { w.position.y = by + .12 + v * .33; w.visible = v > .02; ds.forEach(d => { d.position.y = by + .13 + v * .35; d.visible = v > .15; }); duck.position.y = by + .17 + v * .35; }, .5); let t = 0; anims.push(dt => { t += dt; swing(duck, 'z', Math.sin(t * 2) * .12 * st.v); });
  item(wpos(-.2, .75, .45), () => st.to ? '욕조 물 빼기' : '욕조 물 받기', () => { st.to = 1 - st.to; noise(1.6, 1500, .12); }, { id: '욕조', on: () => st.to > 0, set: v => { st.to = +!!v; } });
},
  toilet: () => { // 변기
  cb('#fff', 0, .35, -.22, .46, .42, .2); cb('#eef3f5', 0, .77, -.22, .5, .04, .24); cyl('#fff', 0, 0, .1, .14, .3, .2); cyl('#fff', 0, .28, .12, .2, .12, .24); cyl('#8fd8ff', 0, .4, .12, .16, .005); cb('#c6d0d6', -.15, .65, -.1, .09, .03, .04); col(-.25, 0, -.33, .25, .8, .36);
  const lid = part(() => { box('#eef3f5', -.21, 0, 0, .21, .04, .46); }); place(lid, 0, .41, -.1); const base = lid.quaternion.clone(), a = tween(v => lid.quaternion.copy(base).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-v * 1.55, 0, 0))), 4); let n = 0;
  item(wpos(0, .7, .4), () => '변기 물 내리기', () => { a.to = 1; noise(1.8, 900, .3); beep(300, 1.4, 'sine', .03, .2, 90); clearTimeout(n); n = setTimeout(() => a.to = 0, 1900); }, { r: 1.3, id: '변기' });
},
  vanity: () => { hlAt('brush', 0, 0, .68, 0, 0); drawers('@cab', 1.3, .8, .5, 1, 2); cb('#fff', 0, .8, 0, 1.36, .05, .54); cyl('#cfe9f2', 0, .85, .03, .2, .01); cyl('#c6d0d6', 0, .85, -.18, .02, .16); cb('#c6d0d6', 0, 1, -.12, .03, .03, .14); cb('#6b4630', 0, 1.15, -.25, 1, .85, .04); cb('#d6f1fa', 0, 1.2, -.235, .9, .75, .04); },
  desk: () => { // 책상 + 컴퓨터
  cb('#a5653a', 0, .72, 0, 1.6, .05, .7); for (const s of [-1, 1]) cb('#8a5a3a', s * .74, 0, 0, .06, .72, .64); col(-.8, 0, -.35, .8, .77, .35); cb('#e9e2cf', 0, .77, -.12, .3, .05, .25); cb('#e9e2cf', 0, .82, -.12, .58, .46, .34); cb('#33364a', 0, .87, .052, .48, .36, .005); cb('#e9e2cf', 0, .77, .2, .46, .03, .16); cb('#23283a', 0, .8, .2, .4, .008, .1); cb('#e9e2cf', .35, .77, .2, .07, .03, .1);
  const m = glow('#2a2f3e'), scr = mesh(new THREE.PlaneGeometry(.44, .32), m, 0, 1.05, .06), st = S({ on: false }); let t = 0; const cur = mesh(new THREE.PlaneGeometry(.06, .05), glow('#eaffd9'), -.12, 1.13, .063), l2 = mesh(new THREE.PlaneGeometry(.26, .025), cur.material, -.02, 1.0, .063); scr.name = 'pc';
  anims.push(dt => { t += dt; m.color.set(st.on ? '#2f9e62' : '#2a2f3e'); cur.visible = st.on && t % 1 < .55; l2.visible = st.on; }); item(wpos(0, 1, .3), () => st.on ? '컴퓨터 끄기' : '컴퓨터 켜기', () => { st.on = !st.on; (st.on ? [523, 659, 784, 1047] : [784, 523]).forEach((f, i) => beep(f, .16, 'square', .035, i * .12)); }, { id: '컴퓨터', on: () => st.on, set: v => { st.on = !!v; } });
},
  deskChair: () => { hlAt('desk', 0, .5, 0, 0, 1); cyl('#33364a', 0, 0, 0, .25, .04); cyl('#33364a', 0, 0, 0, .03, .42); cb('#4d86c4', 0, .42, 0, .46, .08, .46); cb('#4d86c4', 0, .5, -.21, .42, .5, .06); col(-.2, 0, -.2, .2, .5, .2); },
  globe: () => { cyl('#8a5a3a', 0, 0, 0, .2, .05); cyl('#8a5a3a', 0, 0, 0, .03, .7); col(-.2, 0, -.2, .2, 1, .2); const g = part(() => { blob('#4d9fd8', 0, 0, 0, .24); for (const [a, b, s] of [[0, .3, .12], [1.4, -.2, .14], [2.6, .4, .13], [4, 0, .15], [5.2, -.5, .1]]) blob('#69b866', Math.cos(a) * Math.cos(b) * .17, Math.sin(b) * .17, Math.sin(a) * Math.cos(b) * .17, s * .85); }); place(g, 0, .95, 0); const st = S({ v: .2 }); anims.push(dt => { st.v = lerp(st.v, .2, 1 - Math.exp(-dt * .8)); g.rotation.y += st.v * dt; }); item(wpos(0, 1, 0), () => '지구본 돌리기', () => { st.v = 16; noise(.3, 1500, .06); }, { id: '지구본' }); },
  mailbox: h => {   // 우체통: 닫혀 있을 때는 6c_crash의 소품(MAIL)이 보이고, 여는 동안만 여기 것이 보인다
  const q = MAIL[h.i], bd = part(() => { cb('#a5653a', 0, 0, 0, .1, 1, .1); cb('@door', 0, 1, 0, .26, .22, .5); cyl('@door', 0, 1.22, 0, .13, .5, .13, 18, 'z'); cb('#fff8e8', 0, 1.03, .16, .17, .12, .2); }), d = part(() => box('@door*.6', -.12, 0, 0, .12, .3, .02)), fl = part(() => box('#e8433b', -.01, 0, -.02, .01, .22, .02)); use('s0'); place(bd, 0, 0, 0); place(d, 0, 1.01, .25); place(fl, 0, 1.34, .06);
  const a = tween(v => { swing(d, 'x', v * 1.7); swing(fl, 'x', (1 - v) * -1.55); bd.visible = d.visible = fl.visible = v > 0; if (q.hide !== v > 0) { q.hide = v > 0; brPut(q); } }, 3); item(wpos(0, 1.2, .3), () => q.st ? '우체통 다시 세우기' : a.to ? '우체통 닫기' : '우체통 열기', () => { if (q.st) { stand0(q); return noise(.1, 700, .15); } a.to = 1 - a.to; beep(a.to ? 880 : 440, .08, 'triangle', .1); }, { id: '우체통' });
},
};
