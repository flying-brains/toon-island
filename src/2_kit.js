const WHITE = '#fbf7ee', SIDING = '@siding', ROOF = '@roof', BRICK = '@brick', DECK = '#c08a5c';
let ops = [];
const op = (dir, c, a0, a1, y0, y1) => { const o = { dir, c, a0, a1, y0, y1 }; ops.push(o); return o; };
const wbox = (color, dir, c, a0, a1, y0, y1, o0, o1, k = 0, t = '') => dir === 'h' ? box(color, a0, y0, c + o0, a1, y1, c + o1, k, t) : box(color, c + o0, y0, a0, c + o1, y1, a1, k, t);
function wall(color, dir, c, a0, a1, y0, y1, o0, o1, t = '') {
  const os = ops.filter(o => o.dir === dir && Math.abs(o.c - c) < .01 && o.a1 > a0 + .01 && o.a0 < a1 - .01 && o.y0 < y1 && o.y1 > y0).sort((p, q) => p.a0 - q.a0);
  let cur = a0; const seg = (p, q, r, s) => { if (q - p > .005 && s - r > .005) wbox(color, dir, c, p, q, r, s, o0, o1, 2, t); };
  for (const o of os) { const p = Math.max(o.a0, a0), q = Math.min(o.a1, a1); seg(cur, p, y0, y1); seg(p, q, y0, o.y0); seg(p, q, o.y1, y1); cur = q; }
  seg(cur, a1, y0, y1);
}
function casing(o, sill = false) {   // 문·창 둘레 흰 몰딩
  const d = .135, w = .09, f = (...a) => wbox(WHITE, o.dir, o.c, ...a);
  f(o.a0 - w, o.a0 + .035, o.y0 - (sill ? w : 0), o.y1 + w, -d, d); f(o.a1 - .035, o.a1 + w, o.y0 - (sill ? w : 0), o.y1 + w, -d, d);
  f(o.a0, o.a1, o.y1 - .035, o.y1 + w, -d, d);
  if (sill) f(o.a0 - w - .05, o.a1 + w + .05, o.y0 - .09, o.y0 + .02, -.2, .2); else wbox('#9c7350', o.dir, o.c, o.a0, o.a1, o.y0 - .06, o.y0 + .004, -.13, .13, 1);
}

function drawWindow(w) {
  const lv = w.f; use('s' + lv); casing(w, true); const f = (c, ...a) => wbox(c, w.dir, w.c, ...a), mid = (w.a0 + w.a1) / 2, my = (w.y0 + w.y1) / 2;
  f(WHITE, w.a0, w.a1, my - .03, my + .03, -.03, .03); f(WHITE, mid - .02, mid + .02, w.y0, w.y1, -.025, .025);
  if (w.w > 1.3) for (const s of [-1, 1]) f(WHITE, mid + s * w.w / 4 - .015, mid + s * w.w / 4 + .015, w.y0, w.y1, -.02, .02);
  const g = w.dir === 'h' ? [w.w, w.h, .01] : [.01, w.h, w.w]; for (const [q, t] of [['f' + lv, '$glass'], ['idle', '$pane']]) { use(q); addGeo(new THREE.BoxGeometry(...g), new THREE.Matrix4().setPosition(w.dir === 'h' ? mid : w.c, my, w.dir === 'h' ? w.c : mid), '#fff', t); } use('s' + lv);
  w.dir === 'h' ? col(w.a0, w.y0, w.c - .1, w.a1, w.y1, w.c + .1, true) : col(w.c - .1, w.y0, w.a0, w.c + .1, w.y1, w.a1, true);
  const out = w.out, fo = (c, a, b, y, y2, p, q) => f(c, a, b, y, y2, Math.min(out * p, out * q), Math.max(out * p, out * q));
  if (w.sh) for (const s of [-1, 1]) { const a = mid + s * (w.w / 2 + .33); fo('@shut*.6', a - .2, a + .2, w.y0 - .06, w.y1 + .06, .1, .16); for (let i = 0; i < 6; i++) fo('@shut', a - .15, a + .15, w.y0 + .04 + i * (w.h - .08) / 6, w.y0 + i * (w.h - .08) / 6 + .16, .15, .175); }
  use('f' + lv); if (w.cur) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = mid + s * (w.w / 2 + .1 - i * .1), q = (i % 2) * .03; fo(w.cur, a - .05, a + .05, w.y0 - .25, w.y1 + .2, -.2 - q, -.25 - q); } fo('#8a5a3a', w.a0 - .3, w.a1 + .3, w.y1 + .2, w.y1 + .24, -.2, -.24); }
}
function rail(x0, z0, x1, z1, y, c = WHITE, top = '#8a5a3a') {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / .16)), vx = x1 !== x0, e = .06;   // 손잡이는 끝 기둥(.1)보다 조금 넓게: 같은 면이면 깜빡인다
  for (let i = 0; i <= n; i++) { const big = i === 0 || i === n; cb(c, lerp(x0, x1, i / n), y, lerp(z0, z1, i / n), big ? .1 : .035, big ? .98 : .9, big ? .1 : .035); }
  const a = Math.min(x0, x1), b = Math.max(x0, x1), p = Math.min(z0, z1), q = Math.max(z0, z1);
  box(top, a - (vx ? 0 : e), y + .88, p - (vx ? e : 0), b + (vx ? 0 : e), y + .95, q + (vx ? e : 0)); col(a - .04, y, p - .04, b + .04, y + .95, q + .04);
}
const slab = (u0, v0, u1, v1, h) => [[u0, v0], [u1, v1], [u1, v1 + h], [u0, v0 + h]];
function hinged(o, f, color, label, { out = 1, glassTop = false, ext = false } = {}) {
  const w = o.a1 - o.a0 - .07, h = o.y1 - o.y0 - .045, dk = color[0] === '@' ? color + '*.72' : '#' + new THREE.Color(color).multiplyScalar(.72).getHexString();
  const draw = () => {
    box(color, 0, .01, -.028, w, h, .028);
    for (const s of [-1, 1]) {
      const P = (c, a, y, b, y2, p, q) => box(c, a, y, Math.min(s * p, s * q), b, y2, Math.max(s * p, s * q));
      for (const [a, b] of [[.12, w / 2 - .05], [w / 2 + .05, w - .12]]) { P(dk, a, .18, b, h * .45, .028, .036); if (!glassTop) P(dk, a, h * .52, b, h - .15, .028, .036); }
      if (glassTop) { P(WHITE, .14, h * .55, w - .14, h - .15, .028, .038); P('#ffe9a8', .19, h * .57, w - .19, h - .19, .03, .044); }
      blob('#ffcf4d', w - .09, h * .46, s * .075, .04);
    }
  };
  const leaf = part(draw); if (ext) { use('idle'); at(o.a0 + .035, o.y0, o.c, 0, draw); }
  use(f); const H = o.dir === 'h', base = H ? 0 : -Math.PI / 2, mid = (o.a0 + o.a1) / 2; G.add(leaf); leaf.position.set(H ? o.a0 + .035 : o.c, o.y0, H ? o.c : o.a0 + .035);
  const c = H ? col(o.a0, o.y0, o.c - .06, o.a1, o.y1, o.c + .06, true) : col(o.c - .06, o.y0, o.a0, o.c + .06, o.y1, o.a1, true);
  const a = tween(v => leaf.rotation.y = base + out * v * 1.75, 2.6);
  item(H ? V3(mid, o.y0 + 1.1, o.c) : V3(o.c, o.y0 + 1.1, mid), () => label + (a.to ? ' 닫기' : ' 열기'), () => { a.to = 1 - a.to; c.on = !a.to; a.to ? beep(180, .22, 'sawtooth', .025, 0, 320) : noise(.12, 500, .3); }, { own: c, id: label });
}
function slider(o, f, label) {
  const w = (o.a1 - o.a0 - .06) / 2 + .04, h = o.y1 - o.y0 - .04; use(f);
  const fr = () => { for (const [a, b, c, d] of [[0, .07, 0, h], [w - .07, w, 0, h], [.07, w - .07, 0, .1], [.07, w - .07, h - .08, h]]) box(WHITE, a, c, -.022, b, d, .022); box('#33506e', w - .055, .95, -.05, w - .02, 1.25, .05); }, gb = t => addGeo(new THREE.BoxGeometry(w - .14, h - .18, .01), new THREE.Matrix4().setPosition(w / 2, h / 2, 0), '#fff', t);
  const mk = () => part(() => { fr(); gb('$glass'); });
  const fix = mk(), mv = mk(), x1 = o.a1 - .03 - w; fix.position.set(x1 + w, o.y0, o.c - .05); fix.rotation.y = Math.PI; G.add(fix, mv); use('idle'); for (const [x, z, k] of [[x1 + w, o.c - .05, 2], [o.a0 + .03, o.c + .03, 0]]) at(x, o.y0, z, k, () => { fr(); gb('$pane'); }); use(f);
  col(x1 + .02, o.y0, o.c - .1, o.a1, o.y1, o.c + .05, true); const c = col(o.a0, o.y0, o.c - .05, x1 + .02, o.y1, o.c + .1, true); mv.position.set(0, o.y0, o.c + .03);
  const a = tween(v => mv.position.x = lerp(o.a0 + .03, x1 - .02, v), 2.2);
  item(V3(o.a0 + w / 2, o.y0 + 1.1, o.c), () => label + (a.to ? ' 닫기' : ' 열기'), () => { a.to = 1 - a.to; c.on = !a.to; noise(.35, 900, .15); }, { own: c, id: label });
}
function garageShutter(o) { // 차고 셔터: 패널이 레일을 따라 천장으로 말려 올라간다
  use('f0'); const n = 5, H = o.y1 - .1, ph = H / n, W = o.a1 - o.a0, ps = [];
  for (let i = 0; i < n; i++) {
    const pf = () => {
      cb('#fdfaf2', 0, -ph / 2 + .008, 0, W, ph - .016, .06);
      for (let k = 0; k < 4; k++) { const x = (k - 1.5) * W / 4; cb(i < 4 ? '#d5dadd' : '#7fc4e6', x, -ph / 2 + .09, .012, W / 4 - .16, ph - .18, .06); }
    }, p = part(pf); G.add(p); use('idle'); at((o.a0 + o.a1) / 2, .1 + (i + .5) * ph, o.c - .03, 0, pf); use('f0'); ps.push(p);
  }
  const c = col(o.a0, .1, o.c - .1, o.a1, o.y1, o.c + .05, true);
  const a = tween(v => ps.forEach((p, i) => { const s = (i + .5) * ph + v * (H + .02), t = clamp((s - H + .04) / .3, 0, 1); p.position.set((o.a0 + o.a1) / 2, .1 + Math.min(s, H - .04 + t * .1), o.c - .03 - Math.max(0, s - H + .04)); p.rotation.x = -t * Math.PI / 2; }), .7);
  item(V3((o.a0 + o.a1) / 2, 1.2, o.c), () => '차고 셔터 ' + (a.to ? '내리기' : '올리기'), () => { a.to = 1 - a.to; c.on = !a.to; for (let i = 0; i < 9; i++) beep(70 + i % 2 * 12, .12, 'sawtooth', .03, i * .14); }, { own: c, r: 2.3, id: '차고 셔터' });
}
