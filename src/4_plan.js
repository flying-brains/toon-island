// ================================================================ 집 생성기: 씨앗값 → 평면도 → 구조·지붕·가구
// 공통 뼈대: 가운데 홀(+계단), 좌우 방 기둥. 나머지(층수·폭·깊이·천장·방 순서·지붕·포치·차고)는 전부 변수
const RN = { living: '거실', dining: '식당', kitchen: '주방', family: '패밀리룸', master: '안방', kids: '아이 방', bath: '욕실', study: '서재', play: '놀이방', guest: '손님방', hall: '홀' };
const mkRng = s => { s = (s * 48271 + 11) % 2147483647 || 1; for (let i = 0; i < 5; i++) s = (s * 48271) % 2147483647; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
// 유형: st 층수 / L·R 층별 좌우 방(뒤→앞) / roof 지붕 / porch / gar 차고 칸수 / bump 앞으로 튀어나온 왼쪽 동 / balc 발코니 / dorm 도머창
const U1 = [['master', 'kids'], ['bath', 'study']], U2 = [['kids', 'master'], ['study', 'bath']], U3 = [['study', 'master'], ['bath', 'kids']];
const TYPES = [
  { st: 2, L: [['family', 'living'], U1[0]], R: [['kitchen', 'dining'], U1[1]], roof: 'side', porch: 'full', gar: 1, dorm: 1, balc: 1 },
  { st: 1, L: [['kids', 'bath', 'master']], R: [['kitchen', 'living']], roof: 'hip', porch: 'half', gar: 2, balc: 0 },
  { st: 3, L: [['living', 'family'], U2[0], ['play']], R: [['dining', 'kitchen'], U2[1], ['guest']], roof: 'front', porch: 'stoop', gar: 0, balc: 1 },
  { st: 2, L: [['living', 'family'], U3[0]], R: [['kitchen', 'dining'], U3[1]], roof: 'side', porch: 'half', gar: 2, bump: 1, balc: 0 },
  { st: 2, L: [['dining', 'kitchen'], U2[0]], R: [['family', 'living'], U2[1]], roof: 'hip', porch: 'full', gar: 0, balc: 1 },
  { st: 1, L: [['study', 'bath', 'master']], R: [['living', 'kitchen']], roof: 'side', porch: 'full', gar: 1, bump: 1, balc: 0 },
  { st: 3, L: [['family', 'living'], U1[0], ['guest']], R: [['kitchen', 'dining'], U1[1], ['play']], roof: 'side', porch: 'full', gar: 1, balc: 1 },
  { st: 2, L: [['family', 'living'], U1[0]], R: [['dining', 'kitchen'], U1[1]], roof: 'front', porch: 'stoop', gar: 1, balc: 0 },
  { st: 2, L: [['living', 'family'], U3[0]], R: [['kitchen', 'dining'], U3[1]], roof: 'hip', porch: 'half', gar: 1, bump: 1, balc: 1 },
  { st: 2, L: [['kitchen', 'dining'], U1[0]], R: [['living', 'family'], U1[1]], roof: 'side', porch: 'stoop', gar: 0, dorm: 1, balc: 0 },
];
const TALLG = new Set([37, 127, 133, 43]);   // 살 수 있는 집(8f_home.js의 HM)은 캠핑카도 들어가게 차고 문이 높다
const ZF = 4.5;   // 현관 벽 (도로와의 관계를 고정)
function params(type, seed) {
  const r = mkRng(seed), p = { ...TYPES[type] }, u = (a, b) => a + r() * (b - a), one = p.st === 1;
  Object.assign(p, { r, wl: one ? u(4.9, 5.6) : u(4.3, 5.6), wr: p.gar === 2 ? u(4.4, 4.9) : u(4.4, 5.7), wh: one ? u(2, 2.4) : u(2.9, 3.4), d: one ? u(10.4, 11.4) : u(8.8, 10.4), n: 14 + Math.floor(r() * (p.st === 3 ? 2 : 3)), base: r() < .5 ? .4 : .6, pitch: p.roof === 'front' ? u(.7, .95) : p.roof === 'hip' ? u(.42, .58) : u(.5, .8), ww: u(.95, 1.5), wt: u(1.15, 1.5), shut: r() < .65, band: r() < .5, bumpD: p.bump ? u(1, 1.7) : 0 });
  p.SH = .2 * p.n; p.CH = p.SH - .3; p.hR = p.wh / 2; p.hL = -p.hR; p.xL = p.hL - p.wl; p.xR = p.hR + p.wr; p.ZB = ZF - p.d; p.zL = ZF + p.bumpD; p.Yt = p.base + p.SH * p.st - .2;
  p.Fy = i => p.base + p.SH * i; p.sx1 = p.hR - .1; p.sx0 = p.sx1 - 1.1; p.s0 = ZF - 1.6; p.sT = p.s0 - .27 * (p.n - 1); p.dx = one ? 0 : (p.hL + .1 + p.sx0) / 2;
  p.gw = p.gar === 2 ? 6.3 : 5.1; p.gx1 = p.xR + (p.gar ? p.gw : 0); p.gz1 = ZF + .7; p.gz0 = p.gz1 - 6.9; p.gh = Math.min(3.1, p.Yt - .3);
  p.px0 = p.porch === 'full' && !p.bump ? p.xL - .1 : p.porch === 'stoop' ? Math.max(p.hL + (p.bump ? .1 : -9), p.dx - 1.35) : p.hL + .1; p.px1 = p.porch === 'stoop' ? p.dx + 1.35 : p.xR - .3; p.pd = p.porch === 'stoop' ? 1.5 : u(1.8, 2.3); p.dw = u(5.5, 8); p.dd = u(2.7, 3.3);
  return p;
}
// --- 지붕
function gable(ax, c, half, y, a0, a1, p, { ov = .55, oa = .45, tri = [1, 1], t = '' } = {}) {   // ax: 용마루 방향
  const Y = y + half * p, sh = matSet[0] === 'l' ? '' : 'shingle', sd = matSet[0] === 'l' ? '' : 'siding';
  for (const s of [-1, 1]) { extrude(ROOF, slab(c + s * (half + ov), y - ov * p, c, Y, .2), ax, a0 - oa * tri[0], a1 + oa * tri[1], sh); if (matSet[0] !== 'l') [[a0 - oa - .02, tri[0]], [a1 + oa - .1, tri[1]]].forEach(([q, on]) => on && extrude(WHITE, slab(c + s * (half + ov + .02), y - ov * p - .17, c, Y - .17, .2), ax, q, q + .12)); const u = c + s * (half + ov + .02), b = [Math.min(u, u - s * .12), y - ov * p - .1, a0 - oa * tri[0] - .02, Math.max(u, u - s * .12), y - ov * p + .1, a1 + (oa + .02) * tri[1]];   /* 처마 띠는 지붕판 끝보다 2cm 나온다: 같은 면이면 깜빡인다 */ ax === 'x' ? box(WHITE, b[2], b[1], b[0], b[5], b[4], b[3]) : box(WHITE, ...b); }
  if (matSet[0] === 'l') for (const s of [-1, 1]) for (const [q, on, o] of [[a0 - oa - .03, tri[0], -1], [a1 + oa + .03, tri[1], 1]]) if (on) faceP(WHITE, ax === 'x' ? 'v' : 'h', q, o, slab(c + s * (half + ov + .02), y - ov * p - .17, c, Y - .17, .22));
  [[a0 - .1, tri[0]], [a1, tri[1]]].forEach(([q, on]) => on && extrude(SIDING, [[c - half, y], [c + half, y], [c, Y]], ax, q, q + .1, sd)); return Y;
}
function hip(x0, x1, z0, z1, y, p) {
  const o = .55, X0 = x0 - o, X1 = x1 + o, Z0 = z0 - o, Z1 = z1 + o, h = Math.min(X1 - X0, Z1 - Z0) / 2, b = y - o * p, Y = b + h * p, wide = X1 - X0 > Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, sh = matSet[0] === 'l' ? '' : 'shingle';
  const A = wide ? V3(X0 + h, Y, cz) : V3(cx, Y, Z0 + h), B = wide ? V3(X1 - h, Y, cz) : V3(cx, Y, Z1 - h), c = [V3(X0, b, Z0), V3(X1, b, Z0), V3(X1, b, Z1), V3(X0, b, Z1)], mid = V3(cx, b + .5, cz);
  const f = wide ? [[c[0], c[1], B, A], [c[1], c[2], B], [c[2], c[3], A, B], [c[3], c[0], A]] : [[c[0], c[1], A], [c[1], c[2], B, A], [c[2], c[3], B], [c[3], c[0], A, B]], ps = [], ns = [];
  for (const q of f) for (let i = 1; i < q.length - 1; i++) { let [u, v, w] = [q[0], q[i], q[i + 1]]; const n = v.clone().sub(u).cross(w.clone().sub(u)).normalize(); if (n.dot(u.clone().sub(mid)) < 0) { [v, w] = [w, v]; n.negate(); } for (const k of [u, v, w]) { ps.push(k.x, k.y, k.z); ns.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); addGeo(g, null, ROOF, sh);
  box(WHITE, X0 + .02, b - .16, Z0 + .02, X1 - .02, b, Z1 - .02); return Y;
}
function roofs(p) {   // 본채 지붕 + 튀어나온 동의 박공. 용마루 높이를 돌려준다
  const y = p.Yt + .1, zc = (p.ZB + ZF) / 2, xc = (p.xL + p.xR) / 2; let Y;
  if (p.roof === 'side') Y = gable('x', zc, p.d / 2 + .1, y, p.xL, p.xR, p.pitch); else if (p.roof === 'front') Y = gable('z', xc, (p.xR - p.xL) / 2 + .1, y, p.ZB, ZF, Math.min(p.pitch, 5.2 / ((p.xR - p.xL) / 2))); else Y = hip(p.xL - .1, p.xR + .1, p.ZB - .1, ZF + .1, y, p.pitch);
  if (p.bump) gable('z', (p.xL + p.hL) / 2, p.wl / 2 + .1, y, zc, p.zL, Math.min(p.pitch + .1, (Y - y - .4) / (p.wl / 2)), { tri: [0, 1] });
  if (p.gar) { const g = matSet[0] === 'l' ? '' : 0; gable('z', (p.xR + .1 + p.gx1) / 2, (p.gx1 - p.xR - .1) / 2 + .05, p.gh, p.gz0, p.gz1, p.st === 1 ? .32 : .5, { ov: .3, oa: .3 }); }
  return Y;
}
// --- 가구 자동 배치: 벽을 따라 빈자리를 찾고, 문 앞은 비워 둔다
function placer(rm, y) {
  const x0 = rm.x0 + .1, x1 = rm.x1 - .1, z0 = rm.z0 + .1, z1 = rm.z1 - .1, solid = [], soft = [], tallNo = [];
  const hit = (a, L) => L.some(b => a[0] < b[1] - .01 && a[1] > b[0] + .01 && a[2] < b[3] - .01 && a[3] > b[2] + .01);
  for (const o of ops) {   // 이 방 벽에 난 문과 창
    if (o.y0 > y + 2 || o.y1 < y) continue; const h = o.dir === 'h', on = h ? [rm.z0, rm.z1] : [rm.x0, rm.x1], s = on.findIndex(v => Math.abs(v - o.c) < .02); if (s < 0) continue; const [lo, hi] = h ? [rm.x0, rm.x1] : [rm.z0, rm.z1]; if (o.a1 < lo || o.a0 > hi) continue;
    const dp = o.win ? .3 : .95, m = o.win ? 0 : .12, a = [o.a0 - m, o.a1 + m], b = s ? [o.c - .1 - dp, o.c] : [o.c, o.c + .1 + dp]; (o.win ? tallNo : solid).push(h ? [...a, ...b] : [...b, ...a]);
  }
  const rect = (k, u, w, back, d) => k === 0 ? [u - w / 2, u + w / 2, z0, z0 + d] : k === 2 ? [u - w / 2, u + w / 2, z1 - d, z1] : k === 1 ? [x0, x0 + d, u - w / 2, u + w / 2] : [x1 - d, x1, u - w / 2, u + w / 2];
  const pos = (k, u, back) => k === 0 ? { x: u, z: z0 + back, k } : k === 2 ? { x: u, z: z1 - back, k } : k === 1 ? { x: x0 + back, z: u, k } : { x: x1 - back, z: u, k };
  const free = (a, tall) => a[0] >= x0 - .01 && a[1] <= x1 + .01 && a[2] >= z0 - .01 && a[3] <= z1 + .01 && !hit(a, solid) && !(tall && hit(a, tallNo));
  return {
    x0, x1, z0, z1, solid, soft, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0,
    wall(w, back, front, fn, { tall = 0, walls = [0, 1, 2, 3], corner = 0, clr = .5, near = null, u: fixed } = {}) {
      for (const k of walls) {
        const [lo, hi] = k % 2 ? [z0, z1] : [x0, x1], a = lo + w / 2 + .02, b = hi - w / 2 - .02; if (b < a) continue; const goal = fixed ?? (near ? (k % 2 ? near.z : near.x) : corner ? (corner > 0 ? b : a) : (a + b) / 2), c = [];
        for (let u = a; u <= b + .001; u += .1) c.push(u); if (goal >= a && goal <= b) c.push(goal); c.sort((p, q) => Math.abs(p - goal) - Math.abs(q - goal));
        for (const u of c) { const r = rect(k, u, w, back, back + front), rc = rect(k, u, w * .7, back, back + front + clr); if (!free(r, tall) || hit(r, soft) || hit(rc, solid)) continue; solid.push(r); if (clr) soft.push(rc); const q = pos(k, u, back); at(q.x, y, q.z, k, fn); return q; }
      } return null;
    },
    open(w, d, fn, { x, z, k = 0, m = .6, far = 9 } = {}) {   // 방 가운데 물건 (둘레 m 만큼 통로)
      const W = k % 2 ? d : w, D = k % 2 ? w : d, gx = x ?? (x0 + x1) / 2, gz = z ?? (z0 + z1) / 2; let best = null, bd = far; for (let a = x0 + W / 2 + .3; a <= x1 - W / 2 - .3; a += .15) for (let b = z0 + D / 2 + .3; b <= z1 - D / 2 - .3; b += .15) { const q = Math.hypot(a - gx, b - gz); if (q < bd && !hit([a - W / 2 - m, a + W / 2 + m, b - D / 2 - m, b + D / 2 + m], solid)) { bd = q; best = [a, b]; } }
      if (!best) return null; solid.push([best[0] - W / 2, best[0] + W / 2, best[1] - D / 2, best[1] + D / 2]); at(best[0], y, best[1], k, fn); return { x: best[0], z: best[1], k };
    },
    plant(s = 1, pot) { return this.wall(.42, .24, .22, () => plant(0, 0, 0, s, pot), { corner: 1, clr: 0, walls: [2, 0, 1, 3] }) || this.wall(.42, .24, .22, () => plant(0, 0, 0, s, pot), { corner: -1, clr: 0 }); },
    pic(w, h, fn, walls = [3, 1, 0, 2]) { for (const k of walls) { const [lo, hi] = k % 2 ? [z0, z1] : [x0, x1]; for (const f of [.5, .3, .7]) { const u = lerp(lo, hi, f), r = rect(k, u, w + .2, 0, .06); if (free(r, 1)) { const q = pos(k, u, 0); picture(q.x, y + 1.35, q.z, w, h, k, fn); return; } } } },
  };
}
const ART = [(w, h) => { cb('#8fd0ee', 0, .05, .04, w, h, .04); cb('#ffd45e', .15, h * .6, .05, .1, .1, .04); cb('#5aa37c', 0, .05, .05, w, h * .35, .04); }, (w, h) => { cb('#ffd45e', 0, .05, .04, w, h, .04); cb('#e8705a', -w * .18, .12, .05, w * .3, h * .5, .04); cb('#4d86c4', w * .2, .1, .05, w * .22, h * .7, .04); }, (w, h) => { cb('#39406a', 0, .05, .04, w, h, .04); blob('#ffd45e', 0, h * .5, .07, .14, .14, .02); cb('#fff', -w * .3, h * .8, .06, .05, .05, .03); }, (w, h) => { cb('#f6b9a6', 0, .05, .04, w, h, .04); for (let i = 0; i < 3; i++) extrude(['#8a6bbf', '#6a55a0', '#a98bd0'][i], [[-w * .4 + i * w * .2, .06], [i * w * .2, .06], [-w * .2 + i * w * .2, h * (.75 - i * .1)]], 'z', .06, .07 + i * .004); }];
function arcade() {   // 오락기
  cb('@sofb', 0, 0, 0, .75, .95, .7); extrude('@sofb*.8', [[-.35, .95], [.15, .95], [-.05, 1.55], [-.35, 1.55]], 'x', -.375, .375); cb('#ffd45e', 0, 1.55, -.1, .75, .22, .5); cb('#23283a', 0, .95, .2, .7, .05, .3); cyl('#e8433b', -.15, 1, .25, .015, .12); blob('#e8433b', -.15, 1.13, .25, .035); for (const x of [.08, .2]) cyl('#6cb4e4', x, 1, .25, .03, .02); col(-.375, 0, -.35, .375, 1.75, .35);
  const m = glow('#23283a'), s = mesh(new THREE.PlaneGeometry(.58, .42).rotateX(-.32), m, 0, 1.26, .075), st = { on: false }; let t = 0; anims.push(dt => { t += dt; m.color.set(st.on ? ['#3a7bd8', '#d85a9a', '#4db07a'][(t * 3 | 0) % 3] : '#2a2f3e'); });
  item(wpos(0, 1.1, .5), () => st.on ? '오락기 끄기' : '오락기 켜기', () => { st.on = !st.on; (st.on ? [392, 523, 659, 784, 659, 784, 1047] : [523, 262]).forEach((f, i) => beep(f, .1, 'square', .04, i * .09)); }, { id: '오락기' });
}
function furnish(rm, y, p) {
  const q = rm.pl, r = p.r, W = rm.outer, any = [...W, ...[0, 1, 2, 3].filter(k => !W.includes(k))], inn = [...any].reverse(), A = ART[Math.floor(r() * 4)], cRug = pickR(r, ['@rug', '#5aa37c', '#4d6fb0', '#c4463f', '#d98a3a']);
  const nook = (foc, sofaW, main) => {   // 초점(벽난로/TV)을 마주 보는 소파
    if (!foc) return; const [dx, dz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][foc.k], room = foc.k % 2 ? q.w : q.d, D = clamp(room - 1.35, 1.9, 2.9), x = foc.x + dx * D, z = foc.z + dz * D, k = (foc.k + 2) % 4, cx = foc.x + dx * D * .55, cz = foc.z + dz * D * .55, a = foc.k % 2 ? [D * .5, 1.15] : [1.15, D * .5];
    rug(cx - a[0], y, cz - a[1], cx + a[0], cz + a[1], cRug, '#f5e3c0'); const s = q.open(sofaW, .92, () => sofa(sofaW, main + '*.75', main, 2), { x, z, k, m: 0, far: .8 }); if (s && D > 2.35) { const t = q.open(.66, 1.12, F.coffee, { x: (foc.x + dx * .45 + s.x) / 2, z: (foc.z + dz * .45 + s.z) / 2, k: foc.k % 2 ? 0 : 1, m: 0, far: .35 }); }
  };
  const T = {
    living() { const foc = rm.fire || q.wall(1.8, .23, .25, F.tv, { walls: any, tall: 0, clr: 1.4 }); nook(foc, 2, '@sofa'); q.wall(1.46, .2, .46, F.piano, { walls: inn, clr: .6 }); q.wall(1.4, .18, .18, () => shelf(1.4, 1.9), { tall: 1, walls: inn, corner: 1 }); q.wall(1, .46, .46, () => sofa(1, '#e39a3b', '#f2b65a', 1), { walls: any, corner: -1 }); q.plant(1.1); q.pic(.9, .65, A, inn); },
    family() { const foc = rm.fire || q.wall(1.8, .23, .25, F.tv, { walls: any, clr: 1.4 }); nook(foc, 1.9, '@sofb'); q.wall(1.2, .18, .18, () => shelf(1.2, 1.6, '#8a5a3a', 3), { tall: 1, walls: inn, corner: -1 }); q.plant(1.1, '#4d86c4'); q.pic(.8, .6, A, inn); if (r() < .6) q.wall(1, .46, .46, () => sofa(1, '#6f9fd8', '#8fbbea', 1), { walls: any, corner: 1 }); fan(rm, y, p); },
    dining() { const t = q.open(2.3, 2.3, F.diningSet, { m: .35, k: q.w > q.d ? 0 : 1 }) || q.open(2.3, 2.3, F.diningSet, { m: .1 }); if (t) rug(t.x - 1.35, y, t.z - 1.2, t.x + 1.35, t.z + 1.2, cRug, '#f5e3c0'); rm.lamp = t; q.wall(1.6, .21, .21, F.sideboard, { walls: any, clr: .4 }); q.plant(1); q.pic(1.1, .7, A, inn); },
    kitchen() { q.wall(.8, .36, .34, F.fridge, { walls: [rm.sink.k, ...inn], near: rm.sink, tall: 1, clr: .7 }); rm.lamp = q.open(1.8, 1.5, F.island, { m: .55, k: rm.sink.k }) || null; if (q.w * q.d > 21) q.wall(1.6, .21, .21, F.sideboard, { walls: inn }); q.plant(.8); q.pic(.6, .5, A); },
    master() { const b = q.wall(1.8, .02, 2.1, F.bigBed, { walls: any, clr: .3 }); if (b) for (const s of [-1, 1]) q.wall(.47, .21, .21, F.nightstand, { walls: [b.k], u: (b.k % 2 ? b.z : b.x) + s * 1.17, clr: 0 }); const c = [q.cx, q.cz]; rug(c[0] - 1.2, y, c[1] - .9, c[0] + 1.2, c[1] + .9, cRug, '#f5e3c0'); q.wall(1.3, .28, .28, F.wardrobe, { tall: 1, walls: inn, corner: 1, clr: .6 }); q.wall(1.5, .22, .22, F.dresser, { tall: 1, walls: inn }); q.plant(1); q.pic(.8, .55, A, inn); },
    guest() { const b = q.wall(1.45, .02, 2.1, () => { bed(1.35, 2, '@cab', '#fff3d6'); }, { walls: any, clr: .3 }); if (b) q.wall(.47, .21, .21, F.nightstand, { walls: [b.k], near: b, clr: 0 }); rug(q.cx - 1.1, y, q.cz - .8, q.cx + 1.1, q.cz + .8, cRug, '#f5e3c0'); q.wall(1.3, .28, .28, F.wardrobe, { tall: 1, walls: inn, corner: 1, clr: .6 }); q.wall(1.6, .36, .36, F.desk, { walls: any, clr: .7 }); q.wall(1, .46, .46, () => sofa(1, '#5a9a86', '#79b8a2', 1), { walls: inn }); q.plant(1); q.pic(.8, .55, A, inn); },
    kids() { q.wall(1.1, .02, 2.05, () => bed(1, 2, '@bed', '#fff3d6'), { walls: any, corner: -1, clr: .2 }); rug(q.cx - .9, y, q.cz - .9, q.cx + .9, q.cz + .9, '#ffd45e', '#6cb4e4'); q.wall(1.3, .18, .18, F.toyShelf, { walls: inn }); q.wall(.75, .45, .3, F.blocks, { walls: any, corner: 1, clr: 0 }); q.wall(1, .18, .18, () => shelf(1, 1.4, WHITE, 3), { tall: 1, walls: inn }); q.pic(.7, .7, ART[2], inn); },
    bath() { q.wall(1.82, .41, .41, F.tub, { walls: any, corner: -1 }); q.wall(1.36, .28, .28, F.vanity, { tall: 1, walls: inn, clr: .6 }); q.wall(.52, .34, .38, F.toilet, { walls: any, corner: 1 }); rug(q.cx - .55, y, q.cz - .35, q.cx + .55, q.cz + .35, '#e8705a', '#fff3d6'); q.plant(.8, '#ffffff'); },
    study() { q.wall(1.6, .36, 1.2, () => { F.desk(); at(0, 0, .85, 2, F.deskChair); }, { walls: any, clr: .2 }); q.wall(2, .18, .18, () => shelf(2, 2.2, '#8a5a3a', 5), { tall: 1, walls: inn }); q.wall(1.2, .18, .18, () => shelf(1.2, 2.2, '#8a5a3a', 5), { tall: 1, walls: inn }); q.wall(.5, .25, .25, F.globe, { walls: any, corner: 1 }); rug(q.cx - 1.1, y, q.cz - .8, q.cx + 1.1, q.cz + .8, cRug, '#f5e3c0'); q.plant(1, '#ffd45e'); q.pic(.8, .6, A, inn); },
    play() { rug(q.cx - 1.5, y, q.cz - 1.5, q.cx + 1.5, q.cz + 1.5, '#ff9db0', '#fff3d6'); q.wall(.8, .36, .36, arcade, { walls: inn, tall: 1, corner: 1, clr: .7 }); q.wall(1.8, .23, .25, F.tv, { walls: any, clr: 1.4 }); q.wall(1.3, .18, .18, F.toyShelf, { walls: inn }); q.wall(1.8, .46, .46, () => sofa(1.8, '@sofa*.75', '@sofa', 2), { walls: any }); q.wall(.75, .45, .3, F.blocks, { walls: any, corner: -1, clr: 0 }); q.wall(1.46, .2, .46, F.piano, { walls: inn, clr: .6 }); q.plant(1.1); q.pic(.8, .6, A, inn); },
  };
  CH = p.CH; T[rm.k]?.();
}
const pickR = (r, a) => a[Math.floor(r() * a.length)];
function fan(rm, y, p) {
  const cx = (rm.x0 + rm.x1) / 2 + .95, cz = (rm.z0 + rm.z1) / 2, f = part(() => { cyl('#8a5a3a', 0, -.3, 0, .1, .12); cyl('#33364a', 0, -.2, 0, .02, .2); for (let i = 0; i < 4; i++) at(0, 0, 0, i, () => box('#c98d5a', .1, -.25, -.08, .65, -.23, .08)); }); place(f, cx, y + p.CH, cz); const st = { on: false, v: 0 }, s = rm.sw; if (!s) return;
  anims.push(dt => { st.v = lerp(st.v, st.on ? 9 : 0, 1 - Math.exp(-dt * 1.5)); f.rotation.y += st.v * dt; }); const a = s.a + s.d * .3; swPlate(s.dir, s.c, a, s.s, y, '#4d86c4');
  item(s.dir === 'h' ? V3(a, y + 1.16, s.c + s.s * .16) : V3(s.c + s.s * .16, y + 1.16, a), () => st.on ? '선풍기 끄기' : '선풍기 켜기', () => { st.on = !st.on; beep(500, .05); }, { r: 1, id: '선풍기' });
}
function swPlate(dir, c, a, s, y, color) { const W = (cc, r, y0, y1, p, q) => wbox(cc, dir, c, a - r, a + r, y0, y1, Math.min(s * p, s * q), Math.max(s * p, s * q)); W(WHITE, .05, y + 1.08, y + 1.24, .1, .118); W(color, .018, y + 1.13, y + 1.19, .11, .135); }

// ---------------------------------------------------------------- 집 한 채 짓기 (집 좌표계)
let lamps = {};
function lamp(key, label, x, y, z, b, style, sw, fy) {
  const L = { position: V3(x, y - .45, z), lo: V3(b[0], b[4], b[2]), hi: V3(b[1], b[5], b[3]), i: Object.keys(lamps).length }, bulb = glow('#fff');
  if (style === 'dome') { cyl(WHITE, x, y - .05, z, .24, .05); mesh(new THREE.CylinderGeometry(.2, .13, .1, 16), bulb, x, y - .1, z); }
  if (style === 'pend') { for (const s of [-1, 0, 1]) { cyl('#33364a', x + s * .5, y - .6, z, .012, .6, .012, 6); cyl('#e8705a', x + s * .5, y - .72, z, .15, .16, .05, 14); mesh(new THREE.SphereGeometry(.07, 10, 7), bulb, x + s * .5, y - .74, z); } box('#33364a', x - .6, y - .05, z - .05, x + .6, y, z + .05); L.position.y = y - .85; }
  if (style === 'wall') { cb('#33364a', x, y - .1, z, .14, .3, .1); mesh(new THREE.BoxGeometry(.12, .2, .12), bulb, x, y + .05, z + .1); L.position.set(x, y + .1, z + .9); }
  const l = lamps[key] = { L, bulb, on: true }; if (!sw) return;
  swPlate(sw.dir, sw.c, sw.a, sw.s, fy, '#e8705a'); item(sw.dir === 'h' ? V3(sw.a, fy + 1.16, sw.c + sw.s * .16) : V3(sw.c + sw.s * .16, fy + 1.16, sw.a), () => label + ' 조명' + (l.on ? ' 끄기' : ' 켜기'), () => { l.on = !l.on; beep(l.on ? 900 : 600, .04, 'square', .04); }, { r: 1.25, id: key + ' 조명' });
}
function* buildHouse(h) {   // yield마다 끊어서 여러 프레임에 나눠 짓는다.  겉모습을 다 지으면 'shell'을 내보내고 쉰다: 실내(later에 미뤄 둔 것과 가구)는 플레이어가 들를 때 이어서 짓는다
  const late = [], later = fn => { const o = [...ops], c = CH; late.push(() => { const a = ops, b = CH; ops = o; CH = c; fn(); ops = a; CH = b; }); };
  const p = h.p, { st, hL, hR, xL, xR, ZB, zL, SH, CH: ch, Fy, sx0, sx1, s0, sT, Yt } = p, multi = st > 1, r = p.r = mkRng(h.i * 977 + 5 + (h.tries || 0) * 131), top = multi ? 's1' : 'roof';
  curPal = h.pal; groups = { roof: new THREE.Group(), idle: new THREE.Group() }; for (let i = 0; i < st; i++) { groups['s' + i] = new THREE.Group(); groups['f' + i] = new THREE.Group(); } cols = []; items = []; anims = []; onMove = []; lamps = {}; ops = []; M = new THREE.Matrix4();
  // --- 방 나누기
  const rooms = [], wins = [], doors = [];
  for (let i = 0; i < st; i++) {
    const y = Fy(i); rooms.push({ k: 'hall', n: i ? `${i + 1}층 복도` : '현관 홀', f: i, x0: hL, x1: hR, z0: ZB, z1: ZF });
    for (const [L, x0, x1, zE] of [[p.L[i], xL, hL, zL], [p.R[i], hR, xR, ZF]]) {
      const right = x0 === hR, D = zE - ZB; let cut = [ZB];
      if (L.length === 2) { let c = ZB + D * (.42 + r() * .16); const small = L.indexOf('bath'); if (small === 0) c = ZB + Math.max(2.9, D * .36); if (small === 1) c = zE - Math.max(2.9, D * .36); if (right && multi) c = clamp(c, ZB + 2.9, s0 - .1); cut.push(c); } if (L.length === 3) { const a = ZB + (D - 2.5) * (.44 + r() * .08); cut.push(a, a + 2.5); } cut.push(zE);
      L.forEach((k, j) => rooms.push({ k, n: st > 1 && i ? RN[k] : RN[k], f: i, x0, x1, z0: cut[j], z1: cut[j + 1], right, j, last: j === L.length - 1 }));
    }
  }
  yield;
  // --- 문: 오른쪽 방은 계단을 피해 앞쪽/뒤쪽 구역에만 낸다
  for (const m of rooms) {
    if (m.k === 'hall') continue; const y = Fy(m.f), c = m.right ? hR : hL; let zones = [[ZB + .3, ZF - .35]]; if (m.right && multi) zones = [[s0 + .15, ZF - .3], [ZB + .3, sT - .3]];
    const [lo, hi] = zones.map(([a, b]) => [Math.max(a, m.z0 + .3), Math.min(b, m.z1 - .3)]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0], pub = m.f === 0 && !['master', 'bath', 'kids', 'study'].includes(m.k), w = pub ? clamp(hi - lo - .3, .95, 2) : .95, mid = clamp(lerp(lo, hi, .3 + r() * .4), lo + w / 2, hi - w / 2);
    m.door = op('v', c, mid - w / 2, mid + w / 2, y, y + (pub ? Math.min(2.3, ch - .2) : 2.1)); m.pub = pub; doors.push([m.door, m]);
  }
  for (let j = 0; j < rooms.length; j++) { const a = rooms[j], b = rooms[j + 1]; if (b && a.pub && b.pub && a.right === b.right && a.f === b.f) { const x = lerp(a.x0, a.x1, .4 + r() * .2); doors.push([op('h', b.z0, x - .7, x + .7, Fy(0), Fy(0) + Math.min(2.3, ch - .2)), null]); } }
  const front = op('h', ZF, p.dx - .5, p.dx + .5, p.base, p.base + 2.2), sw = Math.min(2.3, p.wh - .7), back = op('h', ZB, -sw / 2, sw / 2, p.base, p.base + 2.2), balc = p.balc ? op('h', ZB, -sw / 2, sw / 2, Fy(1), Fy(1) + 2.15) : null;
  let gdoor = null, gm = null; if (p.gar) { gm = rooms.filter(m => m.right && m.f === 0).map(m => ({ m, lo: Math.max(m.z0, p.gz0) + .35, hi: Math.min(m.z1, p.gz1, ZF) - .35 })).sort((a, b) => (b.hi - b.lo) - (a.hi - a.lo))[0]; const c = clamp(gm.lo + .6, gm.lo + .48, gm.hi - .48); gdoor = op('v', xR, c - .48, c + .48, p.base, p.base + 2.1); }
  yield;
  // --- 벽난로·싱크 자리를 먼저 잡고, 나머지 외벽에 창을 낸다
  let chim = null; const busy = [];
  for (const m of rooms) {
    m.outer = m.k === 'hall' ? [] : [...(m.right ? (p.gar && m.f === 0 ? [] : [3]) : [1]), ...(m.j === 0 ? [0] : []), ...(m.last ? [2] : [])];
    if (m.k === 'living' && m.f === 0 && !(m.right && p.gar)) { m.pl = placer(m, p.base); const k = m.right ? 3 : 1; CH = ch; use('f0'); m.fire = m.pl.wall(1.85, 0, .75, F.fireplace, { walls: [k], clr: .9 }); if (m.fire) { chim = { x: m.right ? xR : xL, z: m.fire.z, s: m.right ? 1 : -1 }; } }
    if (m.k === 'kitchen') { m.pl = placer(m, p.base); use('f0'); const k = m.j === 0 ? 0 : 2; for (const clr of [.8, .5, .25, 0]) if (m.sink = m.pl.wall(3.42, .34, .32, F.counters, { walls: [k, m.right ? 3 : 1, 0, 2], clr })) break; const q = m.sink; if (!q) throw new Error('counter'); const [d, c, a] = q.k === 0 ? ['h', m.z0, q.x - .4] : q.k === 2 ? ['h', m.z1, q.x + .4] : q.k === 1 ? ['v', m.x0, q.z + .4] : ['v', m.x1, q.z - .4]; if (m.outer.includes(q.k)) wins.push({ ...op(d, c, a - .65, a + .65, p.base + 1.26, p.base + 2.16), w: 1.3, h: .9, f: 0, out: q.k === 0 || q.k === 1 ? -1 : 1 }); busy.push([m, q.k]); }
  }
  for (const m of rooms) {
    const y = Fy(m.f), small = m.k === 'bath', list = m.k === 'hall' ? (m.f ? [2, ...(m.f === 1 && balc ? [] : [0])] : []) : m.right && p.gar && !m.f ? [...m.outer, 3] : m.outer;
    for (const k of list) {
      if (busy.some(([a, b]) => a === m && b === k)) continue; const H = k % 2 === 0, dir = H ? 'h' : 'v', c = [m.z0, m.x0, m.z1, m.x1][k]; let lo = (H ? m.x0 : m.z0) + .45, hi = (H ? m.x1 : m.z1) - .45; const w = small ? .8 : m.k === 'hall' ? 1 : Math.min(p.ww, hi - lo), n = !small && m.k !== 'hall' && hi - lo > w * 2 + 1.5 ? 2 : 1, hh = small ? .75 : Math.min(p.wt, ch - .95), sy = small ? 1.4 : clamp(ch - hh - .35, .75, .95);
      for (let i = 0; i < n; i++) { let a = m.k === 'hall' ? (k === 2 ? p.dx : 0) : lerp(lo, hi, (i + .5) / n); if (m.k === 'living' && k === 2 && n === 1) a = (lo + hi) / 2; const A = a - w / 2 - .2, B = a + w / 2 + .2; if (ops.some(o => o.dir === dir && Math.abs(o.c - c) < .02 && o.a0 < B && o.a1 > A && o.y0 < y + 2.4 && o.y1 > y)) continue; if (chim && !H && Math.abs(c - chim.x) < .1 && A < chim.z + .75 && B > chim.z - .75) continue; if (p.gar && k === 3 && !m.f && B > p.gz0 - .2) continue;
        const o = op(dir, c, a - w / 2, a + w / 2, y + sy, y + sy + hh); o.win = 1; wins.push({ ...o, w, h: hh, f: m.f, out: k === 0 || k === 1 ? -1 : 1, sh: k === 2 && p.shut && n === 1 && w / 2 + .55 < (hi - lo) / 2 + .4, cur: !small && m.k !== 'hall' && r() < .55 ? pickR(r, ['#e8705a', '#6cb4e4', '#fff3d6', '#8a6bbf', '#7fbf9a']) : 0 }); }
    }
  }
  for (const o of ops) if (wins.some(w => w.dir === o.dir && w.c === o.c && w.a0 === o.a0 && w.y0 === o.y0)) o.win = 1;
  h.plan ||= { wins, chim, balc }; yield;
  // --- 바닥·벽
  use('s0'); box('#a9a49a', xL - .05, -1.6, ZB - .05, xR + .05, 0, ZF + .05); if (p.gar) box('#a9a49a', xR, -1.6, p.gz0, p.gx1, 0, p.gz1); box('#a9a49a', xL, 0, ZB, hL, p.base - .06, zL, 2); box('#a9a49a', hL, 0, ZB, xR, p.base - .06, ZF, 2); use('roof'); box(WHITE, xL, Yt - .1 + .0, ZB, hL, Yt + .08, zL, 2); box(WHITE, hL, Yt - .1, ZB, xR, Yt + .08, ZF, 2);
  const holes = i => i ? [[hL, sx0, ZB, ZF], [sx1, hR, ZB, ZF], [sx0, sx1, ZB, sT], [sx0, sx1, s0, ZF]] : [[hL, hR, ZB, ZF]];
  for (let i = 1; i < st; i++) { use('s' + i); for (const [a, b, c, d] of [[xL, hL, ZB, zL], [hR, xR, ZB, ZF], ...holes(i)]) box(WHITE, a, Fy(i) - .3, c, b, Fy(i) - .04, d, 2); }
  for (const m of rooms) later(() => {
    const y = Fy(m.f), y1 = y + ch + (m.f === st - 1 ? .02 : 0), [x0, x1, z0, z1] = [m.x0, m.x1, m.z0, m.z1], wc = h.wall(rooms.indexOf(m)), tile = m.k === 'kitchen' || m.k === 'bath'; use('f' + m.f);
    wall(wc, 'h', z0, x0, x1, y, y1, 0, .1); wall(wc, 'h', z1, x0, x1, y, y1, -.1, 0); wall(wc, 'v', x0, z0, z1, y, y1, 0, .1); wall(wc, 'v', x1, z0, z1, y, y1, -.1, 0);
    for (const [a, b, c, d] of m.k === 'hall' ? holes(m.f) : [[x0, x1, z0, z1]]) box(tile ? '#f4f0e6' : '@floor', a, y - .06, c, b, y, d, 1, tile ? 'tile' : 'wood');
    for (const [dir, c, a, b, s] of [['h', z0, x0, x1, 1], ['h', z1, x0, x1, -1], ['v', x0, z0, z1, 1], ['v', x1, z0, z1, -1]]) { if (m.k === 'hall' && s < 0 && dir === 'v') continue; let cur = a + .1; const e = b - .1, os = ops.filter(o => !o.win && o.dir === dir && Math.abs(o.c - c) < .02 && Math.abs(o.y0 - y) < .05 && o.a1 > a && o.a0 < b).sort((u, v) => u.a0 - v.a0); for (const o of [...os, { a0: e + .09, a1: e }]) { if (o.a0 - .09 > cur) wbox(WHITE, dir, c, cur, o.a0 - .09, y, y + .13, Math.min(s * .1, s * .125), Math.max(s * .1, s * .125)); cur = o.a1 + .09; } }
  });
  yield;
  for (let i = 0; i < st; i++) {
    const y0 = i ? Fy(i) - .3 : 0, y1 = i === st - 1 ? Yt + .1 : Fy(i + 1) - .3, S = (dir, c, a, b, s) => wall(SIDING, dir, c, a, b, y0, y1, Math.min(0, s * .1), Math.max(0, s * .1), 'siding'); use('s' + i);
    S('h', ZB, xL - .1, xR + .1, -1); S('v', xL, ZB, zL, -1); if (p.bump) { S('h', zL, xL - .1, hL + .1, 1); S('v', hL, ZF, zL, 1); S('h', ZF, hL + .1, xR + .1, 1); } else S('h', ZF, xL - .1, xR + .1, 1);
    if (p.gar && !i) { S('v', xR, ZB, p.gz0, 1); use(top); wall(SIDING, 'v', xR, p.gz0, ZF, p.gh, y1, 0, .1, 'siding'); use('s0'); } else S('v', xR, ZB, ZF, 1);
    for (const [x, z, sx, sz] of [[xL, ZB, -1, -1], [xR, ZB, 1, -1], [xL, zL, -1, 1], [xR, ZF, 1, 1], ...(p.bump ? [[hL, zL, 1, 1]] : [])]) { if (p.gar && !i && x === xR && z === ZF) continue; const e = (a, b) => [Math.min(a, b), Math.max(a, b)], [a, b] = e(x + sx * .14, x - sx * .06), [c, d] = e(z + sz * .08, z + sz * .14), [a2, b2] = e(x + sx * .08, x + sx * .14), [c2, d2] = e(z + sz * .1, z - sz * .06); box(WHITE, a, y0, c, b, y1, d); box(WHITE, a2, y0, c2, b2, y1, d2); }
    if (i && p.band) { box(WHITE, xL - .13, y0, ZB - .13, xR + .13, y0 + .16, ZB - .1); box(WHITE, xL - .13, y0, ZB, xL - .1, y0 + .16, zL); box(WHITE, hL, y0, ZF + .1, xR + .13, y0 + .16, ZF + .13); box(WHITE, xL - .13, y0, zL + .1, hL, y0 + .16, zL + .13); }
  }
  yield;
  // --- 문짝
  later(() => { for (const [o, m] of doors) { use('f' + (m ? m.f : 0)); casing(o); if (m && !m.pub) hinged(o, 'f' + m.f, m.k === 'kids' ? '#ffd45e' : '#f5efe2', m.n + ' 문', { out: m.right ? 1 : -1 }); } });
  use('s0'); casing(front); casing(back); hinged(front, 'f0', '@door', '현관문', { glassTop: true, ext: true }); slider(back, 'f0', '테라스 유리문'); if (balc) { use('s1'); casing(balc); slider(balc, 'f1', '발코니 유리문'); } if (gdoor) { use('f0'); casing(gdoor); hinged(gdoor, 'f0', '#efe9dc', '차고 문'); if (p.base > .5) box('#9a6b45', xR + .1, .1, gdoor.a0 - .1, xR + .7, .36, gdoor.a1 + .1, 1); }
  for (const [i, w] of wins.entries()) { if (i % 5 === 0) yield; drawWindow(w); }
  yield;
  // --- 계단: 1층은 속이 찬 계단, 그 위는 얇은 계단이 포개진다
  for (let i = 0; i < st - 1; i++) later(() => {
    use('f' + i); const y = Fy(i);
    for (let k = 0; k < p.n - 1; k++) { const z1 = s0 - .27 * k, z0 = z1 - .27, t = y + .2 * (k + 1), b = i ? t - .34 : y; box(WHITE, sx0 + .02, b, z0, sx1, t - .04, z1); box('#b8754a', sx0 - .02, t - .04, z0, sx1, t, z1 + .03); col(sx0, b, z0, sx1, t, z1, true); box('@rug', sx0 + .25, t - .035, z0 - .005, sx1 - .25, t + .008, z1 + .035); col(sx0 - .06, t, z0, sx0 + .02, t + .9, z1); if (t + .9 < Fy(i + 1) - .3 || i) for (const q of [.07, .2]) if (t + .8 + q * .74 < Fy(i + 1) - .32) box(WHITE, sx0 - .015, t, z1 - q - .015, sx0 + .015, t + .8 + q * .74, z1 - q + .015); }
    const zE = s0 - (SH - .3 - 1.12) / .7407; extrude('#8a5a3a', [[s0 + .06, y + 1], [s0 + .06, y + 1.08], [zE, y + 1.08 + (s0 + .06 - zE) * .7407], [zE, y + 1 + (s0 + .06 - zE) * .7407]], 'x', sx0 - .05, sx0 + .05); cb(WHITE, sx0, y, s0 + .08, .13, 1.12, .13, 1); cb('#8a5a3a', sx0, y + 1.12, s0 + .08, .17, .07, .17);
  });
  for (let i = 1; i < st; i++) later(() => { use('f' + i); rail(sx0 - .06, sT, sx0 - .06, s0 + (i === st - 1 ? .06 : -.1), Fy(i)); if (i === st - 1) rail(sx0 - .06, s0 + .06, sx1, s0 + .06, Fy(i)); });
  yield;
  // --- 지붕
  use('roof'); const Y = roofs(p); h.ridge = Y; col(xL - .5, Yt + .1, ZB - .5, xR + .5, lerp(Yt, Y, .45), ZF + .5, true); col(lerp(xL, xR, .25), Yt, lerp(ZB, ZF, .25), lerp(xL, xR, .75), Y - .3, lerp(ZB, ZF, .75), true);
  if (p.roof === 'side') for (const x of [xL, xR]) { const o = x < 0 ? -1 : 1, y = lerp(Yt, Y, .42); cyl(WHITE, x + o * .1, y, (ZB + ZF) / 2 - .5, .4, .1, .4, 20, 'x'); cyl('#33506e', x + o * .12, y, (ZB + ZF) / 2 - .5, .3, .1, .3, 20, 'x'); }
  if (p.roof === 'front') { const x = (xL + xR) / 2, y = Yt + .7; cb(WHITE, x, y, ZF + .1, 1.3, 1.3, .1); cb('#7fc4e6', x, y + .1, ZF + .13, 1.1, 1.1, .1); cb(WHITE, x, y, ZF + .16, .06, 1.3, .08); cb(WHITE, x, y + .62, ZF + .16, 1.3, .06, .08); }
  if (p.bump) { const x = (xL + hL) / 2; cb(WHITE, x, Yt + .55, zL + .1, .6, .6, .08); cb('#33506e', x, Yt + .62, zL + .13, .46, .46, .08); }
  if (p.dorm && !p.bump) for (const f of [.25, .75]) { const x = lerp(xL, xR, f), zf = ZF - .9, zc = (ZB + ZF) / 2, ry = z => Y - Math.abs(z - zc) * p.pitch, y0 = ry(zf) - .2, y1 = Math.min(y0 + 1.25, Y - .75), pk = y1 + .5, zb = zc + (Y - pk) / p.pitch - .4; box(SIDING, x - .7, y0, zb, x + .7, y1, zf, 0, 'siding'); extrude(SIDING, [[x - .7, y1], [x + .7, y1], [x, pk]], 'z', zb, zf, 'siding'); for (const s of [-1, 1]) extrude(ROOF, slab(x + s * .92, y1 - .16, x, pk, .13), 'z', zb, zf + .25, 'shingle'); const wh = y1 - y0 - .4; cb(WHITE, x, y0 + .3, zf, .9, wh, .1); cb('#7fc4e6', x, y0 + .38, zf + .03, .74, wh - .16, .08); cb(WHITE, x, y0 + .3, zf + .05, .05, wh, .08); }
  if (chim) { const a = chim.x + chim.s * .1, b = a + chim.s * .6, T = Y + .7; box(BRICK, Math.min(a, b), 0, chim.z - .6, Math.max(a, b), T, chim.z + .6, 2, 'brick'); box('#e8dccb', Math.min(a, b) - .08, T, chim.z - .68, Math.max(a, b) + .08, T + .14, chim.z + .68); for (const z of [-.28, .28]) cyl('#b5543c', (a + b) / 2, T + .14, chim.z + z, .13, .36, .11, 12); }
  yield;
  // --- 포치
  { const { px0: a, px1: b, pd, dx, base: B } = p, z1 = ZF + .1 + pd, z0 = ZF + .1, steps = Math.round(B / .2) - 1; use('s0'); box(DECK, a, B - .08, z0, b, B, z1, 1, 'wood'); box(WHITE, a, 0, z0, b, B - .08, z1 - .05, 1); for (let i = 0; i < steps; i++) box(DECK, dx - 1.05, 0, z1 + .36 * (steps - 1 - i), dx + 1.05, .2 * (i + 1), z1 + .36 * (steps - i), 1, 'wood'); h.stepZ = z1 + .36 * steps;
    const { beam, ps } = porchP(p), pz = z1 - .16, thick = p.porch === 'stoop' ? .14 : .19;
    for (const x of ps) { cb(WHITE, x, B, pz, thick, beam - B, thick, 1); cb(WHITE, x, B, pz, thick + .1, .22, thick + .1); cb(WHITE, x, beam - .1, pz, thick + .1, .1, thick + .1); }
    if (p.porch !== 'stoop') { for (let i = 0; i < ps.length - 1; i++) if (!(ps[i] < dx && ps[i + 1] > dx)) rail(ps[i] + .12, pz, ps[i + 1] - .12, pz, B); for (const x of [a + .13, b - .13]) if (!(p.bump && x < 0)) rail(x, z0 + .12, x, pz - .12, B); }
    use(top); box(WHITE, a - .02, beam, pz - .1, b + .02, beam + .2, pz + .12); for (const x of [a, b - .1]) box(WHITE, x, beam, z0, x + .1, beam + .2, pz);
    if (!multi) { box(WHITE, a - .1, beam + .2, z0, b + .1, beam + .3, z1 + .25); box(ROOF, a - .15, beam + .3, z0, b + .15, beam + .36, z1 + .3, 0, 'shingle'); } else if (p.porch === 'stoop') { box(WHITE, a, beam + .2, z0, b, beam + .28, z1); gable('z', (a + b) / 2, (b - a) / 2, beam + .26, z0, z1, .55, { ov: .18, oa: .18, tri: [0, 1] }); } else { const y = Fy(1) + .1; extrude(ROOF, [[z0, y], [z1 + .3, beam + .16], [z1 + .3, beam + .29], [z0, y + .13]], 'x', a - .3, b + .3, 'shingle'); extrude(WHITE, [[z0, beam + .2], [pz, beam + .2], [pz, beam + .27], [z0, y - .02]], 'x', a, b); }
    col(a - .2, beam + .2, z0, b + .2, beam + .5, z1 + .2, true); use('s0'); cb('#8a5a3a', dx, B, z0 + .5, .95, .02, .55); cb('#c08a5c', dx, B, z0 + .5, .85, .026, .45);
    if (b - dx > 3.4) at((dx + 1.2 + b) / 2 + .2, B, z0 + .55, 0, () => sofa(1.5, '#fbf7ee', '#6cb4e4', 2)); else if (dx - a > 3.2) at((dx - 1.2 + a) / 2 - .1, B, z0 + .55, 0, () => sofa(1.5, '#fbf7ee', '#f2b65a', 2)); for (const s of [-1, 1]) if (dx + s * .95 > a + .25 && dx + s * .95 < b - .25) potOut(dx + s * .95, B, z0 + .3, .85, s > 0 ? '#d9774f' : '#4d86c4');
    use('f0'); lamp('porch', '포치', dx - .78, B + 1.65, z0 + .08, [a - .1, b + .1, z0, z1 + .02, B - .1, beam + .6], 'wall'); h.zones = [['포치', a, b, z0, z1, 0]]; }
  yield;
  // --- 테라스 + 발코니
  { const B = p.base, a = -p.dw / 2, b = p.dw / 2, z1 = ZB - .1, z0 = z1 - p.dd, n = Math.round(B / .2) - 1; use('s0'); box(DECK, a, B - .08, z0, b, B, z1, 1, 'wood'); box('#9a6b45', a, 0, z0 + .05, b, B - .08, z1, 1); for (let i = 0; i < n; i++) box(DECK, -1.1, 0, z0 - .36 * (n - i), 1.1, .2 * (i + 1), z0 - .36 * (n - 1 - i), 1, 'wood');
    rail(a + .1, z0 + .1, -1.2, z0 + .1, B); rail(1.2, z0 + .1, b - .1, z0 + .1, B); for (const x of [a + .1, b - .1]) rail(x, z0 + .1, x, z1 - .1, B); at(a + 1.2, B, z0 + 1.05, 0, F.patio); use('s0'); at(b - .95, B, z0 + .62, 0, F.grill); h.zones.push(['테라스', a, b, z0, z1, 0]);
    if (balc) { r(); const w = balW(p), zb = z1 - 2.1, y = Fy(1); use('s1'); box(WHITE, -w, y - .3, zb, w, y - .08, z1, 2); box(DECK, -w, y - .08, zb, w, y, z1, 1, 'wood'); rail(-w + .08, zb + .08, w - .08, zb + .08, y); for (const x of [-w + .08, w - .08]) { rail(x, zb + .08, x, z1 - .1, y); } use('s0'); for (const x of [-w + .12, w - .12]) cb(WHITE, x, B, zb + .15, .16, y - .3 - B, .16, 1); use('s1'); at(w - .62, y, zb + 1.1, 3, () => sofa(1.1, '#fbf7ee', '#f2b65a', 1)); potOut(-w + .4, y, zb + .45, .95, '#e8705a'); h.zones.push(['발코니', -w, w, zb, z1, 1]); } }
  yield;
  // --- 차고 / 진입로
  if (p.gar) {
    const { gx1, gz0, gz1, gh } = p, cx = (xR + gx1) / 2, dw = p.gar === 2 ? 4.7 : 3.4, o = op('h', gz1, cx - dw / 2, cx + dw / 2, .1, p.gt || 2.5); use('s0'); box('#b9b7b0', xR, 0, gz0, gx1, .1, gz1, 1); later(() => { use('f0'); const W = (d, c, a, b, s) => wall('#e9e6dc', d, c, a, b, .1, gh - .1, Math.min(0, s * .1), Math.max(0, s * .1)); W('h', gz0, xR, gx1, 1); W('h', gz1, xR, gx1, -1); wall('#e9e6dc', 'v', xR, gz0, gz1, .1, gh - .1, 0, .115); W('v', gx1, gz0, gz1, -1); });
    use('s0'); const E = (d, c, a, b, s) => wall(SIDING, d, c, a, b, 0, gh, Math.min(0, s * .1), Math.max(0, s * .1), 'siding'); E('h', gz0, xR, gx1 + .1, -1); E('h', gz1, xR - .1, gx1 + .1, 1); E('v', gx1, gz0, gz1, 1); E('v', xR, ZF + .1, gz1, -1); for (const [x, z] of [[gx1 + .1, gz1 + .1], [gx1 + .1, gz0 - .1], [xR - .1, gz1 + .1]]) cb(WHITE, x, 0, z, .14, gh, .14); for (const [a, b, c, d] of [[o.a0 - .16, o.a0 + .02, 0, o.y1 + .16], [o.a1 - .02, o.a1 + .16, 0, o.y1 + .16], [o.a0, o.a1, o.y1 - .02, o.y1 + .16]]) box(   /* 문틀은 벽 단면을 2cm 덮는다 */WHITE, a, c, gz1 - .14, b, d, gz1 + .16);
    use(top); box(WHITE, xR + .1, gh - .1, gz0, gx1, gh, gz1, 2); col(xR, gh, gz0, gx1, gh + .8, gz1, true); garageShutter(o); later(() => { carGroup = 'f0'; const px = p.gar === 2 ? cx - 1.25 : cx + .2; at(px, .1, gz1 - 3.1, 0, F.car); use('f0'); at(Math.min(cx + .7, gx1 - 1.5), .1, gz0 + .38, 0, F.workbench); lamp('garage', '차고', cx, gh - .1, (gz0 + gz1) / 2, [xR, gx1, gz0, gz1, 0, gh], 'dome', { dir: 'v', c: xR, a: gdoor.a1 + .35, s: 1 }, p.base > .5 ? .5 : .3); });
    use('s0'); h.zones.push(['차고', xR, gx1, gz0, gz1, 0, 1]); h.drive = [o.a0 - .25, o.a1 + .25]; lane(h, 'd', 1);
  } else { use('s0'); const x = xR + 2.6; carGroup = 's0'; at(x, .05, 4, 0, F.car); h.drive = [x - 1.5, x + 1.5]; use('s0'); lane(h, 'd', 1); }   // F.car가 실내 묶음(f0)으로 바꿔 놓으므로 되돌린다
  use('s0'); { const L = lane(h, 'p', 1); for (let z = 8.5; z < 13; z++) drape(h, '#b9a987', L.x0, L.x1, z, z + .04, L.y, .006, .01); } at(p.dx + 1.9, MAIL[h.i].y - h.y, 12.2, 0, () => F.mailbox(h));
  // --- 가구 + 조명 (스위치는 문 옆)
  const deco = (m, i) => {
    const y = Fy(m.f), g = 'f' + m.f, cx = (m.x0 + m.x1) / 2, cz = (m.z0 + m.z1) / 2; use(g); let s;
    if (m.k === 'hall') { s = m.f ? { dir: 'h', c: ZF, a: p.dx + .75, s: -1 } : { dir: 'h', c: ZF, a: front.a1 + .22, s: -1 }; if (m.f === st - 1 && !multi) s.a = front.a1 + .22; const lx = multi ? (hL + sx0) / 2 : 0; lamp('r' + i, m.n, lx, y + ch, cz, [m.x0, m.x1, m.z0, m.z1, y - .15, y + SH - .15], 'dome', s, y); if (!m.f) { const w = multi ? .5 : .55; rug(p.dx - w, y, ZB + 1.2, p.dx + w, ZF - 1.1, '@bed', '#f5e3c0'); } else if (sT - ZB > 2.6) at(hR - .4, y, ZB + .4, 0, () => plant(0, 0, 0, 1)); use(g); for (const z of [.35, .55, .7, .2]) { const Z = lerp(ZB, ZF, z); if (!ops.some(o => o.dir === 'v' && Math.abs(o.c - hL) < .02 && Math.abs(o.y0 - y) < .1 && o.a0 < Z + .5 && o.a1 > Z - .5)) { picture(hL + .1, y + 1.2, Z, .6, .75, 1, ART[i % 4]); break; } } return; }
    const d = m.door, room = d.a1 + .75 < m.z1; s = { dir: 'v', c: d.c, a: room ? d.a1 + .24 : d.a0 - .24, s: m.right ? 1 : -1, d: room ? 1 : -1 }; m.sw = s; m.pl ||= placer(m, y); const e = d.c, q = [Math.min(e, e + s.s * .5), Math.max(e, e + s.s * .5), s.a - .16, s.a + .16]; if (m.k === 'family') { q[2] -= .32; q[3] += .32; } m.pl.solid.push(q);
    furnish(m, y, p); use(g); const pend = (m.k === 'dining' || m.k === 'kitchen') && m.lamp; lamp('r' + i, m.n, pend ? m.lamp.x : cx, y + ch, pend ? m.lamp.z : cz, [m.x0, m.x1, m.z0, m.z1, y - .15, y + SH - .15], pend ? 'pend' : 'dome', s, y);
  };
  yield; yard(h); { const inn = new Set(Object.keys(groups).filter(k => k[0] === 'f').map(k => groups[k])); yield* flushSteps(g => !inn.has(g)); } Object.assign(h, { G: groups, cols }); yield 'shell';
  for (const f of late) { f(); yield; }
  for (const [i, m] of rooms.entries()) { yield; deco(m, i); } yield* flushSteps(); Object.assign(h, { chim, rooms, groups, cols, items, anims, lamps, onMove, G: groups }); cols = []; items = []; anims = []; onMove = []; lamps = {};
}
// 진입로('d')와 현관 길('p'): 땅의 기울기를 따라 깔고, 보이는 면을 그대로 밟는다(arc).  차고 앞은 차고 바닥까지 짧은 비탈로 잇고, 길 쪽 끝은 인도(찻길) 밑으로 넣는다
const LANE_UP = .045, laneY = (x, z) => TY(x, z) + LANE_UP;
function laneOf(h, k) {
  const p = h.p, d = k === 'd', g = d && p.gar, x0 = d ? h.drive[0] : p.dx - .8, x1 = d ? h.drive[1] : p.dx + .8, z0 = g ? p.gz1 + .1 : d ? -1 : h.stepZ; let z1 = 13.4; while (z1 < 17 && [x0, x1].some(x => roadGap(...toW(h, x, z1)) > -.2)) z1 += .2;
  const up = g ? Math.max(...[x0, x1].map(x => h.y + .1 - laneY(...toW(h, x, z0)))) : 0, R = clamp(up * 7, 1.4, 4.5);   // 비탈 길이: 많이 올라갈수록 길게
  return { x0, x1, z0, z1, y: g ? (x, z) => { const a = laneY(x, z); return Math.max(a - .02, lerp(a, h.y + .1, clamp((z0 + R - toL(h, x, z)[1]) / R, 0, 1))); } : laneY };
}
function lane(h, k, near) {
  const L = (h.lanes ??= {})[k] ??= laneOf(h, k), { x0, x1, z0, z1, y } = L; drape(h, k === 'd' ? '#cfcac0' : '#e0cfae', x0, x1, z0, z1, y, near ? 0 : .12, near ? .008 : .012, k === 'd');   // 먼 땅은 성긴 격자라 조금 솟는다: 간략 모형은 살짝 띄운다
  if (!near) return L;
  let m = 9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 20; j++) m = Math.min(m, y(...toW(h, lerp(x0, x1, i / 4), lerp(z0, z1, j / 20))) - h.y); col(x0, m - 1, z0, x1, m - .05, z1).arc = y; return L;
}
function drape(h, c, x0, x1, z0, z1, Y, up, tol, side) {   // 땅에 덮는 띠: .8m 칸으로 재되, 고르게 이어지는 칸은 합쳐서 삼각형을 아낀다
  const nx = Math.max(1, Math.ceil((x1 - x0) / .8)), nz = Math.max(1, Math.ceil((z1 - z0) / .5)), X = i => lerp(x0, x1, i / nx), Z = j => lerp(z0, z1, j / nz), H = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => Y(...toW(h, X(i), Z(j))) - h.y + up));
  const R = [0]; for (let a = 0; a < nz;) { let b = a + 1; while (b < nz && H.slice(a + 1, b + 1).every((r, k) => r.every((v, i) => Math.abs(v - lerp(H[a][i], H[b + 1][i], (k + 1) / (b + 1 - a))) < tol))) b++; R.push(a = b); }
  const C = [0]; for (let a = 0; a < nx;) { let b = a + 1; while (b < nx && R.every(j => { for (let i = a + 1; i <= b; i++) if (Math.abs(H[j][i] - lerp(H[j][a], H[j][b + 1], (i - a) / (b + 1 - a))) >= tol) return false; return true; })) b++; C.push(a = b); }
  const ps = [], ns = [], ix = [], w = C.length;
  R.forEach((j, r) => C.forEach((i, k) => { const j0 = R[Math.max(0, r - 1)], j1 = R[Math.min(R.length - 1, r + 1)], i0 = C[Math.max(0, k - 1)], i1 = C[Math.min(w - 1, k + 1)], u = -(H[j][i1] - H[j][i0]) / (X(i1) - X(i0)), v = -(H[j1][i] - H[j0][i]) / (Z(j1) - Z(j0)), l = Math.hypot(u, 1, v); ps.push(X(i), H[j][i], Z(j)); ns.push(u / l, 1 / l, v / l); if (r && k) { const q = r * w + k; ix.push(q - w - 1, q - 1, q, q - w - 1, q, q - w); } }));
  if (side) for (const [k, s] of [[0, -1], [w - 1, 1]]) for (let r = 1; r < R.length; r++) {   // 땅에서 뜬 비탈의 옆면
    const e = [R[r - 1], R[r]].map(j => { const [a, b] = toW(h, X(C[k]), Z(j)); return [Z(j), H[j][C[k]], TY(a, b) - h.y - .1]; }); if (e.every(q => q[1] - q[2] < .2 + up)) continue; const q = ps.length / 3; for (const [z, a, b] of e) { ps.push(X(C[k]), a, z, X(C[k]), b, z); ns.push(s, 0, 0, s, 0, 0); } ix.push(...(s > 0 ? [q, q + 2, q + 3, q, q + 3, q + 1] : [q, q + 3, q + 2, q, q + 1, q + 3])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); g.setIndex(ix); addGeo(g, null, c);
}
function porchP({ px0: a, px1: b, dx, base: B, st, Fy }) {   // 현관 지붕 높이와 기둥 자리
  const ps = [a + .15, b - .15]; for (const x of [dx - 1.12, dx + 1.12]) if (ps.every(q => Math.abs(q - x) > .7)) ps.push(x); for (const [u, v] of [[a, dx - 1.12], [dx + 1.12, b]]) { const n = Math.floor((v - u) / 2.3); for (let i = 1; i <= n; i++) { const x = lerp(u, v, i / (n + 1)); if (ps.every(q => Math.abs(q - x) > .9)) ps.push(x); } } return { beam: Math.min(st > 1 ? Fy(1) - .62 : 9, B + 2.36), ps: ps.sort((u, v) => u - v) };
}
const balW = p => Math.min(p.dw / 2, 2.6 + p.dw * 7.31 % 1);   // 발코니 반폭 (가까운 집과 먼 집이 같은 값을 쓴다)
// 멀리서 보는 간략한 집: 가까운 집과 같은 설계값(planOf)으로 창·문·굴뚝·난간을 같은 자리에 둔다.  벽에 붙는 것은 바깥을 보는 납작한 면이라 상자의 1/6이면 된다
const facG = new THREE.PlaneGeometry(1, 1), FROT = { h1: 0, 'h-1': Math.PI, v1: Math.PI / 2, 'v-1': -Math.PI / 2 };
function face(c, dir, q, out, a0, a1, y0, y1, o = .16, t = '') { const a = (a0 + a1) / 2, y = (y0 + y1) / 2; addGeo(facG, new THREE.Matrix4().makeRotationY(FROT[dir + out]).scale(V3(a1 - a0, y1 - y0, 1)).setPosition(dir === 'h' ? a : q + out * o, y, dir === 'h' ? q + out * o : a), c, t); }
function faceP(c, dir, q, out, P) {   // 벽과 나란한 볼록 다각형 [[가로, 높이]…]
  const V = P.map(([u, y]) => dir === 'h' ? V3(u, y, q) : V3(q, y, u)), n = dir === 'h' ? V3(0, 0, out) : V3(out, 0, 0), ps = [], ns = []; for (let i = 1; i < V.length - 1; i++) { let [a, b, d] = [V[0], V[i], V[i + 1]]; if (b.clone().sub(a).cross(d.clone().sub(a)).dot(n) < 0) [b, d] = [d, b]; for (const k of [a, b, d]) { ps.push(k.x, k.y, k.z); ns.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); addGeo(g, null, c);
}
const texOf = (c, t) => '#' + new THREE.Color(c).multiply(new THREE.Color().fromArray(imgAvg(TEX[t].t))).getHexString();   // 무늬를 입힌 색의 평균
// 창·문·굴뚝 자리: 집 짓는 순서를 그 단계까지만 돌려서 얻는다 (모양은 버린다)
function planOf(h) {
  const get = () => [groups, cols, items, anims, onMove, lamps, G, M, inPart, matSet, curPal, ballMax, buckets, ops, CH, carGroup, seed], set = v => { [groups, cols, items, anims, onMove, lamps, G, M, inPart, matSet, curPal, ballMax, buckets, ops, CH, carGroup, seed] = v; }, keep = get();
  for (;;) { h.plan = null; set([groups, [], [], [], [], {}, null, new THREE.Matrix4(), false, 'w', h.pal, 14, new Map(), [], 2.7, 's0', 1000 + h.i * 77]); try { const it = buildHouse(h); while (!h.plan && !it.next().done); return h.plan; } catch (e) { if (e.message !== 'counter' || (h.tries = (h.tries || 0) + 1) >= 12) return h.plan = { wins: [], chim: null, balc: null }; } finally { set(keep); } }
}
function lodHouse(h) {
  const p = h.p, { wins, chim, balc } = planOf(h), pal = h.pal, s0 = curPal, s1 = matSet; curPal = { ...pal, siding: texOf(pal.siding, 'siding'), roof: texOf(pal.roof, 'shingle'), brick: texOf(pal.brick, 'brick') }; matSet = 'low'; const WD = texOf(DECK, 'wood');
  const g = part(() => {
    const { xL, xR, hL, ZB, zL, Yt, Fy, st, dx, base: B0 } = p, multi = st > 1, B = (...a) => box(...a), PN = '$pane'; B('#a9a49a', xL - .05, -3, ZB - .05, xR + .05, 0, ZF + .05); B(SIDING, xL - .1, 0, ZB - .1, hL + .1, Yt + .1, zL + .1); B(SIDING, hL, 0, ZB - .1, xR + .1, Yt + .1, ZF + .1); const Y = roofs(p); h.ridge = Y;
    // 창: 흰 틀, 유리, 십자 살, 덧창
    const win = (dir, q, out, a0, a1, y0, y1, sill = .09) => { const m = (a0 + a1) / 2, y = (y0 + y1) / 2; face(WHITE, dir, q, out, a0 - .1, a1 + .1, y0 - sill, y1 + .1); face('#fff', dir, q, out, a0, a1, y0, y1, .24, PN); face(WHITE, dir, q, out, m - .03, m + .03, y0, y1, .28); face(WHITE, dir, q, out, a0, a1, y - .03, y + .03, .28); };
    for (const w of wins) { win(w.dir, w.c, w.out, w.a0, w.a1, w.y0, w.y1); if (w.sh) for (const s of [-1, 1]) { const a = (w.a0 + w.a1) / 2 + s * (w.w / 2 + .33); face('@shut*.85', w.dir, w.c, w.out, a - .2, a + .2, w.y0 - .06, w.y1 + .06, .2); } }
    // 모서리 흰 기둥과 층 사이 띠
    for (const [x, z, sx, sz] of [[xL, ZB, -1, -1], [xR, ZB, 1, -1], [xL, zL, -1, 1], [xR, ZF, 1, 1], ...(p.bump ? [[hL, zL, 1, 1]] : [])]) { const y = p.gar && x === xR && z === ZF ? p.gh : 0, e = (v, s) => s > 0 ? [v - .06, v + .16] : [v - .16, v + .06]; face(WHITE, 'h', z, sz, ...e(x, sx), y, Yt + .1); face(WHITE, 'v', x, sx, ...e(z, sz), y, Yt + .1); }
    for (let i = 1; i < st; i++) if (p.band) { const y = Fy(i) - .32; face(WHITE, 'h', ZB, -1, xL - .1, xR + .1, y, y + .2, .14); face(WHITE, 'v', xL, -1, ZB, zL, y, y + .2, .14); face(WHITE, 'h', ZF, 1, hL, xR + .1, y, y + .2, .14); face(WHITE, 'h', zL, 1, xL - .1, hL, y, y + .2, .14); }
    // 지붕에 붙는 것: 다락 창, 도머창, 굴뚝
    if (p.roof === 'side') for (const x of [xL, xR]) { const o = x < 0 ? -1 : 1; for (const [c, r, d] of [[WHITE, .4, .16], ['#33506e', .3, .2]]) addGeo(new THREE.CircleGeometry(r, 10), new THREE.Matrix4().makeRotationY(o * Math.PI / 2).setPosition(x + o * d, lerp(Yt, Y, .42), (ZB + ZF) / 2 - .5), c); }
    if (p.roof === 'front') win('h', ZF, 1, (xL + xR) / 2 - .55, (xL + xR) / 2 + .55, Yt + .8, Yt + 1.9); if (p.bump) { const x = (xL + hL) / 2; face(WHITE, 'h', zL, 1, x - .35, x + .35, Yt + .52, Yt + 1.18); face('#33506e', 'h', zL, 1, x - .28, x + .28, Yt + .6, Yt + 1.1, .22); }
    if (p.dorm && !p.bump) for (const f of [.25, .75]) { const x = lerp(xL, xR, f), zf = ZF - .9, zc = (ZB + ZF) / 2, y0 = Y - Math.abs(zf - zc) * p.pitch - .2, y1 = Math.min(y0 + 1.25, Y - .75), pk = y1 + .5, zb = zc + (Y - pk) / p.pitch - .4; B(SIDING, x - .7, y0, zb, x + .7, y1, zf); faceP(SIDING, 'h', zf, 1, [[x - .7, y1], [x + .7, y1], [x, pk]]); for (const s of [-1, 1]) extrude(ROOF, slab(x + s * .92, y1 - .16, x, pk, .13), 'z', zb, zf + .25); win('h', zf - .1, 1, x - .37, x + .37, y0 + .38, y1 - .18, .08); }
    if (chim) { const a = chim.x + chim.s * .1, b = a + chim.s * .6, l = Math.min(a, b), r = Math.max(a, b), T = Y + .7, z = chim.z; B(BRICK, l, -1, z - .6, r, T, z + .6); B('#e8dccb', l - .08, T, z - .68, r + .08, T + .2, z + .68); for (const s of [-.28, .28]) cb('#b5543c', (a + b) / 2, T + .2, z + s, .24, .32, .24); }
    // 문
    const glassDoor = y => { const s = Math.min(2.3, p.wh - .7) / 2; face(WHITE, 'h', ZB, -1, -s - .09, s + .09, y, y + 2.25); for (const k of [-1, 1]) face('#fff', 'h', ZB, -1, k * s / 2 - s / 2 + .07, k * s / 2 + s / 2 - .07, y + .12, y + 2.1, .24, PN); };
    face(WHITE, 'h', ZF, 1, dx - .6, dx + .6, B0, B0 + 2.3); face('@door', 'h', ZF, 1, dx - .5, dx + .5, B0, B0 + 2.2, .2); face('#ffe9a8', 'h', ZF, 1, dx - .28, dx + .28, B0 + 1.24, B0 + 1.98, .24); glassDoor(B0);
    // 난간: 갈색 손잡이와 흰 살. 살은 앞뒤로 보이는 면 두 장
    const bar = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .32)), X = Math.abs(x1 - x0) > .01, d = X ? 'h' : 'v'; for (let i = 0; i <= n; i++) { const a = X ? lerp(x0, x1, i / n) : lerp(z0, z1, i / n), w = i % n ? .035 : .1; for (const s of [-1, 1]) face(WHITE, d, X ? z0 : x0, s, a - w, a + w, y, y + .9, .02); } B('#8a5a3a', Math.min(x0, x1) - (X ? 0 : .05), y + .86, Math.min(z0, z1) - (X ? .05 : 0), Math.max(x0, x1) + (X ? 0 : .05), y + .96, Math.max(z0, z1) + (X ? .05 : 0)); };
    // 현관
    { const { px0: a, px1: b, pd } = p, z0 = ZF + .1, z1 = z0 + pd, { beam, ps } = porchP(p), n = Math.round(B0 / .2) - 1, pz = z1 - .16; B(WHITE, a, -1, z0, b, B0 - .08, z1 - .05); B(WD, a, B0 - .08, z0, b, B0, z1); for (let i = 0; i < n; i++) B(WD, dx - 1.05, 0, z1 + .36 * (n - 1 - i), dx + 1.05, .2 * (i + 1), z1 + .36 * (n - i)); for (const x of ps) cb(WHITE, x, B0, pz, .2, beam - B0, .2);
      if (p.porch !== 'stoop') { for (let i = 0; i < ps.length - 1; i++) if (!(ps[i] < dx && ps[i + 1] > dx)) bar(ps[i] + .12, pz, ps[i + 1] - .12, pz, B0); for (const x of [a + .13, b - .13]) if (!(p.bump && x < 0)) bar(x, z0 + .12, x, pz - .12, B0); } B(WHITE, a - .02, beam, pz - .1, b + .02, beam + .2, pz + .12);
      if (!multi) { B(WHITE, a - .1, beam + .2, z0, b + .1, beam + .3, z1 + .25); B(ROOF, a - .15, beam + .3, z0, b + .15, beam + .36, z1 + .3); } else if (p.porch === 'stoop') { B(WHITE, a, beam + .2, z0, b, beam + .28, z1); gable('z', (a + b) / 2, (b - a) / 2, beam + .26, z0, z1, .55, { ov: .18, oa: .18, tri: [0, 1] }); } else { const y = Fy(1) + .1; extrude(ROOF, [[z0, y], [z1 + .3, beam + .16], [z1 + .3, beam + .29], [z0, y + .13]], 'x', a - .3, b + .3); } }
    // 테라스와 발코니
    { const b = p.dw / 2, z1 = ZB - .1, z0 = z1 - p.dd, a = b - .1, n = Math.round(B0 / .2) - 1; B('#9a6b45', -b, -1, z0 + .05, b, B0 - .08, z1); B(WD, -b, B0 - .08, z0, b, B0, z1); for (let i = 0; i < n; i++) B(WD, -1.1, 0, z0 - .36 * (n - i), 1.1, .2 * (i + 1), z0 - .36 * (n - 1 - i));
      bar(-a, z0 + .1, -1.2, z0 + .1, B0); bar(1.2, z0 + .1, a, z0 + .1, B0); for (const s of [-1, 1]) bar(s * a, z0 + .1, s * a, z1 - .1, B0); addGeo(new THREE.ConeGeometry(1.15, .42, 8), new THREE.Matrix4().makeTranslation(-b + 1.2, B0 + 2.2, z0 + 1.05), '#e8433b'); cb('#8a8fa0', -b + 1.2, B0, z0 + 1.05, .06, 2, .06); cb('#fff', -b + 1.2, B0 + .66, z0 + 1.05, .9, .06, .9);
      if (balc) { const w = balW(p), y = Fy(1), zb = z1 - 2.1, u = w - .08; glassDoor(y); B(WHITE, -w, y - .3, zb, w, y - .08, z1); B(WD, -w, y - .08, zb, w, y, z1); bar(-u, zb + .08, u, zb + .08, y); for (const s of [-1, 1]) { bar(s * u, zb + .08, s * u, z1 - .1, y); cb(WHITE, s * (w - .12), B0, zb + .15, .2, y - .3 - B0, .2); } } }
    // 차고: 흰 틀, 판 네 줄, 맨 위 한 줄은 창
    if (p.gar) { const { gx1, gz0, gz1, gh } = p, cx = (xR + gx1) / 2, w = p.gar === 2 ? 2.35 : 1.7, gt = p.gt || 2.5, gq = (gt - .1) / 2.4; B(SIDING, xR, -3, gz0 - .1, gx1 + .1, gh, gz1 + .1); for (const [x, s] of [[gx1, 1], [xR, -1]]) face(WHITE, 'h', gz1, 1, x + (s > 0 ? -.06 : -.16), x + (s > 0 ? .16 : .06), 0, gh); face(WHITE, 'v', gx1, 1, gz1 - .06, gz1 + .16, 0, gh); face(WHITE, 'h', gz1, 1, cx - w - .16, cx + w + .16, 0, gt + .16); for (let i = 0; i < 5; i++) for (let k = 0; k < (i < 4 ? 1 : 4); k++) { const e = i < 4 ? w - .1 : w / 4 - .08, x = i < 4 ? cx : cx + (k - 1.5) * w / 2; face(i < 4 ? '#d5dadd' : '#7fc4e6', 'h', gz1, 1, x - e, x + e, .1 + gq * (.09 + i * .48), .1 + gq * (.4 + i * .48), .22); } }
    // 앞마당 덤불 (yard와 같은 자리)
    for (const [x, z] of yardBush(h)) addGeo(bushG, new THREE.Matrix4().makeScale(.52, .42, .44).setPosition(x, .3, z), '#549f58');
    lane(h, 'd'); lane(h, 'p');
  }); curPal = s0; matSet = s1; return g;
}
const bushG = new THREE.SphereGeometry(1, 6, 4), bushN = new THREE.SphereGeometry(1, 8, 4), budG = new THREE.OctahedronGeometry(.07);
// 앞마당 덤불 자리 [x, z, 차례] (집 좌표)
function yardBush(h) { const p = h.p, L = []; let j = 0; for (let x = p.xL + .7; x < p.xR - .5; x += 1.35, j++) { if (Math.abs(x - p.dx) < 1.6 || (h.i + j) % 4 === 3) continue; L.push([x + .08, Math.max(ZF, x < p.hL + .4 ? p.zL : 0, x > p.px0 - .5 && x < p.px1 + .5 ? ZF + p.pd : 0) + .76, j]); } return L; }
// 집 밖 화분: 각진 화분 하나와 공 두 개
function potOut(x, y, z, s, pot) { cyl(pot, x, y, z, .15 * s, .32 * s, .21 * s, 8); addGeo(bushN, new THREE.Matrix4().makeScale(.28 * s, .24 * s, .28 * s).setPosition(x, y + .5 * s, z), '#4f9d58'); addGeo(bushG, new THREE.Matrix4().makeScale(.19 * s, .2 * s, .19 * s).setPosition(x + .03 * s, y + .74 * s, z + .02 * s), '#69b866'); col(x - .17 * s, y, z - .17 * s, x + .17 * s, y + .9 * s, z + .17 * s); }
