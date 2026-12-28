// ================================================================ 풍력발전소: 서쪽 들판의 육상 단지와 항구 앞바다의 해상 단지 (자리는 5_island.js의 WINDS)
// 기둥과 몸통은 단지마다 메쉬 하나로 합치고, 날개는 단지마다 한 번에 그린다
const WYAW = -.53;   // 바람이 불어오는 쪽(남서).  날개가 모두 이쪽을 본다
function windmills(T, H, R, base) {   // H 날개 축 높이, R 날개 길이.  지금 만드는 명소(LM) 안에서 부른다
  const W = '#f4f7f8', GR = '#cfd8dd', RED = '#e8433b', im = [], q = part(() => { for (let k = 0; k < 3; k++) { const s = M; M = M.clone().multiply(new THREE.Matrix4().makeRotationZ(k * Math.PI * 2 / 3)); addGeo(new THREE.CylinderGeometry(.16, .82, R, 6).scale(1, 1, .3), new THREE.Matrix4().makeTranslation(0, R / 2 + .3, 0), W); addGeo(new THREE.CylinderGeometry(.18, .3, R * .1, 6).scale(1, 1, .34), new THREE.Matrix4().makeTranslation(0, R * .8, 0), RED); M = s; } cyl(GR, 0, 0, 0, 1, 1.2, .8, 12, 'z'); blob(W, 0, 0, .7, .78); });
  T.forEach(([x, y, z], i) => at(x, y, z, 0, () => { base(i); cyl(W, 0, 0, 0, 1.75, H - .8, 1, 14); cyl(RED, 0, H * .72, 0, 1.31, 1.6, 1.25, 14); col(-1.3, -1, -1.3, 1.3, H, 1.3); rotAt(0, H, 0, WYAW, () => { cb(W, 0, -1.1, -.7, 2.1, 2.2, 5.6); cb(GR, 0, 1.1, -2.4, 1.3, .3, 1.6); cb('#ff4a3c', 0, 1.4, -2.6, .3, .4, .3); }); }));
  const m = q.children[0], I = new THREE.InstancedMesh(m.geometry, m.material, T.length), p0 = new THREE.Matrix4(), p1 = new THREE.Matrix4(), hub = T.map(([x, y, z]) => new THREE.Matrix4().makeRotationY(WYAW).setPosition(x + Math.sin(WYAW) * 3, y + H, z + Math.cos(WYAW) * 3)), ph = T.map((_, i) => i * 1.7); let a = 0;
  const turn = () => { hub.forEach((h, i) => I.setMatrixAt(i, p0.multiplyMatrices(h, p1.makeRotationZ(-a * (1 + i % 3 * .06) - ph[i])))); I.instanceMatrix.needsUpdate = true; }; turn(); I.computeBoundingSphere(); I.boundingSphere.radius += 2; G.add(I); const c = T.reduce((s, t) => [s[0] + t[0] / T.length, s[1] + t[2] / T.length], [0, 0]);
  anims.push(dt => { a += dt * 1.25; if (Math.hypot(WX + c[0] - camera.position.x, WZ + c[1] - camera.position.z) < 1300) turn(); }); return I;
}
let WX = 0, WZ = 0;
const windSay = n => { const v = 14 + Math.sin(clock * .13) * 5 + Math.sin(clock * .41) * 2; jsay(`💨 바람 ${v.toFixed(0)}m/s · 발전기 ${n}기 · 전기 ${(n * v * .21).toFixed(1)}MW 생산 중`, 4.2); };
// ---- 육상: 들판 언덕에 다섯 기, 길 쪽에 관리동
{ const W = WINDS.wind; WX = W.x; WZ = W.z; LM(W.x, W.z, 0, (g, s) => {
  const Y = (x, z) => TY(W.x + x, W.z + z) - s.y;
  windmills(W.p.map(([x, z]) => [x - W.x, Y(x - W.x, z - W.z), z - W.z]), 36, 16, () => { cyl('#c9c3b4', 0, -2.4, 0, 3.4, 2.7, 3, 14); for (const [a, b] of [[3.05, 1.2], [1.2, 3.05], [2.2, 2.2]]) col(-a, -2.4, -b, a, .3, b); cb('#7d8a94', 0, .3, 1.62, .9, 1.9, .2); });
  const [hx, hz] = W.hut; at(hx - W.x, Y(hx - W.x, hz - W.z), hz - W.z, 0, () => { box('#c9c3b4', -4.6, -1.6, -3, 4.6, .12, 3, 1); { const y0 = Y(hx - 5.4 - W.x, hz - W.z) - Y(hx - W.x, hz - W.z), n = Math.ceil((.12 - y0) / .26); for (let i = 1; i < n; i++) box('#d9d4c8', -4.6 - i * .42, -2.2, -1.1, -4.18 - i * .42, .12 - i * (.12 - y0) / n, 1.7, 1); }
    cb('#f4f7f8', 0, .12, 0, 5, 2.7, 3.6, 1); cb('#3f8fb5', 0, 2.82, 0, 5.5, .26, 4.1); cb('#3f8fb5', 0, .7, 0, 5.03, .3, 3.63);
    cb('#6d7b86', -2.52, .12, .3, .06, 2, 1); cb('#ffd45e', -2.56, 1.1, .66, .05, .12, .12); for (const z of [-1.1]) cb('#7fc4e6', -2.52, 1.25, z, .05, .9, 1); for (const x of [-1.3, 1.3]) cb('#7fc4e6', x, 1.25, 1.82, 1.4, .9, .05);
    cb('#8fa3ad', 3.7, .12, -.6, 1.3, 1.5, 1.8, 1); for (const z of [-1, -.2]) cyl('#c98d5a', 3.7, 1.62, z, .12, .5, .12, 8); cb('#ffd45e', 3.7, .8, .32, .5, .42, .03); item(wpos(-3.4, 1.1, .3), () => '발전량 보기', () => windSay(W.p.length), { id: '풍력 발전량', r: 2.4 }); });
}, { far: true }); }
// ---- 해상: 바다에 여섯 기, 한가운데에 올라가 볼 수 있는 변전소
{ const W = WINDS.sea; WX = W.x; WZ = W.z; LM(W.x, W.z, 0, () => {
  const YL = '#ffc93c', DK = '#33505f', GR = '#cfd8dd', DECK = 3.6; windmills(W.p.map(([x, z]) => [x - W.x, 5, z - W.z]), 37, 18, () => { cyl(YL, 0, -23, 0, 2.1, 23, 2.1, 14); cyl(GR, 0, -.2, 0, 3, .35, 3, 14); col(-1.9, -20, -1.9, 1.9, .1, 1.9); for (const x of [-.28, .28]) cb(DK, x, -5.6, 2.2, .06, 5.4, .06); for (let i = 0; i < 12; i++) cb(DK, 0, -5.3 + i * .42, 2.2, .56, .05, .05); });
  // 변전소: 다리 넷, 갑판, 물가 발판과 계단
  for (const x of [-6, 6]) for (const z of [-4, 4]) { cyl(YL, x, -18, z, .55, 21.2, .55, 10); col(x - .5, -10, z - .5, x + .5, 3.2, z + .5); } for (const z of [-4, 4]) { beam(YL, V3(-6, -2, z), V3(6, 2.9, z), .3); beam(YL, V3(6, -2, z), V3(-6, 2.9, z), .3); }
  box('#8fa3ad', -7.5, DECK - .4, -5, 7.5, DECK, 5, 1); cb(YL, 0, DECK - .42, 0, 15.1, .16, 10.1);
  cb('#f4f7f8', 3.4, DECK, 1.6, 5.4, 2.8, 4.4, 1); cb('#3f8fb5', 3.4, DECK + 2.8, 1.6, 5.7, .22, 4.7); cb('#3f8fb5', 3.4, DECK + .7, 1.6, 5.43, .3, 4.43); cb('#6d7b86', .68, DECK, 1.6, .06, 2, 1); cb('#7fc4e6', 3.4, DECK + 1.2, -.62, 2.4, .9, .05); cyl(GR, 5.2, DECK + 3, 2.6, .08, 3, .08, 8); cb('#ff4a3c', 5.2, DECK + 6, 2.6, .24, .3, .24);
  for (const x of [-6, -4.2]) { cb('#6d8fa3', x, DECK, 3, 1.3, 1.6, 1.8, 1); for (const z of [2.6, 3.4]) cyl('#c98d5a', x, DECK + 1.6, z, .11, .5, .11, 8); }
  const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 1.9); for (const h of [.5, 1]) beam(YL, V3(x0, DECK + h, z0), V3(x1, DECK + h, z1), .07); for (let i = 0; i <= n; i++) cb(YL, lerp(x0, x1, i / n), DECK, lerp(z0, z1, i / n), .08, 1.04, .08); col(Math.min(x0, x1) - .06, DECK, Math.min(z0, z1) - .06, Math.max(x0, x1) + .06, DECK + 1.05, Math.max(z0, z1) + .06); };
  rail(-7.4, -4.9, -7.4, 4.9); rail(7.4, -4.9, 7.4, 4.9); rail(-7.4, 4.9, 7.4, 4.9); rail(-7.4, -4.9, 2.4, -4.9); rail(4.2, -4.9, 7.4, -4.9);
  box('#b98a5a', -7, .1, -10, 4.2, .6, -6.6, 1); box('#b98a5a', -5.3, .1, -6.6, -3.6, .6, -5.05, 1); for (let i = 0; i < 9; i++) cb('#8a5a3a', -6.4 + i * 1.25, .6, -8.3, .05, .012, 3.4); for (const x of [-6.6, 3.8]) cyl(YL, x, -18, -9.6, .28, 19.4, .28, 8); for (const x of [-4.6, 0]) { cyl(DK, x, .6, -9.6, .16, .4, .2, 8); }
  for (let i = 0; i < 12; i++) { const x = -3.6 + i * .5, y = .6 + (i + 1) * .25; cb('#8fa3ad', x + .25, y - .12, -5.8, .52, .12, 1.5); col(x, .1, -6.55, x + .5, y, -5.05); } box('#8fa3ad', 2.4, DECK - .2, -6.6, 4.2, DECK, -5, 1); for (const h of [.95]) for (const z of [-6.52]) { beam(YL, V3(-3.4, .85 + h, z), V3(2.4, DECK + h, z), .07); beam(YL, V3(2.4, DECK + h, z), V3(4.15, DECK + h, z), .07); beam(YL, V3(4.15, DECK + h, z), V3(4.15, DECK + h, -5), .07); for (const x of [-3.4, -.5, 2.4, 4.15]) { const y = clamp(.85 + (x + 3.4) * .474, .6, DECK); cb(YL, x, y, z, .08, h + .04, .08); } }
  col(4.1, DECK, -6.6, 4.2, DECK + 1, -5); col(2.4, DECK, -6.6, 4.2, DECK + 1, -6.48);
  const it = item(wpos(-6.2, -.2, -10.4), () => '발판으로 올라가기', () => { P.swim = false; P.pos.set(W.x - 5.6, .62, W.z - 8.4); P.vis = .62; P.vy = 0; P.ground = true; noise(.3, 900, .15); }, { id: '발판', r: 4.6 }), y0 = -.2; anims.push(() => { it.pos.y = P.swim ? y0 : -999; });
  item(wpos(.1, DECK + 1, 1.6), () => '발전량 보기', () => windSay(W.p.length), { id: '풍력 발전량', r: 2 }); cb(YL, -3, DECK, -4.5, .16, 1.15, .16); cb(DK, -3, DECK + 1.15, -4.4, .34, .28, .6); item(wpos(-3, DECK + 1, -3.9), () => '망원경으로 보기', () => zoomLook(), { id: '망원경' });
}, { y: 0, far: true }); }
