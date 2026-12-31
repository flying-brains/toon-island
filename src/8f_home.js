// ================================================================ 돈 쓸 곳: 집과 차고, 오토샵, 로봇 개조실
// ME.home 사는 집(HM의 번호, 0 = 오두막), ME.cars 산 탈것 [{k 종류, c 색}], ME.up 개조 단계, ME.flag.had 이야기 순서와 상관없이 이미 얻어 둔 특수 차량 { hover, monster, race: 1 }
var HS = { v: [], buy: null, sell: -1, last: null, t: 0, pr: {} };
// ---------------------------------------------------------------- 집: i houses 번호, slots 차고 칸, hp 자고 나면 회복되는 내구도
var HM = [{ n: '오두막', slots: 0, won: 0, hp: 30 }, { i: 37, n: '아담한 단층집', slots: 2, won: 100000, hp: 50 }, { i: 127, n: '차고 넓은 단층집', slots: 4, won: 350000, hp: 70 }, { i: 133, n: '언덕 위 이층집', slots: 6, won: 800000, hp: 100 }, { i: 43, n: '삼층 저택', slots: 8, won: 1500000, hp: 100 }];
if (!HM[ME.home]) ME.home = 0;
const hutQ = shops.find(q => q.k === 'hut'), homeP = j => j ? housePos(houses[HM[j].i]) : shopPos(hutQ), slots = () => HM[ME.home].slots, homeOff = j => j === 1 && !ME.home && ME.flag.hd ? 50000 : 0, homeCost = j => Math.max(0, HM[j].won - HM[ME.home].won / 2 - homeOff(j));   // homeOff: 이야기에서 어부가 깎아 준 값
function myHome(h) { return ME.home > 0 && !!HM && houses[HM[ME.home].i] === h; }
const atHome = () => ME.home ? cur === HM[ME.home].i : SH.cur?.k === 'hut';
function rested() {
  if (!atHome()) { say('남의 집이라 푹 쉬지 못했어요 · 내 집에서 자야 에너지가 차요'); msgT = 3.4; return; }
  const h = HM[ME.home].hp; ME.en = enMax(); ME.hp = Math.min(hpMax(), ME.hp + h); note('sleep'); say(`푹 잤어요 · 에너지 가득, 내구도 +${h}`); msgT = 3; saveMe();
}
// ---------------------------------------------------------------- 탈것: 값.  처음에는 낡은 자전거뿐이고, 접어서 들고 다니는 것(PORT)과 스쿠터는 차고 칸을 차지하지 않는다
const CPRI = { board: 8000, fbike: 12000, kick: 15000, scooter: 35000, kart: 70000, mini: 110000, atv: 130000, van: 160000, sidecar: 200000, sedan: 210000, taxi: 240000, moto: 260000, pickup: 280000, suv: 340000, jeep: 400000, rbike: 600000, sport: 700000, tuned: 800000, camper: 900000 }, BIKE = { k: 'cycle', c: '#9a6b4a' };
const catS = k => CARS[k] || VS[k], catN = k => k === 'kart' ? '카트' : k === 'cycle' ? '낡은 자전거' : catS(k).n, catI = k => k === 'kart' ? '🏎️' : catS(k).i, kmh = v => Math.round(v * FAST * 3.6), catD = k => { if (k === 'heli') return '하늘을 날며 자석으로 차를 들어요'; const q = SPEC[k] || [KTOP, .7, 22, .8]; return `최고 시속 ${kmh(q[0])}km · 험한 길 ${q[1] >= .8 ? '아주 잘 달림' : q[1] >= .55 ? '보통' : '약함'} · ${q[3] >= 1.3 ? '아주 튼튼' : q[3] >= .8 ? '튼튼' : '가벼움'}` + (k === 'tuned' ? ' · 니트로를 쓰면 잠깐 스포츠카보다 훨씬 빨라요' : k === 'taxi' ? ' · 길가 손님을 태우고 요금을 벌어요' : k === 'camper' ? ' · 어디서든 옆문으로 들어가 잘 수 있어요 · 짐 나르기 알바 가능' : k === 'van' || k === 'pickup' ? ' · 짐 나르기 알바 가능' : k === 'board' ? ' · 내리막에서는 훨씬 빨라져요' : k === 'moto' ? ' · 가파른 언덕도 잘 올라요' : k === 'rbike' ? ' · 도로에서는 아주 빠르지만 험한 길에서는 느려요' : k === 'sidecar' ? ' · 옆자리에 한 명 · 주민 태우기 알바 가능' : ''); };
const COLS = ['#e8433b', '#ff8a3c', '#f2c14e', '#5aa37c', '#4d86c4', '#8a6bbf', '#ff9db0', '#fffdf5', '#8d93a8', '#33364a'];
ME.cars = ME.cars.filter(r => CPRI[r.k]).slice(0, 24);
const PORT = new Set(['cycle', 'fbike', 'board', 'kick']), isP = r => PORT.has(r.k), carsN = () => ME.cars.filter(r => !isP(r) && r.k !== 'scooter').length;
const garTxt = () => ME.home ? `차고 ${carsN()}/${slots()}칸` : '스쿠터 한 대만 세워 둘 수 있어요';
function buyNo(k) {   // 살 수 없는 까닭 (값은 빼고)
  if (PORT.has(k) || k === 'scooter') return ME.cars.some(r => r.k === k) ? '이미 갖고 있어요' : ''; return !ME.home ? '오두막에는 둘 곳이 없어요 · 차고가 있는 집으로 이사하면 살 수 있어요' : carsN() >= slots() ? '차고가 꽉 찼어요 · 큰 집으로 이사하거나 가진 것을 팔아 주세요' : '';
}
const mine = () => [BIKE, ...ME.cars], limbo = i => ({ x: 5000 + i * 40, y: -999, z: 5000, yaw: 0 });
function homeVeh(v) { saveHp(v); const h = v.home; Object.assign(v, { yaw: h.yaw, pitch: 0, roll: 0, sink: 0, fell: 0, fa: 0, v: 0, vy: 0, k: null, sh: null, lie: null, tp: null, away: false, out: false }); if (h.lie) [v.pitch, v.roll] = h.lie; v.pos.set(h.x, h.y, h.z); fixHome(v); v.rs = (v.rs || 0) + 1; v.space.cols = v.cols; vsync(v); pose(v); }
function myVeh(r) {   // 산 탈것 하나의 실물 (카트는 K를 그대로 쓴다)
  if (r.k === 'kart') return null; let v = HS.v.find(v => v.rec === r) || HS.v.find(v => !v.rec && v.mk === r.k && v.mc === r.c); if (!v) { const m0 = matSet, l = limbo(HS.v.length); matSet = 'w'; v = r.k === 'tuned' ? tunedVeh(r.c, l.x, l.y, l.z, 0) : CARS[r.k] ? addVeh('car', mkCar(r.k, r.c, r.k === 'pickup' ? 2 : 0), l.x, l.y, l.z, 0, { S: CARS[r.k], kind: r.k, c: r.c }) : addRide(r.k, r.c, l.x, l.y, l.z, 0); matSet = m0; v.mk = r.k; v.mc = r.c; v.mine = 1; HS.v.push(v); } v.rec = r; return v;
}
// 세워 두는 자리: 차고 안에는 고른 차 한 대(gar), 스쿠터는 집 앞(front).  나머지는 보이지 않는 곳에 두고, 차고 안에서 불러 바꾼다
function spots() {
  if (!ME.home) { const q = hutQ, p = (x, z) => { const [a, b] = toW(q, x, z); return { x: a, y: yardY(q, a, b), z: b, yaw: q.a }; }; return { front: p(-2.6, 2.6), gar: p(4.9, 3.4) }; }
  const h = houses[HM[ME.home].i], p = h.p, cx = (p.xR + p.gx1) / 2, at_ = (x, z, in_) => { const [a, b] = toW(h, x, z); return { x: a, y: in_ ? h.y + .1 : laneY(a, b), z: b, yaw: h.a, in: in_ ? h : null }; }; return { front: at_(p.gar === 2 ? cx - 2.8 : cx - 1.9, p.gz1 + 2.6), gar: at_(p.gar === 2 ? cx : cx + .2, p.gz1 - 3.1, 1) };
}
const keyR = r => r.sp ? 'sp:' + r.k : r.k + r.c;
function garR() { const L = [...ME.cars.filter(r => !isP(r)), ...(VG?.on ? specials() : [])], C = L.filter(r => !r.sp && r.k !== 'scooter'); return ME.home && L.find(r => keyR(r) === ME.flag.gr) || (C.includes(HS.last) ? HS.last : C[0]) || null; }   // 차고에 넣어 둔 한 대
function dock() {   // 산 탈것마다 집에 자리를 준다.  밖에 나와 있는 것은 멀어지면 그리로 돌아간다
  for (const v of HS.v) if (v.rec && !mine().includes(v.rec)) v.rec = null; const S = spots(), g = garR(); let sc = 0; for (const r of mine()) { const v = myVeh(r); if (!v) continue; const p = r === g ? S.gar : r.k === 'scooter' && !sc++ ? S.front : null;
    v.home = p || limbo(HS.v.indexOf(v)); v.house = p?.in || null; if (!v.out && v !== P.veh) homeVeh(v); }
  if (VG?.on) for (const r of Object.values(SPR)) { const v = spVeh(r); if (r === g) { v.hs ??= v.home; v.home = S.gar; v.house = S.gar.in; } else if (v.hs) { v.home = v.hs; v.hs = v.house = null; } else continue; if (!v.out && v !== P.veh) homeVeh(v); }
  HS.v.forEach((v, i) => { if (!v.rec && v !== P.veh) { v.home = limbo(i); v.house = null; homeVeh(v); } });
  HM.forEach((m, k) => { if (!k) return; const on = ME.home === k, h = houses[m.i]; if (m.sign) { m.sign.visible = !on; m.it.pos.y = on ? -999 : m.y; for (const c of m.cols) c.on = !on; } const v = m.car ??= vehs.find(v => v.house === h && !v.mine); if (v && !!v.sold !== on) { v.sold = on; v.h0 ??= v.home; v.home = on ? limbo(90 + k) : v.h0; if (v !== P.veh && !v.out) homeVeh(v); } });   // 새 집에 있던 주민 차는 이사 나간다
}
// ---------------------------------------------------------------- 부르기
// 접어서 들고 다니는 것은 어디서나 꺼낸다.  나머지는 내 집 차고 안(오두막은 앞마당)에서만 바꿔 타고, 이야기를 모두 마치면 바깥 어디서나 부른다
function inGar() { if (!ME.home) return false; const h = houses[HM[ME.home].i], p = h.p, [a, b] = toL(h, P.pos.x, P.pos.z); return a > p.xR + .05 && a < p.gx1 && b > p.gz0 && b < p.gz1 + .1 && Math.abs(P.pos.y - h.y) < 1.4; }
const homeCall = () => inGar() || !ME.home && !here?.in && inShop(hutQ, P.pos.x, P.pos.z, 1), atH = r => homeCall() && (!!ME.home || !r.sp), canHere = r => isP(r) || atH(r) || storyOver(), BIGV = new Set(['heli', 'mech']);
function foldUp(r) { if (!putAway(r)) return false; noise(.09, 1500, .12, 'bandpass'); noise(.07, 2200, .12, 'bandpass', .12); return true; }
function callKey() {
  if (P.sit) return; if (P.veh || P.kart) return getOff(); const hm = homeCall(); if (!hm && here?.in || P.swim) { say('탈것은 바깥 땅에서 꺼낼 수 있어요'); return; }
  const o = !hm && callL().find(r => isP(r) && outR(r) && hyp(vehR(r).pos, P.pos) < 8); if (o && foldUp(o)) return;
  const L = callL().filter(r => canHere(r) && !(inGar() && BIGV.has(r.k))); if (L.length < 2) return callVeh(L[0]); for (const r of L) if (r.br) putAway(r); L.sort((a, b) => (b === HS.last) - (a === HS.last)); openPick(hm ? '🏠 어느 탈것을 탈까요?' : storyOver() ? '🔔 무엇을 부를까요?' : '🎒 무엇을 꺼낼까요?', callRows(L));
}
// 차고 안에서 고른 차를 차고에 들인다.  먼저 있던 차와 밖에 나가 있던 차는 돌아간다
function garCall(r) {
  if (BIGV.has(r.k)) { say('너무 커서 차고에 들어가지 않아요 · 밖에서 불러 주세요'); return; } HS.last = r; const o = vehR(r); if (o && o !== K && (o.held || o.hk)) { say('지금은 다른 차에 실려 있어요'); return; } if (o && o !== K && jobCar(o)) { say('지금 임무에 쓰고 있는 차예요'); return; }
  const A = callL().filter(q => !isP(q) && outR(q)); if (ME.home) ME.flag.gr = keyR(r); dock(); for (const q of A) { if (q.k === 'kart') { putAway(q); continue; } const v = vehR(q); if (jobCar(v) || v.held || v.hk) continue; if (v.arm) mechFree(v); if (v.mg) magFree(v); homeVeh(v); }
  if (r.k === 'kart') kartHome(); aside(r.k === 'kart' ? { pos: K, yaw: K.yaw, S: KS } : vehR(r)); [330, 440, 660].forEach((f, i) => beep(f, .1, 'triangle', .08, i * .07)); saveMe();
}
function kartHome() {   // 차고에 넣어 둔 카트는 집 가까이 오면 다시 놓인다
  const r = garR(); if (r?.k !== 'kart' || K.on || P.kart && !P.veh) return; const p = spots().gar; if (hyp(p, P.pos) > 50) return; kartSet(r, p, p.yaw);
}
function kartSet(r, p, yaw) { if (K.flat) { K.flat = 0; kartG.scale.y = 1; K.space.cols[0].on = true; } K.rec = r; K.tp = K.sk = K.k = null; K.slam = 0; if (!hurtR(r)) repair(K); K.hp = r.br ? 0 : hpR(r); if (smO === K) smO = null; putKart(p, yaw); }
function aside(v) {   // 탈것이 놓인 자리에 서 있었으면 옆으로 비켜선다
  const S = v.S, s = Math.sin(v.yaw), c = Math.cos(v.yaw), X = P.pos.x - v.pos.x, Z = P.pos.z - v.pos.z, a = X * c - Z * s, b = X * s + Z * c; if (v.pos.y < -99 || Math.abs(a) > S.hw + P.r || Math.abs(b) > S.hl + P.r) return; gather(P.pos, 8);
  const e = S.hw + P.r + .08, L = []; for (const z of [b, 0, 1.2, -1.2, 2.2, -2.2]) for (const k of a < 0 ? [-1, 1] : [1, -1]) L.push([k * e, z], [k * (e + .3), z]); L.push([0, S.hl + .6], [0, -S.hl - .6]); for (const [x, z] of L) { const q = clearAt(v.pos.x + x * c + z * s, v.pos.z - x * s + z * c, P.pos.y, P.r, P.H); if (q) { P.pos.copy(q); P.vis = q.y; return; } }
}
// 새로 산 차는 한 번만 가게 앞에 내준다
function shopOut(r) {
  const q = shops.find(q => q.k === 'auto'), v = r.k === 'kart' ? null : myVeh(r), S = v ? v.S : KS, off = v ? S.off || 0 : 0; clearOut(r); if (v) homeVeh(v); else hideKart();
  for (const z of [4.4, 5.6, 3.4]) for (const x of [2, -2, 5.4, -6, 8]) { const [X, Z] = toW(q, x, z), y = yardY(q, X, Z), f = [Math.sin(q.a), Math.cos(q.a)]; gather({ x: X, y, z: Z }, 6); if ([0, off, -off].some(o => !clearAt(X + f[0] * o, Z + f[1] * o, y, (S.r || S.hw) + .15, S.h))) continue; if (v) { v.pos.set(X, y, Z); v.yaw = q.a; v.out = true; vsync(v); pose(v); } else kartSet(r, { x: X, y, z: Z }, q.a); return true; } return false;
}
// 이어 하기: 집 밖에 나와 있던 차 [이름, x, y, z, 방향]
function outSave() { const r = VG?.on && callL().find(r => !isP(r) && !BIGV.has(r.k) && outR(r)); if (!r) return 0; const v = r.k === 'kart' ? K.on ? { pos: K, yaw: K.yaw } : { pos: P.pos, yaw: P.yaw } : vehR(r) === P.veh ? { pos: P.pos, yaw: P.yaw } : vehR(r); return v.sink || v.held || v.tp || r.br ? 0 : [keyR(r), ...[v.pos.x, v.pos.y, v.pos.z, v.yaw].map(n => +n.toFixed(2))]; }
function outBack(o) {
  if (!Array.isArray(o) || o.length !== 5 || !o.slice(1).every(Number.isFinite)) return; const r = callL().find(r => keyR(r) === o[0]), p = { x: o[1], y: o[2], z: o[3] }; if (!r || r.br || hyp(p, P.pos) > 80 || p.y < waterY(p.x, p.z) - .5) return; if (r.k === 'kart') return kartSet(r, p, o[4]);
  const v = vehR(r); if (!v || v.held) return; v.pos.set(p.x, p.y, p.z); v.yaw = o[4]; v.out = true; vsync(v); pose(v);
}
function callVeh(r) {
  if (!r || P.veh || P.kart || P.sit) return; if (here?.in && !inGar() || P.swim) { say('탈것은 바깥 땅에서 꺼낼 수 있어요'); return; } if (!canHere(r)) { say(`${jo(catN(r.k), '은', '는')} 내 집 ${ME.home ? '차고 안' : '앞'}에서 부를 수 있어요`); msgT = 2.6; return; } if (r.br) { HS.last = r; return brokeCall(r); } if (!isP(r) && atH(r)) return garCall(r); HS.last = r; if (r.k === 'kart') return kart(r); if (UF?.dv) { jsay('🛸 아직 배달하고 있어요 · 잠깐만 기다려 주세요', 2.4); return; } const v = r.sp ? spVeh(r) : myVeh(r), S = v.S, yaw = P.yaw, fs = Math.sin(yaw), fc = Math.cos(yaw); if (v.held || v.hk) { say('지금은 다른 차에 실려 있어요'); return; } if (r.sp) { if (jobCar(v)) { say('지금 임무에 쓰고 있는 차예요'); return; } if (v.arm) mechFree(v); if (v.mg) magFree(v); v.idle = 0; }
  gather(P.pos, 16); QS = QS.filter(t => t.s !== v.space); const off = S.off || 0, R = S.ride ? .8 : S.r + .12;
  const fit = (x, z) => { const g = ground(x, z), y = Math.abs(g - P.pos.y) < 2.5 ? g : P.pos.y, c = clearAt(x, z, y, R, S.h); if (!c) return null; if (!S.ride) { const a = clearAt(x + fs * off, z + fc * off, y, R, S.h), b = clearAt(x - fs * off, z - fc * off, y, R, S.h); if (!a || !b || Math.abs(a.y - b.y) > off * .7) return null; } return c; };
  let q = null; for (const road of [0, 1]) for (const d of S.ride ? [2, 2.6, 3.4, 4.5] : [3.2, 4.4, 6, 8, 10.5]) for (let i = 0; i < 12 && !q; i++) { const a = fanYaw(yaw - .5, i), s = Math.sin(a), c = Math.cos(a), x = P.pos.x + s * d, z = P.pos.z + c * d; if (!road && roadGap(x, z) < (S.ride ? 1 : 1.8)) continue; let ok = true; for (let e = 1; e < d && ok; e += 1.2) { const u = P.pos.x + s * e, w = P.pos.z + c * e, g = ground(u, w); ok = !!clearAt(u, w, Math.abs(g - P.pos.y) < 2.5 ? g : P.pos.y, .25, 1.2); } if (ok) q = fit(x, z); }
  if (!q) { say(`여기는 ${jo(S.n, '을', '를')} 놓을 자리가 없어요 · 조금 넓은 곳에서 불러 보세요`); msgT = 2.6; return; }
  const gone = clearOut(r); if (!r.sp && !isP(r) && ufoPost(v, q, yaw, jo(catN(r.k), '이', '가') + ' 왔어요' + gone)) return;
  const rs = v.rs; homeVeh(v); v.rs = rs || 0; v.pos.copy(q); v.yaw = yaw; v.out = true; v.jam = 0; if (v.hp < .6) smO = v; vsync(v); pose(v); if (isP(r)) { HS.pop = { v, t: 0 }; v.g.scale.setScalar(.2); noise(.07, 2200, .12, 'bandpass'); noise(.09, 1500, .12, 'bandpass', .12); return; } [330, 440, 660].forEach((f, i) => beep(f, .1, 'triangle', .08, i * .07)); say(`${jo(catN(r.k), '이', '가')} 왔어요` + gone + (touch ? '' : ' · 다가가서 E로 타기')); msgT = 2.4;
}
// ---------------------------------------------------------------- 개조: 단계마다 값이 오른다
const UPS = { hp: ['🛡️', '튼튼한 장갑', l => `내구도 최대치 ${100 + l * 20}`, 20000], en: ['🔋', '큰 배터리', l => `에너지 최대치 ${100 + l * 20 + (ME.read.robotbook ? 20 : 0)}`, 20000], leg: ['👟', '빠른 다리', l => `걷기·달리기·수영 속도 +${l * 6}%`, 25000], eco: ['🍃', '절전 회로', l => `에너지가 ${l * 10}% 덜 닳아요`, 25000], pad: ['🧽', '충격 흡수재', l => `받는 피해 -${l * 8}%`, 25000], jump: ['🏀', '점프 스프링', l => `뛰는 힘 +${l * 8}%`, 30000], fix: ['🔧', '자가 수리', l => `내구도가 ${l * 3}씩 1분마다 저절로 회복돼요`, 40000] }, UPX = [1, 2, 3.5, 5, 7], upCost = k => UPS[k][3] * UPX[upL(k)];
// ---------------------------------------------------------------- 창
const hb = (j, t, c = '', dis) => `<button data-h="${j}" class="${c}"${dis ? ' disabled' : ''}>${t}</button>`, rowH = (i, n, d, b) => `<div class="it"><span class="ic">${i}</span><div>${n}<small>${d}</small></div>${b}</div>`, sw = c => `<u class="sw" style="background:${c}"></u>`;
const VIEW = {
  up: () => ['🤖 로봇 개조실', `<div class="list">${Object.keys(UPS).map(k => { const [i, n, d] = UPS[k], l = upL(k), m = UPN[k]; return rowH(i, `${n} <span class="pip">${'●'.repeat(l)}${'○'.repeat(m - l)}</span>`, l < m ? d(l + 1).replace(/\d+/, v => `${d(l).match(/\d+/)[0]} → ${v}`) : d(l), l < m ? hb('up:' + k, won(upCost(k)), 'go', ME.won < upCost(k)) : '<span class="nw">끝까지 개조함</span>'); }).join('')}</div>`],
  auto: () => store('🚘 부릉 오토샵', garTxt(), k => !PORT.has(k)),
  cyc: () => store('🚲 따르릉 자전거포', '접어서 들고 다니는 탈것이에요 · 바깥 어디서나 탈것 버튼으로 꺼내요', k => PORT.has(k)),
};
function store(t, s, f) {   // 사고파는 창.  f 이 가게에서 다루는 종류
  if (HS.buy) { const k = HS.buy; return ['🎨 색 고르기', rowH(catI(k), `${catN(k)} <b>${won(CPRI[k])}</b>`, catD(k), hb('back', '뒤로')) + `<div class="sws">${(k === 'kart' ? ['#e8433b'] : k === 'taxi' ? ['#ff9a3c', '#f2c14e', '#8d93a8'] : k === 'tuned' ? [TUNC, ...COLS.filter(c => c !== '#8a6bbf')] : k === 'rbike' ? ['#2456c8', ...COLS.filter(c => c !== '#4d86c4')] : COLS).map(c => `<button data-h="col:${c}" style="background:${c}" aria-label="색 ${c}"></button>`).join('')}</div><small>색을 누르면 바로 사요</small>`]; }
  return [t, `<small class="fx">${s}</small><div class="list">${f('kart') ? nextRow() : ''}${ME.cars.map((r, j) => f(r.k) ? rowH(catI(r.k), `${catN(r.k)} ${sw(r.c)}`, '내 탈것 · 팔면 산 값의 80%를 받아요', hb('sell:' + j, HS.sell === j ? '정말?' : `팔기 ${won(CPRI[r.k] * .8)}`)) : '').join('')}${Object.keys(CPRI).filter(f).map(k => { const n = unl(k) ? buyNo(k) : `이야기 ${UNL[k]}장을 마치면 들어와요 · 최고 시속 ${kmh(topSpd(k))}km`; return rowH(unl(k) ? catI(k) : '🔒', catN(k), n || catD(k), hb('buy:' + k, won(CPRI[k]), 'go', !!n || ME.won < CPRI[k])); }).join('')}</div>`];
}
const openCyc = () => { HS.buy = null; HS.sell = -1; openBag('cyc'); }, openAuto = () => { HS.buy = null; HS.sell = -1; openBag('auto'); }, openUp = () => openBag('up');
function homeTab() {
  const out = (!here?.in || homeCall()) && !P.veh && !P.kart && !P.swim && !P.sit, D = { auto: '차를 사고파는 곳', cyc: '들고 다니는 자전거, 킥보드, 스케이트보드를 사고파는 곳', tune: '능력치를 올리는 곳' }, S = shops.filter(q => D[q.k]);
  return rowH('🏡', `내 집 · ${HM[ME.home].n}`, `${garTxt()} · 자면 에너지가 가득 차요 · ${distT(homeP(ME.home))}`, hb('home:' + ME.home, '안내') + (jobBusy() ? '' : hb('hgo', '바로 이동', 'go'))) + nextRow() + callL().map((r, j) => rowH(catI(r.k), catN(r.k) + (r === BIKE || r.sp ? '' : ' ' + sw(r.c)), (hurtR(r) ? hpTxt(r) + ' · ' : '') + catD(r.k), garBtn(r, j, out))).join('') + S.map(q => rowH(q.i, q.n, `${D[q.k]} · ${distT(shopPos(q))}`, hb('shop:' + q.k, '안내', 'go'))).join('') + HM.map((m, j) => j && j !== ME.home ? rowH('🏠', `${m.n} <b>${won(homeCost(j))}</b>`, `차고 ${m.slots}칸 · ${houses[m.i].no}번지 · ${distT(homeP(j))}`, hb('home:' + j, '안내')) : '').join('');
}
function openHouse(j) { const m = HM[j], w = homeCost(j); openPick(`🏠 ${houses[m.i].no}번지 ${m.n}`, [['🏡', '이 집으로 이사하기', `차고 ${m.slots}칸 (지금 ${slots()}칸) · 자면 내구도 +${m.hp}` + (ME.home ? ' · 지금 집을 절반 값에 넘긴 가격이에요' : homeOff(j) ? ' · 어부 할아버지가 깎아 준 값이에요' : ''), w, () => moveHome(j), '이사하기']]); }
function moveHome(j) { if (carsN() > HM[j].slots) { say('그 집 차고에는 지금 가진 차가 다 들어가지 않아요'); msgT = 3; return; } ME.home = j; note('home'); dock(); [523, 659, 784, 1047].forEach((f, i) => beep(f, .16, 'triangle', .08, i * .09)); say(`🏡 이제 ${houses[HM[j].i].no}번지가 내 집이에요! 차고 안에서 탈것 버튼을 누르면 내 차를 골라 탈 수 있어요`); msgT = 6; saveMe(); }
const navH = (i, p, n) => { NAV = { n, x: p.x, z: p.z, y: p.y, F: null }; JB.nT = 0; closeBag(); jsay(`🧭 ${i} ${n}까지 안내할게요`, 2.4); };
function homeClick(j) {
  const a = j.slice(0, j.indexOf(':') < 0 ? 99 : j.indexOf(':')), b = j.slice(a.length + 1); BG.note = ''; if (a !== 'sell') HS.sell = -1;
  if (a === 'mend' || a === 'away' || a === 'fixs') garClick(a, b);
  if (a === 'up') { const w = upCost(b); if (upL(b) < UPN[b] && ME.won >= w) { spend(w); ME.up[b] = upL(b) + 1; if (b === 'hp') ME.hp = Math.min(hpMax(), ME.hp + 20); if (b === 'en') ME.en = Math.min(enMax(), ME.en + 20); note('up:' + b); BG.note = `${UPS[b][0]} ${UPS[b][1]} ${upL(b)}단계! ${UPS[b][2](upL(b))}`; for (let i = 0; i < 4; i++) noise(.06, 2400, .12, 'bandpass', i * .12); saveMe(); } }
  if (a === 'buy' && unl(b)) HS.buy = b; if (a === 'back') HS.buy = null;
  if (a === 'col') { const k = HS.buy; if (CPRI[k] && unl(k) && !buyNo(k) && ME.won >= CPRI[k]) { spend(CPRI[k]); const r = { k, c: b }; ME.cars.push(r); HS.last = r; HS.buy = null; if (ME.home && !isP(r) && k !== 'scooter') ME.flag.gr = keyR(r); dock(); note('car:' + k); BG.note = `${jo(catN(k), '을', '를')} 샀어요! ` + (isP(r) ? '접어서 챙겼어요 · 밖에서 탈것 버튼으로 꺼내세요' : (shopOut(r) ? '가게 앞에 세워 뒀어요 · ' : '집으로 보냈어요 · ') + (k === 'scooter' ? '두고 가면 집 앞에 서 있어요' : '두고 가면 집 차고로 돌아가요')); saveMe(); } }
  if (a === 'sell') { const r = ME.cars[+b]; if (r && HS.sell !== +b) HS.sell = +b; else if (r) { HS.sell = -1; const v = HS.v.find(v => v.rec === r); if (v && jobCar(v)) BG.note = '지금 임무에 쓰고 있는 차예요'; else { if (v) v.out = false; if (r.k === 'kart') hideKart(); ME.cars.splice(+b, 1); if (HS.last === r) HS.last = null; earn(CPRI[r.k] * .8, 'sell'); dock(); BG.note = `${jo(catN(r.k), '을', '를')} 팔았어요`; saveMe(); } } }
  if (a === 'call') { const r = callL()[+b]; closeBag(); return callVeh(r); } if (a === 'hgo') { closeBag(); return goHome(); } if (a === 'home') return navH('🏡', homeP(+b), HM[+b].n); if (a === 'shop') { const q = shops.find(q => q.k === b); return navH(q.i, shopPos(q), q.n); }
  drawBag();
}
// ---------------------------------------------------------------- 이야기에 나오는 사람(by)과 이야기에 쓰는 물건.  단계에 더 쓰는 것: o 그 자리에 보이는 물건
const sh_ = (x, z, l, go_, o = {}) => ({ a: 'hand', x, z, y: (o.y ?? TY(x, z) + .5), n: o.n || '', l, go: go_, ...o });
const STP = {
  pirate: { by: { n: '늙은 어부', look: 2, x: 50, z: 497, bye: '바다는 오늘도 짜구먼. 자네도 녹슬지 않게 조심하게!' } },
  star: { by: { n: '천문대 박사', look: 6, x: -730, z: -678, bye: '별은 밤에만 빛난다는 걸 잊지 말게!' } },
  racer: { by: { n: '서킷 정비사', look: 5, x: 296, z: 384.4, bye: '운전은 손이 아니라 엉덩이로 하는 거야!' } },
};
for (const [q, k] of [['pirate', 'hover'], ['monster', 'monster'], ['racer', 'race']]) if (ME.sq[q]?.d) (ME.flag.had ||= {})[k] = 1;   // 예전 사이드 퀘스트로 얻은 차는 그대로 둔다
ME.sq = {}; ME.jobs = ME.jobs.filter(m => !m.sq);   // 메인 스토리의 임무는 8g_story.js가 다시 만든다
const PROPS = {
  mound: () => { blobN(9, () => { blob('#8a5a3a', 0, .02, 0, .7, .24); blob('#a5714a', .2, .08, .1, .4, .2); }); for (const s of [-1, 1]) rotAt(0, .3, 0, s * Math.PI / 4, () => cb('#e8433b', 0, 0, 0, .8, .05, .14)); },
};
function propOf(k) { return HS.pr[k] ??= (() => { const m0 = matSet; matSet = 'w'; const g = part(PROPS[k]); matSet = m0; g.visible = false; scene.add(g); return g; })(); }
marks.push({ i: '🏡', get on() { return ME.home > 0; }, get x() { return houses[HM[ME.home].i ?? 0].x; }, get z() { return houses[HM[ME.home].i ?? 0].z; } });
for (let j = 1; j < HM.length; j++) marks.push({ i: '🏷️', get on() { return ME.home !== j; }, x: homeP(j).x, z: homeP(j).z });
// 팔려고 내놓은 집 앞의 푯말
HM.forEach((m, j) => { if (!j) return; const h = houses[m.i], [x, z] = toW(h, h.p.xL + 1.5, 10.9); m.sign = LM(x, z, h.a, (g, s) => { for (const q of [-.62, .62]) cb('#8a5a3a', q, -.4, 0, .1, 1.9, .1); cb('#fffdf5', 0, .62, 0, 1.5, .96, .08); panel(['🏠 집 팝니다', `차고 ${m.slots}칸`], '#fffdf5', '#b8431a', 0, 1.1, .045, 1.42, .88); col(-.7, -.2, -.08, .7, 1.6, .08); m.cols = cols; m.it = item(V3(0, 1, .3), () => `${m.n} 살펴보기`, () => openHouse(j), { r: 2.6, id: '집 팝니다' }); }); m.y = m.it.pos.y; });
// ---------------------------------------------------------------- 메인 스토리에서 만날 차례인 사람: 가까이 가면 먼저 말을 건다
const byOf = k => STP[k].by, talks = k => !!k && stWho() === k;
HS.g = (() => { addFolk({ look: 0 }); const n = folk.pop(); n.on = false; n.k = null; n.item.pri = .45; n.item.r = 2.8; n.item.label = () => talks(n.k) ? jo(n.name, '과', '와') + ' 이야기하기' : n.name + '에게 인사하기'; n.item.act = () => { n.stop = 5; n.wave = 1.2; n.hi = 1; if (talks(n.k)) stMeet(n); else speak(n, byOf(n.k).bye || '부탁해요!'); }; return n; })();
HS.bang = REQG[0].clone(); HS.bang.visible = false; scene.add(HS.bang);
marks.push({ i: '❗', get on() { return HS.g.on && talks(HS.g.k); }, get x() { return HS.g.x; }, get z() { return HS.g.z; } });
const offGive = n => { n.on = n.m.visible = false; n.y = n.item.pos.y = -999; n.k = null; };
function giveStep(dt) {
  const n = HS.g; if ((HS.gt = (HS.gt || 0) - dt) < 0) {
    HS.gt = .4; const w = stWho(), near = w && hyp(byOf(w), P.pos) < 105; if (n.on) { const d = hyp(n, P.pos); if (d > 125 || !talks(n.k) && d > 40 && !inView(n) || near && n.k !== w) offGive(n); }
    if (!n.on) { let e = 105, b = null; for (const k of Object.keys(STP)) { const y = byOf(k); if (!(near ? k === w : talks(k))) continue; const d = hyp(y, P.pos); if (d < e) { e = d; b = k; } } if (b) { const y = byOf(b); setId(n, { name: y.n, no: 0, look: y.look, size: 1.04, n: null, t: 0, met: true }); Object.assign(n, { on: true, k: b, x: y.x, z: y.z, y: TY(y.x, y.z), hi: 0, yaw: Math.atan2(P.pos.x - y.x, P.pos.z - y.z), want: undefined, v: 0, stuck: 0, hop: 0, wave: 0, gasp: 0, stop: 0, talk: 0 }); } }
  }
  const a = HS.bang; a.visible = false;
  if (n.on) {   // 가까이 온 사람에게 두세 걸음 다가와 말을 건다.  이야기가 끝나면 제자리로 돌아간다
    const keep = [QS, QC], y = byOf(n.k), d = hyp(n, P.pos), h = Math.hypot(n.x - y.x, n.z - y.z), on = talks(n.k), foot = !P.veh && !P.kart && !P.sit; n.stop = Math.max(0, n.stop - dt); if (on && !n.hi && d < 13 && !BG.on) { n.hi = 1; n.wave = 1.6; n.go = 6; speak(n, stBeat().hi, 4.5); beep(660, .1, 'triangle', .07, 0, 880); }
    n.go = Math.max(0, (n.go || 0) - dt); const to = n.go > 0 && foot && d > 2.1 && h < 5 ? [P.pos.x, P.pos.z] : n.go <= 0 && d > 4 && h > .7 ? [y.x, y.z] : null; if (!to && d < 6) n.stop = Math.max(n.stop, .2); footStep(n, to, 1.5, dt); [QS, QC] = keep;
    if (on && n.m.visible && !(bubN === n && bubT > 0)) { a.visible = true; a.position.set(n.x, n.y + (n.top + .3) * n.size + Math.abs(Math.sin(clock * 3)) * .1, n.z); a.rotation.y = clock * 2; }
  }
}
dock(); if (!ME.flag.hut) { const [x, z] = toW(hutQ, 1.6, 5.2); go(x, z, hutQ.a + Math.PI - .25); }   // 처음에는 내 오두막 앞에서 시작한다
function homeStep(dt) {
  if (TTL.on) return; if (!ME.flag.hut && msgT <= 0 && !BG.on) { ME.flag.hut = 1; jsay('🏚️ 항구 옆 오두막이 내 집이에요 · ' + (touch ? '탈것 버튼을' : 'R을') + ' 누르면 낡은 자전거를 꺼내요', 6); saveMe(); }
  if ((HS.t -= dt) < 0) { HS.t = .3; const U = new Set(); for (const m of onJobs()) { const s = m.sq && stepOf(m), k = s && s.o; if (k && !(s.nt && night < .5) && !U.has(k) && hyp(s, P.pos) < 140) { U.add(k); const g = propOf(k); g.position.set(s.x, s.oy ?? TY(s.x, s.z), s.z); g.visible = true; } } for (const k in HS.pr) if (!U.has(k)) HS.pr[k].visible = false; }
  if (HS.pop) { const q = HS.pop, u = Math.min(1, q.t += dt / .28); q.v.g.scale.setScalar(.2 + .8 * u * (2 - u)); if (u >= 1) HS.pop = null; }
  if (HS.t === .3) kartHome(); if (P.kart && !P.veh && cur >= 0 && (P.speed > .5 || Math.hypot(stick.x, stick.y) > .12 || keys.KeyW || keys.KeyS || keys.ArrowUp || keys.ArrowDown) && !(HS.gt0 > clock)) { const s = items.find(t => t.own?.on && /셔터$/.test(t.id)); if (s && Math.hypot(s.pos.x - P.pos.x, s.pos.z - P.pos.z) < 7) { s.act(); HS.gt0 = clock + 3; } }   // 카트로 다가가도 차고 셔터가 열린다
  giveStep(dt);
}
{ const base = updLife; updLife = dt => { base(dt); homeStep(dt); }; }
Object.assign(window.demo, { inGar, homeCall, garR, garCall, foldUp, shopOut, outSave, outBack, buyNo, carsN, openCyc, kartHome, isP, keyR, HS, HM, CPRI, STP, UPS, BIKE, mine, myVeh, callVeh, callKey, dock, homeClick, openAuto, openUp, openHouse, moveHome, atHome, rested, hpMax, enMax, upL, slots, homeP, spots, jobBusy, homeCost });
