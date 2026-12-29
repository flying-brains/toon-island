// ================================================================ 돈 쓸 곳: 집과 차고, 오토샵, 로봇 개조실 / 사이드 퀘스트: 단서를 모아야 풀리고 한 번만 할 수 있는 일
// ME.home 사는 집(HM의 번호, 0 = 오두막), ME.cars 산 탈것 [{k 종류, c 색}], ME.up 개조 단계, ME.sq 사이드 퀘스트 { 이름: { c 찾은 단서 번호들, d 끝냄 } }
var HS = { v: [], buy: null, sell: -1, open: null, last: null, t: 0, clue: null, near: null, txt: null, pr: {} };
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
const CPRI = { board: 8000, fbike: 12000, kick: 15000, scooter: 35000, kart: 70000, mini: 110000, atv: 130000, van: 160000, sedan: 210000, taxi: 240000, moto: 260000, pickup: 280000, suv: 340000, jeep: 400000, sport: 700000, tuned: 800000, camper: 900000 }, BIKE = { k: 'cycle', c: '#9a6b4a' };
const catS = k => CARS[k] || VS[k], catN = k => k === 'kart' ? '카트' : k === 'cycle' ? '낡은 자전거' : catS(k).n, catI = k => k === 'kart' ? '🏎️' : catS(k).i, kmh = v => Math.round(v * FAST * 3.6), catD = k => { if (k === 'heli') return '하늘을 날며 자석으로 차를 들어요'; const q = SPEC[k] || [KTOP, .7, 22, .8]; return `최고 시속 ${kmh(q[0])}km · 험한 길 ${q[1] >= .8 ? '아주 잘 달림' : q[1] >= .55 ? '보통' : '약함'} · ${q[3] >= 1.3 ? '아주 튼튼' : q[3] >= .8 ? '튼튼' : '가벼움'}` + (k === 'tuned' ? ' · 니트로를 쓰면 잠깐 스포츠카보다 훨씬 빨라요' : k === 'taxi' ? ' · 길가 손님을 태우고 요금을 벌어요' : k === 'camper' ? ' · 어디서든 옆문으로 들어가 잘 수 있어요 · 짐 나르기 알바 가능' : k === 'van' || k === 'pickup' ? ' · 짐 나르기 알바 가능' : ''); };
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
  tale: () => { const q = HS.tale.q; return [`${q.i} ${q.by.n}`, `<div class="list"><p class="cl">“${q.by.tell}”</p></div><div class="sum"><span>📜 사이드 퀘스트 <b>${won(q.won)}</b></span><span class="yn">${hb('no', '다음에요')}${hb('yes', '도와줄게요', 'go')}</span></div>`]; },
  clue: () => { const [q, i] = HS.clue, s = sqOf(q.id), n = s.c.length, m = q.c.length; return [`📜 ${q.n}`, `<div class="list"><p class="cl">${q.c[i][2]}</p></div><div class="sum"><span>단서 ${n}/${m}${n === m ? ' · 이제 할 수 있어요!' : ''}</span><button data-a="close" class="go">알겠어요</button></div>`]; },
};
function store(t, s, f) {   // 사고파는 창.  f 이 가게에서 다루는 종류
  if (HS.buy) { const k = HS.buy; return ['🎨 색 고르기', rowH(catI(k), `${catN(k)} <b>${won(CPRI[k])}</b>`, catD(k), hb('back', '뒤로')) + `<div class="sws">${(k === 'kart' ? ['#e8433b'] : k === 'taxi' ? ['#ff9a3c', '#f2c14e', '#8d93a8'] : k === 'tuned' ? [TUNC, ...COLS.filter(c => c !== '#8a6bbf')] : COLS).map(c => `<button data-h="col:${c}" style="background:${c}" aria-label="색 ${c}"></button>`).join('')}</div><small>색을 누르면 바로 사요</small>`]; }
  return [t, `<small class="fx">${s}</small><div class="list">${f('kart') ? nextRow() : ''}${ME.cars.map((r, j) => f(r.k) ? rowH(catI(r.k), `${catN(r.k)} ${sw(r.c)}`, '내 탈것 · 팔면 산 값의 절반을 받아요', hb('sell:' + j, HS.sell === j ? '정말?' : `팔기 ${won(CPRI[r.k] / 2)}`)) : '').join('')}${Object.keys(CPRI).filter(f).map(k => { const n = unl(k) ? buyNo(k) : `이야기 ${UNL[k]}장을 마치면 들어와요 · 최고 시속 ${kmh(topSpd(k))}km`; return rowH(unl(k) ? catI(k) : '🔒', catN(k), n || catD(k), hb('buy:' + k, won(CPRI[k]), 'go', !!n || ME.won < CPRI[k])); }).join('')}</div>`];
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
  if (a === 'sell') { const r = ME.cars[+b]; if (r && HS.sell !== +b) HS.sell = +b; else if (r) { HS.sell = -1; const v = HS.v.find(v => v.rec === r); if (v && jobCar(v)) BG.note = '지금 임무에 쓰고 있는 차예요'; else { if (v) v.out = false; if (r.k === 'kart') hideKart(); ME.cars.splice(+b, 1); if (HS.last === r) HS.last = null; earn(CPRI[r.k] / 2, 'sell'); dock(); BG.note = `${jo(catN(r.k), '을', '를')} 팔았어요`; saveMe(); } } }
  if (a === 'call') { const r = callL()[+b]; closeBag(); return callVeh(r); } if (a === 'hgo') { closeBag(); return goHome(); } if (a === 'home') return navH('🏡', homeP(+b), HM[+b].n); if (a === 'shop') { const q = shops.find(q => q.k === b); return navH(q.i, shopPos(q), q.n); }
  if (a === 'tale') { closeBag(); return openTale(SQ[b], JB.src, 1); } if (a === 'yes') { const { q } = HS.tale; closeBag(); note('tale:' + q.id); return takeClue({ q, i: 0 }); } if (a === 'no') { const { b: t, o } = HS.tale; closeBag(); return o ? openOffers(t) : t && MENU[t.k] ? openTill(t) : undefined; }
  if (a === 'sq') HS.open = HS.open === b ? null : b; if (a === 'sre') { startSide(SQ[b]); closeBag(); return; } if (a === 'sgo') { const m = sideJob(b); if (m) { JB.free = 0; navTo(m); closeBag(); return jsay(`🧭 ${goText(m)}`, 2.6); } } if (a === 'sq0') { const m = sideJob(b); if (m) fail(m, '스스로 포기했어요'); }
  drawBag();
}
// ---------------------------------------------------------------- 사이드 퀘스트: by 첫 단서(c[0])를 건네는 사람, c 단서 [x, z, 글], s 단계(임무와 같은 모양), end 끝낸 뒤의 이야기, ru 주민이 들려주는 소문
// 단계에 더 쓰는 것: o 그 자리에 보이는 물건, nt 밤에만, tm 이 단계부터 시간제한(초) — 시간제한이 있는 동안만 빠른 이동을 막는다
const sdoor = (k, v) => { const p = shopPos(shops.find(q => q.k === k && (q.v || 0) === (v || 0))); return [p.x, p.z, p.y]; }, sh_ = (x, z, l, go_, o = {}) => ({ a: 'hand', x, z, y: (o.y ?? TY(x, z) + .5), n: o.n || '', l, go: go_, ...o });
const SQ = {
  pirate: { by: { n: '늙은 어부', look: 2, x: 50, z: 497, bd: 'port', hi: '여보게, 잠깐 이리 와 보게!', tell: '해적섬 앞에서 그물을 걷는데 찢어진 보물 지도가 딸려 왔지 뭔가. 나는 무릎이 시려서 못 가네. 나머지 조각을 찾아 보물을 파내면 다 자네 걸세!', bye: '보물을 찾거든 이야기나 들려주게!' },
    i: '🗺️', n: '반쪽짜리 보물 지도', won: 60000, ru: '항구 마을 어부 할아버지가 그물에서 이상한 지도를 건졌대요', c: [[-306, 770, '어부가 그물에서 건진 지도 조각이다.<br>“보물은 이 섬에 묻지 않았다. 나머지 조각은 <b>야자수 해변</b>의 모래밭과 <b>등대 곶</b> 언덕에 숨겨 두었다. — 선장”'], [-850, 240, '모래에 반쯤 묻힌 지도 조각이다.<br>“X 표시는 바다가 아니라 땅 한가운데. <b>양 울음소리</b>가 들리는 곳이다.”'], [800, 640, '돌에 눌러 둔 지도 조각이다.<br>“<b>주황색 둥근 열매</b>가 줄지어 앉은 밭 옆을 파라.”']],
    s: () => [sh_(-462, 361, '땅 파기', '몽실 농장 호박밭 옆 파 보기', { o: 'mound', say: '쿵! 흙 속에서 무언가 걸렸어요' }), sh_(-462, 361, '상자 열기', '파낸 상자 열기', { o: 'chest' })], end: '해적의 보물은 해적섬이 아니라 농장 호박밭 옆에 묻혀 있었다. 상자에는 금화가 가득했다. 어부는 고맙다며 해변의 호버크래프트 열쇠를 내주었다.' },
  lens: { by: { n: '등대지기', look: 12, x: 808.2, z: 637.5, bd: 'light', hi: '저기요! 등대 좀 살려 주세요!', tell: '지난 폭풍에 등대 렌즈가 빠져서 날아가 버렸어요. 저는 등대를 비울 수가 없답니다. 렌즈를 찾아서 밤에 다시 끼워 주시겠어요?', bye: '렌즈를 찾으면 밤에 와 주세요. 기다릴게요!' },
    i: '🔦', n: '꺼진 등대의 렌즈', won: 55000, ru: '등대 불빛이 요즘 흐릿하죠? 등대지기가 도와줄 사람을 찾는대요', c: [[786, 628, '등대지기가 적어 준 쪽지다.<br>“폭풍에 등대 렌즈가 빠져 날아갔다. <b>별빛 천문대</b> 박사라면 어디로 떨어졌는지 보았을지도…”'], [-722, -660, '천문대 관측 기록이다.<br>“그날 밤 반짝이는 것이 산을 넘어 떨어졌다. <b>캠핑장</b> 손님도 보았다고 한다.”'], [-105, -50, '캠핑 일기다.<br>“번쩍이는 것이 <b>일곱 빛깔이 걸린 물가</b>에 첨벙 빠졌다. 등대 불은 <b>밤에만</b> 켜 볼 수 있다던데.”']],
    s: () => [sh_(-255, -262, '렌즈 건지기', '무지개 폭포 물가에서 렌즈 찾기', { o: 'lens', say: '수정 렌즈를 찾았어요! 깨지지 않게 등대로 가져가세요' }), sh_(800, 640, '렌즈 끼우기', '등대 곶에 렌즈 가져가기', { box: 1, nt: 1 })], fr: 1, end: '폭포에 빠졌던 렌즈를 되찾아 주었다. 등대는 다시 먼바다까지 환하게 비춘다.' },
  ring: { by: { n: '온천 손님', look: 1, x: -734, z: -550, bd: 'spa', hi: '어떡해… 혹시 까마귀 못 보셨어요?', tell: '목욕하는 동안 바위에 올려 둔 반지를 까마귀가 물고 가 버렸어요! 오늘 저녁에 꼭 필요한 반지예요. 제발 찾아 주세요!', bye: '저는 단풍카페에 메모를 남겨 둘게요. 부탁드려요!' },
    i: '💍', n: '까마귀가 물고 간 반지', won: 40000, ru: '솔숲 온천에서 반지를 잃어버린 손님이 발을 동동 구르고 있대요', c: [[-728, -535, '온천 손님이 적어 준 쪽지다.<br>“<b>까마귀</b>가 반지를 물고 갔어요. 어디로 갖다주시면 되는지는 놀이공원 옆 <b>단풍카페</b> 앞에 메모로 남겨 둘게요.”'], [470, -310, '카페 앞에 놓인 메모다.<br>“반지를 찾으시면 언덕 주택가 <b>135번지</b>로 가져와 주세요. 까마귀는 <b>큰 버섯이 자라는 숲</b>에 보물을 모은대요.”']],
    s: () => [sh_(10, -500, '둥지 뒤지기', '통통 버섯 숲에서 까마귀 둥지 찾기', { o: 'nest', say: '병뚜껑 사이에서 반지가 반짝여요!' }), (p => sh_(p.x, p.z, '반지 돌려주기', '135번지에 반지 돌려주기', { y: p.y, n: '135번지' }))(housePos(houses[134]))], end: '반지는 청혼 반지였다. 135번지 주민은 그날 저녁 청혼에 성공했다.' },
  bank: { by: { n: '은행 직원', s: ['bank'], hi: '손님, 잠깐만요… 조용히 드릴 말씀이 있어요', tell: '사실 어젯밤에 돈가방 하나가 사라졌어요. 소문이 나면 큰일이라 경찰에도 아직 말을 못 했답니다. 금고 앞에서 이 영수증을 주웠는데, 대신 알아봐 주시겠어요?', bye: '' },
    i: '💰', n: '사라진 돈가방', won: 70000, ru: '별별은행 직원이 요즘 안절부절못해요. 무슨 일이 있나 봐요', c: [[176, 482, '금고 앞에 떨어져 있던 영수증이다.<br>“검은 가방 하나, 삽 한 자루.” 뒷면에 <b>폐차장</b> 약도가 그려져 있다.'], [520, 470, '고물차에서 떨어진 쪽지다.<br>“차는 버렸다. 가방은 <b>공사장</b>에서 넘기기로 한 곳을 다시 정하자.”'], [535.9, 298, '작업 일지 사이에 낀 쪽지다.<br>“공사장은 사람이 많다. 가방은 <b>거대한 핀이 서 있는 곳</b> 옆에 숨긴다. 가방에 위치 추적기가 달렸으니 들면 <b>곧바로</b> 옮길 것.”']],
    s: () => [sh_(-385, 625, '가방 집어 들기', '우당탕 볼링장 근처에서 돈가방 찾기', { o: 'bag', say: '삐삐삐! 추적기가 켜졌어요. 도둑이 오기 전에 파출소로!' }), (p => sh_(p[0], p[1], '돈가방 넘기기', '섬 파출소에 돈가방 넘기기', { y: p[2], n: '섬 파출소', box: 1, tm: 260 }))(sdoor('police'))], end: '볼링장 옆에 숨겨 둔 돈가방을 제때 파출소에 넘겼다. 은행이 사례금을 보내왔다.' },
  star: { by: { n: '천문대 박사', look: 6, x: -730, z: -678, bd: 'obs', hi: '자네! 별똥별 떨어지는 소리 들었나?', tell: '며칠 전 별똥별이 셋으로 쪼개져 떨어졌네! 평생 기다린 일인데 망원경 앞을 떠날 수가 없어. 조각을 모두 모아다 주면 넉넉히 사례하지.', bye: '별은 밤에만 빛난다는 걸 잊지 말게!' },
    i: '☄️', n: '세 조각 난 별똥별', won: 65000, ru: '별빛 천문대 박사가 며칠째 잠도 안 자고 뭘 찾는대요', c: [[-738, -688, '박사가 건넨 메모다.<br>“별똥별이 셋으로 쪼개졌다. 떨어지는 소리는 <b>온천</b> 쪽에서도 들렸을 것이다.”'], [-716, -556, '온천 손님의 낙서다.<br>“쿵 소리가 세 번! 커다란 <b>구덩이</b>가 생겼다. 섬 서쪽 <b>숲길</b>을 걷던 친구도 보았단다.”'], [-560, -30, '숲길 산책자의 수첩이다.<br>“조각은 낮에는 돌멩이와 똑같다. <b>밤이 되어야</b> 빛난다.”']],
    s: () => [sh_(-762, -598, '별 조각 줍기', '운석 구덩이에서 빛나는 조각 찾기', { o: 'shard', nt: 1, say: '따뜻한 별 조각! 두 개 남았어요' }), sh_(-787.5, -620.5, '별 조각 줍기', '구덩이 서쪽에서 두 번째 조각 찾기', { o: 'shard', nt: 1, say: '두 번째 조각! 하나 남았어요' }), sh_(-790, -560, '별 조각 줍기', '구덩이 북쪽에서 마지막 조각 찾기', { o: 'shard', nt: 1, say: '세 조각을 모두 모았어요! 천문대로 가져가세요' }), sh_(-722, -660, '조각 맞추기', '별빛 천문대에 별 조각 가져가기', { box: 1 })], end: '밤에만 빛나는 별 조각 셋을 모아 천문대에 가져갔다. 박사는 별에 내 이름을 붙여 주었다.' },
  parcel: { by: { n: '우체국장', s: ['post'], hi: '마침 잘 오셨어요! 큰일 났어요', tell: '구름카페로 갈 얼음 소포가 헬리콥터에서 사라졌어요. 우체국 50년 역사에 처음 있는 일이에요! 어디에 떨어졌는지 찾아 주실 수 있나요?', bye: '' },
    i: '📦', n: '산꼭대기의 얼음 소포', won: 70000, ru: '섬 우체국장님이 잃어버린 소포 때문에 잠을 못 잔대요', c: [[24.4, 456, '우체국장이 건넨 분실 신고서다.<br>“얼음 소포 1개. 헬리콥터로 나르던 중 사라짐. <b>헬기장</b> 조종사에게 물어볼 것.”'], [-140, 490, '조종사의 비행 일지다.<br>“바람에 소포가 <b>섬에서 가장 높은 곳</b>에 떨어졌다. 추워서 얼어 있지만, 들고 내려오면 녹기 시작한다. 받는 곳은 <b>구름카페</b>.”']],
    s: () => [sh_(-425, -392, '소포 꺼내기', '구름 봉우리 꼭대기에서 소포 찾기', { o: 'box', say: '똑, 똑… 벌써 녹기 시작해요. 구름카페로 서두르세요!' }), (p => sh_(p[0], p[1], '소포 전하기', '녹기 전에 구름카페로 나르기', { y: p[2], n: '구름카페', box: 1, tm: 330 }))(sdoor('cafe'))], end: '산꼭대기의 소포를 녹기 전에 배달했다. 안에 든 것은 구름카페의 비밀 재료, 만년설이었다.' },
  ghost: { by: { n: '공원 경비원', look: 8, x: 494.8, z: -399.6, bd: 'park', hi: '저, 저기… 혹시 유령 믿으세요?', tell: '밤마다 아무도 없는 놀이공원에서 웃음소리가 들려요! 저는 무서워서 도저히 못 가 보겠어요. 누가 있는지 대신 알아봐 주실래요?', bye: '조, 조심하세요…!' },
    i: '👻', n: '놀이공원의 꼬마 유령', won: 50000, ru: '구름 놀이공원 경비원이 밤마다 덜덜 떨고 있대요. 유령이라도 나오나?', c: [[520, -440, '경비원이 보여 준 일지다.<br>“문 닫은 뒤 웃음소리가 들렸다. 발자국은 <b>미로</b> 쪽으로 이어진다.”'], [225, -352, '미로 벽 밑에 떨어진 그림이다.<br>꼬마 유령이 <b>대포</b>를 구경하는 그림. 귀퉁이에 “<b>깜깜할 때만</b> 나와서 놀아”라고 적혀 있다.'], [310, -470, '대포 옆에 남은 쪽지다.<br>“같이 놀 친구 구함. <b>초코과자</b>를 주면 더 좋음.”']],
    s: () => [sh_(455, -425, '유령에게 인사하기', '밤에 놀이공원에서 유령 찾기', { o: 'ghost', nt: 1, say: '“나 잡아 봐라!” 유령이 쌩 도망갔어요' }), sh_(500, -480, '유령에게 다시 인사하기', '도망간 유령 찾기', { o: 'ghost', nt: 1, say: '“헤헤, 잘 찾네! 배고프다…”' }), sh_(500, -480, '초코과자 건네기', '유령에게 초코과자 주기', { o: 'ghost', nt: 1, need: 'choco' })], end: '밤마다 웃던 것은 친구가 필요했던 꼬마 유령이었다. 초코과자를 받고 숨겨 둔 동전을 몽땅 내주었다.' },
  lake: { by: { n: '호수식당 주인', s: ['bunsik', 1], hi: '어서 오세요! 혹시 호수 괴물 이야기 들어 보셨어요?', tell: '거울 호수에 목이 긴 괴물이 산대요! 사진만 있으면 우리 식당이 섬에서 제일 유명해질 텐데… 괴물 사진을 찍어다 주시면 사례는 두둑이 할게요.', bye: '' },
    i: '🦕', n: '거울 호수의 그림자', won: 50000, ru: '거울 호수에 커다란 그림자가 산대요. 호수식당 주인이 자세히 안다나 봐요', c: [[32.1, 57.9, '식당 주인이 만든 전단이다.<br>“괴물 사진을 찾습니다! 처음 본 손님은 호숫가 <b>캠핑장</b> 옆 정자에 있었어요.”'], [-118, -20, '떨리는 글씨의 쪽지다.<br>“호수에서 긴 목을 봤다! <b>몽실 농장</b> 할아버지는 놀라지도 않더라. 뭔가 알고 있는 게 분명하다.”'], [-440, 385, '농장 할아버지의 편지다.<br>“그놈은 늘 <b>호수 한가운데</b>에 있지. 가까이 가려면 <b>나룻배</b>를 저어야 해.”']],
    s: () => [{ a: 'pass', x: -200, z: 80, y: LAKE.y, r: 17, n: '호수 한가운데', go: '나룻배를 저어 호수 한가운데로 가기', say: '찰칵! 긴 목의 정체는… 뒤집힌 오리배였어요. 호수식당에 알려 주세요' }, (p => sh_(p[0], p[1], '사진 보여 주기', '호수식당에 사진 가져가기', { y: p[2], n: '호수식당' }))(sdoor('bunsik', 1))], end: '호수 괴물은 오래전에 떠내려간 오리배였다. 호수식당은 그 사진을 가장 좋은 자리에 걸어 두었다.' },
  racer: { by: { n: '서킷 정비사', look: 5, x: 296, z: 384.4, bd: 'race', hi: '어이, 운전 좀 하는 친구! 잠깐만!', tell: '이 서킷에는 전설의 레이서가 있었어. 그런데 우승컵이 마지막 경주차와 함께 감쪽같이 사라졌지. 레이서가 남긴 편지가 있는데, 네가 한번 찾아볼래?', bye: '우승컵을 찾으면 꼭 여기로 가져와!' },
    i: '🏆', n: '전설의 레이서', won: 45000, ru: '번개 서킷 정비사가 사라진 우승컵을 찾는대요', c: [[264.4, 403.4, '빛바랜 편지다.<br>“나의 우승컵은 마지막에 몰던 차와 함께 사라졌다. 그 차에 기름을 넣어 준 <b>주유소</b>가 마지막 목격자다.”'], [538.1, 405.8, '주유소 장부다.<br>“7번 경주차, 시동 안 걸림. <b>차들이 네모나게 접히는 곳</b>으로 끌려감. 트렁크가 유난히 무거웠음.”']],
    s: () => [sh_(505, 480, '고물 상자 뒤지기', '덜컹 폐차장에서 우승컵 찾기', { o: 'chest', say: '먼지투성이 우승컵이에요! 서킷에 돌려주세요' }), sh_(300, 385, '우승컵 돌려주기', '번개 서킷에 우승컵 가져가기', { o: 'stand', box: 1 })], end: '폐차장에서 찾은 우승컵을 서킷에 돌려주었다. 전설의 레이서는 다시 이름을 되찾았고, 정비사는 경주차 열쇠를 모두 내주었다.' },
  tulip: { by: { n: '꽃집 주인', s: ['flower'], hi: '어머, 꽃 좋아하세요? 보여 드릴 게 있어요', tell: '세상에 하나뿐인 검은 튤립 이야기를 아세요? 할머니께 씨앗을 보낸다는 엽서만 오고 씨앗은 끝내 오지 않았대요. 그 씨앗을 찾아서 꽃을 피워 주시겠어요?', bye: '' },
    i: '🌷', n: '검은 튤립', won: 50000, ru: '봄봄꽃집에 세상에 하나뿐인 꽃 이야기가 전해 온대요. 주인에게 물어보세요', c: [[637.1, 66.1, '꽃집의 오래된 엽서다.<br>“<b>검은 튤립</b> 씨앗을 배편으로 보냅니다.” 도장은 <b>항구 마을</b> 부두.'], [60, 520, '부두 화물 기록이다.<br>“씨앗이 든 유리병, 파도에 휩쓸림. 물살은 <b>섬 서쪽 모래밭</b>으로 흐른다.”'], [745, 140, '풍차지기의 메모다.<br>“검은 튤립은 <b>풍차 꽃밭</b> 흙에서만 핀다. 심은 다음에는 꼭 <b>생수</b>를 줄 것.”']],
    s: () => [sh_(-822, 165, '유리병 줍기', '야자수 해변에서 유리병 찾기', { o: 'bottle', say: '유리병 속에서 씨앗이 달그락거려요' }), sh_(700.7, 131, '씨앗 심기', '풍차 꽃밭에 씨앗 심기', { o: 'mound', say: '톡톡, 흙을 덮었어요. 이제 생수를 주세요' }), sh_(700.7, 131, '생수 주기', '씨앗에 생수 주기', { o: 'sprout', need: 'water' })], end: '파도를 건너온 씨앗이 풍차 꽃밭에서 피었다. 꽃집은 검은 튤립에 내 이름표를 달아 주었다.' },
  monster: { nd: 3, by: { n: '폐차장 주인', look: 10, x: 512, z: 450, bd: 'yard', hi: '쉿! 괴물이 깨면 안 돼… 아니, 깨야 하는데!', tell: '저 보라색 덩치 말이야. 내가 십 년 걸려 만든 몬스터 트럭인데 시동이 안 걸려! 심장에 들어갈 큰 톱니바퀴를 동생이 어디다 흘렸거든. 찾아서 깨워 주면 저 녀석은 네 거야!', bye: '톱니바퀴를 찾으면 괴물 앞으로 가져와!' },
    i: '🛻', n: '잠자는 괴물', won: 40000, ru: '덜컹 폐차장에 보라색 괴물이 잠들어 있대요. 주인은 깨우고 싶어서 안달이고요', c: [[512, 450, '폐차장 주인이 그려 준 그림이다.<br>“사람 얼굴만 한 <b>톱니바퀴</b>. 동생이 <b>뚝딱 공사장</b>에서 일할 때까지는 분명히 들고 있었음.”'], [512, 300, '공사장 일지다.<br>“점심시간에 누가 톱니바퀴로 원반던지기를 함. 지나가던 경주차 뒤에 꽂힌 채 <b>번개 서킷</b> 쪽으로 사라짐.”'], [277.3, 384.4, '서킷 정비 기록이다.<br>“차 꽁무니에서 톱니바퀴가 나옴. 둥글고 묵직해서 <b>볼링장</b>에 공으로 팔았음. 잘 굴러간다고 좋아하더라.”']],
    s: () => [sh_(-368, 600, '톱니바퀴 줍기', '우당탕 볼링장에서 톱니바퀴 찾기', { o: 'gear', say: '볼링공 사이에 끼어 있었어요! 폐차장의 괴물에게 가져가세요' }), (p => sh_(p[0], p[1], '심장에 끼우기', '덜컹 폐차장에서 괴물 깨우기', { box: 1 }))(toW(FUN.yard, 6.4, -8))], end: '볼링공 노릇을 하던 톱니바퀴를 괴물의 심장에 끼웠다. 부르릉! 잠에서 깬 몬스터 트럭은 이제 내 차다.' },
}; for (const k in SQ) SQ[k].id = k;
const SQK = Object.keys(SQ), sqOf = k => ME.sq[k] ??= { c: [], d: 0 }, sideJob = k => ME.jobs.find(m => m.sq === k && m.state === 'on');
for (const k in ME.sq) if (!SQ[k]) delete ME.sq[k]; else ME.sq[k].c = [...new Set(ME.sq[k].c)].filter(i => SQ[k].c[i]); for (const m of [...ME.jobs]) if (m.sq && (!SQ[m.sq] || ME.sq[m.sq]?.d || m.state !== 'on')) ME.jobs.splice(ME.jobs.indexOf(m), 1);
function startSide(q) {   // 단서를 다 모았을 때, 또는 실패한 뒤 다시
  if (sqOf(q.id).d || sideJob(q.id) || sqOf(q.id).c.length < q.c.length) return; const m = { ...job('side', q.i, q.n, '', q.won, null, q.s(), q.fr ? { fr: 1 } : {}), sq: q.id, q: '사이드 퀘스트', id: 1 + Math.max(0, ...ME.jobs.map(o => o.id)) }; ME.jobs.push(m); if (!NAV) navTo(m); jsay(`${q.i} ${goText(m)}`, 4); saveMe();
}
function sideDone(m) { if (m.sq === 'main') return storyDone(m); const q = SQ[m.sq], s = sqOf(m.sq); s.d = 1; ME.jobs.splice(ME.jobs.indexOf(m), 1); JB.use.delete(m.id); earn(q.won, 'side'); note('side'); note('side:' + q.id); jsay(`🎉 사이드 퀘스트 완료! ${q.n} · +${won(q.won)}`, 5); [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .18, 'triangle', .08, i * .1)); dropNav(m); saveMe(); }
function takeClue(o) { const s = sqOf(o.q.id); if (s.c.includes(o.i)) return; s.c.push(o.i); note('clue'); clueOn(); beep(880, .1, 'triangle', .07, 0, 1180); beep(1180, .2, 'triangle', .07, .1, 1480); HS.clue = [o.q, o.i]; openBag('clue'); if (s.c.length === o.q.c.length) startSide(o.q); saveMe(); }
function sideTab() {
  const D = SQK.filter(k => ME.sq[k]?.d), A = SQK.filter(k => !ME.sq[k]?.d && ME.sq[k]?.c.length), n = SQK.length - D.length - A.length, cl = (q, L) => L.map(i => `<small class="cq">📜 ${q.c[i][2].replace('<br>', ' ')}</small>`).join('');
  return A.map(k => { const q = SQ[k], s = ME.sq[k], m = sideJob(k), all = s.c.length === q.c.length, op = HS.open === k; return `<div class="it"><span class="ic">${q.i}</span><div>${q.n}<small>${m ? `지금 할 일: ${goText(m)} (${m.st + 1}/${m.steps.length})` : all ? '다시 도전할 수 있어요' : `단서 ${s.c.length}/${q.c.length} · 단서 글에서 다음 장소를 찾아보세요`}</small>${all ? `<small class="py"><b>${won(q.won)}</b>${m && m.left !== null ? ` · ⏱ ${mmss(m.left)}` : ''}</small>` : ''}${op ? cl(q, s.c) : ''}</div>${hb('sq:' + k, op ? '접기' : '단서')}${m ? (m.left !== null ? hb('sq0:' + k, '포기') : '') + (NAV?.job === m.id ? '<span class="nw">안내 중</span>' : hb('sgo:' + k, '안내', 'go')) : all ? hb('sre:' + k, '시작', 'go') : ''}</div>`; }).join('') + (n ? `<p class="none sm">📜 아직 모르는 이야기 ${n}개 · 가게에서 알바를 알아보거나 명소에 가면 ❗ 표시가 뜬 사람이 부탁을 해요</p>` : '')
    + `<div class="hd2">✅ 완료한 사이드 퀘스트 ${D.length}/${SQK.length}</div>` + (D.map(k => { const q = SQ[k], op = HS.open === k; return `<div class="it"><span class="ic">${q.i}</span><div>${q.n}<small>${q.end}</small><small class="py">받은 돈 <b>${won(q.won)}</b></small>${op ? cl(q, q.c.map((_, i) => i)) : ''}</div>${hb('sq:' + k, op ? '접기' : '단서')}</div>`; }).join('') || '<p class="none sm">아직 없어요</p>');
}
// ---------------------------------------------------------------- 단서 쪽지와 퀘스트 물건
const CLUE = [], PROPS = {
  mound: () => { blobN(9, () => { blob('#8a5a3a', 0, .02, 0, .7, .24); blob('#a5714a', .2, .08, .1, .4, .2); }); for (const s of [-1, 1]) rotAt(0, .3, 0, s * Math.PI / 4, () => cb('#e8433b', 0, 0, 0, .8, .05, .14)); },
  chest: () => { cb('#8a5a3a', 0, 0, 0, .95, .46, .62); cb('#a5713f', 0, .46, 0, .99, .2, .66); for (const x of [-.34, .34]) cb('#ffcf4d', x, -.005, 0, .1, .68, .68); cb('#ffcf4d', 0, .38, .33, .16, .18, .05); },
  lens: () => { cyl('#ffcf4d', 0, .1, 0, .4, .12, .4, 16); cyl('#bfeaf7', 0, .16, 0, .33, .14, .2, 16); }, nest: () => { cyl('#8a6a45', 0, 0, 0, .5, .2, .38, 12); cyl('#5a4030', 0, .16, 0, .34, .05, .34, 12); for (const [x, z, c] of [[-.12, .05, '#ffd45e'], [.14, -.06, '#dfe5ea'], [.02, .16, '#e8433b']]) cb(c, x, .2, z, .1, .06, .1); },
  bag: () => { cb('#23283a', 0, 0, 0, .8, .46, .36); cb('#4a4f5e', 0, .22, 0, .82, .05, .38); cb('#23283a', 0, .54, 0, .34, .05, .07); for (const s of [-1, 1]) cb('#23283a', s * .15, .44, 0, .05, .12, .07); cb('#e8433b', .28, .46, 0, .08, .06, .08); }, box: () => { cb('#bfe3f2', 0, 0, 0, .8, .56, .6); cb('#fffdf5', 0, 0, 0, .14, .57, .61); cb('#fffdf5', 0, .2, 0, .81, .14, .61); },
  shard: () => { mesh(new THREE.OctahedronGeometry(.3), glow('#fff2a8'), 0, .34, 0); mesh(new THREE.OctahedronGeometry(.15), glow('#ffd45e'), .34, .16, .1); }, ghost: () => { const w = glow('#f1f4ff'); mesh(new THREE.SphereGeometry(.42, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), w, 0, .95, 0); mesh(new THREE.CylinderGeometry(.42, .5, .7, 14, 1, true), w, 0, .6, 0); for (const s of [-1, 1]) cb('#23283a', s * .15, .92, .39, .09, .15, .05); cb('#23283a', 0, .76, .42, .12, .07, .04); },
  bottle: () => { cyl('#8fd8c8', 0, .02, 0, .14, .36, .14, 10); cyl('#8fd8c8', 0, .38, 0, .06, .14, .06, 8); cyl('#c98d5a', 0, .5, 0, .07, .08, .06, 8); }, sprout: () => { blobN(9, () => blob('#8a5a3a', 0, .02, 0, .5, .16)); cyl('#5aa35c', 0, .1, 0, .03, .42, .025, 6); blobN(9, () => blob('#3a2a45', 0, .6, 0, .13, .17)); }, stand: () => { cb('#fffdf5', 0, 0, 0, .8, .7, .8); cb('#33506e', 0, .7, 0, .9, .08, .9); },
  gear: () => rotAt(0, .42, 0, .5, () => { cyl('#ffb347', 0, 0, 0, .3, .14, .3, 14, 'z'); cyl('#8a5a3a', 0, 0, 0, .11, .16, .11, 10, 'z'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cb('#ffb347', Math.cos(a) * .34, Math.sin(a) * .34 - .06, 0, .13, .13, .13); } }),
}; { const m0 = matSet; matSet = 'w';
  const g0 = part(() => { cb('#8a5a3a', 0, -.3, -.03, .06, 1.2, .06); cb('#fff3d6', 0, .5, .01, .46, .56, .025); for (let i = 0; i < 4; i++) cb('#a5714a', 0, .62 + i * .1, .027, .32 - (i % 2) * .08, .025, .008); cb('#e8433b', .12, .54, .03, .09, .09, .012); });
  for (const k of SQK) SQ[k].c.forEach(([x, z], i) => { if (!i) return; const q = SQ[k], g = g0.clone(), y = TY(x, z), o = { q, i, x, y, z, g, on: false, h: 0 }; g.position.set(x, y, z); g.visible = false; scene.add(g); o.it = { pos: V3(x, -999, z), label: () => '단서 살펴보기', act: () => takeClue(o), r: 2.2, tall: 1.4, pri: .5, id: '단서' }; worldItems.push(o.it); CLUE.push(o); }); matSet = m0; }
function clueOn() { for (const o of CLUE) { o.on = !(ME.sq[o.q.id]?.c.includes(o.i) || ME.sq[o.q.id]?.d); o.it.pos.y = o.on ? o.y + .8 : -999; if (!o.on) o.g.visible = false; } }
function propOf(k) { return HS.pr[k] ??= (() => { const m0 = matSet; matSet = 'w'; const g = part(PROPS[k]); matSet = m0; g.visible = false; scene.add(g); return g; })(); }
marks.push({ i: '📜', get on() { return !!HS.near; }, get x() { return HS.near?.x; }, get z() { return HS.near?.z; } }, { i: '🏡', get on() { return ME.home > 0; }, get x() { return houses[HM[ME.home].i ?? 0].x; }, get z() { return houses[HM[ME.home].i ?? 0].z; } });
for (let j = 1; j < HM.length; j++) marks.push({ i: '🏷️', get on() { return ME.home !== j; }, x: homeP(j).x, z: homeP(j).z });
for (let i = 0; i < 4; i++) LINES.push(() => { const L = SQK.filter(taleOn); return L.length ? SQ[pickOne(L)].ru : '섬의 비밀을 다 아시는 분이죠? 소문이 자자해요!'; });
// 팔려고 내놓은 집 앞의 푯말
HM.forEach((m, j) => { if (!j) return; const h = houses[m.i], [x, z] = toW(h, h.p.xL + 1.5, 10.9); m.sign = LM(x, z, h.a, (g, s) => { for (const q of [-.62, .62]) cb('#8a5a3a', q, -.4, 0, .1, 1.9, .1); cb('#fffdf5', 0, .62, 0, 1.5, .96, .08); panel(['🏠 집 팝니다', `차고 ${m.slots}칸`], '#fffdf5', '#b8431a', 0, 1.1, .045, 1.42, .88); col(-.7, -.2, -.08, .7, 1.6, .08); m.cols = cols; m.it = item(V3(0, 1, .3), () => `${m.n} 살펴보기`, () => openHouse(j), { r: 2.6, id: '집 팝니다' }); }); m.y = m.it.pos.y; });
// ---------------------------------------------------------------- 이야기를 꺼내는 사람: 가게 주인은 계산대에서, 명소의 주민은 가까이 가면 먼저 말을 건다
const byOf = k => (SQ[k] || STP[k]).by, taleOn = k => !!SQ[k] && (ME.flag.stc | 0) >= (SQ[k].nd || 0) && !ME.sq[k]?.d && !ME.sq[k]?.c.includes(0), taleShop = k => { const s = SQ[k].by.s; return s && shops.find(q => q.k === s[0] && (q.v || 0) === (s[1] || 0)); };
for (const k of SQK) SQ[k].by.q = taleShop(k);
function taleOf(b) { const k = b && !b.folk && SQK.find(k => taleOn(k) && (b.bd ? SQ[k].by.bd === b.k : SQ[k].by.q === b)); return k ? SQ[k] : null; }
function openTale(q, b, o) { HS.tale = { q, b, o }; if (b) HS.told = b; beep(620, .09, 'triangle', .08, 0, 760); beep(780, .1, 'triangle', .07, .1, 640); openBag('tale'); }   // b 가게나 게시판, o 알바 목록에서 눌렀으면 1
function taleRow(b) { const q = taleOf(b); return q ? `<div class="it"><span class="ic">${q.i}</span><div>${q.by.n}의 부탁<small>${q.by.hi}</small><small class="py">📜 사이드 퀘스트 · <b>${won(q.won)}</b></small></div>${hb('tale:' + q.id, '이야기 듣기', 'go')}</div>` : ''; }
const talks = k => !!k && (stWho() === k || taleOn(k));   // 부탁이 있거나 메인 스토리에서 만날 차례
HS.g = (() => { addFolk({ look: 0 }); const n = folk.pop(); n.on = false; n.k = null; n.item.pri = .45; n.item.r = 2.8; n.item.label = () => talks(n.k) ? jo(n.name, '과', '와') + ' 이야기하기' : n.name + '에게 인사하기'; n.item.act = () => { n.stop = 5; n.wave = 1.2; n.hi = 1; if (stWho() === n.k) return stMeet(n); if (taleOn(n.k)) openTale(SQ[n.k], null); else speak(n, byOf(n.k).bye || '부탁해요!'); }; return n; })();
HS.bang = [0, 1].map(() => { const g = REQG[0].clone(); g.visible = false; scene.add(g); return g; });
marks.push({ i: '❗', get on() { return HS.g.on && talks(HS.g.k); }, get x() { return HS.g.x; }, get z() { return HS.g.z; } }, { i: '❗', get on() { return !!HS.sh; }, get x() { return HS.sh?.p[0]; }, get z() { return HS.sh?.p[1]; } });
const offGive = n => { n.on = n.m.visible = false; n.y = n.item.pos.y = -999; n.k = null; };
function giveStep(dt) {
  const n = HS.g; if ((HS.gt = (HS.gt || 0) - dt) < 0) {
    HS.gt = .4; const w = stWho(), near = w && hyp(byOf(w), P.pos) < 105; if (n.on) { const d = hyp(n, P.pos); if (d > 125 || !talks(n.k) && d > 40 && !inView(n) || near && n.k !== w) offGive(n); }
    if (!n.on) { let e = 105, b = null; for (const k of [...SQK, ...Object.keys(STP)]) { const y = byOf(k); if (y.q || !(near ? k === w : talks(k))) continue; const d = hyp(y, P.pos); if (d < e) { e = d; b = k; } } if (b) { const y = byOf(b); setId(n, { name: y.n, no: 0, look: y.look, size: 1.04, n: null, t: 0, met: true }); Object.assign(n, { on: true, k: b, x: y.x, z: y.z, y: TY(y.x, y.z), hi: 0, yaw: Math.atan2(P.pos.x - y.x, P.pos.z - y.z), want: undefined, v: 0, stuck: 0, hop: 0, wave: 0, gasp: 0, stop: 0, talk: 0 }); } }
    let e = 130, s = null; for (const k of SQK) { const q = SQ[k].by.q; if (!q || !taleOn(k)) continue; const d = hyp(q, P.pos); if (d < e) { e = d; const [x, z] = toW(q, 0, 3.4); s = { q, k, p: [x, z] }; } } HS.sh = s;
    if (SH.cur !== HS.in) { HS.in = SH.cur; HS.told = null; const q = SH.cur && !P.veh && taleOf(SH.cur); if (q) { jsay(`${q.i} ${q.by.n}: “${q.by.hi}”`, 4); beep(700, .12, 'sine', .07, 0, 900); } }
  }
  const [a, b] = HS.bang; a.visible = b.visible = false;
  if (n.on) {   // 가까이 온 사람에게 두세 걸음 다가와 말을 건다.  이야기가 끝나면 제자리로 돌아간다
    const keep = [QS, QC], y = byOf(n.k), d = hyp(n, P.pos), h = Math.hypot(n.x - y.x, n.z - y.z), on = talks(n.k), foot = !P.veh && !P.kart && !P.sit; n.stop = Math.max(0, n.stop - dt); if (on && !n.hi && d < 13 && !BG.on) { n.hi = 1; n.wave = 1.6; n.go = 6; speak(n, stWho() === n.k ? stBeat().hi : y.hi, 4.5); beep(660, .1, 'triangle', .07, 0, 880); }
    n.go = Math.max(0, (n.go || 0) - dt); const to = n.go > 0 && foot && d > 2.1 && h < 5 ? [P.pos.x, P.pos.z] : n.go <= 0 && d > 4 && h > .7 ? [y.x, y.z] : null; if (!to && d < 6) n.stop = Math.max(n.stop, .2); footStep(n, to, 1.5, dt); [QS, QC] = keep;
    if (on && n.m.visible && !(bubN === n && bubT > 0)) { a.visible = true; a.position.set(n.x, n.y + (n.top + .3) * n.size + Math.abs(Math.sin(clock * 3)) * .1, n.z); a.rotation.y = clock * 2; }
  }
  if (HS.sh && SH.cur !== HS.sh.q && hyp(HS.sh.q, P.pos) < 90) { b.visible = true; b.scale.setScalar(2); b.position.set(HS.sh.p[0], HS.sh.q.y + 1.7 + Math.abs(Math.sin(clock * 3)) * .16, HS.sh.p[1]); b.rotation.y = clock * 2; }
}
dock(); clueOn(); if (!ME.flag.hut) { const [x, z] = toW(hutQ, 1.6, 5.2); go(x, z, hutQ.a + Math.PI - .25); }   // 처음에는 내 오두막 앞에서 시작한다
function homeStep(dt) {
  if (TTL.on) return; if (!ME.flag.hut && msgT <= 0 && !BG.on) { ME.flag.hut = 1; jsay('🏚️ 항구 옆 오두막이 내 집이에요 · ' + (touch ? '탈것 버튼을' : 'R을') + ' 누르면 낡은 자전거를 꺼내요', 6); saveMe(); }
  if ((HS.t -= dt) < 0) { HS.t = .3; let b = null, e = 70; for (const o of CLUE) { if (!o.on) continue; const d = hyp(o, P.pos); o.g.visible = d < 120; if (d < e) { e = d; b = o; } if (d < 16 && !o.h && msgT <= 0) { o.h = 1; jsay('📜 가까이에 쪽지가 꽂혀 있어요', 2.4); beep(1180, .14, 'sine', .05, 0, 1480); } } HS.near = b; const U = new Set(); for (const m of onJobs()) { const s = m.sq && stepOf(m), k = s && s.o; if (k && !(s.nt && night < .5) && !U.has(k) && hyp(s, P.pos) < 140) { U.add(k); const g = propOf(k); g.position.set(s.x, s.oy ?? TY(s.x, s.z), s.z); g.visible = true; } } for (const k in HS.pr) if (!U.has(k)) HS.pr[k].visible = false; }
  if (HS.pop) { const q = HS.pop, u = Math.min(1, q.t += dt / .28); q.v.g.scale.setScalar(.2 + .8 * u * (2 - u)); if (u >= 1) HS.pop = null; }
  if (HS.t === .3) kartHome(); if (P.kart && !P.veh && cur >= 0 && (P.speed > .5 || Math.hypot(stick.x, stick.y) > .12 || keys.KeyW || keys.KeyS || keys.ArrowUp || keys.ArrowDown) && !(HS.gt0 > clock)) { const s = items.find(t => t.own?.on && /셔터$/.test(t.id)); if (s && Math.hypot(s.pos.x - P.pos.x, s.pos.z - P.pos.z) < 7) { s.act(); HS.gt0 = clock + 3; } }   // 카트로 다가가도 차고 셔터가 열린다
  giveStep(dt); if (HS.near) HS.near.g.rotation.y += dt * .8; const h = HS.pr.ghost; if (h?.visible) { h.position.y = TY(h.position.x, h.position.z) + .15 + Math.sin(clock * 2) * .12; h.rotation.y = Math.atan2(P.pos.x - h.position.x, P.pos.z - h.position.z); }
}
{ const base = updLife; updLife = dt => { base(dt); homeStep(dt); }; }
Object.assign(window.demo, { inGar, homeCall, garR, garCall, foldUp, shopOut, outSave, outBack, buyNo, carsN, openCyc, kartHome, isP, keyR, taleOn, taleOf, openTale, HS, HM, CPRI, SQ, SQK, CLUE, UPS, BIKE, mine, myVeh, callVeh, callKey, dock, homeClick, openAuto, openUp, openHouse, moveHome, sideJob, startSide, takeClue, sqOf, atHome, rested, hpMax, enMax, upL, slots, homeP, spots, jobBusy, homeCost });
