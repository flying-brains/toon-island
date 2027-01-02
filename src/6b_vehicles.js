// ================================================================ 탈것: 운전 가능한 자동차·트럭·트랙터·이륜차·보드·배·열기구
// 각 탈것은 움직이는 충돌 공간(space) 하나를 가진다. 내린 뒤 HOME_D 넘게 멀어지면 home으로 되돌린다.
const HOME_D = 90, vehs = []; let sirT = -9;   // sirT: 이 시각까지 달리는 긴급차의 경광등이 깜빡인다
// top 최고속도, rev 후진, acc 가속 응답, minR 최소 회전 반경, w 최대 회전 속도, off/r 충돌 원 위치·반지름, hw/hl 반폭·반길이, seat 로봇 위치(y,z), eye 시선 높이, zoom 카메라 거리
// shut 지붕이 막힌 차(타면 로봇이 보이지 않는다)
// ride 몸이 드러나는 작은 탈것: fz 핸들 축의 z, grip 손잡이(핸들 기준), foot 발 놓는 곳, tilt 윗몸 숙이기, lean 돌 때 눕는 정도, stand 서서 탄다
const VS = {
  car: { n: '자동차', i: '🚗', top: 24, rev: 7, acc: .9, minR: 4.6, w: 1.25, off: 1.15, r: .92, hw: .9, hl: 2.1, h: 1.35, seat: [.72, -.35], eye: 1.9, zoom: 8, slope: .75, shut: 1 },
  tractor: { hold: [0, 1.62, -.47, .17], n: '트랙터', i: '🚜', top: 9, rev: 4, acc: 1.4, minR: 3.2, w: 1.2, off: .8, r: 1, hw: 1.15, hl: 1.8, h: 1.6, seat: [.78, -.95], eye: 2, zoom: 8, slope: 1 },
  boat: { n: '모터보트', i: '🚤', boat: 1, top: 17, rev: 4, acc: .7, minR: 6, w: .95, off: 1.9, r: 1.25, hw: 1.3, hl: 3.6, h: 1.15, seat: [.98, -2.55], eye: 2.3, zoom: 9 },
  police: { n: '경찰차', i: '🚓', top: 27, rev: 8, acc: 1, minR: 4.6, w: 1.3, off: 1.15, r: .92, hw: .9, hl: 2.1, h: 1.35, seat: [.72, -.35], eye: 1.9, zoom: 8, slope: .75, siren: 1, shut: 1, cab: [.8, -1.5, .6] },
  truck: { n: '배달 트럭', i: '🚚', top: 20, rev: 6, acc: .65, minR: 5.6, w: 1.05, off: 1.75, r: 1.02, hw: 1.02, hl: 2.75, h: 2.5, seat: [1.1, 1.7], eye: 2.9, zoom: 10.5, slope: .75, shut: 1, cab: [1.55, 1, 2.25], nose: 2.5 },
  fire: { n: '소방차', i: '🚒', top: 21, rev: 6, acc: .7, minR: 6.5, w: 1, off: 2.05, r: 1.15, hw: 1.15, hl: 3.2, h: 2.5, seat: [1.02, 1.55], eye: 2.7, zoom: 11, slope: .75, siren: 1, shut: 1, cab: [1.5, 1, 2.85], nose: 3.15 },
  amb: { n: '구급차', i: '🚑', top: 20, rev: 6, acc: .8, minR: 5.2, w: 1.15, off: 1.5, r: .98, hw: 1, hl: 2.6, h: 2.3, seat: [1.1, 1.2], eye: 2.6, zoom: 9.8, slope: .75, siren: 1, shut: 1, cab: [1.1, .4, 1.75], nose: 2.55 },
  row: { n: '나룻배', i: '🛶', boat: 1, top: 5.5, rev: 2.5, acc: 1, minR: 2, w: 1, off: 1, r: .7, hw: .75, hl: 1.8, h: .5, seat: [.1, 0], eye: 1.4, zoom: 6.5 },
  air: { n: '열기구', i: '🎈', air: 1, stand: 1, off: 0, r: 1.15, hw: 1, hl: 1, h: 1.1, seat: [.22, 0], eye: 1.4, zoom: 13 },
  scooter: { n: '스쿠터', i: '🛵', ride: 1, top: 15, rev: 3, acc: 1.1, minR: 2.4, w: 1.7, off: .4, r: .36, hw: .32, hl: .82, h: 1, seat: [.18, -.24], eye: 1.45, zoom: 6, slope: .8, fz: .42, grip: [.25, .84, -.13], foot: [.1, .28, .16], tilt: .12, lean: .3 },
  moto: { n: '더트바이크', i: '🏍️', ride: 1, top: 26, rev: 3, acc: 1.25, minR: 3, w: 1.6, off: .55, r: .38, hw: .34, hl: 1.05, h: 1.2, seat: [.36, -.26], eye: 1.62, zoom: 6.6, slope: 1.2, fz: .5, grip: [.3, .98, -.17], foot: [.2, .36, -.1], tilt: .16, lean: .38, hv: [1.1, .06] },
  rbike: { n: '로드바이크', i: '🏍️', ride: 1, top: 32, rev: 3, acc: 1.35, minR: 4, w: 1.35, off: .55, r: .38, hw: .34, hl: 1.05, h: 1.1, seat: [.25, -.32], eye: 1.45, zoom: 6.8, slope: .8, fz: .5, grip: [.21, .85, -.17], foot: [.18, .33, -.36], tilt: .56, lean: .62, hv: [.96, .24] },   // hv 1인칭 눈 자리 (앉은 곳에서 위로, 앞으로)
  sidecar: { n: '사이드카 오토바이', i: '🏍️', ride: 1, pax: [-.3, .33, -.2], bx: .58, lv: 2, top: 24, rev: 4, acc: .95, minR: 4, w: 1.35, off: .4, r: .8, hw: .88, hl: 1.08, h: 1.1, seat: [.24, -.24], eye: 1.6, zoom: 7, slope: .9, fz: .5, grip: [.27, .86, -.2], foot: [.21, .27, -.06], tilt: .2 },   // bx 바이크가 가운데에서 비켜난 만큼, pax 옆자리 [x, 앉는 높이, z]
  cycle: { n: '자전거', i: '🚲', ride: 1, top: 10, rev: 1.6, acc: 1, minR: 2, w: 1.7, off: .42, r: .34, hw: .3, hl: .82, h: 1.1, seat: [.27, -.2], eye: 1.55, zoom: 5.8, slope: .8, fz: .36, grip: [.23, .9, -.14], tilt: .14, lean: .25 },
  board: { n: '스케이트보드', i: '🛹', ride: 1, stand: 1, top: 9, rev: 1.6, acc: .8, minR: 2, w: 1.7, off: .16, r: .28, hw: .17, hl: .48, h: .4, seat: [.17, 0], eye: 1.4, zoom: 5.6, slope: .6, lean: .16, grav: 1, gl: 18 },   // grav 비탈에서 중력으로 빨라진다
  kick: { n: '킥보드', i: '🛴', ride: 1, stand: 1, top: 11, rev: 2, acc: 1.1, minR: 2, w: 1.7, off: .28, r: .3, hw: .28, hl: .56, h: 1, seat: [.17, -.06], eye: 1.5, zoom: 5.8, slope: .6, fz: .4, grip: [.2, .94, -.05], tilt: .05, lean: .18 },
  atv: { n: '사륜 바이크', i: '🏍️', ride: 1, top: 17, rev: 5, acc: 1.2, minR: 2.8, w: 1.5, off: .38, r: .56, hw: .56, hl: .92, h: 1, seat: [.34, -.24], eye: 1.7, zoom: 6.6, slope: 1.25, fz: .36, grip: [.27, .98, -.12], foot: [.27, .34, .08], tilt: .16 },
};
// 집 자동차의 종류: 자동차 값에서 달라지는 것만.  cab = [차체 높이, 객실 뒤, 객실 앞]
const CARS = Object.fromEntries(Object.entries({
  sedan: { n: '세단', cab: [.8, -1.5, .6] },
  taxi: { n: '택시', i: '🚕', cab: [.8, -1.5, .6] },
  camper: { n: '캠핑카', i: '🏕️', top: 18, acc: .6, minR: 5.8, w: 1.05, off: 1.85, r: 1.04, hw: 1.04, hl: 2.92, h: 2.6, seat: [1.1, 1.5], eye: 2.9, zoom: 11, cab: [1.1, -2.88, 2.2], ct: 1.92, nose: 2.9 },
  pickup: { n: '픽업트럭', i: '🛻', top: 22, acc: .8, hw: .92, hl: 2.2, h: 1.5, seat: [.86, .2], eye: 2.05, cab: [.93, -.35, 1.1], slope: .9 },
  suv: { n: 'SUV', i: '🚙', top: 23, acc: .8, minR: 5, hw: .95, hl: 2.25, h: 1.72, seat: [1.08, -.35], eye: 2.25, zoom: 8.5, cab: [1.04, -2, .9], slope: .9 },
  van: { n: '미니밴', i: '🚐', top: 20, acc: .7, minR: 5, hw: .94, hl: 2.2, h: 1.85, seat: [1.2, .3], eye: 2.4, zoom: 9, cab: [1, -2.1, 1.7] },
  sport: { n: '스포츠카', i: '🏎️', top: 30, acc: 1.2, h: 1.1, seat: [.46, -.4], eye: 1.65, zoom: 7.6, cab: [.66, -1.2, .5] },
  mini: { n: '경차', top: 19, acc: 1, minR: 3.5, w: 1.45, off: .75, r: .85, hw: .82, hl: 1.55, h: 1.5, seat: [.87, -.35], eye: 2, zoom: 7.2, cab: [.87, -1.4, .7] },
  jeep: { n: '오프로드카', i: '🚙', top: 21, acc: 1, minR: 4.2, hw: .92, hl: 2.05, h: 1.5, seat: [.58, -.4], eye: 1.8, cab: [1.02, -.95, .5], slope: 1.05, shut: 0, cbn: 1 },
}).map(([k, o]) => [k, { ...VS.car, ...o }]));
// 차종별 제원: [최고속도 m/s, 험로에서 낼 수 있는 속도 비율, 등판각(도), 튼튼함].  최고속도는 도로 위 주민 차(승용차 평균 11)의 1.5배쯤
const SPEC = { sedan: [17.5, .6, 20, 1], taxi: [17.5, .6, 20, 1], camper: [15, .5, 19, 1.4], pickup: [17, .82, 26, 1.4], suv: [18, .85, 27, 1.35], van: [16, .55, 19, 1.2], sport: [22, .4, 18, .7], mini: [15.5, .55, 19, .75], jeep: [17, .95, 32, 1.5], police: [18.5, .65, 21, 1.2], truck: [14.5, .5, 19, 1.6], fire: [14.5, .5, 19, 2], amb: [17, .55, 19, 1.4],
  tractor: [8, 1, 26, 1.8], scooter: [12.5, .5, 18, .5], moto: [18, .96, 34, .75], rbike: [24, .35, 18, .5], sidecar: [17, .65, 22, .9], cycle: [9, .6, 18, .4], fbike: [9.8, .6, 18, .5], board: [8, .25, 18, .5], kick: [10.5, .35, 18, .4], atv: [14, .95, 35, .9], dump: [11.5, .8, 24, 2.6], mixer: [11.5, .7, 21, 2.6], dozer: [6, 1, 30, 3], digger: [5, 1, 28, 2.6], roller: [6, .75, 19, 2.6], lift: [8, .4, 18, 1.4] };
for (const k of ['cycle', 'board', 'kick']) VS[k].lite = 1;   // 가벼워서 울타리를 부수지 못한다
VS.fbike = { ...VS.cycle, n: '접이식 자전거' };   // 자전거포에서 파는 것: 모양은 자전거와 같다
VS.moto.whl = [.7, .3, .85]; VS.rbike.whl = [.7, .3, .7]; VS.cycle.whl = [.5, .3, .6]; VS.atv.whl = [.52, .27, .5];   // 윌리: [뒷바퀴 축 거리, 바퀴 반지름, 드는 각]
const KTOP = 14.5, FAST = 1.15;   // KTOP 카트의 최고속도.  FAST 플레이어가 모는 땅·물 탈것 전체의 속도 배율 (표의 최고속도와 후진 속도에 곱한다)
const spec = (S, k) => { const q = SPEC[k]; S.t0 ??= S.top; S.top = (q ? q[0] : S.t0) * FAST; if (q) { S.dirt = q[1]; S.climb = Math.tan(q[2] * Math.PI / 180); S.tough = q[3]; } return S; };
const vsync = v => { const s = v.space; s.x = v.pos.x; s.y = v.pos.y; s.z = v.pos.z; s.c = Math.cos(v.yaw); s.s = Math.sin(v.yaw); v.item.pos.set(v.pos.x, v.flat > .45 && !v.cube ? -999 : v.pos.y + (v.S.boat ? 1.2 : .8), v.pos.z); };
const vcols = v => { const S = v.S, b = (x0, y0, z0, x1, y1, z1) => ({ x0, y0, z0, x1, y1, z1, cam: false, on: true }); return v.type === 'car' ? [b(.02 - S.hw, 0, -S.hl, S.hw - .02, S.cab[0], S.hl), b(-.8, S.cab[0], S.cab[1], .8, S.h, S.cab[2])] : v.type === 'boat' ? [b(-1.2, -.6, -3.2, 1.2, 1.15, 3.6), b(-.8, 1, -1.9, .8, 2.5, -.1)] : [b(-S.hw, -.4, -S.hl, S.hw, S.h, S.hl)]; };
function addVeh(type, g, x, y, z, yaw, o = {}) {
  const S = spec(o.S || VS[type], o.kind || type), v = { type, S, g, pos: V3(x, y, z), yaw, home: { x, y, z, yaw }, v: 0, vy: 0, pitch: 0, roll: 0, ph: vehs.length, out: false, t: -1, vel: V3(), ...o };
  g.rotation.order = 'YXZ'; scene.add(g); v.cols = vcols(v); v.space = { sx: 1, cols: v.cols, R: 5, vh: v }; spaces.push(v.space);
  v.item = { pos: V3(), label: () => S.n + (v.sink ? ' (물에 잠김)' : v.cube ? ' (고철 덩어리)' : v.tp ? canUp(v) ? ' 바로 세우기' : ' (뒤집힘)' : v.hp === 0 ? ' (고장)' : rideTag(v) ?? (S.air || S.ride ? ' 타기' : ' 운전하기')), act: () => enterVeh(v), r: S.reach || (type === 'boat' || type === 'fire' ? 3.9 : type === 'row' ? 2.7 : S.ride ? 2.1 : type === 'truck' ? 3.7 : 3.1), tall: S.boat ? 1.9 : 1, id: S.n }; worldItems.push(v.item); vsync(v); pose(v); vehs.push(v); return v;
}
// 작은 돌을 밟으면 덜컹: 내가 모는 것 하나만, 둘레의 돌(nearProps)만 본다.  o.jl = { y, p, r 들썩임과 기울기 / vy, vp, vr 그 빠르기 / h 잇따라 밟은 정도 / on 바퀴마다 지금 밟은 돌 }
const JOLT = { board: 1.5, kick: 1.5, scooter: 1.25, cycle: 1.15, moto: .5, rbike: 1.1, sidecar: .75, atv: .6, monster: .3, tractor: .4, dozer: .22, digger: .22, roller: .25, dump: .4, mixer: .4 }, JR = { src: null, n: 0, l: [], t: 0 };
function joltStep(o, S, v, dt, k) {   // v 앞으로 가는 빠르기, k 차종별 세기.  0이면 땅에 닿아 있지 않다
  const j = o.jl ??= { y: 0, p: 0, r: 0, vy: 0, vp: 0, vr: 0, h: 0, on: [] }, a = Math.abs(v); if (JR.src !== nearProps || JR.n !== nearProps.length) { JR.src = nearProps; JR.n = nearProps.length; JR.l = nearProps.filter(q => q[0] === 'rock'); }
  j.h *= Math.exp(-dt * .9); if (k && a > 1.5) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), two = S.hw < .5, W = two ? 0 : S.hw * .82, L = S.hl * .64, m = a * dt * .5; for (let i = 0; i < (two ? 2 : 4); i++) {
    const wx = i & 1 && !two ? -W : W, wz = (two ? i : i >> 1) ? -L : L; let hit = null; if (!(wz > 0 && o.wh > .1)) for (const q of JR.l) { const x = q[1] - P.pos.x, z = q[3] - P.pos.z; if (Math.abs(x) > 5 || Math.abs(z) > 5 || Math.abs(q[2] - P.pos.y) > .9) continue; const r = .5 * q[4]; if (Math.abs(x * c - z * s - wx) < r + .08 && Math.abs(x * s + z * c - wz) < r + m) { hit = q; break; } }
    if (hit && j.on[i] !== hit) { const f = k * clamp(hit[4], .8, 1.3) * clamp((a - 1) / 13, .05, 1) / (1 + j.h * .9); j.h += .5; j.vy += (two ? 1.65 : 2.3) * f; j.vp -= Math.sign(wz) * 1.5 * f; j.vr += two ? (i ? -.5 : .5) * f : Math.sign(wx) * 1.5 * f;
      if (f > .08) { noise(.09, 210, .1 + .22 * f); beep(82, .1, 'sine', .05 + .08 * f, 0, 46); if (opt.shake && !cam.fpv) FX.a = Math.max(FX.a, Math.min(.07, f * .06)); if (opt.vib && clock > JR.t) { JR.t = clock + .22; try { navigator.vibrate?.(12 + Math.min(1, f) * 26 | 0); } catch { } } } }
    j.on[i] = hit; } } else j.on.length = 0;
  const n = Math.ceil(dt / .012), h = dt / n; for (let i = 0; i < n; i++) for (const [q, w] of JAX) { j[w] += (-190 * j[q] - 9 * j[w]) * h; j[q] += j[w] * h; } j.y = clamp(j.y, -.04, .2); j.p = clamp(j.p, -.12, .12); j.r = clamp(j.r, -.12, .12);
}
const JAX = [['y', 'vy'], ['p', 'vp'], ['r', 'vr']], joltK = v => JOLT[v.type] ?? clamp(1.55 - (v.S.dirt ?? .55), .5, 1.2), joltPose = (g, j) => { const e = cam.fpv ? .45 : 1; g.position.y += j.y * e; g.rotation.x += j.p * e; g.rotation.z += j.r * e; };
function pose(v) { poseV(v); if (v.jl && v === P.veh) joltPose(v.g, v.jl); }
function poseV(v) { v.g.position.copy(v.pos); if (v.by) v.g.position.y += v.by; v.g.rotation.set(v.pitch + (v.tl || 0) + shk(v, 'p') - (v.wh || 0), v.yaw, v.roll + (v.S.fz && v.S.lean && !v.on ? .15 : 0) * (1 - Math.abs(v.fa || 0)) + (v.fa || 0) * 1.32 + shk(v, 'r')); if (v.wh) { const [z, r] = v.S.whl, s = Math.sin(v.wh), c = Math.cos(v.wh), d = r * s + z * c - z; v.g.position.y += r - r * c + z * s; v.g.position.x += Math.sin(v.yaw) * d; v.g.position.z += Math.cos(v.yaw) * d; } if (v.tp) tipPose(v.g, v, v.S); }
function shk(o, a) { if (!o.sh) return 0; const q = clock - o.sh.t; return q > 1.2 ? 0 : o.sh[a] * Math.exp(-4 * q) * Math.sin(q * 15); }   // 부딪힌 뒤 차체 출렁임   // 세워 둔 이륜차는 받침대 쪽으로 기운다
const mirrors = (c, x, y, z) => { for (const s of [-1, 1]) cb(c, s * x, y, z, .16, .13, .1); };
let mkCar = null;   // (종류, 색, 번호) → 자동차 모형
// --- 집집마다 자동차 한 대: 종류 7가지 (종류와 색이 같으면 모양을 공유)
{ const G0 = {}, m0 = matSet; matSet = 'w'; const DK = '#33364a', SL = '#dfe5ea', GL = '#7fc4e6';
  const lamps2 = (x, y, z0, z1) => { for (const s of [-1, 1]) { cyl(SL, s * x, y, z0, .14, .06, .14, 14, 'z'); mesh(new THREE.CylinderGeometry(.1, .1, .08, 12).rotateX(Math.PI / 2), headMat, s * x, y, z0 + .01); cb('#8c1f22', s * (x + .03), y - .04, z1, .26, .13, .04); } };
  const bump2 = (y, z0, z1, w) => { cb(SL, 0, y, z0, w, .14, .1); cb(SL, 0, y, z1, w, .14, .1); cb(DK, 0, y + .2, z0 - .02, .8, .16, .06); };
  const KIND = {
    sedan: carBody,
    pickup: pickBody,
    suv: suvBody,
    van: vanBody,
    sport: sportBody,
    mini: miniBody,
    jeep: jeepBody,
    taxi: c => { carBody(c); taxiTop(); },   // 맨 뒤에 둔다: 집 앞 차는 앞의 일곱 가지
    camper: c => { const W = '#fffdf5', AL = '#cfd6dc'; extrude(c, [[1.3, .42], [2.86, .42], [2.9, .92], [2.42, 1.12], [1.98, 1.88], [1.3, 1.88]], 'x', -.92, .92); extrude(GL, [[1.42, 1.18], [2.3, 1.18], [1.95, 1.78], [1.42, 1.78]], 'x', -.935, .935); extrude(GL, [[2.3, 1.12], [2.44, 1.1], [2.01, 1.86], [1.87, 1.86]], 'x', -.78, .78); cb(DK, 0, .3, 0, 1.7, .14, 5.4);
      cb(W, 0, .84, -.78, 2.04, 1.66, 4.16); cb(W, 0, .5, -.01, 2.04, .35, 2.62); cb(W, 0, .5, -2.53, 2.04, .35, .66); cb(DK, 0, .44, -1.76, 1.5, .41, .9); extrude(W, [[1.3, 1.88], [2.1, 1.88], [2.5, 2.1], [2.42, 2.5], [1.3, 2.5]], 'x', -1.02, 1.02); extrude(GL, [[2.3, 2.18], [2.5, 2.18], [2.455, 2.4], [2.3, 2.4]], 'x', -.55, .55); cb(c, 0, .96, -.78, 2.06, .2, 4.18); cb('#f2b63c', 0, 1.2, -.78, 2.055, .06, 4.175);
      cb(GL, 0, 1.52, .4, 2.07, .5, .9); cb(GL, .99, 1.52, -1.6, .1, .5, 1.05); cb(GL, -.99, 1.52, -2.08, .1, .5, .85); cb(AL, -.995, .55, -.95, .1, 1.66, .68); cb(GL, -1, 1.62, -.95, .1, .38, .42); cb(DK, -1.06, 1.3, -.7, .04, .05, .1); cb(DK, -1.06, .36, -.95, .28, .06, .56); cyl(c, -1.07, 2.4, -.7, .075, 2.9, .075, 10, 'z');
      cb(GL, 0, 1.5, -2.87, 1.2, .62, .04); for (const x of [.7, .94]) cb(AL, x, .75, -2.93, .04, 1.78, .04); for (let i = 0; i < 6; i++) cb(AL, .82, .9 + i * .28, -2.93, .24, .035, .035); cb(AL, 0, 2.5, -1.2, .8, .2, .95); cb('#2f4d8a', .28, 2.5, .55, 1, .05, 1.2); cb(DK, -.62, 2.5, .3, .45, .1, .45);
      mirrors(c, 1.02, 1.16, 2.02); for (const s of [-1, 1]) for (const z of [-1.76, 1.98]) wheelO(s * .9, z, .38); lamps2(.66, .72, 2.89, -2.87); bump2(.36, 2.9, -2.9, 1.9);
      lipO(DK, [1.98], .42, .38, .43, .06, .85, 1.03); wipe(2.45, 1.16, .44); for (const s of [-1, 1]) { skin(DK, quad(1.44, 1.458, .5, 1.16), .93, 0, 0, [s]); cb(AL, s * .935, 1.04, 1.58, .03, .035, .16); cb('#ffb347', s * .86, .6, 2.88, .1, .12, .05); cb('#ffb347', s * .92, .56, -2.87, .1, .1, .04); cb('#ffb347', s * .8, 2.4, 2.4, .1, .06, .1); cb('#a32a26', s * .9, 2.36, -2.87, .1, .06, .04); } for (let i = 0; i < 2; i++) fq(AL, 0, .59 + i * .06, 2.941, .74, .02); plateO(.37, 2.95, 1); plateO(.37, -2.95, -1);
      for (const s of [-1, 1]) for (const [a, b] of s > 0 ? [[-.07, .87], [-2.15, -1.05]] : [[-.07, .87], [-2.53, -1.63]]) for (const y of [1.5, 2.02]) skin(DK, quad(a, b, y, y + .025), 1.042, 0, 0, [s]); for (const s of [-1, 1]) skin(AL, quad(-2.84, 1.28, .51, .535), 1.028, 0, 0, [s]); },
  }, KO = Object.keys(KIND);
  // 합쳐진 차체가 첫 번째 자식이어야 멀리서 전조등만 숨는다 (updVehs)
  const make = (k, c, i) => { const q = k === 'pickup' ? i % 3 : 0; return (G0[k + c + q] ??= (() => { const g = part(() => KIND[k](c, q)); g.children.unshift(g.children.pop()); return g; })()).clone(); };
  mkCar = make; houses.forEach((h, i) => { const p = h.p, k = KO[(i * 3 + (i / 7 | 0)) % 7], cx = (p.xR + p.gx1) / 2, l = p.gar ? [p.gar === 2 ? cx - 1.25 : cx + .2, .1, p.gz1 - 3.1] : [p.xR + 2.6, .05, 4], [x, z] = toW(h, l[0], l[2]); addVeh('car', make(k, h.pal.car, i), x, p.gar ? h.y + l[1] : laneY(x, z), z, h.a, { S: CARS[k], kind: k, c: h.pal.car, house: p.gar ? h : null, rent: 1 }); }); matSet = m0; }

// ---------------------------------------------------------------- 지붕 막힌 차의 1인칭: 차체를 숨기고 운전석(계기판·핸들·창틀·보닛)을 대신 그린다. 처음 볼 때 만들어 둔다
const CPIT = {}; let cpit = null;
// 차마다 다른 실내.  in 안감, dk 계기판, dash 대시보드(차체색은 'car'), face·ink 계기 바탕과 눈금, nd 바늘 / g 계기 배치 / wh [핸들 살 수, 반지름, 테 굵기, 색]
const INN = {
  sedan: { in: '#b9a68c', dk: '#4a3d38', dash: '#8a6a50', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'twin', wh: [3, .17, .018, '#4a3d38'] },
  pickup: { in: '#7d6f60', dk: '#2f2b28', dash: '#5a4d42', face: '#2a2622', ink: '#ffb347', nd: '#ff7a3c', g: 'wide', wh: [2, .185, .021, '#2f2b28'] },
  suv: { in: '#8a93a3', dk: '#1c2230', dash: '#3a4358', face: '#141a28', ink: '#6fe0ff', nd: '#ffffff', g: 'digital', wh: [4, .17, .02, '#262c3b'] },
  van: { in: '#d9d4c8', dk: '#5b6478', dash: '#aeb6c2', face: '#eef4f7', ink: '#4d759d', nd: '#3f6fb5', g: 'pod', wh: [2, .18, .017, '#6b7488'] },
  sport: { in: '#26262e', dk: '#17171d', dash: '#202028', face: '#17171d', ink: '#ff5a4a', nd: '#ffd45e', g: 'tach', wh: [3, .155, .022, '#17171d'] },
  mini: { in: '#f1e6d2', dk: '#8a7a6a', dash: 'car', face: '#fff6df', ink: '#8a5a3a', nd: '#e8705a', g: 'one', wh: [2, .165, .014, '#fff3df'] },
  police: { in: '#3b4252', dk: '#1d2130', dash: '#2b3040', face: '#f4f8fb', ink: '#23283a', nd: '#3f6fb5', g: 'twin', wh: [3, .17, .02, '#1d2130'] },
  truck: { in: '#7a8494', dk: '#3a4152', dash: '#59637a', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'three', wh: [2, .21, .018, '#3a4152'] },
  camper: { in: '#e6dcc8', dk: '#4a4038', dash: '#b08a62', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'pod', wh: [3, .19, .018, '#4a4038'] },
  jeep: { in: '#6b6257', dk: '#2b2e3d', dash: 'car', face: '#23262f', ink: '#fff3d6', nd: '#ff7a3c', g: 'twin', wh: [3, .18, .02, '#2b2e3d'] },
  fire: { in: '#9c3228', dk: '#2b2e3d', dash: '#b8382b', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'three', wh: [4, .2, .02, '#2b2e3d'] },
  amb: { in: '#dfe7ec', dk: '#33506e', dash: '#8fa3b5', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'pod', wh: [3, .18, .019, '#33506e'] },
  dump: { in: '#5c5a55', dk: '#2b2a28', dash: '#e0a92e', face: '#23211f', ink: '#ffd45e', nd: '#ff5a4a', g: 'three', wh: [4, .21, .022, '#2b2a28'] },
  mixer: { in: '#8f9a96', dk: '#2f3a38', dash: '#4d5f5a', face: '#fffdf5', ink: '#33364a', nd: '#e8433b', g: 'three', wh: [4, .21, .02, '#2f3a38'] },
};
// 실내는 화면에서 늘 바깥 풍경보다 앞이다: 깊이 범위를 앞쪽 10%로 좁혀 그려서 울퉁불퉁한 땅이나 풀이 바닥을 뚫고 보이지 않는다
const dNear = r => r.getContext().depthRange(0, .1), dFar = r => r.getContext().depthRange(0, 1);
function cabOf(v) {
  const kd = v.kind || v.type; return CPIT[kd + (v.col || v.c)] ??= (() => { const S = v.S, I = INN[kd] || INN.sedan, [B, z0, z1] = S.cab, E = [B + .35, z1 - .72], op = !S.shut, T = op ? B + .58 : S.ct || Math.max(S.h - .04, E[0] + .3), W = S.hw - .12, F = z1 + .2, Zt = z1 - .22, Zr = Math.max(z0, E[1] - 1.2), N = S.nose || S.hl, IN = I.in, DK = I.dk, c = kd === 'fire' ? '#e0402f' : v.col || v.c, DS = I.dash === 'car' ? c : I.dash, ln = (a, b, w, q = c) => beam(q, V3(...a), V3(...b), w), m0 = matSet, nd = []; matSet = 'w';
    const Zg = F - .405;   // 계기 앞면
    // 둥근 계기: 눈금 n개와 바늘.  k: sp 속도 / rp 엔진 회전 / fu 연료
    const gauge = (g, x, y, r, k, n = 9) => { cyl(I.ink, x, y, Zg + .002, r * 1.1, .012, r * 1.1, 20, 'z'); cyl(I.face, x, y, Zg - .002, r, .014, r, 20, 'z'); for (let i = 0; i < n; i++) { const a = lerp(-2.2, 2.2, i / (n - 1)), big = i % 2 === 0, l = r * (big ? .24 : .14); addGeo(unitBox, new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeScale(r * (big ? .07 : .05), l, .004).setPosition(0, r * .93 - l / 2, 0)).premultiply(new THREE.Matrix4().makeTranslation(x, y, Zg - .011)), k !== 'fu' && i > n - 3 ? I.nd : I.ink); } const p = part(() => { cb(I.nd, 0, -r * .18, 0, r * .075, r * .96, .004); cyl(DK, 0, 0, -.003, r * .13, .008, r * .13, 10, 'z'); }); p.position.set(x, y, Zg - .016); p.rotation.z = -2.2; g.add(p); nd.push([p, k]); };
    const pod = (x, w, y0, y1) => { extrude(DK, [[Zg + .002, y0], [F - .2, y0], [F - .22, y1 + .012], [Zg - .03, y1 + .018], [Zg - .03, y1 + .004], [Zg + .002, y1]], 'x', x - w / 2, x + w / 2); };
    const g = part(g => {
      // 바깥: 보닛, 거울, 창틀
      extrude(c, [[F, B - .02], [N - .06, B - .13], [N, B - .32], [F, B - .4]], 'x', -S.hw + .04, S.hw - .04); mirrors(c, S.hw + .02, B + .04, z1); for (const s of [-1, 1]) cb('#bfe0ee', s * (S.hw + .02), B + .055, z1 - .055, .13, .1, .012);
      if (kd === 'sport') for (const s of [-1, 1]) extrude('#fffdf5', [[F + .02, B - .018], [N - .07, B - .122], [N - .07, B - .14], [F + .02, B - .04]], 'x', s * .16 - .07, s * .16 + .07); if (kd === 'pickup') { extrude(c, [[F + .25, B - .06], [F + .3, B + .03], [N - .5, B - .04], [N - .4, B - .12]], 'x', -.26, .26); cb('#23211f', 0, B - .035, F + .27, .4, .04, .04); } if (kd === 'suv') for (const s of [-1, 1]) extrude(DK, [[F + .1, B - .03], [N - .15, B - .1], [N - .15, B - .13], [F + .1, B - .06]], 'x', s * .42 - .02, s * .42 + .02); if (kd === 'police') cb('#23283a', 0, B - .1, N - .12, .5, .02, .16); if (kd === 'tuned') { extrude('#ffd45e', [[F + .02, B - .018], [N - .07, B - .122], [N - .07, B - .14], [F + .02, B - .04]], 'x', -.2, .2); for (const s of [-1, 1]) cb('#17171d', s * .5, B - .06, F + .3, .3, .03, .34); } if (kd === 'amb') cb('#e8433b', 0, B - .1, N - .3, 1.2, .02, .1); if (kd === 'dump') for (let i = 0; i < 6; i++) cb(i % 2 ? '#23211f' : '#ffd45e', (i - 2.5) * .36, B - .22, N - .02, .36, .14, .05);
      // 대시보드
      cb(DS, 0, B - .34, F - .16, W * 2, .32, .34); cb(kd === 'mini' ? '#fff3df' : DK, 0, B - .02, F - .13, W * 2, .025, .3); if (kd === 'sedan') cb('#a5653a', 0, B - .13, F - .335, W * 2, .05, .012); if (kd === 'sport') cb('#e8433b', 0, B - .1, F - .335, W * 2, .014, .012);
      const Q = B + (I.g === 'twin' ? .06 : .1);   // 핸들 테와 중심 사이로 보이는 높이
      if (I.g === 'twin') { pod(0, .4, Q - .13, Q + .055); gauge(g, .085, Q - .035, .068, 'sp'); gauge(g, -.085, Q - .035, .068, 'rp', 7); }
      if (I.g === 'wide') { pod(0, .46, Q - .13, Q + .06); gauge(g, 0, Q - .032, .08, 'sp', 11); gauge(g, .15, Q - .06, .042, 'rp', 5); gauge(g, -.15, Q - .06, .042, 'fu', 5); }
      if (I.g === 'digital') { cb('#0d1220', 0, Q - .12, Zg + .05, .52, .185, .1); cb('#26507a', 0, Q - .118, Zg - .001, .5, .006, .004); gauge(g, 0, Q - .025, .076, 'sp', 13); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cb(i < 3 ? '#6fe0ff' : '#ff8a5c', s * (.13 + i * .024), Q - .08, Zg - .003, .014, .03 + i * .016, .004); }
      if (I.g === 'pod') { extrude(DS, [[Zg + .002, Q - .14], [F - .1, Q - .14], [F - .12, Q + .05], [Zg + .06, Q + .085], [Zg + .002, Q + .06]], 'x', -.24, .24); gauge(g, 0, Q - .025, .075, 'sp', 9); cb('#fffdf5', .15, Q - .06, Zg - .003, .09, .06, .006); cb('#8fd0ee', -.15, Q - .06, Zg - .003, .09, .06, .006); }
      if (I.g === 'tach') { pod(0, .4, Q - .13, Q + .07); gauge(g, 0, Q - .025, .085, 'rp', 9); gauge(g, .142, Q - .05, .05, 'sp', 9); gauge(g, -.142, Q - .05, .05, 'fu', 5); }
      if (I.g === 'one') { cyl('#fff3df', 0, Q - .025, Zg + .055, .112, .1, .125, 22, 'z'); gauge(g, 0, Q - .025, .096, 'sp', 13); }
      if (I.g === 'three') { pod(0, .56, Q - .14, Q + .06); gauge(g, 0, Q - .035, .074, 'sp', 11); gauge(g, .17, Q - .045, .056, 'rp', 7); gauge(g, -.17, Q - .045, .056, 'fu', 5); }
      // 가운데 화면과 버튼, 차마다 다른 소품
      const cx = W * .62; if (kd === 'pickup' || kd === 'dump' || kd === 'truck') { cb(DK, cx, B - .2, F - .335, .24, .1, .02); for (let i = 0; i < 3; i++) cyl('#d9d4c8', cx - .07 + i * .07, B - .15, F - .35, .022, .02, .022, 10, 'z'); } else { cb('#141a28', cx, B - .2, F - .335, kd === 'suv' ? .36 : .26, kd === 'suv' ? .19 : .13, .02); cb(kd === 'sport' ? '#ff8a5c' : '#7fc4e6', cx, B - .185, F - .348, kd === 'suv' ? .32 : .22, kd === 'suv' ? .16 : .1, .01); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cb(DK, s * .3, B - .1 - i * .03, F - .334, .1, .014, .012);
      const q = B + .005; if (kd === 'taxi') { cb('#23283a', -.42, q, F - .1, .17, .09, .08); cb('#e8433b', -.42, q + .025, F - .142, .125, .04, .005); cb('#fffdf5', -.42, q + .09, F - .1, .1, .022, .05); } if (kd === 'sedan') { cyl('#5aa37c', -.2, q, F - .08, .035, .06, .045, 10); blob('#7fbf74', -.2, q + .1, F - .08, .055); }
      if (kd === 'pickup') { cb('#fff3d6', .2, q, F - .1, .16, .012, .12); cyl('#c98d5a', -.2, q, F - .09, .03, .09, .038, 10); cyl('#fffdf5', -.2, q + .09, F - .09, .04, .012, .04, 10); }
      if (kd === 'camper') { cyl('#e8433b', -.2, q, F - .09, .035, .02, .035, 10); cyl('#fff3c8', -.2, q + .02, F - .09, .026, .06, .026, 10); cyl('#e8433b', -.2, q + .08, F - .09, .035, .025, .012, 10); }
      if (kd === 'suv') { cyl('#23283a', -.2, q, F - .08, .035, .03, .035, 12); blob('#7fc4e6', -.2, q + .04, F - .08, .034); }
      if (kd === 'van') { for (const [x, k2] of [[-.2, '#ffd45e'], [.21, '#ff9db0']]) { blob(k2, x, q + .045, F - .08, .045); blob(k2, x, q + .115, F - .085, .035); for (const s of [-1, 1]) blob('#23283a', x + s * .013, q + .12, F - .118, .006); } cb('#ff8a3c', -.2, q + .105, F - .125, .02, .01, .02); }
      if (kd === 'mini') { cyl('#fffdf5', -.17, q, F - .1, .02, .07, .028, 10); beam('#5aa35c', V3(-.17, q + .06, F - .1), V3(-.17, q + .16, F - .1), .008); for (let i = 0; i < 5; i++) blob('#ff9db0', -.17 + Math.cos(i * 1.257) * .024, q + .17 + Math.sin(i * 1.257) * .024, F - .1, .018, .018, .008); blob('#ffd45e', -.17, q + .17, F - .11, .014); }
      if (kd === 'police') { cb('#23283a', -.2, q, F - .1, .13, .05, .1); for (let i = 0; i < 3; i++) cyl(['#e8433b', '#4d86f0', '#ffd45e'][i], -.24 + i * .04, q + .05, F - .1, .011, .01, .011, 8); cb('#141a28', .22, q, F - .1, .1, .1, .05); for (let i = 0; i < 4; i++) cb('#6b7488', .22, q + .02 + i * .02, F - .127, .07, .007, .004); beam('#23283a', V3(.22, q + .1, F - .1), V3(.2, q + .22, F - .1), .008); }
      if (kd === 'truck') { cb('#c98d5a', .23, q, F - .1, .15, .01, .19); cb('#fffdf5', .23, q + .01, F - .1, .13, .006, .16); cb('#8f8799', .23, q + .016, F - .03, .06, .012, .02); cb('#d9ae78', -.22, q, F - .08, .11, .08, .09); cb('#e8705a', -.22, q + .03, F - .08, .112, .014, .092); for (let i = 0; i < 9; i++) extrude(i % 2 ? c : '#fffdf5', [[(i - 4.5) * W * .21, T - .03], [(i - 3.5) * W * .21, T - .03], [(i - 4) * W * .21, T - .1]], 'z', Zt - .01, Zt); }
      if (kd === 'dump') { cyl('#ffd45e', -.21, q + .02, F - .1, .07, .012, .07, 14); addGeo(new THREE.SphereGeometry(.055, 12, 6, 0, 6.29, 0, 1.6), new THREE.Matrix4().makeTranslation(-.21, q + .03, F - .1), '#ffd45e'); for (const s of [-1, 1]) { ln([.26 + s * .04, B - .2, F - .4], [.26 + s * .04, B - .02, F - .43], .014, '#23211f'); blob(s > 0 ? '#e8433b' : '#23211f', .26 + s * .04, B - .01, F - .43, .022); } }
      { const y = Math.max(B - .72, .13); cb('#2f3240', 0, y, (F + Zr) / 2, W * 2, .03, F - Zr); cb('#2f3240', 0, y, F - .04, W * 2, B - .3 - y, .04); cb('#3a3d4c', 0, y + .03, (F + Zr) / 2 - .1, W * 1.5, .012, (F - Zr) * .5); }   // 바닥과 발밑 벽
      for (const s of [-1, 1]) { cb(IN, s * W, B - .7, (F + Zr) / 2, .07, .7, F - Zr); cb(c, s * W, B - .02, (F + Zr) / 2, .1, .05, F - Zr); if (kd === 'sedan' || kd === 'mini') cb(DS, s * (W - .04), B - .2, (F + Zr) / 2, .03, .06, F - Zr - .2); ln([s * W, B, F], [s * (W - .1), T, Zt], .07); if (!op) ln([s * W, B, E[1] - .3], [s * (W - .1), T, E[1] - .3], .08); ln([s * W, B, Zr], [s * (W - .1), T, Zr + (op ? 0 : .1)], .1); }
      // 뒤쪽 차체: 돌아봤을 때 땅이 바로 보이지 않게 트렁크·짐칸·뒷벽을 채운다
      { const Z = -S.hl + .05, L = Zr - Z, m = (Zr + Z) / 2; if (kd === 'truck' || kd === 'dump' || kd === 'mixer' || kd === 'fire' || kd === 'amb' || kd === 'haul' || kd === 'tow' || kd === 'trash' || kd === 'sweep' || kd === 'camper') { cb(IN, 0, B, Zr, S.hw * 2, T - B, .09); { cb(DK, 0, B + .16, Zr + .05, W * .9, .34, .02); cb('#8fb4c6', 0, B + .19, Zr + .056, W * .82, .28, .02); } }
        else if (kd === 'pickup') { cb(DK, 0, B - .3, m, S.hw * 2 - .1, .05, L); for (const s of [-1, 1]) cb(c, s * (S.hw - .07), B - .3, m, .1, .32, L); cb(c, 0, B - .3, Z, S.hw * 2 - .04, .32, .1); }
        else { cb(kd === 'jeep' ? DK : c, 0, B - .1, m, S.hw * 2 - .08, .09, L); if (kd === 'jeep') { cb('#a5653a', 0, B, Zr - .4, 1.1, .3, .5); cyl('#2b2e3d', 0, B, Z, .3, .18, .3, 14, 'z'); } } }
      if (op) cb(DK, 0, T - .05, Zt, W * 2 - .16, .07, .07); if (kd === 'jeep') cb(DK, 0, T - .05, Zr, W * 2 - .16, .08, .08);
      if (!op) cb(kd === 'mini' ? '#fff3df' : IN, 0, T - .02, (Zt + Zr) / 2 + .05, W * 2 - .1, .05, Zt - Zr); cb(IN, 0, B - .7, Zr, W * 2, .74, .08); const my = E[0] + .19; cb('#23283a', 0, my, Zt + .02, .17, .05, .03); cb('#bfe0ee', 0, my + .007, Zt + .002, .15, .036, .01); ln([0, my + .04, Zt + .02], [0, T, Zt], .015, '#23283a');
    });
    // 룸미러에 매단 장식: 차가 돌면 흔들린다
    const hang = { sedan: '#5aa37c', van: '#ffd45e', mini: '#ff9db0', truck: '#e8433b', pickup: '#f2b63c', camper: '#7fbf74' }[kd]; if (hang) { const h = part(() => { beam('#e9edf0', V3(0, 0, 0), V3(0, -.05, 0), .004); if (kd === 'pickup') for (const s of [-1, 1]) cb('#fffdf5', s * .016, -.08 - s * .006, 0, .026, .026, .026); else if (kd === 'sedan') addGeo(new THREE.ConeGeometry(.02, .05, 6), new THREE.Matrix4().makeTranslation(0, -.07, 0), hang); else blob(hang, 0, -.066, 0, .018); }); h.position.set(0, E[0] + .19, Zt + .01); g.add(h); g.hang = h; }
    const [sn, R, tk, wc] = I.wh, w = part(() => { const q = kd === 'sport'; addGeo(new THREE.TorusGeometry(R, tk, 7, 24, q ? 5.1 : Math.PI * 2).rotateZ(q ? -Math.PI / 2 + .59 : 0), null, wc); if (q) { cb(wc, 0, -R * .83 - tk, 0, R * 1.14, tk * 2, tk * 2); cb('#e8433b', 0, R - tk, -.002, .03, tk * 2.1, tk * 2.1); } const hub = kd === 'mini' ? '#fff3df' : IN;
      const sp = a => addGeo(unitBox, new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeScale(R * .95, .026, .016).setPosition(R * .5, 0, 0)), sn === 2 && kd === 'mini' ? '#d9c9b0' : wc); for (const a of sn === 2 ? [0, Math.PI] : sn === 3 ? [0, Math.PI, -Math.PI / 2] : [.3, Math.PI - .3, -.6, Math.PI + .6]) sp(a); cyl(hub, 0, 0, -.004, .036, .035, .036, 14, 'z'); cyl(c, 0, 0, -.024, .016, .01, .016, 10, 'z'); }); w.position.set(0, B + .03, E[1] + .46); g.add(w); g.wheel = w; g.R = R;
    g.arms = [-1, 1].map(s => { const hand = part(() => { cb('#ff7a3c', 0, -.04, 0, .062, .085, .075); cb('#3d4560', 0, -.052, -.008, .07, .022, .07); }), bone = t => part(() => box('#3d4560', -t / 2, -t / 2, 0, t / 2, t / 2, 1)), a = { s, hand, fore: bone(.062), up: bone(.075), el: part(() => cb('#ff7a3c', 0, -.045, 0, .09, .09, .09)) }; g.add(hand, a.fore, a.up, a.el); return a; }); g.nd = nd; g.eye = V3(0, ...E); g.traverse(m => { if (m.isMesh) { m.onBeforeRender = dNear; m.onAfterRender = dFar; } }); g.visible = false; scene.add(g); matSet = m0; return g; })();
}
// 엔진 회전수(0~1): 4단 변속을 흉내 낸다
const revs = v => { const s = Math.abs(v.v) / v.S.top, n = Math.min(3, s * 4 | 0), f = s * 4 - n; return clamp(.14 + (s > .01 ? .12 + (n ? .16 : 0) + f * (n ? .42 : .55) : 0) + Math.abs(v.th || 0) * .1, 0, 1); };
const _ce = new THREE.Euler(0, 0, 0, 'YXZ'), _az = new THREE.Vector3(0, 0, 1), _a1 = V3(), _a2 = V3(), _a3 = V3(), _ad = V3();
const boneTo = (m, a, b) => { _ad.copy(b).sub(a); const l = _ad.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(_az, _ad.divideScalar(l)); m.scale.set(1, 1, l); };
function cabArms(g) {   // 핸들이 크게 돌면 손이 테 위에서 미끄러진다
  const q = clamp(g.turn * 1.3, -1, 1) * .62, E = g.eye; for (const a of g.arms) { const f = (a.s > 0 ? -.12 : Math.PI + .12) + q; _a1.set(Math.cos(f) * g.R, Math.sin(f) * g.R, -.008).applyAxisAngle(_ox, .45).add(g.wheel.position); a.hand.position.copy(_a1); a.hand.rotation.set(.45, 0, q);
    _a3.set(a.s * .29, E.y - .3, E.z - .13); _a2.copy(_a1).lerp(_a3, .5); _a2.x += a.s * .1; _a2.y -= .13; a.el.position.copy(_a2); boneTo(a.fore, _a1.setY(_a1.y - .02), _a2); boneTo(a.up, _a2, _a3); }
}
function cabView(dt) {
  cam.pitch = Math.min(cam.pitch, .34);   // 발밑까지는 내려다보지 않는다
  const v = P.veh, g = cpit = cabOf(v); g.position.copy(v.g.position); g.quaternion.copy(v.g.quaternion); g.updateMatrixWorld(); g.visible = true; v.g.visible = false; g.turn = lerp(g.turn || 0, v.st || 0, 1 - Math.exp(-dt * 8)); g.wheel.rotation.set(.45, 0, g.turn * 1.3); cabArms(g);
  const sp = Math.abs(v.v) / (v.S.top * 1.25), rp = revs(v), sk = v.sink ? 0 : 1, kn = 1 - Math.exp(-dt * 9); g.val ??= { sp: 0, rp: 0, fu: 0 }; g.val.sp = lerp(g.val.sp, sp * sk, kn); g.val.rp = lerp(g.val.rp, rp * sk + (sk && v.th ? Math.sin(clock * 47) * .008 : 0), kn); g.val.fu = lerp(g.val.fu, .72 * sk, kn * .3); for (const [p, k] of g.nd) p.rotation.z = lerp(-2.2, 2.2, clamp(g.val[k], 0, 1));
  if (g.hang) { g.sw = lerp(g.sw || 0, clamp((v.st || 0) * v.v * .03, -.6, .6), 1 - Math.exp(-dt * 3)); g.hang.rotation.set(clamp((v.th || 0) * .12, -.2, .2) + Math.sin(clock * 3.1) * .03, 0, g.sw + Math.sin(clock * 4.3) * .02 * Math.min(1, Math.abs(v.v))); }
  camera.position.copy(g.eye).applyMatrix4(g.matrixWorld); camera.quaternion.copy(g.quaternion).multiply(_oq.setFromEuler(_ce.set(-cam.pitch, cam.yaw - v.yaw, 0)));
}
// 지붕만 있고 트인 탈것(트랙터·중장비): 손은 핸들이나 조종간을 잡고, 1인칭은 머리 자리에서 본다.  S.hold = [x, y, z, 핸들 반지름(0이면 조종간 두 개)]
function holdPose(v, dt) {
  const [x, y, z, r] = v.S.hold, M = (v.top || v.g).matrixWorld, a = v.hs = lerp(v.hs || 0, (v.st || 0) * .8, 1 - Math.exp(-dt * 8)); bot.updateMatrixWorld();
  for (const s of [-1, 1]) reach3(s < 0 ? armL : armR, (r ? _oh.set(x + s * Math.cos(a) * r, y - s * Math.sin(a) * r * .5, z - s * Math.sin(a) * r * .85) : _oh.set(x + s * .16, y, z)).applyMatrix4(M), .4);
}
function holdView() {
  const v = P.veh, S = v.S; cam.pitch = Math.min(cam.pitch, S.look ? .2 : .7); const m = v.top || v.g, [x, y, z] = v.top ? S_DIG : [S.bx || 0, ...S.seat]; (S.look ? camera.position.set(0, ...S.look) : camera.position.set(x, y + 1.11, z - .03)).applyMatrix4(m.matrixWorld); if (S.hv) camera.position.set(x, y + S.hv[0], z + S.hv[1]).applyMatrix4(m.matrixWorld); m.getWorldQuaternion(camera.quaternion).multiply(_oq.setFromEuler(_ce.set(-cam.pitch, cam.yaw - v.yaw, 0))); bot.visible = true; head.visible = false;
}
// ---------------------------------------------------------------- 몸이 드러나는 작은 탈것: 몸체 + 핸들(fork, 좌우로 돈다) + 페달(crank)
const RIDE = {}; { let OLDB; /* 사이드카에 붙는 고전 바이크 */ const DK = '#33364a', SL = '#dfe5ea', TY_ = '#2b2e3d', tyre = (x, r, z, w, h = .5, q = SL) => { cyl(TY_, x, r, z, r, w, r, 16, 'x'); cyl(q, x, r, z, r * h, w + .02, r * h, 10, 'x'); }, ln = (c, a, b, w) => beam(c, V3(...a), V3(...b), w);
  const bar = (x, y, z, w = .035) => { cb(DK, 0, y - w / 2, z, x * 2 - .16, w, w); for (const s of [-1, 1]) cb(TY_, s * x, y - .028, z, .15, .056, .056); }, lamp = (y, z, r = .09) => { cyl(SL, 0, y, z, r + .025, .07, r + .025, 12, 'z'); mesh(new THREE.CylinderGeometry(r, r, .03, 12).rotateX(Math.PI / 2), headMat, 0, y, z + .035); }, side = (y, z) => ln(DK, [.05, y, z], [.13, .02, z - .06], .03);
  const hoop = () => { addGeo(new THREE.TorusGeometry(.27, .028, 5, 18).rotateY(Math.PI / 2), null, TY_); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, y = Math.sin(a) * .26, q = Math.cos(a) * .26; ln(SL, [0, -y, -q], [0, y, q], .012); } cb('#ffb347', 0, .13, 0, .03, .05, .07); };   // 자전거 바퀴 (축이 원점).  살 하나에 단 반사판이 도는 모습을 보여 준다
  RIDE.scooter = { body: c => { tyre(0, .2, -.54, .13); extrude(c, [[-.8, .34], [-.12, .3], [-.12, .52], [-.72, .58]], 'x', -.17, .17); cb(c, 0, .18, .1, .34, .08, .56); cb(DK, 0, .26, .1, .28, .012, .46); extrude(c, [[.3, .2], [.42, .2], [.38, .82], [.27, .82]], 'x', -.2, .2); extrude('#fffdf5', [[.42, .3], [.44, .3], [.4, .74], [.37, .74]], 'x', -.1, .1); extrude(DK, [[-.72, .56], [-.1, .52], [-.12, .6], [-.7, .66]], 'x', -.15, .15); cb('#c0392f', 0, .42, -.79, .18, .08, .04); cyl(SL, -.16, .22, -.6, .04, .3, .04, 8, 'z'); side(.2, -.1); },
    fork: c => { tyre(0, .2, .13, .12); extrude(c, [[-.02, .34], [.3, .34], [.2, .44], [.02, .44]], 'x', -.09, .09); for (const s of [-1, 1]) ln(SL, [s * .08, .2, .13], [s * .06, .8, -.06], .035); cb(c, 0, .78, -.05, .22, .14, .16); lamp(.85, .04); bar(.25, .9, -.12); for (const s of [-1, 1]) { ln(DK, [s * .17, .9, -.11], [s * .24, 1.06, -.06], .018); cb(DK, s * .25, 1.03, -.06, .11, .08, .02); } } };
  OLDB = { body: c => { tyre(0, .3, -.7, .17, .45); for (const s of [-1, 1]) { ln(DK, [s * .12, .3, -.7], [s * .1, .34, -.1], .05); ln(DK, [s * .07, .66, .4], [s * .1, .28, .14], .045); cb(DK, s * .2, .24, -.06, .14, .035, .07); } cb('#8d8a92', 0, .24, .05, .24, .26, .4); for (let i = 0; i < 3; i++) cb(SL, 0, .34 + i * .055, .05, .28, .02, .32); extrude(c, [[-.06, .56], [.38, .5], [.42, .7], [.3, .78], [0, .72]], 'x', -.13, .13); extrude(DK, [[-.62, .62], [-.04, .56], [-.04, .65], [-.6, .72]], 'x', -.13, .13); extrude(c, [[-.98, .74], [-.56, .58], [-.52, .68], [-.96, .84]], 'x', -.09, .09); cb('#c0392f', 0, .74, -.98, .14, .07, .03); for (const s of [-1, 1]) cyl(SL, s * .17, .27, -.5, .05, .56, .04, 9, 'z'); },
    fork: c => { tyre(0, .3, .3, .14, .45); for (const s of [-1, 1]) ln(SL, [s * .1, .3, .3], [s * .08, .86, -.02], .04); extrude(c, [[.1, .6], [.46, .56], [.34, .66], [.12, .66]], 'x', -.08, .08); extrude(c, [[-.02, .72], [.12, .66], [.14, .9], [.02, 1.02]], 'x', -.13, .13); lamp(.79, .13, .085); bar(.27, .92, -.17); } };
  // 더트바이크: 울퉁불퉁한 타이어, 높은 흙받이와 긴 서스펜션, 번호판
  const knob = (y, z, r, w) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .13; ln(TY_, [-w, y + Math.sin(a) * r, z + Math.cos(a) * r], [w, y + Math.sin(a) * r, z + Math.cos(a) * r], .055); } };
  RIDE.moto = { body: c => { tyre(0, .3, -.7, .13, .5); knob(.3, -.7, .29, .075); for (const s of [-1, 1]) { ln(SL, [s * .1, .3, -.7], [s * .09, .4, -.1], .05); ln(DK, [s * .07, .74, .4], [s * .09, .34, .16], .045); cb(DK, s * .19, .33, -.1, .13, .03, .08); } ln('#e8b93c', [0, .42, -.34], [0, .66, -.24], .07);
      cb('#8d8a92', 0, .3, .04, .2, .24, .34); for (let i = 0; i < 3; i++) cb(SL, 0, .44 + i * .05, .06, .24, .02, .26); extrude(SL, [[-.12, .3], [-.06, .26], [.2, .26], [.32, .42], [.28, .44], [.18, .3]], 'x', -.09, .09);
      extrude(c, [[-.02, .6], [.26, .5], [.46, .7], [.3, .84], [-.02, .76]], 'x', -.15, .15); extrude('#fffdf5', [[.08, .64], [.26, .58], [.38, .7], [.28, .77], [.1, .73]], 'x', -.156, .156); extrude(DK, [[-.72, .73], [-.04, .7], [.24, .84], [.22, .88], [-.04, .78], [-.72, .8]], 'x', -.09, .09);
      extrude(c, [[-1.08, .86], [-.7, .68], [-.34, .62], [-.34, .69], [-.7, .74], [-1.06, .9]], 'x', -.085, .085); cb('#c0392f', 0, .84, -1.07, .1, .05, .03); cb('#fffdf5', .12, .5, -.4, .03, .16, .24); cyl(SL, -.14, .6, -.52, .05, .4, .042, 9, 'z'); ln(DK, [-.13, .59, -.32], [-.12, .42, .1], .045); side(.34, -.12); },
    fork: c => { tyre(0, .33, .3, .11, .5); knob(.33, .3, .32, .06); for (const s of [-1, 1]) { ln(SL, [s * .09, .33, .3], [s * .085, .64, .15], .055); ln('#e8b93c', [s * .085, .64, .15], [s * .08, .98, -.02], .042); } extrude(c, [[.02, .8], [.2, .76], [.62, .7], [.64, .73], [.22, .82], [.02, .85]], 'x', -.075, .075);
      extrude('#fffdf5', [[.05, .86], [.13, .86], [.05, 1.05], [.0, 1.05]], 'x', -.11, .11); lamp(.93, .1, .05); bar(.3, 1.04, -.14); cb(c, 0, 1.03, -.14, .17, .075, .075); } };
  // 로드바이크: 온몸을 감싼 카울, 가늘게 찢어진 전조등 두 개, 낮은 핸들과 치켜든 꼬리, 카울과 같은 색 바퀴
  RIDE.rbike = { body: c => { tyre(0, .3, -.7, .2, .62, c); for (const s of [-1, 1]) { extrude(SL, [[-.74, .26], [-.1, .3], [-.1, .42], [-.74, .34]], 'x', s > 0 ? .11 : -.145, s > 0 ? .145 : -.11); cb(DK, s * .18, .3, -.36, .12, .03, .07); }
      cb(DK, 0, .2, .04, .24, .4, .44); extrude(c, [[-.24, .15], [.3, .17], [.44, .36], [.42, .62], [-.04, .6], [-.1, .34]], 'x', -.155, .155); extrude(DK, [[-.02, .3], [.2, .32], [.28, .46], [.04, .46]], 'x', -.162, .162); extrude('#fffdf5', [[-.18, .19], [.28, .21], [.33, .27], [-.14, .245]], 'x', -.161, .161);
      extrude(c, [[.26, .6], [.58, .68], [.9, .71], [.8, .82], [.5, .93], [.28, .84]], 'x', -.14, .14); extrude('#fffdf5', [[.3, .7], [.7, .76], [.6, .82], [.32, .76]], 'x', -.146, .146); extrude(DK, [[.86, .705], [.915, .71], [.82, .81], [.78, .81]], 'x', -.1, .1); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.075, .026, .05).rotateZ(s * .3), headMat, s * .055, .775, .855);
      extrude('#3d4d66', [[.5, .93], [.78, .83], [.46, 1.06], [.42, 1.05]], 'x', -.115, .115); for (const s of [-1, 1]) { ln(DK, [s * .12, .9, .56], [s * .27, 1, .46], .022); cb(c, s * .29, .97, .45, .11, .07, .04); }
      extrude(c, [[-.16, .6], [.27, .62], [.27, .82], [.14, .86], [-.06, .78], [-.16, .68]], 'x', -.125, .125); extrude(DK, [[-.56, .66], [-.14, .58], [-.14, .66], [-.54, .71]], 'x', -.11, .11); extrude(c, [[-1.02, .86], [-.56, .62], [-.5, .7], [-.62, .82], [-1, .91]], 'x', -.085, .085); cb('#e8433b', 0, .85, -1.02, .12, .035, .03); ln(DK, [0, .74, -.86], [0, .56, -.98], .03); cb('#fffdf5', 0, .46, -1, .14, .11, .02);
      cyl(SL, -.17, .3, -.42, .055, .4, .045, 9, 'z'); side(.24, -.2); },
    fork: c => { tyre(0, .3, .3, .15, .62, c); for (const s of [-1, 1]) { ln('#d9a441', [s * .1, .3, .3], [s * .09, .84, -.02], .045); cyl('#aeb6c0', s * .085, .3, .3, .13, .012, .13, 14, 'x'); ln(DK, [s * .08, .84, -.03], [s * .15, .87, -.15], .035); cb(TY_, s * .21, .84, -.17, .15, .055, .056); } extrude(c, [[.04, .5], [.14, .6], [.34, .63], [.5, .55], [.42, .66], [.16, .66]], 'x', -.085, .085); } };
  // 사이드카: 바이크 오른쪽(-x)에 바퀴 하나 달린 옆자리를 붙인다.  속이 빈 통이라 앉은 사람이 보인다
  RIDE.sidecar = { body: c => { at(VS.sidecar.bx, 0, 0, 0, () => OLDB.body(c)); for (const [y, z] of [[.3, .3], [.3, -.42], [.52, -.3]]) ln(DK, [.5, y, z], [.02, y, z], .045); at(VS.sidecar.pax[0], 0, 0, 0, () => {
      for (const s of [-1, 1]) { const x = s > 0 ? .34 : -.38; extrude(c, [[-.62, .2], [.36, .2], [.36, .6], [-.1, .56], [-.62, .66]], 'x', x, x + .04); extrude(SL, [[-.62, .66], [-.1, .56], [.36, .6], [.36, .625], [-.1, .585], [-.62, .685]], 'x', x - .008, x + .048); }
      extrude(c, [[.36, .2], [.7, .22], [1, .36], [1.02, .44], [.86, .53], [.36, .6]], 'x', -.38, .38); extrude('#fffdf5', [[.4, .594], [.86, .53], [1.02, .44], [1.026, .45], [.862, .542], [.4, .606]], 'x', -.07, .07); extrude(c, [[-.8, .3], [-.62, .2], [-.62, .66], [-.76, .62]], 'x', -.38, .38);
      cb(DK, 0, .18, -.13, .68, .05, .98); cb('#8a5a3a', 0, .23, -.24, .64, .1, .42); extrude('#8a5a3a', [[-.6, .3], [-.5, .3], [-.54, .72], [-.62, .72]], 'x', -.3, .3); extrude('#bfe3f2', [[.4, .6], [.42, .6], [.28, .84], [.26, .84]], 'x', -.31, .31);
      cyl(TY_, 0, .46, -.86, .2, .1, .2, 14, 'z'); cyl(SL, 0, .46, -.875, .1, .1, .1, 10, 'z'); cb('#c0392f', -.29, .5, -.785, .08, .07, .03); mesh(new THREE.CylinderGeometry(.06, .06, .04, 10).rotateX(Math.PI / 2), headMat, -.2, .45, 1);
      tyre(-.47, .28, -.12, .12, .45); extrude(c, [[-.46, .42], [-.4, .42], [-.28, .57], [.04, .57], [.16, .42], [.22, .42], [.07, .63], [-.31, .63]], 'x', -.55, -.39); }); },
    fork: c => OLDB.fork(c) };
  RIDE.cycle = { body: c => { const B = [0, .3, -.03], T = [0, .6, -.14], H_ = [0, .62, .34]; ln(c, B, [0, .7, -.18], .04); ln(c, T, H_, .04); ln(c, B, [0, .5, .37], .045); for (const s of [-1, 1]) { ln(c, B, [s * .05, .3, -.5], .025); ln(c, T, [s * .05, .3, -.5], .025); } cb(DK, 0, .68, -.2, .2, .06, .27); cb(DK, 0, .59, -.52, .2, .025, .32); cb('#c0392f', 0, .55, -.69, .09, .05, .03); side(.3, -.2); },
    fork: c => { for (const s of [-1, 1]) ln(c, [s * .05, .3, .14], [s * .04, .64, -.01], .028); ln(c, [0, .6, 0], [0, .9, -.06], .04); bar(.23, .95, -.12, .03); cb('#c98d5a', 0, .66, .17, .32, .03, .24); for (const [x, z, w, d] of [[0, .05, .34, .02], [0, .29, .34, .02], [-.16, .17, .02, .24], [.16, .17, .02, .24]]) cb('#d9a870', x, .67, z, w, .18, d); },
    wheel: hoop, crank: () => { cyl(SL, 0, 0, 0, .06, .02, .06, 10, 'x'); for (const s of [-1, 1]) { cb(DK, s * .06, s > 0 ? 0 : -.1, 0, .02, .1, .03); cb(DK, s * .11, s * .1 - .015, 0, .1, .03, .09); } } };
  RIDE.board = { body: c => { cb(c, 0, .13, 0, .27, .025, .66); cb(DK, 0, .155, 0, .25, .008, .64); for (const s of [-1, 1]) { extrude(c, [[s * .32, .13], [s * .48, .19], [s * .48, .215], [s * .32, .155]], 'x', -.12, .12); cb(SL, 0, .06, s * .24, .16, .07, .05); for (const q of [-1, 1]) cyl('#ffd45e', q * .1, .05, s * .24, .05, .05, .05, 10, 'x'); } } };
  RIDE.kick = { body: c => { tyre(0, .09, -.42, .06); cb(DK, 0, .11, -.02, .19, .05, .7); cb(c, 0, .1, -.02, .21, .03, .72); extrude(c, [[-.54, .18], [-.34, .2], [-.34, .22], [-.52, .21]], 'x', -.04, .04); ln(c, [0, .13, .32], [0, .26, .4], .06); },
    fork: c => { tyre(0, .09, .07, .06); ln(c, [0, .1, .06], [0, .98, -.04], .05); bar(.2, .98, -.04, .035); lamp(.86, .03, .04); } };
  RIDE.atv = { body: c => { for (const s of [-1, 1]) { tyre(s * .42, .27, -.52, .26, .45); tyre(s * .42, .27, .52, .24, .45); extrude(c, [[-.86, .52], [-.2, .52], [-.32, .62], [-.8, .62]], 'x', s > 0 ? .24 : -.56, s > 0 ? .56 : -.24); extrude(c, [[.2, .52], [.88, .5], [.76, .62], [.32, .62]], 'x', s > 0 ? .24 : -.56, s > 0 ? .56 : -.24); cb(DK, s * .32, .26, .06, .22, .05, .42); mesh(new THREE.CylinderGeometry(.075, .075, .05, 12).rotateX(Math.PI / 2), headMat, s * .2, .56, .87); } cb(DK, 0, .26, 0, .4, .28, 1.4); extrude(c, [[.1, .54], [.84, .5], [.78, .68], [.16, .76]], 'x', -.26, .26); extrude(DK, [[-.62, .56], [.12, .56], [.1, .76], [-.58, .8]], 'x', -.17, .17); for (const z of [-.86, -.7, .62, .78]) cb(SL, 0, .72, z, .8, .03, .04); for (const s of [-1, 1]) { cb(SL, s * .38, .72, -.78, .03, .03, .2); cb(SL, s * .38, .72, .7, .03, .03, .2); } cb('#c0392f', 0, .56, -.9, .3, .07, .03); },
    fork: () => { ln(DK, [0, .7, 0], [0, .98, -.1], .06); bar(.27, 1.04, -.1, .045); cb(DK, 0, .98, -.06, .18, .08, .08); } };
}
const rideG = {}; function rideModel(k, c) {   // 종류와 색이 같으면 모양을 공유한다
  const S = VS[k], m0 = matSet; matSet = 'w'; const R = RIDE[k], q = rideG[k + c] ??= Object.keys(R).map(n => { const g = part(() => R[n](c)); return [n, g]; }); matSet = m0;
  const g = new THREE.Group(), o = {}; for (const [n, p] of q) { const e = p.clone(); if (n === 'fork') { e.position.x = S.bx || 0; e.position.z = S.fz; e.rotation.y = .3; } if (n === 'crank') e.position.set(0, .3, -.03); if (n === 'wheel') { e.position.set(0, .3, -.5); const f = p.clone(); f.position.set(0, .3, .14); o.fork.add(f); o.sp = [e, f]; } g.add(e); o[n] = e; } return [g, { fork: o.fork, crank: o.crank, cr: 0, ...(o.sp && { sp: o.sp }) }];
}
function addRide(k, c, x, y, z, yaw) { if (k === 'fbike') { const [g, o] = rideModel('cycle', c); return addVeh('cycle', g, x, y, z, yaw, { ...o, S: VS.fbike, kind: k }); } const [g, o] = rideModel(k, c); return addVeh(k, g, x, y, z, yaw, o); }
// 팔·다리 하나를 목표점까지 뻗는다. t: 목표(세계 좌표), len: 팔다리 길이
function reach3(l, t, len, lo = .6, hi = 1.5) { bot.worldToLocal(t).sub(l.position); const d = t.length() || 1; t.divideScalar(d); l.rotation.z = Math.asin(clamp(t.x, -1, 1)); l.rotation.x = Math.atan2(-t.z, -t.y); l.scale.y = clamp(d / len, lo, hi); }
const softV = (v, m) => m * Math.tanh(v / m);   // 도는 빠르기의 위쪽을 눌러, 30fps에서 거꾸로 도는 것처럼 보이지 않게 한다
function ridePose(v, dt) {
  const S = v.S, sp = Math.abs(v.v), k = 1 - Math.exp(-dt * 8), M4 = v.g.matrixWorld; v.sa = lerp(v.sa || 0, v.sink ? 0 : -(v.st || 0) * lerp(.55, .16, clamp(sp / 14, 0, 1)), k); if (v.fork) v.fork.rotation.y = v.sa;
  const go = !v.sink && Math.abs(v.th) > .12; if (v.crank && go) v.cr += dt * (2 + sp * .85) * Math.sign(v.th); if (v.crank) v.crank.rotation.x = v.cr; if (v.sp) for (const w of v.sp) w.rotation.x = (w.rotation.x + softV(v.v / .3, 12) * dt) % (Math.PI * 2); v.g.updateMatrixWorld();
  if (v.type === 'board') {   // 옆으로 서서 고개만 앞을 본다. 밀 때는 뒷발로 땅을 찬다
    const push = go && v.v > 0 && sp < S.top * .93 && !v.vy; v.pu = push || v.pu % 1 > .05 ? ((v.pu || 0) + dt * 1.15) % 1 : 0; const u = v.pu, f = u > 0 && u < .62 ? Math.sin(u / .62 * Math.PI) : 0; v.tw = lerp(v.tw ?? 1, push ? .55 : 1, 1 - Math.exp(-dt * 5)); if (push && u > .2 && u - dt * 1.15 <= .2) noise(.12, 700, .1, 'bandpass');
    const tk = v.tk = lerp(v.tk || 0, v.vy ? 0 : sm(11, 18, sp), 1 - Math.exp(-dt * 4)), cr = v.vy > 0 ? 0 : .03 + .03 * f + .08 * tk; _oq.setFromAxisAngle(_oy, -1.35 * v.tw); bot.quaternion.copy(v.g.quaternion).multiply(_oq); if (tk > .01) bot.quaternion.multiply(_oq.setFromAxisAngle(_ox, .42 * tk));   // tk 빠르게 내려갈 때 웅크린 정도
    bot.position.set(0, S.seat[0] - cr, S.seat[1]).applyMatrix4(M4); bot.updateMatrixWorld(); head.rotation.y = 1.1 * v.tw;
    reach3(legR, _oh.set(0, S.seat[0], .2).applyMatrix4(M4), .4, .7, 1.2); if (f) _oh.set(-.24, lerp(S.seat[0], .02, Math.min(1, f * 1.6)), lerp(.22, -.55, clamp(u / .62, 0, 1))); else _oh.set(0, S.seat[0], -.2); reach3(legL, _oh.applyMatrix4(M4), .4, .7, 1.35);
    const w = Math.sin(clock * 3) * .08, a = v.vy ? 1.5 : .55 + Math.abs(v.st || 0) * .5; armL.rotation.set(0, 0, a + w); armR.rotation.set(0, 0, -a + w); [armL.rotation.z, armR.rotation.z] = [-a + w, a + w]; return;
  }
  _oq.setFromAxisAngle(_ox, S.tilt * (.7 + .3 * clamp(sp / S.top, 0, 1)) + (v.crank && go ? .05 : 0) + (v.wh || 0) * .5); bot.quaternion.copy(v.g.quaternion).multiply(_oq); bot.position.set(S.bx || 0, S.seat[0] + .4, S.seat[1]).applyMatrix4(M4).sub(_oh.set(0, .4, 0).applyQuaternion(bot.quaternion)); 
  // 킥보드: 속도를 낼 때는 이어서, 달리는 중에는 2~3초에 한 번 왼발로 땅을 찬다.  pu 한 번 차기 진행(0~1), kg 지난번부터 흐른 시간
  let kf = 0; if (v.type === 'kick') { v.kg = (v.kg || 0) + dt; const u0 = v.pu || 0, on = go && v.v > 0 && !v.vy && (sp < S.top * v.th * .8 || v.kg > 1.6); if (u0 > 0 || on) { v.pu = u0 + dt * 1.2; if (v.pu >= 1) { v.pu = 0; v.kg = 0; } if (u0 <= .2 && v.pu > .2) noise(.12, 700, .1, 'bandpass'); } kf = v.pu > 0 && v.pu < .66 ? Math.sin(v.pu / .66 * Math.PI) : 0; bot.position.y -= .035 * kf; }
  bot.updateMatrixWorld();
  for (const s of [-1, 1]) {   // 왼쪽(-x) 팔다리가 L
    reach3(s < 0 ? armL : armR, _oh.set(s * S.grip[0], S.grip[1], S.grip[2]).applyMatrix4(v.fork.matrixWorld), .4);
    if (v.crank) _oh.set(s * .11, .3 + s * .1 * Math.cos(v.cr) + .03, -.03 + s * .1 * Math.sin(v.cr)); else if (S.foot) _oh.set((S.bx || 0) + s * S.foot[0], S.foot[1], S.foot[2]); else if (kf && s < 0) _oh.set(-.06 - .13 * Math.min(1, kf * 2), lerp(S.seat[0], .02, Math.min(1, kf * 1.6)), S.seat[1] + lerp(.3, -.5, v.pu / .66)); else _oh.set(s * .06, S.seat[0], S.seat[1] + (s < 0 ? .13 : -.1)); reach3(s < 0 ? legL : legR, _oh.applyMatrix4(M4), .4, .55, 1.3);
  }
}
// ---------------------------------------------------------------- 타기 / 내리기
let vehTip = 0, cartTip = 0;   // 두고 가면 어떻게 되는지는 처음 한 번만 알린다
function enterVeh(v) {
  if (v.sink) return say('물에 잠겨서 움직이지 않아요' + (v.npc ? '' : ' · 멀리 가면 원래 자리로 돌아가요')); if (v.flat > .45) return v.cube && say('고철 덩어리라서 탈 수 없어요' + (v.npc ? '' : ' · 멀리 가면 새 차가 원래 자리에 돌아와요')); if (v.tp) return rightUp(v); if (v.hp === 0) return say(v.jb ? '고장 난 차예요 · 고치거나 렉카로 끌어야 해요' : brokeTxt(v) || '고장 나서 움직이지 않아요' + (v.npc ? '' : ' · 멀리 가면 고쳐져서 원래 자리로 돌아가요'));
  if (!rideOk(v)) return; if (v.hk) hkTake(v); v.k = null; v.fell = v.fa = v.wh = v.whD = 0; if (v.npc) v.used = 1; P.veh = v; P.kart = true; v.out = v.on = true; v.st = v.th = 0; v.space.cols = []; v.v = v.vy = 0; v.vel.set(0, 0, 0); v.land = false; P.pos.copy(v.pos); P.vis = v.pos.y; P.yaw = v.yaw; P.ground = true; P.vy = P.speed = 0; P.swim = false; cam.cut = cam.fpv = false; look = 0; if (!v.S.air) cam.yaw = v.yaw + Math.PI;
  if (v.S.air) { v.t = Math.hypot(v.pos.x - v.home.x, v.pos.z - v.home.z) < 2 ? 0 : -1; noise(1.2, 700, .2); } else if (v.S.ride && !v.fork || v.crank) beep(620, .1, 'sine', .07, 0, 880); else [130, 165, 196].forEach((f, i) => beep(f * (v.S.ride ? 1.5 : 1), .16, 'sawtooth', .04, i * .1));
  v.rmp = null; if (v.S.air && !v.S.heli && v.t >= 0) say('섬 한 바퀴 자동 비행');   // 조작법은 PC에서만 화면 아래에 띄운다 (drvTip)
}
function horn(v) { if (v.tp) return rightUp(v); if (v.act) return v.act(v); if (v.whOn) return; if (v.type === 'board') { if (!v.vy && !v.sink && !v.rmp) { v.vy = 5.2; v.hopT = clock + 1.1; noise(.08, 900, .2); } return; } if (v.type === 'cycle' || v.type === 'kick') { for (const w of [0, .16]) for (const f of [2093, 2637]) beep(f, .3, 'sine', .045, w); return; } if (v.S.siren) { for (let i = 0; i < 6; i++) beep(i % 2 ? 620 : 900, .32, 'sine', .07, i * .32, i % 2 ? 900 : 620); return; } const f = v.S.boat ? [196, 247] : v.type === 'tractor' ? [262, 330] : [415, 523]; for (const w of v.S.boat ? [0] : [0, .22]) for (const q of f) beep(q, v.S.boat ? .6 : .15, 'sawtooth', .06, w); }
function park(v) { v.rmp = v.jl = null; if (v.arm) mechFree(v); v.k = null; v.wh = 0; v.whOn = false; if (v.S.lite) fenceHop(v, 1); v.pos.copy(P.pos); v.space.cols = v.cols; v.v = v.vy = 0; v.t = -1; v.land = v.on = false; P.veh = null; P.kart = false; P.speed = 0; vsync(v); pose(v); }
// 내리기 단추: 달리는 중이면 브레이크를 밟아 멈춘 다음에 내린다.  P.off = { v 탄 것(카트는 K), t 이때까지 못 멈추면 그만둔다 }.  이야기나 임무가 내리게 할 때는 exitVeh를 바로 쓴다
const offMv = (v, e) => v === K ? P.speed > e || !P.ground && !P.dip && !K.tp : Math.abs(v.v) > e || !!v.vy || !!v.k && Math.hypot(v.k.x, v.k.z) > 1.2 || v.S.hover && !!v.hv && Math.hypot(v.hv.x, v.hv.z) > 1.2;
function getOff() {
  if (P.off) return; const v = P.veh || K; if (v !== K && (v.S.air || v.sink || v.arm?.s) || !offMv(v, .9)) return v === K ? leaveKart() : exitVeh(); P.off = { v, t: clock + 8 };
}
function offStep() {
  const { v, t } = P.off; if (clock > t || (v === K ? !P.kart || P.veh : P.veh !== v || v.sink)) { P.off = null; return; } if (offMv(v, .35)) return; P.off = null; v === K ? leaveKart() : exitVeh();
}
function exitVeh() {
  const v = P.veh, S = v.S; if (v.arm?.s && !v.sink) return mechDown(v); if ((v.vy || v.rmp && !v.rmp.up || v.tp && !v.tp.r) && !S.air && !S.boat && !v.sink) return; if (S.air && !v.done && v.pos.y - airFloor(v.pos) > .5) { v.t = -1; v.land = !v.land; say(v.land ? '착륙합니다…' : '착륙 취소'); return; } v.done = false; park(v); gather(v.pos, 6);
  // 마른 땅이나 부두를 먼저 찾고, 없으면 물로 내린다
  const q = V3(), Y = v.sink ? Math.max(v.pos.y, waterY(v.pos.x, v.pos.z)) : v.pos.y; let ok = null; for (const wet of [0, 1]) for (const r of [S.hw + .5, S.hw + 1.1, S.hl + .6, S.hl + 1.4]) for (let i = 0; i < 12 && !ok; i++) { const a = v.yaw + Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6; q.set(v.pos.x + Math.sin(a) * r, 0, v.pos.z + Math.cos(a) * r); const f = floorAt(q, .16, Y + (S.boat ? 1.9 : .6)), w = waterY(q.x, q.z); if (labIn(q.x, q.z) !== labIn(v.pos.x, v.pos.z) || !wet && f < w - .3 || !S.boat && Math.abs(f - Y) > 1.3 || floorCol && v.cols.includes(floorCol)) continue; const o = q.clone(); o.y = f; pushOut(o, P.r, f, f + P.H, .42); if (Math.hypot(o.x - q.x, o.z - q.z) < .04) { q.y = f; ok = q.clone(); } }
  if (!ok) { ok = v.pos.clone(); ok.y = v.sink ? Math.max(ok.y + S.h, ground(ok.x, ok.z)) : ok.y + S.h; } P.pos.copy(ok); P.vis = ok.y; P.vy = 0; P.ground = true; P.yaw = Math.atan2(v.pos.x - ok.x, v.pos.z - ok.z); beep(200, .2, 'sawtooth', .04, 0, 90); const tip = v.sink ? jo(S.n, '이', '가') + ' 물에 잠겼어요' + (v.npc ? '' : ' · 멀리 가면 원래 자리로 돌아가요') : v.npc || v.pool || vehTip++ ? '' : '멀리 가면 ' + jo(S.n, '은', '는') + (!v.mine ? ' 원래 자리로 돌아가요' : isP(v.rec || {}) ? ' 저절로 접어서 챙겨요' : ' 집으로 돌아가요'); if (tip) { say(tip); msgT = 2.6; }
}
const airFloor = p => Math.max(floorAt(p, .9, p.y + .6), waterY(p.x, p.z), TY(p.x, p.z));

// 물에 빠진 차: 앞쪽부터 기울며 천천히 바닥까지 가라앉는다.  v.sink 빠진 뒤 지난 시간, p 위치(운전 중이면 P.pos)
function sinkStep(v, p, dt) {
  { const x = TY(p.x - 2, p.z) - TY(p.x + 2, p.z), z = TY(p.x, p.z - 2) - TY(p.x, p.z + 2), l = Math.hypot(x, z), c = waterY(p.x, p.z) - TY(p.x, p.z); if (l > .05 && v.sink < 14 && c < v.S.h + .6) { const q = .8 * Math.min(1, v.sink / 2) * dt / l; p.x += x * q; p.z += z * q; } }   // 얕으면 물밑 비탈을 따라 깊은 쪽으로 미끄러진다
  const t = v.sink += dt, S = v.S, bed = TY(p.x, p.z), w = waterY(p.x, p.z), k = 1 - Math.exp(-dt * 1.6); p.y = Math.max(bed, p.y - (.1 + Math.min(.45, t * .11)) * dt); let pi = .24 * Math.min(1, t / 3), ro = Math.sin(t * 1.4) * .05;
  if (p.y < bed + .25) { const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), a = S.hl * .7, b = S.hw; pi = Math.atan2(TY(p.x - fx * a, p.z - fz * a) - TY(p.x + fx * a, p.z + fz * a), a * 2); ro = Math.atan2(TY(p.x + fz * b, p.z - fx * b) - TY(p.x - fz * b, p.z + fx * b), b * 2); }
  v.pitch = lerp(v.pitch, clamp(pi, -.6, .6), k); v.roll = lerp(v.roll, clamp(ro, -.5, .5), k); if (p.y > bed && w - p.y < S.h + 1.5 && Math.random() < dt * 5) beep(170 + Math.random() * 160, .1, 'sine', .05, 0, 420 + Math.random() * 200);
}
// 나룻배: 로봇은 뱃머리를 등지고 앉아 노를 당긴다.  v.ph2 노 젓는 위상(0 물에 넣기 → π 다 당김 → 물 밖으로 되돌리기), 손은 노 손잡이를 따라간다
const OAR = { x: .72, y: .62, z: -.32, in: .5 }, _oh = V3(), _oq = new THREE.Quaternion(), _ox = V3(1, 0, 0), _oy = V3(0, 1, 0);
function setOars(v, amp, st = 0) { const f = v.ph2 || 0, s = Math.sin(f), dip = lerp(.17, .22 + .2 * sm(-.25, .45, s), amp); v.oars.forEach((o, i) => { const k = i ? -1 : 1, a = -.55 * Math.cos(f) * amp * clamp(1 + k * st * .6, .3, 1); o.rotation.set(0, i ? Math.PI - a : a, -dip, 'YZX'); }); }
function rowPose(v, dt) {
  const on = Math.abs(v.th) > .12 || Math.abs(v.st) > .12, dir = v.th < 0 ? -1 : 1, f0 = v.ph2 || 0; v.amp = lerp(v.amp || 0, on ? 1 : 0, 1 - Math.exp(-dt * 4)); if (on || v.amp > .3) v.ph2 = f0 + dir * dt * (2.6 + P.speed * .28) * (Math.sin(f0) > 0 ? .9 : 1.25); if (on && Math.floor(v.ph2 / Math.PI / 2) !== Math.floor(f0 / Math.PI / 2)) noise(.4, 700, .12, 'bandpass');
  setOars(v, v.amp, v.st); const c = Math.cos(v.ph2 || 0), lean = .04 + .24 * c * v.amp;
  _oq.setFromAxisAngle(_oy, Math.PI); bot.quaternion.copy(v.g.quaternion).multiply(_oq); _oq.setFromAxisAngle(_ox, lean); bot.quaternion.multiply(_oq); bot.position.set(0, v.S.seat[0] + .4, v.S.seat[1]).applyMatrix4(v.g.matrixWorld).sub(_oh.set(0, .4, 0).applyQuaternion(bot.quaternion)); legL.rotation.x = legR.rotation.x = -1.5 - lean; bot.updateMatrixWorld(); v.g.updateMatrixWorld();
  v.oars.forEach((o, i) => { const arm = i ? armR : armL; _oh.set(-OAR.in, 0, 0).applyMatrix4(o.matrixWorld); bot.worldToLocal(_oh).sub(arm.position); const l = _oh.length(); _oh.divideScalar(l); arm.rotation.z = Math.asin(clamp(_oh.x, -1, 1)); arm.rotation.x = Math.atan2(-_oh.z, -_oh.y); arm.scale.y = clamp(l / .36, .6, 1.5); });
}
// ---------------------------------------------------------------- 운전 (dt마다)
function driveVeh(dt, ix, iz) {
  const v = P.veh, S = v.S; if (HNG.c) { if (!P.off) return hangDrive(v, dt, ix); hangOff(); } gather(P.pos, 5); if (v.rmp) QS = QS.filter(t => t.s !== v.rmp.sp); if (S.air) return flyVeh(v, dt, ix, iz);
  const off = P.off?.v === v, ni = v.ni > clock && !off, dn = rolled(v), th = !off && !v.sink && v.hp !== 0 && !dn ? ni ? 1 : Math.abs(iz) > .12 ? -iz : 0 : 0, T = trac(S, Math.abs(v.v) > .4 ? Math.sign(v.v) : Math.sign(th) || 1, S.boat || v.sink || v.vy || v.ow, th, dt), st = !v.sink && !dn && Math.abs(ix) > .12 ? ix * (v.wh > .2 ? .55 : 1) : 0, goal = (th > 0 ? th * S.top * (P.boost > clock ? 1.3 : 1) * (ni ? 1.6 : 1) * (v.slow || 1) * (BG.tired && !v.npc ? .7 : 1) : th * S.rev * FAST) * T.m, brake = th * v.v < 0 ? 3.2 : 1, v0 = v.v; v.v = lerp(v.v, goal, 1 - Math.exp(-dt * (dn ? 1.7 : T.m === 0 ? 3.5 : th && Math.abs(v.v) > Math.abs(goal) ? Math.max(1.6, S.acc * brake) : th ? S.acc * brake * (ni ? 1.9 : 1) : S.boat ? .7 : v.sink ? .3 + .2 * Math.abs(v.v) : 1.1))); if (S.grav && !off && !v.sink && !dn && v.hp !== 0) v.v = rollG(v, v0, v.v, th, st, dt); v.th = th; v.st = st; if (off) { v.v = Math.sign(v.v) * Math.max(0, Math.abs(v.v) - (S.boat ? 2 : 4) * dt); if (v.hv) { const q = Math.exp(-dt * 2.5); v.hv.x *= q; v.hv.z *= q; } } if (!th && Math.abs(v.v) < .15) v.v = 0;
  const yr = S.mech ? S.w * (v.v < -.4 ? -1 : 1) : Math.min(Math.abs(v.v) / S.minR, S.w, S.gl ? S.gl / Math.max(1, Math.abs(v.v)) : 9) * Math.sign(v.v) + (S.boat && th >= 0 ? .22 : 0); P.yaw -= st * yr * dt; if (cam.fpv && (S.shut || S.cbn || S.hold)) cam.yaw -= st * yr * dt;
  // 차고 셔터는 차가 다가가면 저절로 열린다
  if (!S.boat && cur >= 0 && th) { const s = items.find(t => t.own?.on && /셔터$/.test(t.id)); if (s && !(v.gateT > clock) && Math.hypot(s.pos.x - P.pos.x, s.pos.z - P.pos.z) < 7) { s.act(); v.gateT = clock + 3; } }
  if (!S.boat && !v.sink) { const e = smash(S, P.pos.x, P.pos.y, P.pos.z, P.yaw, Math.sin(P.yaw) * v.v, Math.cos(P.yaw) * v.v, dt); if (e) { v.v *= 1 - Math.min(.1, e * .03); if (opt.shake) FX.a = Math.max(FX.a, .14); } }
  if (S.hover) hovDrift(v, T, dt); if (S.lite) fenceHop(v); const K0 = v.k; if (K0) { P.yaw += K0.w * dt; if (cam.fpv && (S.shut || S.cbn || S.hold)) cam.yaw += K0.w * dt; } const n = Math.max(1, Math.ceil((Math.abs(v.v) + (K0 ? Math.hypot(K0.x, K0.z) : 0)) * dt / .15)), q = V3();
  for (let i = 0; i < n; i++) {
    const ox = P.pos.x, oz = P.pos.z, oy = P.pos.y, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), d = v.v * dt / n; P.pos.x += fx * d + T.sx * dt / n; P.pos.z += fz * d + T.sz * dt / n; if (S.hover) { P.pos.x += T.hx * dt / n; P.pos.z += T.hz * dt / n; } if (v.k) { P.pos.x += v.k.x * dt / n; P.pos.z += v.k.z * dt / n; } let bad = Math.hypot(P.pos.x, P.pos.z) > 1230;
    for (const o of [S.off, -S.off]) { q.set(P.pos.x + fx * o, 0, P.pos.z + fz * o); const x = q.x, z = q.z, hit = pushOut(q, S.r, oy + (S.boat ? .3 : 0), oy + S.h, S.boat ? 0 : .28); if (hit) { if (hit.sp && rampUp(v, S, hit.sp)) continue; P.pos.x += q.x - x; P.pos.z += q.z - z; if (hit.sp && S.ram && !v.sink) ramCar(v, S, hit.sp, hit); if (hit.sp && !S.boat && !v.sink && crash(meBody(), bodyOf(hit.sp), hit, q.x - hit.x * S.r, q.z - hit.z * S.r)) continue; const c = (hit.x * fx + hit.z * fz) * Math.sign(v.v); if (c < -.35) { if (hit.sp?.gate && ramGate(v, S, Math.abs(v.v * c))) { v.v *= .7; continue; } bumpX(v, S, hit, q.x - hit.x * S.r, q.z - hit.z * S.r, Math.abs(v.v * c)); v.v *= 1 + c * .8; } } } if (S.lite) fenceHit(v, S, fx, fz);
    if (S.boat) { const w = waterY(P.pos.x, P.pos.z); for (const o of [S.hl * .8, 0, -S.hl * .8]) { const x = P.pos.x + fx * o, z = P.pos.z + fz * o; if (TY(x, z) > waterY(x, z) - .5) bad = true; } if (Math.abs(w - oy) > .5) bad = true; if (!bad) P.pos.y = w; }
    else if (v.sink) bad = TY(P.pos.x, P.pos.z) > oy + .4;
    else if (v.rmp && rampStep(v, S, dt / n));
    else { const f = S.hover ? hovF(P.pos, oy + .32) : floorAt(P.pos, .3, oy + .32), dd = Math.hypot(P.pos.x - ox, P.pos.z - oz); if (!floorCol && f - oy > dd * 1.1 + .06 || f > oy + .33) bad = true; else if (f >= oy - .3 && v.vy <= 0) { P.pos.y = f; if (v.vy < -5) v.slam = v.vy; v.vy = 0; v.lift = floorCol?.jump ? Math.max(0, (f - oy) / (dt / n)) : 0; if (v.fly) landed(v); }
      else { if (v.lift > 1.2) { v.vy = v.jpv > clock ? Math.max(v.lift, 5.4) : v.lift; v.fly = { x: ox, z: oz, t: clock }; noise(.25, 500, .16); } v.lift = 0; v.vy -= 13 * dt / n; P.pos.y = Math.max(f, oy + v.vy * dt / n); if (P.pos.y === f) { if (v.vy < -5) { v.slam = v.vy; v.hard = !v.fly && v.vy < -8; } v.vy = 0; if (v.fly) landed(v); } }
      if (!bad && !S.hover && !floorCol && P.pos.y === f && f - TY(P.pos.x, P.pos.z) > .02) { v.sink = .001; v.vy = 0; noise(.7, 800, .3); say(jo(S.n, '이', '가') + ' 물에 빠졌어요!'); msgT = 2.6; } }
    if (bad) { P.pos.set(ox, oy, oz); const g = Math.sign(v.v) || 1, a = Math.abs(v.v); if (a > 3) bumpX(v, S, { x: -fx * g, z: -fz * g }, ox + fx * S.hl * g, oz + fz * S.hl * g, a); if (a > 6) tipHit(v, S, (st || Math.random() - .5) * a * .7 * lowK(.5) * TK.wall); v.v *= -.15; if (v.hv) { v.hv.x *= -.2; v.hv.z *= -.2; } if (v.k) { v.k.x *= -.3; v.k.z *= -.3; } break; }
  }
  if (S.whl) wheelie(v, S, dt); if (!S.boat && !S.hover && !S.mech) joltStep(v, S, v.v, dt, v.sink || v.vy || v.fly || v.rmp || v.tp ? 0 : joltK(v));
  skid(v, P.pos.x, P.pos.y, P.pos.z, P.yaw, S, !S.boat && !S.mech && !S.hover && !v.sink && !v.vy && !v.tp && (v.k && Math.hypot(v.k.x, v.k.z) > 1.6 || (off || th * v.v < 0) && Math.abs(v.v) > 5 || S.gl && Math.abs(st) > .8 && Math.abs(v.v) * S.w > S.gl * 1.3)); if (v.k) drag(v, dt);
  P.speed = Math.abs(v.v); if (!ptr.size && (P.speed > .5 || S.mech && st) && v.v > -.5) { const e = ((P.yaw + Math.PI - cam.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; cam.yaw += e * (1 - Math.exp(-dt * 2.6)); }
  if (v.sink) { v.yaw = P.yaw; sinkStep(v, P.pos, dt); if (P.pos.y + S.seat[0] + .7 < waterY(P.pos.x, P.pos.z)) exitVeh(); return; }
  // 기울기
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); floorAt(P.pos, .3, P.pos.y + .32); let pi = 0, ro = 0; if (S.boat) { pi = -.06 * clamp(v.v / S.top, 0, 1) + Math.sin(clock * 1.3) * .015; ro = Math.sin(clock * 1.7) * .02 + st * .1 * clamp(v.v / S.top, 0, 1); } else if ((!floorCol || floorCol.arc) && !v.vy) { const a = S.hl * .7, b = S.hw, h = floorCol?.arc || (S.hover ? hovY : TY); pi = Math.atan2(h(P.pos.x - fx * a, P.pos.z - fz * a) - h(P.pos.x + fx * a, P.pos.z + fz * a), a * 2); ro = Math.atan2(h(P.pos.x + fz * b, P.pos.z - fx * b) - h(P.pos.x - fz * b, P.pos.z + fx * b), b * 2); }
  if (!S.boat) {   // 전복: 옆 비탈, 급회전, 비탈에 떨어지기
    const sl = v.slam || 0, air = !!v.vy; if (sl) { v.slam = 0; if (v.hard) { v.hard = false; boom(-sl / 19, P.pos.x, P.pos.y + .3, P.pos.z, true, paintOf(v)); hurt(v, S, -sl * .7); } if (Math.abs(ro) > .28) tipPush(v, S, Math.sign(ro) * Math.min(4, -sl * Math.abs(ro) * .55 * TK.slam)); }
    tipStep(v, S, ro, clamp(-v.v * st * yr * .28, -6, 6), dt, true, air); if (dn && Math.abs(v.v) > 3 && Math.random() < dt * 25) sparks(2, P.pos.x, P.pos.y + .1, P.pos.z, 0, 0);
  }
  const k = 1 - Math.exp(-dt * 9); if (S.lean) ro += st * (S.lean + (S.grav ? .22 * sm(9, 20, v.v) : 0)) * clamp(v.v / 8, 0, 1); if (v.fly) pi = -Math.atan2(v.vy, Math.abs(v.v) + 4) * .8 * Math.sign(v.v || 1); else if (v.rmp) pi = -.5; if (S.boat || !v.vy || v.fly) v.pitch = lerp(v.pitch, clamp(pi, -.6, .6), k); v.roll = lerp(v.roll, clamp(ro, -.5, .5), k); v.yaw = P.yaw;
}
// 윌리: 달리면서 버튼을 누르고 있으면 앞바퀴를 든다.  wh 든 각, whD 앞바퀴를 들었던가, whOn 할 수 있는 빠르기인가
function wheelie(v, S, dt) {
  v.whOn = !v.sink && !v.tp && v.hp !== 0 && v.v > (v.whOn ? 2.5 : 4); const on = v.whOn && keys.Space, a = v.wh || 0; v.wh = lerp(a, on ? S.whl[2] * (v.rmp && !v.rmp.up ? .45 : 1) + Math.sin(clock * 5.3) * .05 : 0, 1 - Math.exp(-dt * (on ? 4.5 : 9))); if (v.wh < .004) v.wh = 0;
  if (on && a < .02) { noise(.3, 500, .1); if (v.type !== 'cycle') beep(140, .4, 'sawtooth', .04, 0, 260); } if (v.wh > .25) v.whD = 1; else if (!on && v.whD && v.wh < .1) { v.whD = 0; noise(.1, 260, .2); }
}
// 앞이나 뒤가 낮은 차를 타고 넘기: 앞바퀴를 든 이륜차나 막 뛰어오른 보드가 마주 부딪히면 보닛과 앞유리를, 뒤에서 따라잡으면 트렁크와 뒷유리를 비탈 삼아 올라가 지붕에서 날아오른다
// v.rmp = { d 1 앞에서 / -1 뒤에서 (z는 그쪽 끝으로 잰다), tc 달리는 주민 차, o 차, sp 그 차의 충돌 공간, z0·y0 닿은 곳, z1 날아오르는 곳(차 기준 z), up 날아올랐다 }
const cabEnd = (S, d) => d > 0 ? S.cab[2] : -S.cab[1], lowF = (S, d) => !S.boat && !!S.cab && S.cab[0] < 1.05 && S.hl - cabEnd(S, d) > (d > 0 ? .6 : .55) && S.hl < 2.5;
const rampZ = r => { const o = r.o, p = o.pos || o, s = Math.sin(o.yaw), c = Math.cos(o.yaw), x = P.pos.x - p.x, z = P.pos.z - p.z; return [x * c - z * s, (x * s + z * c) * r.d, p.y]; };
function rampUp(v, S, sp) {
  const bd = v.type === 'board'; if (v.rmp || v.sink || v.tp || !(bd ? v.hopT > clock : S.whl && v.wh > .3) || v.v < (bd ? 1.2 : 3.5)) return false; const b = bodyOf(sp), o = b?.o, Q = o && (b.tc ? ncar(b.S).S : b.S); if (!o || !Q.cab || o.tp || o.flat > .1) return false; const cy = Math.cos(P.yaw - b.yaw), d = cy > 0 ? -1 : 1; if (Math.abs(cy) < .7 || !lowF(Q, d)) return false;
  const r = { o, sp, S: Q, y0: P.pos.y, d, tc: b.tc }, [x, z] = rampZ(r), E = cabEnd(Q, d); if (z < E - .2 || Math.abs(x) > Q.hw + .15) return false; r.z0 = z; r.z1 = Math.min(E - .35, z - .9); v.rmp = r; v.vy = 0; v.fly = null; QS = QS.filter(t => t.s !== sp);
  boom(.3, P.pos.x, P.pos.y + .4, P.pos.z, true, paintOf(o)); dent(o, Q, 0, 0, 0, 0, .07, true); o.sh = { t: clock, p: .1, r: 0 }; if (b.tc) { if (d > 0) { o.hit ??= { x: 0, z: 0, a: 0 }; o.hit.st = 1.6; } } else if (o !== K) o.out = true; return true;
}
function rampStep(v, S, h) {   // 올라가는 동안의 높이를 맡는다.  날아오른 뒤에는 false
  const r = v.rmp, [x, z, y] = rampZ(r), ov = r.d < 0 && r.tc ? r.o.v : 0; if (r.up) { if (Math.abs(x) > r.S.hw + .8 || Math.abs(z) > r.S.hl + 1) v.rmp = null; return false; }
  const u = clamp((r.z0 - z) / (r.z0 - r.z1), 0, 1), y1 = Math.max(P.pos.y, r.y0 + (y + r.S.h + .03 - r.y0) * u ** 1.1), bd = v.type === 'board'; if (r.d < 0) v.v = Math.max(v.v, ov + 3); r.rt = lerp(r.rt || 0, (y1 - P.pos.y) / h, .3); P.pos.y = y1; v.lift = 0;
  if (u >= 1 || v.v < (bd ? .8 : 1.5) || Math.abs(x) > r.S.hw + .5 || z > r.z0 + .3) { r.up = 1; v.v = Math.max(v.v, ov + (r.d < 0 ? 5 : 4.5)); v.vy = bd ? clamp(r.rt, 6.8, 8) : clamp(r.rt, r.d < 0 ? 6 : 5, 8); if (r.d < 0 && r.tc) { r.o.hit ??= { x: 0, z: 0, a: 0 }; r.o.hit.st = 1.2; } v.fly = { x: P.pos.x, z: P.pos.z, t: clock }; noise(.25, 500, .16); beep(300, .25, 'square', .03, 0, 760); } return true;
}
// 점프대에서 날았다 내려앉을 때.  o: 탈것 또는 P(카트)
function landed(o) { const f = o.fly, d = Math.hypot(P.pos.x - f.x, P.pos.z - f.z), t = clock - f.t; o.fly = null; if (t < .35) return; noise(.22, 240, .3); if (d < 9) return; [523, 659, 784].forEach((q, i) => beep(q, .12, 'triangle', .07, i * .07)); }
// ---------------------------------------------------------------- 땅: 험로에서는 느려지고, 등판각보다 가파르면 오르지 못하고 미끄러져 내려온다.  길 위에서는 어떤 차든 오른다
const TR = { m: 1, sx: 0, sz: 0, hard: true };   // m 속도 비율, (sx, sz) 미끄러지는 속도
const hardG = (x, z) => roadGap(x, z) < .8 || raceBase(x, z) || funAt(x, z) || PADS.some(p => Math.hypot(p.x - x, p.z - z) < p.r) || onJump(x, z, -45, 25, 6) || !!shopAt(x, z, 1) || !!lotAt(x, z, 1);
// 스케이트보드: 비탈의 중력에서 구름저항과 공기저항을 뺀 만큼 빨라지고 느려진다.  v0 바로 전 빠르기, v1 발로 밀었을 때의 빠르기
function rollG(v, v0, v1, th, st, dt) {
  if (v0 < .3) return v1; if (th < 0) return Math.max(0, v0 - 7 * dt); if (v.vy) return Math.max(v0 - .0035 * v0 * v0 * dt, th ? v1 : 0);
  let g = 0; floorAt(P.pos, .3, P.pos.y + .32); const h = floorCol ? floorCol.arc : TY; if (h && !v.rmp) { const s = Math.sin(P.yaw) * .6, c = Math.cos(P.yaw) * .6, k = (h(P.pos.x - s, P.pos.z - c) - h(P.pos.x + s, P.pos.z + c)) / 1.2; g = 9.8 * k / Math.sqrt(1 + k * k); }
  if (TR.hard && g > 0) g *= 2;   // 섬의 도로는 비탈이 완만해서(3~4도) 내리막 힘을 키운다
  const v2 = v0 + (g - (TR.hard ? .15 + .0035 * v0 * v0 : 1.2 + .03 * v0 + .0055 * v0 * v0) - Math.abs(st) * v0 * .05) * dt; return Math.max(0, v2, th ? v1 : 0);
}
function trac(S, dir, off, th, dt) {
  let m = 1, wx = 0, wz = 0; TR.hard = true; if (!off && S.climb) {
    const x = P.pos.x, z = P.pos.z; floorAt(P.pos, .3, P.pos.y + .32); if (!floorCol) {
      const hard = TR.hard = hardG(x, z), L = hard ? Math.max(S.climb, .42) : S.climb, gx = (TY(x + 1.2, z) - TY(x - 1.2, z)) / 2.4, gz = (TY(x, z + 1.2) - TY(x, z - 1.2)) / 2.4, G = Math.hypot(gx, gz), g = (gx * Math.sin(P.yaw) + gz * Math.cos(P.yaw)) * dir;
      m = (hard ? 1 : S.dirt) * lerp(1, .4, clamp((g / L - .35) / .65, 0, 1)); if (g > L) m = 0;
      if (!hard && (g > L || G > L * 1.35 && g > -.5 * G)) { const v = Math.min(7, 1.5 + (G - L) * 9) / G; wx = -gx * v; wz = -gz * v; }   // 비스듬히 타고 오르는 것도 막는다
    } }
  const k = 1 - Math.exp(-dt * 5); TR.m = m; TR.sx = lerp(TR.sx, wx, k); TR.sz = lerp(TR.sz, wz, k); if (!wx && !wz && Math.abs(TR.sx) + Math.abs(TR.sz) < .05) TR.sx = TR.sz = 0; return TR;
}
// ---------------------------------------------------------------- 내구도: 타고 있는 차가 부딪히면 hp(1~0)가 준다.  카트는 K에 적는다.  dv: 잃은 속도
let smO = null; const NOENG = new Set(['cycle', 'board', 'kick']);
const toughOf = o => (o === K ? KS : o.S).tough * (o === K || o.mine || VG?.on && !o.npc && (o.type === 'monster' ? GATE.monster.own() : recOf(o)) ? 2 : 1) * (arRam(o) ? 3 : 1);   // 내 탈것은 두 배로 튼튼하다.  도주 차량을 쫓는 차도 잘 버틴다
function hurt(o, S, dv) {
  if (!S.tough || dv < 2.5 || o.hurtT > clock || o.hp === 0) return; o.hurtT = clock + .3; crashMe(S, dv); o.hp = Math.max(0, (o.hp ?? 1) - (dv - 1.5) * .022 / toughOf(o)); if (o.hp < .03) o.hp = 0; if (!NOENG.has(o.type)) smO = o;
  if (o.hp === 0) { say(brokeTxt(o) || (o === K ? '카트가 고장 났어요 · 내려서 멀리 가면 집으로 돌아가요' : jo(S.n, '이', '가') + ' 고장 났어요 · 내려서 다른 차를 타세요')); msgT = 4; noise(.5, 220, .3); beep(220, .7, 'sawtooth', .05, .1, 45); }
}
// 연기: 마지막으로 상한 차의 엔진에서만.  덩어리 16개를 돌려 쓰고, 연기가 없으면 그리지 않는다
const SM = [...Array(16)].map(() => ({ t: 0 })), smIM = (() => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), basic({ color: '#ffffff', transparent: true, opacity: .34, depthWrite: false }, false), 16); im.frustumCulled = false; im.visible = false; for (let i = 0; i < 16; i++) im.setColorAt(i, white); scene.add(im); return im; })(); let smI = 0, smT = 0, smOn = false;
const ENG = { digger: [0, 2, -1.4], roller: [0, 1.4, -1.6], lift: [0, 1.1, -1.1], dozer: [.3, 2.3, .9], tractor: [.42, 2.1, .9] };
function updSmoke(dt) {
  const o = smO, hp = o ? o.hp ?? 1 : 1; if (hp >= .6 || o.sink) smO = hp >= .6 ? null : o; else if ((smT -= dt) <= 0) {
    const kt = o === K, g = kt ? kartG : o.g, S = o.S; smT = hp === 0 ? .13 : hp < .3 ? .16 : .26;
    if (kt ? g.visible && !P.dip : !o.away && _o.position.copy(o.pos).distanceTo(camera.position) < 80) { const e = kt ? [0, .75, -.7] : ENG[o.type] || (S.cab ? [0, S.cab[0], (S.nose || S.hl) - .5] : [0, .6, 0]), p = SM[smI], q = _l.set(...e).applyMatrix4(g.matrixWorld), d = hp === 0 ? .16 : hp < .3 ? .34 : .8; Object.assign(p, { x: q.x + (Math.random() - .5) * .3, y: q.y, z: q.z + (Math.random() - .5) * .3, vx: (Math.random() - .5) * .5, vz: (Math.random() - .5) * .5, t: 2, s: hp === 0 ? .62 : hp < .3 ? .52 : .36 }); smIM.setColorAt(smI, _c.setScalar(d + Math.random() * .08)); smIM.instanceColor.needsUpdate = true; smI = (smI + 1) % 16; smOn = true; }
  }
  if (!smOn) return; smOn = false; smIM.material.color.setScalar(lerp(1, .5, night));
  for (let i = 0; i < 16; i++) { const p = SM[i]; if (p.t > 0) { p.t -= dt; smOn = true; p.x += p.vx * dt; p.z += p.vz * dt; p.y += (.9 + p.t * .5) * dt; const u = 1 - p.t / 2; _o.scale.setScalar(Math.max(.001, p.s * (.3 + u) * Math.min(1, p.t * 1.6))); _o.position.set(p.x, p.y, p.z); } else _o.scale.setScalar(0); _o.rotation.set(0, i, 0); _o.updateMatrix(); smIM.setMatrixAt(i, _o.matrix); }
  smIM.instanceMatrix.needsUpdate = true; smIM.visible = smOn;
}
// ---------------------------------------------------------------- 차량 충돌: 부딪힌 순간 무게에 따라 속도를 나눠 갖는다.  주행 차량끼리는 따지지 않는다
// k = { x, z, w } 튕겨 나가는 속도와 도는 속도.  부딪히기 전에는 없고 멈추면 지운다
const KS = { hw: .62, hl: .95, h: .9, ms: 1.1, dirt: .7, climb: Math.tan(22 * Math.PI / 180), tough: .8 }, massB = S => S.ms ??= Math.max(.35, S.hw * S.hl * (S.h + .5) * (S.work ? 1.5 : 1));
const meBody = () => P.veh ? { o: P.veh, S: P.veh.S, x: P.pos.x, z: P.pos.z, yaw: P.yaw, v: P.veh.v, me: 1 } : { o: P, S: KS, x: P.pos.x, z: P.pos.z, yaw: P.yaw, v: P.speed * (P.rv || 1), me: 1 };
const bodyOf = s => { if (s.rk) return { o: s.rk, S: RKS, x: s.x, z: s.z, yaw: 0, v: 0 }; if (s.tc) { const c = s.tc; return { o: c, S: c.S, x: c.x, z: c.z, yaw: c.yaw, v: c.v, tc: 1 }; } if (s.vh) { const v = s.vh; return v.S.boat || v.S.air || v.sink ? null : { o: v, S: v.S, x: v.pos.x, z: v.pos.z, yaw: v.yaw, v: 0 }; } return s === K.space ? { o: K, S: KS, x: K.x, z: K.z, yaw: K.yaw, v: 0 } : null; };
// A가 B를 받았다.  n: B에서 A로 향하는 방향, (cx, cz): 닿은 곳.  차량끼리가 아니면 false
function crash(A, B, n, cx, cz) {
  if (!A || !B) return false; const vel = (b, a) => b.v * (a ? Math.cos(b.yaw) : Math.sin(b.yaw)) + (b.o.k ? a ? b.o.k.z : b.o.k.x : 0), r = (vel(A, 0) - vel(B, 0)) * n.x + (vel(A, 1) - vel(B, 1)) * n.z; if (r > -.02) return true;
  const ma = massB(A.S), mb = massB(B.S), J = -r * (r < -1.5 ? 1.25 : 1) / (1 / ma + 1 / mb), hard = r < -1.5; kick(A, n.x * J / ma, n.z * J / ma, cx, cz, hard); kick(B, -n.x * J / mb, -n.z * J / mb, cx, cz, hard);
  if (r < -1.5) crookTouch(A, B, r); if (r < -2) boom(-r / 19, cx, (A.me ? P.pos.y : B.o.pos?.y ?? B.o.y) + .6, cz, A.me || B.me, paintOf(B.o === P ? K : B.o), n.x, n.z); return true;
}
const BAIL = 3.4;   // 주행 차가 이만큼(m/s) 넘게 튕기면 운전자가 내린다 (트럭·버스는 무거워서 덜 튕기므로 0.6배)
function kick(b, dx, dz, cx, cz, hard) {
  if (b.o.rock) { const r = b.o; if (!r.k && Math.hypot(dx, dz) < .5) return; r.k ??= { x: 0, y: 0, z: 0 }; r.k.x += dx; r.k.z += dz; return; }
  const o = b.o, s = Math.sin(b.yaw), c = Math.cos(b.yaw), S = b.S, f = dx * s + dz * c, side = dx * c - dz * s, dv = Math.hypot(dx, dz), k = o.k ??= { x: 0, z: 0, w: 0 }; let u = 0;   // u: 앞뒤 속도가 스스로 받아들이는 몫
  if (o === P) { const v = Math.max(0, P.speed + f * (P.rv || 1)); u = (v - P.speed) * (P.rv || 1); P.speed = v; } else if (b.me) { u = clamp(f, -S.rev - b.v, 99); if (b.v < 0 && f < 0) u = 0; o.v += u; } else if (b.tc) { u = Math.max(f, -o.v); o.v += u; }
  k.x += dx - s * u; k.z += dz - c * u; const l = Math.hypot(k.x, k.z); if (l > 16) { k.x *= 16 / l; k.z *= 16 / l; }
  if (hard) { jolted(b, o === P ? K : o, S, dx, dz, cx, cz, dv, side); if (b.tc && dv > (massB(S) > 6 ? BAIL * .6 : BAIL)) o.bail ||= clock + 1.3; }
  if (hard) { const m = b.tc ? 2.6 : b.me ? 2.2 : 5; k.w = clamp(k.w + ((cz - b.z) * dx - (cx - b.x) * dz) / ((S.hw * S.hw + S.hl * S.hl) * .5 + .3), -m, m); const q = Math.min(.2, dv * .022); o.sh = { t: clock, p: -q * f / dv, r: -q * side / dv }; if (o === P) { tilt.p += o.sh.p; tilt.r += o.sh.r; } if (b.tc) { o.hit ??= { x: 0, z: 0, a: 0 }; o.hit.st = 1.2 + Math.min(1.8, dv * .2); if (o.honk < clock) { o.honk = clock + 3; for (const w of [.35, .6]) for (const h of S.hl > 3 ? [262, 330] : [392, 494]) beep(h, .16, 'sawtooth', .05, w); } } else if (!b.me && S.fz && S.lean && dv > 2) o.fell = side > 0 ? -1 : 1; }
  if (b.tc) o.hit ??= { x: 0, z: 0, a: 0, st: .6 }; else if (o !== P && o !== K) o.out = true;
}
function drag(o, dt) { const k = o.k, l = Math.hypot(k.x, k.z), f = l > 0 ? Math.max(0, l - 9 * dt) / l : 0; k.x *= f; k.z *= f; k.w *= Math.exp(-3 * dt); if (l < .16 && Math.abs(k.w) < .06) o.k = null; }   // 타이어 마찰
// 튕겨 나간 차 하나를 dt만큼 민다: 벽·나무·다른 차에 막히고 땅을 따라간다.  p를 옮기고 돌아간 각을 돌려준다
function slideB(o, p, yaw, S, sp, dt, lane) {
  const q0 = QS, q1 = QC, k = o.k, n = Math.max(1, Math.ceil(Math.hypot(k.x, k.z) * dt / .25)), e = S.hl - S.hw, q = V3(), y1 = yaw + k.w * dt, s = Math.sin(y1), c = Math.cos(y1); gather(p, S.hl + 1.5); QS = QS.filter(t => t.s !== sp);
  for (let i = 0; i < n; i++) { const ox = p.x, oz = p.z, oy = p.y; p.x += k.x * dt / n; p.z += k.z * dt / n;
    for (const t of [e, -e]) { q.set(p.x + s * t, 0, p.z + c * t); const x = q.x, z = q.z, h = pushOut(q, S.hw, oy, oy + S.h, .3); if (!h) continue; p.x += q.x - x; p.z += q.z - z; const b = h.sp && bodyOf(h.sp); if (b) crash({ o, S, x: p.x, z: p.z, yaw: y1, v: lane ? o.v : 0, tc: lane }, b, h, q.x - h.x * S.hw, q.z - h.z * S.hw); else { const a = k.x * h.x + k.z * h.z; if (a < 0) { k.x -= 1.25 * a * h.x; k.z -= 1.25 * a * h.z; k.w *= .6; if (a < -3) o.thr ? thud(o, S, p, -a, 1, h.x, h.z) : noise(.14, 300, .15); } } }
    if (lane) continue; const f = floorAt(p, .3, oy + .32); if (f > oy + .33) { p.set(ox, oy, oz); k.x *= -.2; k.z *= -.2; break; } if (f >= oy - .3 && !(k.y > 0)) { p.y = f; if (o.thr && k.y < -4) { thud(o, S, p, -k.y); k.y *= -.3; k.x *= .8; k.z *= .8; } else k.y = 0; } else { k.y = (k.y || 0) - 13 * dt / n; p.y = Math.max(f, oy + k.y * dt / n); }
  }
  if (!lane) { const f = floorAt(p, .3, p.y + .1), wet = !floorCol && p.y - f < .02 && f - TY(p.x, p.z) > .02; o.wet = wet; if (floorCol && !floorCol.arc) o.lie = [0, 0]; else { const a = S.hl * .7, b = S.hw, h = floorCol?.arc || TY; o.lie = [clamp(Math.atan2(h(p.x - s * a, p.z - c * a) - h(p.x + s * a, p.z + c * a), a * 2), -.6, .6), clamp(Math.atan2(h(p.x + c * b, p.z - s * b) - h(p.x - c * b, p.z + s * b), b * 2), -.5, .5)]; } const air = p.y - f > .02; skid(o, p.x, p.y, p.z, y1, S, !air && !wet && !o.tp && Math.hypot(k.x, k.z) > 1.6); smash(S, p.x, p.y, p.z, y1, k.x, k.z, dt); o.air = air; drag(o, air ? 0 : dt); if (!o.k && air) o.k = k; }
  else { skid(o, p.x, p.y, p.z, y1, S, !o.tp && Math.hypot(k.x, k.z) > 1.6); drag(o, dt); } QS = q0; QC = q1; return y1 - yaw;
}
function shoved(v, dt) {   // 세워 둔 차
  if (!v.k) v.thr = v.air = null;
  if (v.k) { v.yaw += slideB(v, v.pos, v.yaw, v.S, v.space, dt); if (v.wet && v.S.hover) { v.wet = false; v.pos.y = hovY(v.pos.x, v.pos.z); } if (v.wet) { v.wet = false; v.k = null; v.sink = .001; noise(.7, 800, .2); } }
  const q = 1 - Math.exp(-dt * 9); if (v.lie) { v.pitch = lerp(v.pitch, v.lie[0], q); v.roll = lerp(v.roll, v.lie[1], q); } if (v.tp) tipStep(v, v.S, sideOf(v.pos.x, v.pos.y, v.pos.z, v.yaw, v.S.hw), 0, dt, false, v.thr && v.air); if (v.fell) v.fa = lerp(v.fa || 0, v.fell, 1 - Math.exp(-dt * 7)); vsync(v); pose(v); if (!v.k && clock - (v.sh?.t ?? -9) > 1.2) v.sh = v.lie = null;
}
// ---------------------------------------------------------------- 흩날리는 나뭇잎: 탈것으로 나무를 받거나 덤불을 지날 때.  잎 48장을 돌려 쓰고, 날리는 잎이 없으면 그리지 않는다
const LF_N = 48, LF = [...Array(LF_N)].map(() => ({ t: 0 })), LF_C = [['#66b95e', '#8fd07c', '#4f9d58'], ['#3f8a5a', '#5aab6d'], ['#5fb35a', '#78c763'], ['#ffbbd4', '#ffd9e6', '#ff9dbf'], ['#f2a84d', '#e8803c', '#ffd070'], ['#fffdf5', '#e9edf0', '#ffd45e', '#e8433b', '#6fb7e0', '#c99663'], ['#e6c65c', '#f0d774', '#c9a640']];   // 뒤의 둘은 쓰레기와 지푸라기
const leafIM = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.13, -.07, .02, 0, .07, .02, 0, .07, .02, 0, -.07, .02, 0, 0, 0, .13], 3)); const im = new THREE.InstancedMesh(g, basic({ side: THREE.DoubleSide }), LF_N); im.frustumCulled = false; im.visible = false; for (let i = 0; i < LF_N; i++) im.setColorAt(i, white); scene.add(im); return im; })();
let lfI = 0, lfOn = false, lfT = 0, lfX = 0, lfZ = 0, lfS = 0; const LF_NT = new THREE.Color('#6a70b0');
function leaves(n, x, y, z, r, h, t, vx, vz) { const C = LF_C[t]; for (let k = 0; k < n; k++) { const i = lfI++ % LF_N, p = LF[i], a = Math.random() * 6.3, q = (.8 + Math.random() * .4) * r; Object.assign(p, { x: x + Math.cos(a) * q, y: y + Math.random() * h, z: z + Math.sin(a) * q, vx: Math.cos(a) * (.6 + Math.random()) + vx, vy: .4 + Math.random() * 1.6, vz: Math.sin(a) * (.6 + Math.random()) + vz, a, w: 3 + Math.random() * 5, s: 1.5 + Math.random() * .9, t: 2 + Math.random() * 1.2 }); leafIM.setColorAt(i, _c.set(C[Math.random() * C.length | 0])); } leafIM.instanceColor.needsUpdate = true; lfOn = true; }
function updLeaves(dt) {
  const mx = P.pos.x - lfX, mz = P.pos.z - lfZ, sp = dt > 0 ? Math.hypot(mx, mz) / dt : 0, was = lfS, S = P.veh?.S; lfX = P.pos.x; lfZ = P.pos.z; lfS = sp > 60 ? 0 : sp;
  if (!P.sit && !S?.air && !S?.boat && Math.max(was, lfS) > 1 && lfS < 60 && sp < 60) {
    const hw = S ? S.hw : P.kart ? .62 : .2, hl = S ? S.hl : P.kart ? .95 : .2, s = Math.sin(P.yaw), c = Math.cos(P.yaw), v = Math.max(was, lfS), near = (x, z, r, e) => { const a = x - P.pos.x, b = z - P.pos.z; return Math.abs(a * s + b * c) < hl + r + e && Math.abs(a * c - b * s) < hw + r + .1; };
    if (P.kart && v > 3) for (const o of nearTrees) if (!(o.lf > clock) && Math.abs(o.y - P.pos.y) < 1.5 && near(o.x, o.z, .24 * o.s, .3)) { o.lf = clock + 1.5; leaves(Math.min(24, 12 + v * .8 | 0), o.x, o.y + (o.t === 2 ? 3.4 : 1.5) * o.s, o.z, 1.4 * o.s, (o.t === 2 ? .6 : 1.7) * o.s, o.t, 0, 0); noise(.3, 2400, .09, 'bandpass'); }
    if (clock > lfT) for (const q of nearProps) if (q[0] === 'bush' && Math.abs(q[2] - P.pos.y) < 1 && near(q[1], q[3], .45 * q[4], 0)) { lfT = clock + .3; leaves(Math.min(8, 4 + v * .3 | 0), q[1], q[2] + .3, q[3], .5 * q[4], .5, 0, s * v * .15, c * v * .15); noise(.16, 2800, .05, 'bandpass'); break; }
    if (clock > lfT) for (const h of houses) if (Math.abs(h.x - P.pos.x) < 20 && Math.abs(h.z - P.pos.z) < 20 && Math.abs(h.y - P.pos.y) < 1) { const q = (h.bush ??= yardBush(h).map(([x, z]) => toW(h, x, z))).find(([x, z]) => near(x, z, .42, 0)); if (!q) continue; lfT = clock + .3; leaves(Math.min(8, 4 + v * .3 | 0), q[0], h.y + .3, q[1], .5, .5, 0, s * v * .15, c * v * .15); noise(.16, 2800, .05, 'bandpass'); break; }   // 집 앞 덤불
  }
  if (!lfOn) return; lfOn = false; leafIM.material.color.copy(white).lerp(LF_NT, night);
  for (let i = 0; i < LF_N; i++) { const p = LF[i]; if (p.t > 0) { p.t -= dt; lfOn = true; const g = TY(p.x, p.z) + .04, k = Math.exp(-dt * 1.6); if (p.y > g) { p.vx *= k; p.vz *= k; p.vy = Math.max(-1.7, p.vy - 5 * dt); p.a += p.w * dt; p.x += (p.vx + Math.sin(p.a) * .7) * dt; p.z += (p.vz + Math.cos(p.a * .8) * .5) * dt; p.y = Math.max(g, p.y + p.vy * dt); _o.rotation.set(Math.sin(p.a) * .9, p.a * .6, Math.cos(p.a * 1.3) * .8); } else _o.rotation.set(0, p.a * .6, 0); _o.position.set(p.x, p.y, p.z); _o.scale.setScalar(p.s * clamp(p.t * 2.5, 0, 1)); } else _o.scale.setScalar(0); _o.updateMatrix(); leafIM.setMatrixAt(i, _o.matrix); }
  leafIM.instanceMatrix.needsUpdate = true; leafIM.visible = lfOn;
}
const AIR = { x: -20, z: -20, T: 130 };
function flyVeh(v, dt, ix, iz) {
  const mv = Math.hypot(ix, iz) > .12, h = v.home; if (v.S.heli) return heliFly(v, dt, ix, iz); v.bob = (v.bob || 0) + dt;
  if (v.t >= 0 && (mv || keys.Space)) { v.t = -1; say('직접 조종합니다'); }
  if (v.t >= 0) {   // 자동 비행
    v.t += dt; const q = clamp(v.t / AIR.T, 0, 1), R = Math.hypot(h.x - AIR.x, h.z - AIR.z), A = Math.atan2(h.z - AIR.z, h.x - AIR.x), u = sm(0, 1, q) * Math.PI * 2, r = R * (1 - .22 * Math.sin(q * Math.PI)), x = AIR.x + Math.cos(A - u) * r, z = AIR.z + Math.sin(A - u) * r; v.vel.set((x - P.pos.x) / dt, 0, (z - P.pos.z) / dt).clampLength(0, 40); P.pos.set(x, h.y + 118 * sm(0, .14, q) * sm(1, .86, q) + 95 * Math.exp(-((x - MT.x) ** 2 + (z - MT.z) ** 2) / 72000), z);
    if (q >= 1) { v.done = true; P.pos.set(h.x, h.y, h.z); v.pos.copy(P.pos); exitVeh(); say('섬 한 바퀴 완료!'); return; }
  } else {
    const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), k = 1 - Math.exp(-dt * .9), g = airFloor(P.pos), up = P.pos.y - g, on = up < .08; v.vel.x = lerp(v.vel.x, on ? 0 : (ix * c + iz * s) * 11, k); v.vel.z = lerp(v.vel.z, on ? 0 : (-ix * s + iz * c) * 11, k);
    v.vel.y = lerp(v.vel.y, keys.Space ? 7 : v.land ? -clamp(up * .6, 1.2, 14) : -1.2, 1 - Math.exp(-dt * 1.6)); if (keys.Space) v.land = false; if (P.pos.y > 300 && v.vel.y > 0) v.vel.y = 0;
    const ox = P.pos.x, oz = P.pos.z; P.pos.addScaledVector(v.vel, dt); if (Math.hypot(P.pos.x, P.pos.z) > 1200) { P.pos.x = ox; P.pos.z = oz; } if (up < 14) pushOut(P.pos, S_AIR, P.pos.y, P.pos.y + 1.1, .4); const f = airFloor(P.pos); if (P.pos.y <= f) { P.pos.y = f; v.vel.y = Math.max(0, v.vel.y); if (v.land) { v.pos.copy(P.pos); v.done = true; exitVeh(); return; } }
    if (mv) P.yaw = Math.atan2(v.vel.x, v.vel.z);
  }
  v.pitch = 0; v.roll = Math.sin(v.bob * .8) * .012; P.speed = 0;
}
const S_AIR = VS.air.r;
// 80m 밖에 세워 둔 승용차는 상자 대여섯 개짜리 간략 모양을 대신 그린다 (주민 차와 같은 거리).  메쉬는 그대로 두고 모양만 바꿔 끼우며, 원래 것은 m.fO에 둔다
// [객실 뒤 z, 앞 z, 아래 y, 위 y, 앞 기울기, 뒤 기울기, 뒷바퀴 z, 앞바퀴 z, 바퀴 반지름, 차체 아래 y]
const FVK = { sedan: [-1.6, .87, .8, 1.35, .45, .28, -1.3, 1.3, .32, .3], taxi: [-1.6, .87, .8, 1.35, .45, .28, -1.3, 1.3, .32, .3], suv: [-2.05, 1.05, 1.02, 1.72, .5, .12, -1.32, 1.36, .4, .42], van: [-2.12, 1.98, .94, 1.85, .7, .08, -1.35, 1.4, .35, .36], sport: [-1.45, .76, .69, 1.1, .68, .5, -1.28, 1.3, .33, .24], mini: [-1.46, .78, .86, 1.49, .4, .14, -.98, .98, .3, .32], jeep: [-.95, .5, 1.02, 1.74, 0, 0, -1.28, 1.28, .41, .5], pickup: [-.35, 1.15, 1.02, 1.54, .4, .06, -1.35, 1.35, .38, .4] }, FVG = {};
const farV = v => FVK[v.kind] && (FVG[v.kind + v.c] ??= (() => { const S = v.S, [z0, z1, y0, y1, f, b, w0, w1, r, u] = FVK[v.kind], D = '#2b2e3d', GL = '#7fc4e6', m0 = matSet; matSet = 'w'; const g = part(() => { cb(v.c, 0, u, 0, S.hw * 1.95, y0 - u, S.hl * 1.95); if (v.kind === 'jeep') { cb(GL, 0, y0, z1, 1.3, .48, .06); for (const q of [-.64, .64]) cb(D, q, y0, z0, .08, y1 - y0, .08); cb(D, 0, y1 - .08, z0, 1.36, .08, .08); } else { extrude(GL, [[z0, y0], [z1, y0], [z1 - f, y1], [z0 + b, y1]], 'x', -.76, .76); cb(v.kind === 'mini' ? '#fffdf5' : v.c, 0, y1 - .08, (z0 + b + z1 - f) / 2, 1.54, .09, z1 - f - z0 - b); } for (const z of [w0, w1]) cb(D, 0, 0, z, S.hw * 2, r * 2, r * 1.8); if (v.kind === 'taxi') cb('#fffdf5', 0, 1.36, .22, .62, .2, .24); }); matSet = m0; return g.children[0].geometry; })());
function vfar(v, on) { const m = v.g.children[0]; if (on === !!m.fO) return; if (!on) { m.geometry = m.fO; m.fO = null; return; } if (v.dn || m.stO || m.g0 && m.geometry !== m.g0) return; const g = farV(v); if (g) { m.fO = m.geometry; m.geometry = g; } }
// --- 모든 탈것: 보이기, 물결, 원래 자리로 복귀
const S_TOP = v => v.S.h + 1.6;   // 이보다 깊이 잠기면 물에 가려 보이지 않는다
function updVehs(dt) {
  if (P.veh?.npc) { npcDrive(P.veh); P.veh.wk?.(P.veh, dt); } headMat.color.set(night > .4 || P.veh && !P.veh.S.boat && !P.veh.S.air ? '#fffbe0' : '#b8b59e');
  for (const v of vehs) {
    if (v.wk && (v === P.veh || v.g.visible)) v.wk(v, dt);
    if (v === P.veh) { v.pos.set(P.pos.x, P.vis, P.pos.z); pose(v); v.g.visible = true; for (const m of v.g.children) m.visible = true; vfar(v, false); continue; }
    if (v.held) continue; if (v.away) { v.g.visible = false; continue; } if ((v.k || v.sh || v.tp && (!v.tp.r || v.tp.up !== undefined)) && !v.sink) shoved(v, dt);
    const d = Math.hypot(v.pos.x - P.pos.x, v.pos.z - P.pos.z), e = Math.hypot(v.pos.x - camera.position.x, v.pos.z - camera.position.z);
    if (v.out && !v.jb && !arCar(v) && d > (v.jam > clock && !jobCar(v) ? 25 : HOME_D)) { const h = v.home, near = Math.hypot(h.x - P.pos.x, h.z - P.pos.z) < 7 || vehs.some(o => o !== v && !(v.H && o.hk === v.H) && Math.hypot(o.pos.x - h.x, o.pos.z - h.z) < Math.min(3, Math.hypot(o.home.x - h.x, o.home.z - h.z) - .3)); if (v.pool) { if (!inView(v.pos)) { v.rs = (v.rs || 0) + 1; toPool(v); } } else if (!near) { if (v.H) { if (v.H.v && !(v.H.k === 'haul' && v.H.v.pool)) hkOff(v.H); v.H.up = v.H.dn ? 0 : 1; } if (v.lf) liftFree(v); if (v.S.work) v.up = 0; v.pos.set(h.x, h.y, h.z); v.yaw = h.yaw; v.pitch = v.roll = v.sink = v.fell = v.fa = 0; v.k = v.sh = v.lie = v.tp = null; if (h.lie) [v.pitch, v.roll] = h.lie; saveHp(v); fixHome(v); v.out = false; v.rs = (v.rs || 0) + 1; vsync(v); pose(v); } }
    if (v.sink) { sinkStep(v, v.pos, dt); vsync(v); pose(v); v.g.visible = e < 260 && waterY(v.pos.x, v.pos.z) - v.pos.y < S_TOP(v); if (!v.g.visible) continue; }
    if (v.oars) { if (v.amp) setOars(v, v.amp = 0); for (const o of v.oars) o.visible = e < 120; }
    if (!v.sink) v.g.visible = v.S.air && !v.S.heli ? true : v.house && !v.out ? cur === v.house.i : e < (v.S.ride ? 140 : v.type === 'car' || v.type === 'truck' || v.S.near ? 260 : 420); if (!v.g.visible) continue; if (v.type === 'car') { for (let i = 1; i < v.g.children.length; i++) v.g.children[i].visible = e < 80; vfar(v, e >= 80); }
    if (v.S.boat && e < 200) { const t = clock + v.ph; v.g.position.y = v.pos.y + Math.sin(t) * .07; v.g.rotation.set(Math.sin(t * .8) * .02, v.yaw, Math.sin(t * 1.1) * .035); } else if (v.S.air && !v.S.heli) v.g.position.y = v.pos.y + Math.abs(Math.sin(clock)) * .1;
  }
}
