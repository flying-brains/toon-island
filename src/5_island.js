// ================================================================ 섬 설계도: 이 파일의 숫자만 바꾸면 섬이 바뀐다
// 좌표는 미터. x 동쪽(+), z 남쪽(+), 바다 높이 0. 순서: 해안선 → 높이 → 물길 → 도로 → 집터 → 지도 그림
await new Promise(r => setTimeout(r, 60));   // '만드는 중' 화면이 먼저 보이도록
const HALF = 1024, CELL = 4, N = 513, sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const COAST = [[-20, -735], [90, -700], [170, -745], [300, -770], [410, -690], [500, -610], [600, -650], [715, -600], [735, -480], [650, -400], [690, -300], [800, -250], [830, -130], [740, -50], [800, 20], [900, 90], [905, 210], [800, 290], [745, 380], [800, 470], [910, 590], [895, 730], [770, 760], [690, 660], [600, 540], [500, 520], [430, 600], [330, 690], [225, 700], [185, 620], [130, 560], [40, 546], [-55, 562], [-100, 630], [-130, 735], [-215, 760], [-275, 690], [-420, 640], [-540, 660], [-680, 610], [-730, 480], [-840, 420], [-930, 300], [-925, 160], [-850, 70], [-790, 10], [-810, -80], [-920, -130], [-970, -270], [-940, -420], [-850, -470], [-800, -560], [-820, -680], [-700, -800], [-540, -790], [-440, -850], [-300, -870], [-200, -800], [-130, -720]];
const MT = { x: -430, z: -400, r: 275, h: 160 }, LAKE = { x: -200, z: 80, rx: 125, rz: 95, y: 22 };
const ISLETS = [[-300, 815, 82, 7], [560, 860, 46, 5], [-960, -640, 40, 9]];
const PADS = [   // 평평하게 다질 곳
  { x: 40, z: 503, r: 42, y: 4 }, { x: 815, z: 652, r: 24 }, { x: 500, z: -455, r: 80, y: 17 }, { x: 225, z: -402, r: 36 }, { x: -440, z: 375, r: 58 }, { x: -122, z: -48, r: 25, y: 23.6 }, { x: MT.x, z: MT.z, r: 25, y: 172 }, { x: 742, z: 40, r: 13 }, { x: 700, z: -60, r: 12 }, { x: 765, z: 205, r: 13 },
  { x: -740, z: -690, r: 30, n: 1 }, { x: -740, z: -555, r: 24, b: 15, n: 1 }, { x: 510, z: 275, r: 41, b: 19, n: 1 },   // n: 나중에 더한 곳 (나무 배치 순서를 바꾸지 않는다)
];
// 탈것 점프대: x, z 시작점 / a 방향 / st 모양(7a_sites.js) / l 길이 / w 폭 / h 높이
const JUMPS = [
  { x: -852, z: 109, a: 2.356, st: 'sand' }, { x: -460, z: 214, a: 2.356, st: 'hay' }, { x: 562, z: 38, a: 0, st: 'grass' }, { x: 570, z: -292, a: Math.PI, st: 'stunt', w: 6, h: 2.1, l: 9 }, { x: -832, z: -146, a: .785, st: 'rock' }, { x: -196.9, z: -36.8, a: -1.33, st: 'wood', w: 4, l: 7 }, { x: -233.1, z: -37.2, a: 1.81, st: 'wood', w: 4, l: 7 },
  { x: 704, z: 610, a: 3.927, st: 'grass' }, { x: 174, z: 550, a: .785, st: 'crate' }, { x: -770, z: -607, a: 0, st: 'rock' }, { x: 502, z: 295, a: Math.PI / 2, st: 'steel' }, { x: -266, z: -782, a: .785, st: 'log' }, { x: 10, z: -232, a: 0, st: 'grass' },
].map(j => ({ l: 8, w: 4.8, h: 1.75, ...j, s: Math.sin(j.a), c: Math.cos(j.a) }));
const CRATER = { x: -770, z: -590, r: 8.5 }, PIT = { x: 526, z: 262, r: 9 };
// 점프대에서 본 위치 [앞으로 u, 옆으로 v]
const jumpUV = (j, x, z) => [(x - j.x) * j.s + (z - j.z) * j.c, (x - j.x) * j.c - (z - j.z) * j.s], onJump = (x, z, a, b, m) => JUMPS.some(j => { const [u, v] = jumpUV(j, x, z); return u > a && u < j.l + b && Math.abs(v) < j.w / 2 + m; });
const FIELD = { x: 745, z: 122, w: 42, d: 62 };   // 튤립밭
const RIVERS = [{ p: [[-276, -292], [-270, -278], [-262, -200], [-235, -110], [-212, -22], [-208, 4]], y0: 42, y1: LAKE.y }, { p: [[-150, 140], [-130, 165], [-75, 270], [-95, 370], [-80, 440], [-52, 510], [-40, 590]], y0: LAKE.y, y1: -.2 }];
const spiral = [[-760, -330]]; for (let i = 1; i <= 26; i++) { const t = i / 26, a = Math.PI + .12 + t * Math.PI * 2 * 1.68, r = lerp(262, 19, t); spiral.push([MT.x + Math.cos(a) * r, MT.z + Math.sin(a) * r]); }
const RD = [   // w 폭 / k: a 포장도로 d 흙길 / side 인도
  { k: 'a', w: 7, side: 1.5, p: [[-48, 449], [60, 452], [180, 480], [300, 472], [480, 425], [640, 400], [690, 300], [650, 200], [662, 110], [640, 0], [590, -130], [545, -230], [470, -330], [380, -450], [250, -540], [140, -600], [40, -610], [-60, -575], [-160, -640], [-330, -725], [-520, -690], [-660, -590], [-720, -460], [-760, -330], [-735, -180], [-700, -100], [-720, -30], [-705, 150], [-740, 260], [-660, 350], [-560, 430], [-470, 520], [-380, 505], [-300, 440], [-220, 480], [-114, 437]] },
  { k: 'a', w: 7, side: 1.5, p: [[60, 452], [84, 340], [130, 210], [150, 80], [200, -40], [240, -180], [330, -280], [470, -330]] },
  { k: 'a', w: 6, side: 1.5, p: [[200, -40], [320, -70], [430, -50], [500, -90], [575, -140]] }, { k: 'a', w: 6, side: 1.5, p: [[320, -70], [350, 40], [330, 140], [240, 170], [130, 210]] }, { k: 'a', w: 6, side: 1.5, p: [[330, 140], [430, 170], [540, 120], [662, 110]] },
  { k: 'a', w: 6, side: 0, p: [[150, 80], [30, 62], [-48, -8], [-90, -96], [-203, -118]] }, { k: 'a', w: 6, side: 0, p: [[-268, -106], [-380, -40], [-560, -10], [-720, -30]] },
  { k: 'a', w: 6, side: 0, p: [[640, 400], [715, 490], [790, 612]] }, { k: 'd', w: 5, p: spiral },
  { k: 'd', w: 3.4, p: [[40, -610], [18, -520], [60, -430], [150, -350], [240, -340], [330, -280]] }, { k: 'd', w: 4, p: [[470, -330], [486, -376]] }, { k: 'd', w: 3.4, p: [[-380, 505], [-345, 600], [-332, 652]] }, { k: 'd', w: 3.4, p: [[-560, 430], [-490, 395]] }, { k: 'd', w: 3, p: [[-90, -96], [-108, -68]] },
  { k: 'd', w: 3, p: [[-705, 150], [-790, 172], [-850, 190]] }, { k: 'd', w: 3, p: [[640, 0], [690, 24], [728, 34]] }, { k: 'd', w: 3, p: [[662, 110], [702, 112]] },
  { k: 'd', w: 3.4, n: 1, p: [[-660, -590], [-690, -632], [-716, -662]] }, { k: 'd', w: 3.4, n: 1, p: [[-703, -510], [-722, -533]] }, { k: 'd', w: 3, n: 1, p: [[-738, -656], [-748, -622], [-743, -582]] }, { k: 'd', w: 5, n: 1, p: [[543, 416], [538, 362], [525, 314]] },
];
const BR_WALK = 1.8;   // 큰 다리의 인도 폭 (다리 폭에 포함)
const BRIDGES = [[-48, 449, -114, 437, 12, 1.6, 'a'], [-203, -118, -268, -106, 12, 1.8, 'a'], [-332, 652, -312, 752, 3, 2.2, 'd'], [-148, -17, -206.4, 77.2, 2.6, 1.6, 'd']];
const PLACES = [   // 지도에 나오는 이름 (이동 지점, 반경)
  { id: 'port', n: '항구 마을', i: '⚓', x: 40, z: 485, r: 90, d: '시장, 분수, 부두가 있는 출발점' }, { id: 'suburb', n: '언덕 주택가', i: '🏠', x: 262, z: -57, r: 130, d: '모두 들어갈 수 있는 집' }, { id: 'light', n: '등대 곶', i: '🗼', x: 797, z: 634, r: 70, d: '나선 계단으로 꼭대기까지' }, { id: 'flower', n: '풍차 꽃밭', i: '🌷', x: 700, z: 112, r: 95, d: '줄무늬 튤립밭과 풍차' }, { id: 'park', n: '구름 놀이공원', i: '🎡', x: 490, z: -392, r: 90, d: '관람차·회전목마·열기구 탑승' },
  { id: 'maze', n: '초록 미로', i: '🌿', x: 225, z: -358, r: 45, d: '한가운데 별이 숨어 있다' }, { id: 'mush', n: '통통 버섯 숲', i: '🍄', x: 14, z: -470, r: 80, d: '밟으면 튀어 오르는 큰 버섯' }, { id: 'peak', n: '구름 봉우리', i: '⛰️', x: MT.x + 10, z: MT.z + 12, r: 60, d: '섬 전체가 보이는 172m 전망대' }, { id: 'fall', n: '무지개 폭포', i: '🌈', x: -250, z: -262, r: 45, d: '두 단으로 쏟아지는 물과 전망 마루' },
  { id: 'obs', n: '별빛 천문대', i: '🔭', x: -722, z: -670, r: 55, d: '큰 망원경으로 보는 섬의 별자리' }, { id: 'spa', n: '솔숲 온천', i: '♨️', x: -728, z: -540, r: 45, d: '카피바라와 함께하는 노천탕' }, { id: 'site', n: '뚝딱 공사장', i: '🏗️', x: 524, z: 308, r: 52, d: '중장비를 직접 몰아 보는 곳' },
  { id: 'race', n: '번개 서킷', i: '🏁', x: 291, z: 378.5, r: 72, d: '레이싱카를 몰고 한 바퀴 기록 재기' },
  { id: 'lab', n: '???', i: '❓', x: -420, z: -741, r: 44, hid: 1, d: '높은 담과 굳게 닫힌 문. 안에 뭐가 있을까?' },
  { id: 'lake', n: '거울 호수 캠핑장', i: '⛺', x: -112, z: -60, r: 90, d: '모닥불, 텐트, 호수 정자' }, { id: 'beach', n: '야자수 해변', i: '🏖️', x: -838, z: 188, r: 100, d: '파라솔과 모래성' }, { id: 'farm', n: '몽실 농장', i: '🐑', x: -485, z: 392, r: 80, d: '양 떼와 빨간 헛간' }, { id: 'pirate', n: '해적섬', i: '🏴‍☠️', x: -306, z: 770, r: 80, d: '나무다리 끝의 난파선과 보물상자' },
  { id: 'heli', n: '항구 헬기장', i: '🚁', x: -130.2, z: 479.5, lx: -160, lz: 566, r: 20, d: '전자석 헬리콥터로 차를 들어 나르기' }, { id: 'yard', n: '덜컹 폐차장', i: '♻️', x: 513.9, z: 453.6, r: 26, d: '차를 네모나게 접는 압축기와 몬스터 트럭' }, { id: 'bowl', n: '우당탕 볼링장', i: '🎳', x: -367.2, z: 608.2, r: 34, d: '차를 굴려 거대한 핀을 쓰러뜨리는 곳' }, { id: 'can', n: '인간 대포', i: '🎪', x: 299.7, z: -455.7, lx: 276, lz: -484, r: 20, d: '하늘을 날아 과녁에 낙하산 착지' },
];
// ---------------------------------------------------------------- 곡선 도구
const crv = (p, closed) => new THREE.CatmullRomCurve3(p.map(([x, z]) => V3(x, 0, z)), closed, 'centripetal');
const sampleCurve = (p, step) => { const c = crv(p), n = Math.max(2, Math.round(c.getLength() / step)); c.arcLengthDivisions = n * 4; c.updateArcLengths(); return c.getSpacedPoints(n).map(v => ({ x: v.x, z: v.z, y: 0 })); };
const wob = (x, z) => Math.sin(x * .013 + 1.3) * Math.cos(z * .015 + .4) + .5 * Math.sin(x * .027 + z * .019);
// 해안까지의 거리(안쪽 +)를 16m 간격으로 구해 보간한다
const CG = 129, CD = new Float32Array(CG * CG);
{ const c = crv(COAST, true).getPoints(260).map(v => [v.x, v.z]); for (let j = 0; j < CG; j++) for (let i = 0; i < CG; i++) { const x = i * 16 - HALF, z = j * 16 - HALF; let d = 1e9, ins = false; for (let k = 0; k < c.length - 1; k++) { const [a, b] = c[k], [e, f] = c[k + 1], ux = e - a, uz = f - b, t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz || 1), 0, 1); d = Math.min(d, (x - a - ux * t) ** 2 + (z - b - uz * t) ** 2); if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) ins = !ins; } CD[j * CG + i] = Math.sqrt(d) * (ins ? 1 : -1); } }
function coast(x, z) { const u = clamp((x + HALF) / 16, 0, CG - 1.001), v = clamp((z + HALF) / 16, 0, CG - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * CG + i; return lerp(lerp(CD[k], CD[k + 1], a), lerp(CD[k + CG], CD[k + CG + 1], a), b); }
// ---------------------------------------------------------------- 높이
const HG = new Float32Array(N * N), LOCK = new Uint8Array(N * N);
function baseH(x, z) {
  let d = coast(x, z), h = d < 0 ? Math.max(-16, d * .13 - .3 * sm(0, -9, d)) : .1 * sm(0, 6, d) + Math.min(d, 24) * .1 + 22 * sm(45, 400, d) + 3.2 * wob(x, z) * sm(50, 190, d);
  if (d > 0) h += 12 * sm(5, 26, d) * Math.max(sm(-330, -520, z), sm(560, 660, x) * sm(480, 560, z)) * (1 - .5 * sm(120, 300, d));   // 북쪽과 등대 곶은 절벽
  const r = Math.hypot(x - MT.x, z - MT.z); if (r < MT.r) h += MT.h * (1 - r / MT.r) ** 1.3 * (1 + .1 * Math.sin(Math.atan2(z - MT.z, x - MT.x) * 7) * sm(0, 90, r));
  h += 13 * (1 - sm(20, 230, Math.hypot(x - 690, z - 60))) * sm(5, 60, d) + 7 * (1 - sm(30, 200, Math.hypot(x - 320, z + 10)));
  for (const [ix, iz, ir, ih] of ISLETS) { const q = Math.hypot(x - ix, z - iz) / ir; if (q < 1.7) h = Math.max(h, q < 1 ? .1 + ih * sm(1, .3, q) : -16 * sm(1, 1.7, q)); } return h;
}
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) HG[j * N + i] = baseH(i * CELL - HALF, j * CELL - HALF);
function TY(x, z) { const u = clamp((x + HALF) / CELL, 0, N - 1.001), v = clamp((z + HALF) / CELL, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return a + b < 1 ? HG[k] * (1 - a - b) + HG[k + 1] * a + HG[k + N] * b : HG[k + N + 1] * (a + b - 1) + HG[k + 1] * (1 - b) + HG[k + N] * (1 - a); }
const eachV = (x0, x1, z0, z1, fn) => { for (let j = Math.max(0, Math.ceil((z0 + HALF) / CELL)); j <= Math.min(N - 1, (z1 + HALF) / CELL); j++) for (let i = Math.max(0, Math.ceil((x0 + HALF) / CELL)); i <= Math.min(N - 1, (x1 + HALF) / CELL); i++) fn(i * CELL - HALF, j * CELL - HALF, j * N + i); };
// 띠를 따라 땅을 다듬는다.  prof(거리, 원래 높이, 띠 높이)
function carve(pts, R, prof) { const D = new Map(); for (const p of pts) eachV(p.x - R, p.x + R, p.z - R, p.z + R, (x, z, k) => { const d = Math.hypot(x - p.x, z - p.z), o = D.get(k); if (d < R && (!o || d < o[0])) D.set(k, [d, p.y]); }); for (const [k, [d, y]] of D) prof(k, d, y); }
{ const q = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) * (1 + .05 * Math.sin(Math.atan2(z - LAKE.z, x - LAKE.x) * 3)); LAKE.q = q; eachV(LAKE.x - 210, LAKE.x + 210, LAKE.z - 170, LAKE.z + 170, (x, z, k) => { const v = q(x, z); if (v < 1) HG[k] = LAKE.y - 4.5 * sm(1.02, .55, v) + .5 * sm(.93, 1, v); else if (v < 1.7) HG[k] = lerp(LAKE.y + 1, HG[k], sm(1.05, 1.7, v)); }); }
// 강: 가운데에서 둑까지 고르게 비탈지게 파서 물가가 매끈하게 이어진다. 호수·바다 안에서는 둑을 쌓지 않는다
for (const r of RIVERS) {
  r.pts = sampleCurve(r.p, 3); const o = r.pts.map(p => LAKE.q(p.x, p.z) > 1.19), a = o.indexOf(true), b = o.lastIndexOf(true); r.pts.forEach((p, i) => p.y = lerp(r.y1, r.y0, (1 - clamp(r.y0 > 30 ? (i - a - 5) / (b - a - 5) : (i - a) / (b - a), 0, 1)) ** (r.y0 > 30 ? 3 : 2)));
  carve(r.pts, 26, (k, d, y) => { const x = k % N * CELL - HALF, z = (k / N | 0) * CELL - HALF, c = coast(x, z), up = lerp(.15, .8, sm(0, 40, c)), h = d < 9.5 ? y + lerp(-1.6, up, clamp((d - 2) / 7.5, 0, 1)) : lerp(y + up, HG[k], sm(9.5, 26, d)); HG[k] = c < 0 || LAKE.q(x, z) < 1 ? Math.min(h, HG[k]) : h; });
}
PADS.push({ x: -210, z: 88, r: 13, y: 23.4, b: 7 });
for (const p of PADS) { p.y ??= TY(p.x, p.z); const b = p.b || 26; eachV(p.x - p.r - b, p.x + p.r + b, p.z - p.r - b, p.z + p.r + b, (x, z, k) => { const d = Math.hypot(x - p.x, z - p.z); HG[k] = lerp(p.y, HG[k], sm(p.r + 2, p.r + b, d)); }); }
// --- 도로: 중심선 높이를 부드럽게 고른 뒤 주변 땅을 맞춘다. 먼저 놓인 길이 우선
const RH = new Map(), rk = (x, z) => ((x + HALF) >> 5) * 100 + ((z + HALF) >> 5);
for (const r of RD) {
  const P = r.pts = sampleCurve(r.p, 2), hw = r.w / 2 + (r.side || 0); r.hw = hw; const fix = P.map((p, i) => { p.y = TY(p.x, p.z); const k = Math.round((p.z + HALF) / CELL) * N + Math.round((p.x + HALF) / CELL); return i === 0 || i === P.length - 1 || !!LOCK[k]; });
  for (let n = 0; n < 260; n++) { const y = P.map(p => p.y); for (let i = 1; i < P.length - 1; i++) if (!fix[i]) { const w = Math.min(5, i, P.length - 1 - i); P[i].y = (y[i - w] + y[i + w] + y[i - 1] + y[i + 1]) / 4; } }
  carve(P, hw + 17, (k, d, y) => { if (LOCK[k]) return; HG[k] = lerp(y, HG[k], sm(hw + 3, hw + 17, d)); if (d < hw + 3) LOCK[k] = 1; });
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.r = r; const k = rk(p.x, p.z); RH.has(k) ? RH.get(k).push(p) : RH.set(k, [p]); });
}
// 폭포 웅덩이, 운석 구덩이, 공사장 구덩이
const FALL = { x: -276, z: -291, a: Math.atan2(8, 90), y: 42 }; FALL.c = Math.cos(FALL.a); FALL.s = Math.sin(FALL.a);
const fallLine = u => { const i = Math.max(0, (Math.abs(u - 4) - 1.9) / 4.1); return -8.2 + i * i * (u < 4 ? 1.15 : .62); };   // 절벽 앞줄 (폭포 지역 좌표)
eachV(FALL.x - 26, FALL.x + 26, FALL.z - 26, FALL.z + 26, (x, z, k) => { if (LOCK[k]) return; const dx = x - FALL.x, dz = z - FALL.z, u = dx * FALL.c - dz * FALL.s, v = dx * FALL.s + dz * FALL.c, d = Math.hypot(u - 5, v - 6), y = FALL.y; if (v > -15 && v < -9 && Math.abs(u - 4) < 5) HG[k] = Math.min(HG[k], y + 14.2); if (v < fallLine(u) - 1 || u < -15) return; if (d < 9) HG[k] = Math.min(HG[k], y - 1.9); else if (u < 5 && v < 13) HG[k] = Math.min(HG[k], y - 1.9 + (d - 9) * .42); else if (d < 15) HG[k] = lerp(Math.min(HG[k], y - 1.9), HG[k], sm(9, 15, d)); });
for (const [q, h] of [[CRATER, 2.7], [PIT, 2.3]]) { const y = TY(q.x, q.z); eachV(q.x - q.r, q.x + q.r, q.z - q.r, q.z + q.r, (x, z, k) => { const d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < 1) HG[k] = Math.min(HG[k], y - h * (1 - d * d)); }); }
function roadGap(x, z, old) { let d = 60; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of RH.get(rk(x + i * 32, z + j * 32)) || []) if (!old || !p.r.n) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - p.r.hw); return d; }   // 길 가장자리까지 (old: 나중에 더한 길은 뺀다)
const newLand = (x, z) => roadGap(x, z) < 2.6 || PADS.some(p => p.n && Math.hypot(p.x - x, p.z - z) < p.r + 2) || Math.hypot(CRATER.x - x, CRATER.z - z) < CRATER.r + 4 || onJump(x, z, -18, 34, 2.4) || raceBase(x, z, 4) || raceGap(x, z) < 14 || labBase(x, z, 5) || tuneAt(x, z, 0) || funAt(x, z, 4);   // 나중에 더한 곳: 나무를 비워 둔다
const riverGap = (x, z) => { let d = 60; for (const r of RIVERS) for (let i = 0; i < r.pts.length; i += 2) d = Math.min(d, Math.hypot(r.pts[i].x - x, r.pts[i].z - z) - 5); return d; };
const RVH = new Map(); for (const r of RIVERS) for (const p of r.pts) { const k = (p.x >> 3) * 1000 + (p.z >> 3); RVH.has(k) ? RVH.get(k).push(p) : RVH.set(k, [p]); }
const riverY = (x, z) => { let d = 8, y = 0; const a = x >> 3, b = z >> 3; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of RVH.get((a + i) * 1000 + b + j) || []) { const e = Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; y = p.y; } } return y; };
const waterY = (x, z) => LAKE.q(x, z) < 1.04 ? LAKE.y : Math.max(0, riverY(x, z));
// ---------------------------------------------------------------- 집터: 길을 따라 자동으로 나눈다
const LIST = [['#f2cf8c', '#7a5548', '#3d7a6c', '#5a9484', '#c4694c'], ['#e7a596', '#5b6078', '#fbf3df', '#8a4f52', '#a9a29a'], ['#8fb8d6', '#4e5470', '#d8433b', '#4d759d', '#b5583f'], ['#a5cd9d', '#6b4f45', '#f2b63c', '#4d8a5b', '#c98a5e'], ['#f4efe3', '#b0533f', '#3f6fb5', '#3f6fb5', '#c4694c'], ['#cdb7e2', '#4e5470', '#7c4aa0', '#7c5fa8', '#8d8a9a'], ['#86c5c0', '#5e5a66', '#ff8a4c', '#3b7f80', '#c4694c'], ['#f6b7c0', '#6f6a86', '#c7476a', '#b0627c', '#b98a7a'], ['#c9a27c', '#4a4f5e', '#2f5d50', '#6b4a35', '#8f8378'], ['#b9c3cc', '#3f5872', '#e0b23a', '#566a7d', '#b5583f'], ['#ffe08a', '#a8483c', '#2f7f9a', '#d98a3a', '#c4694c'], ['#9fd6e8', '#c9634a', '#fff3d6', '#4f8fb0', '#e0cdb8']];
const PASTEL = ['#f7dfa8', '#f3ead6', '#a9c9a4', '#fdf0c9', '#9ccbc9', '#b9c6e6', '#f6b9a6', '#efe3f2', '#a8e0dc', '#c4b1dd'], VIVID = ['#58b0a8', '#ee8a78', '#f2b65a', '#7f9fdc', '#a98bd0', '#7fbf74', '#e58fb0', '#d9a066', '#6fb7e0', '#c96f6f'], pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const toW = (s, x, z) => { const X = s.sx * x; return [s.x + s.c * X + s.s * z, s.z - s.s * X + s.c * z]; }, toL = (s, x, z) => { const a = x - s.x, b = z - s.z; return [(a * s.c - b * s.s) * s.sx, a * s.s + b * s.c]; };
const houses = [];
{ const R = mkRng(77), DENS = [[262, 20, 205, .9], [90, 440, 215, .9], [-60, 0, 130, .5], [650, 180, 130, .55], [-710, 130, 130, .6], [-430, 500, 130, .5], [250, -540, 90, .5], [640, 420, 90, .5]], dens = (x, z) => Math.max(.025, ...DENS.map(([a, b, r, d]) => Math.hypot(x - a, z - b) < r ? d : 0));
  const inR = (h, x, z, m) => { const [a, b] = toL(h, x, z); return a > h.e0 - m && a < h.e1 + m && b > -13 - m && b < 12.5 + m; }, grid = h => { const o = []; for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) o.push(toW(h, lerp(h.e0, h.e1, a / 4), lerp(-13, 12.5, b / 4))); return o; };
  for (const r of RD) if (r.k === 'a') for (const side of [-1, 1]) for (let i = 9; i < r.pts.length - 9;) {
    if (R() > dens(r.pts[i].x, r.pts[i].z)) { i += 11; continue; }
    const n = houses.length, type = Math.floor(R() * 10), mir = R() < .5, p = params(type, 300 + n * 37 + (n === 124 ? 7 : 0)), e0 = p.xL - 1.4, e1 = (p.gar ? p.gx1 : p.xR + 4.3) + 1, W = e1 - e0, k = Math.round(W / 2), m = i + (k >> 1), P = r.pts[m]; if (!P || !r.pts[i + k]) break;
    const nx = -P.tz * side, nz = P.tx * side, a = Math.atan2(-nx, -nz), h = { i: n, a, c: Math.cos(a), s: Math.sin(a), sx: mir ? -1 : 1, p, e0, e1, y: P.y + .06 }, off = -(e0 + e1) / 2 * h.sx, D = r.hw + 13.7; h.x = P.x + nx * D + h.c * off; h.z = P.z + nz * D - h.s * off;
    const g = grid(h), ok = Math.abs(r.pts[i].y - r.pts[i + k].y) < W * .055 && g.every(([x, z]) => coast(x, z) > 20 && riverGap(x, z) > 9 && LAKE.q(x, z) > 1.12 && roadGap(x, z) > .7) && !PADS.some(q => g.some(([x, z]) => Math.hypot(q.x - x, q.z - z) < q.r + 1)) && !(Math.abs(h.x - FIELD.x) < 62 && Math.abs(h.z - FIELD.z) < 82) && !houses.some(o => Math.hypot(o.x - h.x, o.z - h.z) < 45 && (g.some(([x, z]) => inR(o, x, z, .8)) || grid(o).some(([x, z]) => inR(h, x, z, .8))));
    if (!ok) { i += 3; continue; } houses.push(h); i += k + 1;
  }
  houses.forEach((h, i) => {   // 집터를 평평하게 + 색
    const m = 3.2, B = 11, c = toW(h, (h.e0 + h.e1) / 2, 0), Q = 34; eachV(c[0] - Q, c[0] + Q, c[1] - Q, c[1] + Q, (x, z, k) => { if (LOCK[k] === 1) return; const [a, b] = toL(h, x, z), d = Math.hypot(Math.max(h.e0 - a, a - h.e1, 0), Math.max(-13 - b, b - 12.5, 0)); if (d < m) { HG[k] = h.y - .06; LOCK[k] = 2; } else if (d < B && !LOCK[k]) HG[k] = lerp(h.y - .06, HG[k], sm(m, B, d)); });
    const q = LIST[(i * 5 + (i / 12 | 0)) % 12]; h.no = i + 1; h.fence = i % 3 !== 1; h.pal = { siding: q[0], roof: q[1], door: q[2], shut: q[3], brick: q[4], car: pick(VIVID, i * 3 + 1), sofa: pick(VIVID, i + 8), sofb: pick(VIVID, i + 9), cab: pick(VIVID, i * 3 + 4), fridge: pick(['#f7c65b', '#eef1f4', '#ef7f6d', '#8fd0c8'], i + 2), bed: pick(VIVID, i + 1), rug: pick(['#c4463f', '#4d6fb0', '#5aa37c', '#8a6bbf', '#d98a3a'], i + 3), floor: pick(['#d99a5f', '#b9794a', '#e2b57e'], i + 1) }; h.wall = j => pick(PASTEL, j * 3 + i * 7);
    const p = h.p; if (p.gar) { const x = (p.xR + p.gx1) / 2, w = (p.gar === 2 ? 2.35 : 1.7) + .25; h.drive = [x - w, x + w]; } else h.drive = [p.xR + 1.1, p.xR + 4.1]; h.stepZ = ZF + .1 + p.pd + .36 * (Math.round(p.base / .2) - 1);
  }); }
const lotAt = (x, z, m = 0) => houses.find(h => { if (Math.abs(h.x - x) > 32 || Math.abs(h.z - z) > 32) return false; const [a, b] = toL(h, x, z); return a > h.e0 - m && a < h.e1 + m && b > -13.5 - m && b < 13 + m; });
const FARM = [[-545, 318, 62, 46, .1, '#e6c65c', '#d3ad45'], [-470, 288, 66, 40, .1, '#9cc65a', '#7fb04c'], [-395, 300, 56, 44, .02, '#c99a62', '#b58450'], [-352, 366, 46, 60, .02, '#e6c65c', '#d3ad45'], [-535, 262, 60, 42, .1, '#c99a62', '#8fbf57'], [-420, 238, 70, 42, .05, '#f0d774', '#dcbd55']];   // 밭 [x, z, 폭, 깊이, 각도, 색, 줄]
// ---------------------------------------------------------------- 가게 터: 원하는 곳(want)에서 가장 가까운 길가 빈 땅을 찾는다
// w·d 건물 폭·깊이, f 앞마당 깊이, lw 터 폭 / 지역 좌표: 건물 앞면이 z=0, 길 쪽이 +z
const shops = [
  { k: 'mart', n: '통통마트', i: '🛒', w: 22, d: 16, f: 12, want: [84, 360] }, { k: 'bunsik', n: '둥실분식', i: '🍜', w: 10, d: 9, f: 4, want: [70, 415] }, { k: 'cafe', n: '구름카페', i: '☕', w: 11, d: 9, f: 6, want: [66, 425] },
  { k: 'bakery', n: '몽글빵집', i: '🥐', w: 9, d: 9, f: 4, want: [80, 390] }, { k: 'conv', n: '깜빡편의점', i: '🏪', w: 10, d: 8, f: 5, want: [90, 330] }, { k: 'pizza', n: '바삭 치킨피자', i: '🍕', w: 10, d: 9, f: 4, want: [95, 310] },
  { k: 'pharm', n: '튼튼약국', i: '💊', w: 8, d: 8, f: 4, want: [100, 300] }, { k: 'clinic', n: '포근의원', i: '🏥', w: 13, d: 10, f: 6, want: [105, 285] }, { k: 'book', n: '달빛서점', i: '📚', w: 10, d: 9, f: 4, want: [110, 270] },
  { k: 'flower', n: '봄봄꽃집', i: '💐', w: 8, d: 7, f: 4, want: [640, 60] }, { k: 'hair', n: '반짝미용실', i: '💈', w: 8, d: 8, f: 4, want: [115, 250] }, { k: 'laundry', n: '보글빨래방', i: '🧺', w: 9, d: 8, f: 4, want: [330, 60] },
  { k: 'post', n: '섬 우체국', i: '📮', w: 10, d: 8, f: 5, want: [20, 450] }, { k: 'bank', n: '별별은행', i: '🏦', w: 12, d: 9, f: 5, want: [130, 460] }, { k: 'police', n: '섬 파출소', i: '🚓', w: 13, d: 9, f: 9, want: [400, 445] }, { k: 'fire', n: '섬 소방서', i: '🚒', w: 17, d: 11, f: 11, want: [420, 440] },
  { k: 'gas', n: '씽씽주유소', i: '⛽', w: 9, d: 6, f: 15, lw: 20, want: [520, 415] }, { k: 'school', n: '섬 초등학교', i: '🏫', w: 24, d: 12, f: 17, want: [400, 160] }, { k: 'conv', n: '언덕편의점', i: '🏪', w: 10, d: 8, f: 5, want: [300, -60], v: 1 }, { k: 'conv', n: '바다편의점', i: '🏪', w: 10, d: 8, f: 5, want: [-705, 100], v: 2 }, { k: 'bunsik', n: '호수식당', i: '🍜', w: 10, d: 9, f: 4, want: [20, 50], v: 1 }, { k: 'cafe', n: '단풍카페', i: '☕', w: 11, d: 9, f: 6, want: [450, -330], v: 1 },
];
const inShop = (q, x, z, m) => { const [a, b] = toL(q, x, z); return Math.abs(a) < q.lw / 2 + m && b > -q.d - 1 - m && b < q.f + m; }, shopAt = (x, z, m = 0) => shops.find(q => Math.abs(q.x - x) < 40 && Math.abs(q.z - z) < 40 && inShop(q, x, z, m));
{ const done = [], pts = q => { const o = []; for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) o.push(toW(q, (a / 6 - .5) * q.lw, lerp(-q.d - 1, q.f, b / 6))); return o; }, hp = houses.map(h => { const o = []; for (let a = 0; a <= 5; a++) for (let b = 0; b <= 5; b++) o.push(toW(h, lerp(h.e0, h.e1, a / 5), lerp(-13, 12.5, b / 5))); return o; });
  for (const q of shops) {
    q.lw ??= q.w + 2.4; const C = []; for (const r of RD) if (r.k === 'a') r.pts.forEach((p, i) => { if (i > 8 && i < r.pts.length - 9) for (const s of [-1, 1]) C.push([Math.hypot(p.x - q.want[0], p.z - q.want[1]), r, i, s]); }); C.sort((a, b) => a[0] - b[0]);
    for (const [, r, i, s] of C) {
      const P = r.pts[i], k = Math.round(q.lw / 4), A = r.pts[i - k], B = r.pts[i + k]; if (!A || !B || Math.abs(A.y - B.y) > q.lw * .05) continue; const nx = -P.tz * s, nz = P.tx * s, a = Math.atan2(-nx, -nz), D = r.hw + q.f + .9; Object.assign(q, { x: P.x + nx * D, z: P.z + nz * D, y: P.y + .06, a, c: Math.cos(a), s: Math.sin(a), sx: 1 });
      const g = pts(q); if (!g.every(([x, z]) => coast(x, z) > 16 && riverGap(x, z) > 9 && LAKE.q(x, z) > 1.12 && roadGap(x, z) > .35 && Math.abs(TY(x, z) - q.y) < 7) || PADS.some(p => g.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < p.r + 1)) || FARM.some(f => g.some(([x, z]) => Math.hypot(f[0] - x, f[1] - z) < 42)) || g.some(([x, z]) => Math.abs(x - FIELD.x) < FIELD.w + 3 && Math.abs(z - FIELD.z) < FIELD.d + 3)) continue;
      if (houses.some((h, j) => Math.hypot(h.x - q.x, h.z - q.z) < 60 && (hp[j].some(([x, z]) => inShop(q, x, z, .6)) || g.some(([x, z]) => { const [u, v] = toL(h, x, z); return u > h.e0 - .6 && u < h.e1 + .6 && v > -13.6 && v < 13.1; }))) || done.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 60 && (g.some(([x, z]) => inShop(o, x, z, .4)) || pts(o).some(([x, z]) => inShop(q, x, z, .4))))) continue;
      q.ok = true; break;
    }
    if (!q.ok) { console.error('가게 터 없음', q.n); continue; } done.push(q);
    const m = 3, B = 13, [cx, cz] = toW(q, 0, (q.f - q.d) / 2), Q = 46; eachV(cx - Q, cx + Q, cz - Q, cz + Q, (x, z, k) => { if (LOCK[k]) return; const [a, b] = toL(q, x, z), d = Math.hypot(Math.max(Math.abs(a) - q.lw / 2, 0), Math.max(-q.d - 1 - b, b - q.f, 0)); if (d < m) { HG[k] = q.y - .06; LOCK[k] = 3; } else if (d < B) HG[k] = lerp(q.y - .06, HG[k], sm(m, B, d)); });
  }
  shops.splice(0, shops.length, ...done); }
// ---------------------------------------------------------------- 비밀 연구소 터 (hw·hd 담 가운데 선까지의 반폭).  담은 7d_lab.js
const LAB = { x: -420, z: -778, hw: 26, hd: 22, y: 15.2 }, labBase = (x, z, m = 0) => Math.abs(x - LAB.x) < LAB.hw + m && Math.abs(z - LAB.z) < LAB.hd + m, labIn = (x, z) => labBase(x, z);
const TUNE = { x: -838, z: -352, a: -Math.PI / 2 }, tuneAt = (x, z, m) => Math.hypot(TUNE.x - x, TUNE.z - z) < 7 + m || Math.abs(z - TUNE.z) < 3.4 && x < TUNE.x && x > TUNE.x - 17;   // 서쪽 숲에 숨은 창고 (7f_rescue.js).  서쪽을 보고 열려 있다
// 놀거리 터 (7h_fun.js): 네모(hw·hd 반폭)를 평평하게 고른다.  CN_T 인간 대포의 과녁, FUN_HV 호버크래프트 자리
const FUN = Object.fromEntries(Object.entries({ heli: [-138, 484, 2.1, 9, 8.5], yard: [520, 464, 3.67, 17.5, 16], bowl: [-390, 590, 4.142, 9, 31], can: [296, -460, -1.942, 7.5, 6] }).map(([k, [x, z, a, hw, hd]]) => [k, { x, z, a, hw, hd, y: 0, c: Math.cos(a), s: Math.sin(a), sx: 1 }])), CN_T = [178, -506], FUN_HV = [-912, 180];
const funD = (f, x, z) => { const [a, b] = toL(f, x, z); return Math.hypot(Math.max(Math.abs(a) - f.hw, 0), Math.max(Math.abs(b) - f.hd, 0)); }, funAt = (x, z, m = 0) => { for (const k in FUN) if (funD(FUN[k], x, z) <= m) return true; return Math.hypot(x - CN_T[0], z - CN_T[1]) < 11 + m; };
// ---------------------------------------------------------------- 번개 서킷: 집과 가게를 다 놓은 뒤에 남은 언덕에 낸다 (다른 것의 자리가 바뀌지 않는다).  pts[0]이 출발선, 동쪽으로 달린다.  p.k 굽은 정도(왼쪽 -)
const RACE = { k: 'r', w: 12, hw: 7.4, side: 0, n: 1, y: 11.5, p: [[300, 394], [338, 394], [372, 393], [400, 380], [416, 354], [424, 324], [438, 296], [440, 266], [426, 240], [398, 228], [370, 236], [354, 260], [343, 288], [322, 304], [298, 296], [288, 270], [272, 246], [244, 234], [216, 240], [200, 262], [204, 292], [220, 314], [218, 338], [202, 354], [199, 376], [214, 391], [238, 394], [268, 394]] };
const raceBox = (x, z, m) => x > 190 - m && x < 448 + m && z > 220 - m && z < 402 + m, raceBase = (x, z, m = 0) => x > 240 - m && x < 360 + m && z > 354 - m && z < 415 + m;   // 코스를 감싸는 네모 / 피트와 관중석의 평평한 터
const raceGap = (x, z) => { let d = 60; if (raceBox(x, z, 30)) for (const p of RACE.pts) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };   // 코스 가운데 선까지
{ const c = crv(RACE.p, true); c.arcLengthDivisions = 2000; c.updateArcLengths(); const n = Math.round(c.getLength() / 2), Q = RACE.pts = c.getSpacedPoints(n).slice(0, n).map(v => ({ x: v.x, z: v.z, y: 0, r: RACE })), I = i => Q[(i + n) % n], Y = RACE.y, reg = p => { const k = rk(p.x, p.z); RH.has(k) ? RH.get(k).push(p) : RH.set(k, [p]); };
  eachV(215, 385, 330, 440, (x, z, k) => { if (LOCK[k]) return; const d = Math.hypot(Math.max(240 - x, x - 360, 0), Math.max(354 - z, z - 415, 0)); HG[k] = lerp(Y, HG[k], sm(3, 22, d)); if (d < 3) LOCK[k] = 1; });
  Q.forEach((p, i) => { const a = I(i - 1), b = I(i + 1), e = I(i - 3), f = I(i + 3), l = Math.hypot(b.x - a.x, b.z - a.z), t = Math.atan2(p.x - e.x, p.z - e.z) - Math.atan2(f.x - p.x, f.z - p.z); p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.k = Math.atan2(Math.sin(t), Math.cos(t)) / 6; p.fix = p.z > 388 && p.x > 232 && p.x < 372; p.y = p.fix ? Y : TY(p.x, p.z); });
  for (let q = 0; q < 300; q++) { const y = Q.map(p => p.y); Q.forEach((p, i) => { if (!p.fix) p.y = (y[(i + n - 6) % n] + y[(i + 6) % n] + y[(i + n - 1) % n] + y[(i + 1) % n]) / 4; }); }
  carve(Q, RACE.hw + 18, (k, d, y) => { if (LOCK[k]) return; HG[k] = lerp(y, HG[k], sm(RACE.hw + 5, RACE.hw + 18, d)); if (d < RACE.hw + 5) LOCK[k] = 1; }); Q.forEach(reg);
  // 피트 길, 바깥 길(남쪽 큰길 → 코스)
  const sub = (p, w, flat) => { const r = { k: 'r', w, hw: w / 2, side: 0, n: 1 }, P = r.pts = sampleCurve(p, 2), m = P.length; P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.tx = (b.x - a.x) / l; q.tz = (b.z - a.z) / l; q.r = r; q.y = TY(q.x, q.z); });
    if (!flat) { for (let t = 0; t < 120; t++) { const y = P.map(q => q.y); for (let i = 3; i < m - 3; i++) { const o = Math.min(4, i, m - 1 - i); P[i].y = (y[i - o] + y[i + o] + y[i - 1] + y[i + 1]) / 4; } } carve(P, w / 2 + 14, (k, d, y) => { if (LOCK[k]) return; HG[k] = lerp(y, HG[k], sm(w / 2 + 3, w / 2 + 14, d)); if (d < w / 2 + 3) LOCK[k] = 1; }); } P.forEach(reg); return r; };
  RACE.pit = sub([[228, 393], [240, 386.5], [254, 381], [268, 380], [332, 380], [348, 381], [362, 386.5], [374, 392.5]], 6, true);
  const o = RD[0].pts.reduce((a, b) => Math.hypot(b.x - 345, b.z - 461) < Math.hypot(a.x - 345, a.z - 461) ? b : a), s = o.tx > 0 ? 1 : -1; RACE.way = sub([[o.x + o.tz * s * 3.4, o.z - o.tx * s * 3.4], [349, 442], [362, 421], [374, 400]], 6);
  // 연구소: 터를 고르고, 남쪽 큰길에서 정문까지 길을 낸다
  eachV(LAB.x - 60, LAB.x + 60, LAB.z - 56, LAB.z + 56, (x, z, k) => { if (LOCK[k]) return; const d = Math.hypot(Math.max(Math.abs(x - LAB.x) - LAB.hw, 0), Math.max(Math.abs(z - LAB.z) - LAB.hd, 0)); HG[k] = lerp(LAB.y, HG[k], sm(5, 24, d)); if (d < 5) LOCK[k] = 1; });
  for (const k_ in FUN) { const f = FUN[k_], R = Math.hypot(f.hw, f.hd) + 16; f.y = TY(f.x, f.z); eachV(f.x - R, f.x + R, f.z - R, f.z + R, (x, z, k) => { if (LOCK[k]) return; const d = funD(f, x, z); HG[k] = lerp(f.y, HG[k], sm(3, 14, d)); if (d < 3) LOCK[k] = 1; }); }
  const e = RD[0].pts.reduce((a, b) => Math.hypot(b.x + 413, b.z + 722) < Math.hypot(a.x + 413, a.z + 722) ? b : a), t = e.tx > 0 ? 1 : -1; LAB.way = sub([[e.x + e.tz * t * 3.4, e.z - e.tx * t * 3.4], [-415, -733], [-419, -742], [LAB.x, LAB.z + 26]], 5.4); }
// 큰 다리 양 끝의 땅을 평평하게 골라 상판 모서리로 흙이 올라오지 않게 한다
for (const [x0, z0, x1, z1, w, , k] of BRIDGES) if (k === 'a') for (const [x, z, s] of [[x0, z0, 1], [x1, z1, -1]]) { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L * s, uz = (z1 - z0) / L * s, y = TY(x, z), R = w; eachV(x - R, x + R, z - R, z + R, (a, b, i) => { const u = (a - x) * ux + (b - z) * uz, v = Math.abs((b - z) * ux - (a - x) * uz); if (u > -4.6 && u < 4.2 && v < w / 2 + 4.5 && LOCK[i] < 2) HG[i] = y; }); }
const inField = (x, z, m = 0) => Math.abs(x - FIELD.x) < FIELD.w + m && Math.abs(z - FIELD.z) < FIELD.d + m;
// 지역마다 다른 풀색: [x, z, 반경, 밝은색, 중간, 진한색, 나무(0 둥근 1 침엽수 2 야자 3 벚꽃 4 단풍)]
const BIOME = [[MT.x, MT.z, 250, '#7fb873', '#6aa86b', '#579463', 1], [-190, 80, 235, '#a8dc84', '#92d078', '#7fc46d', 3], [-760, 170, 235, '#c3dc6e', '#aed264', '#97c65c', 2], [-450, 420, 230, '#d3da72', '#bfcf66', '#a9c25c', 4], [700, 90, 230, '#b2e07a', '#9bd46c', '#85c764', 3], [560, -430, 215, '#a9e3a0', '#93d692', '#7fc985', 3], [40, -500, 270, '#6fb56a', '#5da562', '#4c935a', 0], [800, 640, 210, '#a3cf86', '#8fc07a', '#7bb070', 1], [330, -200, 150, '#e0c56a', '#d6ae5c', '#c79750', 4], [-300, 815, 120, '#bfe07a', '#a8d46c', '#93c863', 2], [-850, -330, 190, '#9fcf74', '#8bc068', '#79b160', 1]];
const VN = new Float32Array(4096); { const r = mkRng(5); for (let i = 0; i < 4096; i++) VN[i] = r(); }
const vn1 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), g = (p, q) => VN[(p & 63) * 64 + (q & 63)]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }, vn = (x, z) => vn1(x / 70 + 9, z / 70) * .6 + vn1(x / 27, z / 27 + 5) * .3 + vn1(x / 11, z / 11) * .1;
const biome = (x, z, n = vn(x, z)) => { let b = null, bd = 1; for (const q of BIOME) { const d = Math.hypot(x - q[0], z - q[1]) / q[2] + (n - .5) * .55; if (d < bd) { bd = d; b = q; } } return b; };
const TULIP = ['#f0566a', '#ffd34d', '#ff9ac0', '#fffdf0', '#a77bd8', '#ff8a3c'];
// ---------------------------------------------------------------- 지도 그림: 땅의 무늬이자 화면의 지도
const mapC = document.createElement('canvas'); mapC.width = mapC.height = 2048;
{ const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), C = s => { const v = parseInt(s.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; };
  const BC = BIOME.map(b => b.slice(3, 6).map(C)), K = { foam: C('#f4fcf4'), w1: C('#a6ebe2'), w2: C('#74d4e2'), w3: C('#54bcdf'), w4: C('#46abd6'), sand: C('#f3dfa6'), sand2: C('#ead08e'), g1: C('#9ad672'), g2: C('#86c865'), g3: C('#6db45c'), pine: C('#5c9f5e'), rock: C('#a79fae'), rock2: C('#8f8799'), snow: C('#f7fbff'), bed: C('#d8c690') };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = i * 2 - HALF + 1, z = j * 2 - HALF + 1, h = TY(x, z), n = vn(x, z), w = (n - .5) * 4, sl = Math.abs(TY(x + 3, z) - h) + Math.abs(TY(x, z + 3) - h); let k;
    if (h < 0) { const d = h + w * .25; k = h > -.32 ? K.foam : d > -2 ? K.w1 : d > -4.5 ? K.w2 : d > -9 ? K.w3 : K.w4; } else if (h < 2.1 + w * .35 && z > -480 && LAKE.q(x, z) > 1.3) k = h < 1 ? K.sand2 : K.sand; else if (LAKE.q(x, z) < .93 && h > LAKE.y + .04) k = h < LAKE.y + .3 ? K.sand2 : K.g2; else if (LAKE.q(x, z) < 1) k = LAKE.q(x, z) > .93 ? K.w1 : LAKE.q(x, z) > .72 ? K.w2 : K.w3;
    else if (h > 128 + w * 9) k = K.snow; else if (sl > 5.4 || h > 100 + w * 9) k = sl > 7.5 ? K.rock2 : K.rock; else { const b = biome(x, z, n), t = n > .6 ? 2 : n > .47 ? 1 : 0; k = b ? BC[BIOME.indexOf(b)][t] : [K.g1, K.g2, K.g3][t]; }
    im.data.set(k, (j * S + i) * 4); im.data[(j * S + i) * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); const m = mapC.getContext('2d'); m.imageSmoothingEnabled = false; m.drawImage(c, 0, 0, 2048, 2048);
  { const im2 = m.getImageData(0, 0, 2048, 2048), D = im2.data, mixK = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);   // 물가는 1m 칸으로 다시 그린다: 거품은 물 쪽에만, 경계는 부드럽게
    for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) { const h0 = TY(i * 2 - HALF + 1, j * 2 - HALF + 1); if (h0 < -3.4 || h0 > 1.6) continue; for (let q = 0; q < 4; q++) { const a = i * 2 + (q & 1), b = j * 2 + (q >> 1), x = a - HALF + .5, z = b - HALF + .5, h = TY(x, z), w = (vn(x, z) - .5) * 4, d = h + w * .25; if (h > .03) { if (h0 < 0) { const n = vn(x, z), t = n > .6 ? 2 : n > .47 ? 1 : 0, o = biome(x, z, n); D.set(z > -480 ? K.sand2 : o ? BC[BIOME.indexOf(o)][t] : [K.g1, K.g2, K.g3][t], (b * 2048 + a) * 4); } continue; } const k = h > -.22 ? K.foam : d > -2 ? mixK(K.foam, K.w1, clamp((-.22 - h) / .3, 0, 1)) : d > -2.3 ? mixK(K.w1, K.w2, (-2 - d) / .3) : null; if (k) D.set(k, (b * 2048 + a) * 4); } }
    m.putImageData(im2, 0, 0); }
  m.translate(HALF, HALF); m.lineCap = m.lineJoin = 'round';
  const path = (pts, w, col) => { m.strokeStyle = col; m.lineWidth = w; m.beginPath(); pts.forEach((p, i) => i ? m.lineTo(p.x, p.z) : m.moveTo(p.x, p.z)); m.stroke(); };
  for (const r of RIVERS) { path(r.pts.filter(p => LAKE.q(p.x, p.z) > 1.04 && coast(p.x, p.z) > 4 && Math.hypot(p.x + 276, p.z + 292) > 22), 19, '#e3d29a'); path(r.pts.filter(p => p.z > FALL.z + 3.5 || p.z > 0), 13, '#74d4e2'); }
  for (let x = -FIELD.w, i = 0; x < FIELD.w; x += 4, i++) { m.fillStyle = '#7dbb5c'; m.fillRect(FIELD.x + x, FIELD.z - FIELD.d, 4, FIELD.d * 2); m.fillStyle = TULIP[i % 6]; m.fillRect(FIELD.x + x + .6, FIELD.z - FIELD.d, 2.8, FIELD.d * 2); }
  const disc = (x, z, r, col) => { m.fillStyle = col; m.beginPath(); m.arc(x, z, r, 0, 7); m.fill(); }; disc(40, 503, 38, '#e9d3b4'); disc(40, 503, 30, '#f3e3c8'); disc(500, -455, 74, '#f0d9c4'); disc(500, -455, 62, '#f8e8d6'); disc(815, 652, 14, '#e9d3b4'); disc(MT.x, MT.z, 17, '#cbb99c'); disc(-122, -48, 17, '#d9c08c'); disc(-440, 375, 50, '#a4cf6b');
  for (let i = 0; i < 16; i++) { m.fillStyle = i % 2 ? '#fbeedd' : '#f6dfcb'; m.beginPath(); m.moveTo(500, -455); m.arc(500, -455, 61, i * Math.PI / 8, (i + 1) * Math.PI / 8); m.fill(); } disc(500, -431, 9, '#e9cdb6');
  disc(-740, -690, 29, '#cfcbdc'); disc(-740, -690, 24, '#dedbe8'); disc(-740, -555, 22, '#d9cda9'); disc(CRATER.x, CRATER.z, 11, '#a89a86'); disc(CRATER.x, CRATER.z, 7, '#857a6e'); disc(510, 275, 40, '#d8b98c'); for (let i = 0; i < 26; i++) disc(510 + Math.cos(i * 2.4) * i * 1.3, 275 + Math.sin(i * 2.4) * i * 1.3, 2 + i % 4, i % 2 ? '#cba874' : '#e2c79c'); disc(PIT.x, PIT.z, 9.5, '#b98f5e'); disc(PIT.x, PIT.z, 6.5, '#a37a4c');
  for (const [x, z, w, d, a, c1, c2] of FARM) { m.save(); m.translate(x, z); m.rotate(a); m.fillStyle = c1; m.fillRect(-w / 2, -d / 2, w, d); m.fillStyle = c2; for (let i = -w / 2 + 1.5; i < w / 2 - 1; i += 4) m.fillRect(i, -d / 2 + 1, 2, d - 2); m.strokeStyle = '#a98a55'; m.lineWidth = 1.4; m.strokeRect(-w / 2, -d / 2, w, d); m.restore(); }
  m.fillStyle = '#c79a62'; for (let i = 0; i < 9; i++) m.fillRect(-478 + i * 5, 336, 3, 24);
  for (const q of shops) { m.fillStyle = '#d9d3c6'; m.beginPath(); for (const [a, b] of [[-1, -q.d - .5], [1, -q.d - .5], [1, q.f + .8], [-1, q.f + .8]]) m.lineTo(...toW(q, a * q.lw / 2, b)); m.fill(); }
  for (const k of ['d', 'a']) { for (const r of RD) if (r.k === k && r.side) path(r.pts, r.hw * 2, '#ddd6c8'); for (const r of RD) if (r.k === k) path(r.pts, r.w, k === 'a' ? '#777c90' : '#dcc18a'); }
  { const L = (...p) => p.map(([x, z]) => ({ x, z })), box = (f, x0, z0, x1, z1, col) => { m.fillStyle = col; m.beginPath(); for (const q of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) m.lineTo(...toW(f, ...q)); m.fill(); };
    const { yard: Y, bowl: B, can: C, heli: H } = FUN; path(L([517, 423], [515, 436], toW(Y, 0, 12)), 5, '#c9b48a'); path(L([-352, 578], [-356, 592], toW(B, 0, -30)), 5, '#dcc18a'); path(L([-152, 459], [-146, 470], toW(H, 0, 5)), 3.2, '#dcc18a'); path(L([320, -493], [312, -474], toW(C, 0, -3)), 3, '#dcc18a');
    box(Y, -17.4, -15.4, 17.4, 14, '#a89a86'); for (let i = 0; i < 34; i++) { const [x, z] = toW(Y, Math.sin(i * 7.3) * 15, Math.cos(i * 4.1) * 12); disc(x, z, 1 + i % 3, i % 2 ? '#98897a' : '#b8a994'); } box(B, -8, -31, 8, 31, '#cfc4ad'); disc(C.x, C.z, 7.5, '#f3e3c8'); disc(H.x, H.z, 8.6, '#c3c6d1');
    [[11, '#fffdf5'], [8.6, '#e8433b'], [6.2, '#fffdf5'], [4.4, '#e8433b'], [2.6, '#ffd45e']].forEach(([r, c]) => disc(...CN_T, r, c)); }
  { const Q = [...RACE.pts, RACE.pts[0]]; m.fillStyle = '#c3c6d1'; m.beginPath(); m.roundRect(264, 353, 74, 29, 4); m.fill(); m.fillStyle = '#d2c9b4'; m.fillRect(262, 402, 77, 13); for (const r of [RACE.way, RACE.pit, LAB.way]) path(r.pts, r.w, '#6a6f83'); m.fillStyle = '#8b91a3'; m.fillRect(LAB.x - LAB.hw - 1, LAB.z - LAB.hd - 1, LAB.hw * 2 + 2, LAB.hd * 2 + 2); m.fillStyle = '#b4b9c7'; m.fillRect(LAB.x - LAB.hw + 1, LAB.z - LAB.hd + 1, LAB.hw * 2 - 2, LAB.hd * 2 - 2); m.fillStyle = '#a4aabb'; for (let i = -24; i < 24; i += 8) for (let j = -20; j < 20; j += 8) if ((i + j) / 4 % 4) m.fillRect(LAB.x + i, LAB.z + j, 8, 8); m.fillStyle = '#ffc233'; for (const q of [-4.6, 4]) for (let j = -7; j < 21; j += 3) m.fillRect(LAB.x + q, LAB.z + j, 1, 2); path(Q, 12.4, '#5f6478'); for (let i = 0; i < 12; i++) { m.fillStyle = i % 2 ? '#23283a' : '#fffdf5'; m.fillRect(300, 388 + i, 1, 1); m.fillStyle = i % 2 ? '#fffdf5' : '#23283a'; m.fillRect(301, 388 + i, 1, 1); } }
}
const mapTex = new THREE.CanvasTexture(mapC); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
// 설명이 붙은 지도 (큰 지도 화면)
function drawPlan(cv, me) {
  const S = cv.width, g = cv.getContext('2d'), k = S / 2048, X = v => (v + HALF) * k; g.drawImage(mapC, 0, 0, S, S); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const [a, b, c, d, w, , t] of BRIDGES) { g.strokeStyle = '#23283a'; g.lineWidth = (w + 5) * k; g.beginPath(); g.moveTo(X(a), X(b)); g.lineTo(X(c), X(d)); g.stroke(); g.strokeStyle = t === 'a' ? '#c9ccd6' : '#c08a5c'; g.lineWidth = (w + 1) * k; g.stroke(); }
  for (const h of houses) { g.save(); g.translate(X(h.x), X(h.z)); g.rotate(-h.a); g.scale(h.sx * k, k); g.fillStyle = h.pal.roof; g.fillRect(h.p.xL - 1, h.p.ZB - 1, h.p.gx1 - h.p.xL + 2, h.p.d + 2); g.fillStyle = h.pal.siding; g.fillRect(h.p.xL + 1, h.p.ZB + 1, h.p.gx1 - h.p.xL - 2, h.p.d - 2); g.restore(); }
  for (const q of shops) { g.save(); g.translate(X(q.x), X(q.z)); g.rotate(-q.a); g.fillStyle = '#ff8a4c'; g.strokeStyle = '#23283a'; g.lineWidth = 1.5; g.fillRect(-q.w / 2 * k, -q.d * k, q.w * k, q.d * k); g.strokeRect(-q.w / 2 * k, -q.d * k, q.w * k, q.d * k); g.restore(); g.font = `${S * .015}px sans-serif`; g.fillText(q.i, X(q.x), X(q.z)); }
  for (const p of PLACES) { const x = X(p.lx ?? p.x), y = X(p.lz ?? p.z), f = Math.max(13, S * .0185); g.font = `800 ${f}px "Malgun Gothic",sans-serif`; const w = g.measureText(p.n).width + f * 2.5; g.fillStyle = '#fffaf0'; g.strokeStyle = '#23283a'; g.lineWidth = Math.max(2, S * .0022); g.beginPath(); g.roundRect(x - w / 2, y - f, w, f * 2, f * .7); g.fill(); g.stroke(); g.fillStyle = '#23283a'; g.fillText(p.i + ' ' + p.n, x, y + f * .06); }
  if (me) { g.save(); g.translate(X(me.x), X(me.z)); g.rotate(-me.yaw); const q = S * .017; g.fillStyle = '#ff5a1c'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, q); g.lineTo(q * .7, -q * .7); g.lineTo(-q * .7, -q * .7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
}
