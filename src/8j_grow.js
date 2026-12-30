// ================================================================ 성장: 탈것 해금과 빌려 타기, 이야기로 얻는 특수 차량, 가 본 곳만 열리는 빠른 이동
// ME.flag.wp 열린 웨이포인트 { 명소 id 또는 's' + 가게 번호: 1 }, ME.flag.gf 알려 준 선물 { 이름: 1 }, ME.flag.stk 새 차 소식을 알린 장, ME.flag.aff 살 수 있다고 알려 준 탈것
var VG = { on: 0, t: 0, q: [] };
const chN = () => ME.flag.stc | 0, sqD = k => !!ME.sq[k]?.d;
// ---------------------------------------------------------------- 오토샵: 이야기 몇 장을 마치면 들어오는지 (없으면 처음부터)
var UNL = { kart: 2, mini: 3, atv: 3, van: 4, sedan: 4, taxi: 4, moto: 5, pickup: 5, tuned: 5, suv: 6, camper: 6, jeep: 7, sport: 8 };
function unl(k) { return chN() >= (UNL[k] || 0); }
const topSpd = k => k === 'kart' ? KTOP : SPEC[k]?.[0] || 0;
function nextCar() { const b = Math.max(...mine().map(r => topSpd(r.k))); return Object.keys(CPRI).filter(k => !PORT.has(k) && topSpd(k) > b).sort((a, b) => CPRI[a] - CPRI[b])[0] || null; }   // 지금 가진 것보다 빠른 것 가운데 가장 싼 것
function nextRow() {
  const k = nextCar(); if (!k) return ''; const d = CPRI[k] - ME.won, no = buyNo(k);
  return rowH('💡', `다음 추천 · ${catN(k)} <b>${won(CPRI[k])}</b>`, (!unl(k) ? `이야기 ${UNL[k]}장을 마치면 들어와요` : d > 0 ? `${won(d)}만 더 모으면 살 수 있어요` : no ? '돈은 충분해요 · ' + no : '지금 바로 살 수 있어요!') + ` · 최고 시속 ${kmh(topSpd(k))}km`, '');
}
// ---------------------------------------------------------------- 특수 차량.  ok 몰 수 있다, own 불러낼 수 있다, t 못 탈 때 하는 말
const RACEK = { formula: 1, gt: 1, rally: 1, classic: 1 }, WORK = { police: ['patrol', '파출소에서 순찰', 7000], amb: ['amb', '포근의원에서 구급차', 6000], fire: ['fire', '소방서에서 화재 진압', 9000], truck: ['truck', '트럭 운송', 5500], tow: ['tow', '카센터에서 견인', 5000], haul: ['haul', '오토샵에서 차 배송', 6000], trash: ['trash', '재활용센터에서 쓰레기 수거', 5000], sweep: ['sweep', '재활용센터에서 길 청소', 4500] };   // 끝낸 기록, 알바 이름, 빌리는 값
const GATE = {
  tuned: { ok: () => chN() === 4 && (ME.flag.sts | 0) > 0, own: () => false, t: () => chN() > 4 ? '주인이 열쇠를 가져갔어요 · 똑같은 차를 부릉 오토샵에서 팔아요' : '열쇠가 없어요 · 이야기 5장에서 탈 수 있어요' },   // 창고의 차는 이야기에서만 타고, 그 뒤에는 오토샵에서 산다
  mech: { ok: () => chN() > 6 || chN() === 6 && (ME.flag.sts | 0) > 0, own: () => storyOver(), t: () => '연구소 소장의 허락이 필요해요 · 이야기 7장에서 탈 수 있어요' },
  heli: { ok: () => chN() > 7, own: () => storyOver(), t: () => '조종 허가가 아직 없어요 · 이야기 9장에서 탈 수 있어요' },
  hover: { ok: () => sqD('pirate'), own: () => sqD('pirate'), t: () => '열쇠는 늙은 어부가 갖고 있어요 · 사이드 퀘스트 「반쪽짜리 보물 지도」' },
  monster: { ok: () => sqD('monster'), own: () => sqD('monster'), t: () => chN() < SQ.monster.nd ? `괴물이 깊이 잠들어 있어요 · 이야기 ${SQ.monster.nd}장을 마친 뒤에 와 보세요` : '시동이 안 걸려요 · 폐차장 주인에게 물어보세요' },
  race: { ok: () => sqD('racer'), own: () => false, t: () => '서킷 정비사의 허락이 필요해요 · 사이드 퀘스트 「전설의 레이서」' },
};
// 일하는 차(WORK)는 그 차를 쓰는 알바를 하는 동안 무료로 몬다.  한 번 끝낸 뒤에는 알바가 아닐 때도 삯을 내고 빌릴 수 있다
const dutyK = m => m.k === 'fire' ? 'fire' : m.steps.find(s => s.veh && (WORK[s.veh] || s.veh.startsWith('truck:')))?.veh;   // 이 알바로 허가되는 차
const onDuty = v => !!WORK[v.type] && (v.type === 'fire' && EVT.fire?.ph === 'burn' || onJobs().some(m => { const k = dutyK(m); return k && (k === v.type || k.startsWith('truck:') && vehOf(k) === v); }));
const dutyRow = m => { const k = dutyK(m); return k ? `<small>🔑 알바하는 동안 ${vehOf(k)?.S.n || catN(k)} 사용이 허가돼요(무료) · 끝나면 다시 유료예요</small>` : ''; };
const dutyEnd = m => { const k = dutyK(m), v = k && vehOf(k); return v && rentDue(v) ? ` · 이제 ${jo(v.S.n, '은', '는')} 다시 유료예요 (${won(rentW(v))})` : ''; };
for (const k in WORK) GATE[k] = { ok: v => !!ME.log['done:' + WORK[k][0]] || onDuty(v), t: () => `${WORK[k][1]} 알바를 맡으면 몰 수 있어요 · 한 번 끝내면 빌릴 수도 있어요` };
// 몬스터 트럭은 차고에 들어가지 않아 폐차장에서만 탄다
const SPR = Object.fromEntries(['hover', 'heli', 'mech'].map(k => [k, { k, sp: 1 }])), specials = () => Object.values(SPR).filter(r => GATE[r.k].own()), spVeh = r => vehs.find(v => (v.kind || v.type) === r.k);
function callL() { return [...mine(), ...specials()]; }
function lockOf(v) { if (v.mine || v.npc) return ''; const q = GATE[RACEK[v.kind] ? 'race' : v.kind === 'tuned' ? 'tuned' : v.type]; return q && !q.ok(v) ? q.t() : ''; }
// 주민이 세워 둔 차는 삯을 내고 빌려 탄다.  제자리로 돌아가기 전까지는 다시 타도 더 내지 않는다
const rentW = v => WORK[v.type]?.[2] || Math.max(1000, R500((CPRI[v.kind || v.type] || 0) * .03)), rentDue = v => (!!v.rent || !!WORK[v.type]) && !v.npc && v.paid !== (v.rs || 0) && !onDuty(v);
function rideTag(v) { return !VG?.on ? null : lockOf(v) ? ' 🔒' : rentDue(v) ? ` 빌려 타기 · ${won(rentW(v))}` : null; }
function rideOk(v) {
  if (!VG?.on) return true; const q = lockOf(v); if (q) { beep(240, .12, 'square', .04); beep(180, .16, 'square', .04, .1); jsay('🔒 ' + q, 4); return false; }
  if (rentDue(v)) { const w = rentW(v); if (!spend(w)) return false; v.paid = v.rs || 0; note('rent'); jsay(`🔑 ${jo(v.S.n, '을', '를')} 빌렸어요 · 내려서 멀리 가면 주인에게 돌아가요`, 3); } return true;
}
// ---------------------------------------------------------------- 웨이포인트: 내 집은 늘 열려 있고, 나머지는 한 번 가 보면 열린다
const ptKey = q => 's' + shops.indexOf(q);
function ptOn(k) { return typeof k === 'string' ? !!ME.flag.wp[k] : k === hutQ || !!ME.flag.wp[ptKey(k)]; }
function ptHome() { ME.home ? warpTo(() => visit(HM[ME.home].i), houses[HM[ME.home].i]) : warpTo(() => visitShop(hutQ)); }
// 탈것에 탄 채로 빠른 이동: 걸어서 닿는 자리 둘레(집은 진입로)에 놓아 보고, 자리가 없거나 갇히는 곳이면 가장 가까운 길 위로 간다
function warpFit(S, x, y, z, yaw) {   // 몸 전체가 들어가는 자리면 땅 높이
  const r = S.ride ? .5 : S.heli ? 3.2 : S.air ? 3 : (S.r || S.hw) + .15, h = S.air ? 7 : S.h, e = S.air ? 0 : Math.max(S.off || 0, S.hl - S.hw), s = Math.sin(yaw), c = Math.cos(yaw), L = []; for (const o of e > 2.4 ? [0, e, -e, e / 2, -e / 2] : [0, e, -e]) { const q = clearAt(x + s * o, z + c * o, y, r, h); if (!q) return null; const f = q.y, X = q.x, Z = q.z; pushOut(q, r, f, f + h, .2); if (Math.hypot(q.x - X, q.z - Z) > .04) return null; L.push(f); }   // 낮은 턱도 차에는 걸린다
  if (S.air && Math.abs(airFloor({ x, y: L[0], z }) - L[0]) > .25) return null;
  return Math.abs(L[1] - L[2]) > e * .5 ? null : L[0];
}
function warpOut(S, x, y, z) {   // 길까지, 또는 30m 밖까지 몰고 나갈 수 있는 곳인가
  const D = 2, r = Math.max(.5, S.hw + .1), m = Math.min(.68, (S.climb || .5) * D), key = (i, j) => i * 100 + j, seen_ = new Set([0]), Q = [[0, 0, y]]; for (let n = 0; n < Q.length; n++) { const [i, j, h] = Q[n], X = x + i * D, Z = z + j * D; if (Math.hypot(i, j) * D >= 30 || roadGap(X, Z) < 0) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, w = j + b; if (seen_.has(key(u, w))) continue; const q = clearAt(x + u * D, z + w * D, h, r, S.h); if (!q || Math.abs(q.y - h) > m) continue; seen_.add(key(u, w)); Q.push([u, w, q.y]); } } return false;
}
function warpSpot(S, h) {
  const run = (x, y, z, yaw) => [1, -1].some(k => { let h = y; return [1.7, 3.4, 5].every(d => { const u = x + Math.sin(yaw) * d * k, w = z + Math.cos(yaw) * d * k, q = warpFit(S, u, h, w, yaw), ok = q !== null && Math.abs(q - h) < .6; h = q; return ok; }); });   // 앞이나 뒤로 곧장 나갈 수 있는가
  const at = (x, y, z, yaw) => { gather({ x, y, z }, 40); const f = warpFit(S, x, y, z, yaw); return f !== null && (S.air || run(x, f, z, yaw) && warpOut(S, x, f, z)) ? { x, y: f, z, yaw } : null; };
  if (h) { if (S.hl < 3.1 && !S.air) for (const b of [9.6, 8.4]) { const [x, z] = toW(h, (h.drive[0] + h.drive[1]) / 2, b), q = at(x, laneY(x, z), z, h.a); if (q) return q; } }
  else { const p = P.pos.clone(), yaw = P.yaw; let n = 0; for (const r of [0, 1.5, 3, 4.5, 6]) for (let i = 0; i < (r ? 12 : 1); i++) for (const t of n > 2 ? [] : [yaw + Math.PI / 2, yaw]) {
    const a = fanYaw(yaw + Math.PI, i), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (roadGap(x, z) < S.hw + .3 || shops.some(q => { if (hyp(q, { x, z }) > 40) return false; const [u, w] = toL(q, x, z); return Math.abs(u) < q.w / 2 + 1 && w < 1 && w > -q.d - 1; }) || houses.some(o => { if (hyp(o, { x, z }) > 40) return false; const [u, w] = toL(o, x, z), m = S.hl + .2; return u > o.e0 - m && u < o.e1 + m && w > -13 - m && w < 12.5 + m; })) continue; gather(p, 12); if (warpFit(S, x, p.y, z, t) === null) continue; const q = at(x, p.y, z, t); if (q) return q; n++; } }
  const p = P.pos.clone(), L = LP.map(e => [hyp(e[2], p), e[2], e]); for (const r of RD) if (r.k === 'd' && r.w >= S.hw * 2 + .6) r.pts.forEach((q, i) => { if (i > 2 && i < r.pts.length - 3) L.push([hyp(q, p), q, null, Math.atan2(q.tx, q.tz)]); });
  L.sort((a, b) => a[0] - b[0]); for (const [, q, e, w] of L.slice(0, 160)) { const [dx, dz] = e ? dirAt(e[0].p, e[1]) : [0, 0], yaw = e ? Math.atan2(dx, dz) : w; P.pos.set(q.x, q.y, q.z); gather(q, 9); const f = warpFit(S, q.x, q.y, q.z, yaw); if (f !== null) return { x: q.x, y: f, z: q.z, yaw }; }
  P.pos.copy(p); return null;
}
function warpTo(f, h) {
  const v = P.veh, S = v ? v.S : KS; if (!P.kart || P.fly || P.sit || (v ? S.boat || v.sink || v.tp || v.hp === 0 || v.flat > .45 : K.tp || P.dip > 0 || K.hp === 0)) return f();
  const o = P.pos.clone(); P.veh = null; P.off = null; f(); const pitch = cam.pitch, q = warpSpot(S, h); if (!q) { if (v) { const p = P.pos.clone(); P.pos.copy(o); P.veh = v; go(p.x, p.z, P.yaw, p.y - .02); } return; }
  go(q.x, q.z, q.yaw, q.y); cam.pitch = pitch; P.kart = true; if (!v) return;
  Object.assign(v, { yaw: q.yaw, v: 0, vy: 0, st: 0, th: 0, pitch: 0, roll: 0, wh: 0, whD: 0, whOn: false, k: null, rmp: null, jl: null, fly: null, lift: 0, slam: 0, hard: false, ni: 0, t: -1, land: false, done: false, out: true }); v.vel.set(0, 0, 0); if (v.hv) v.hv.x = v.hv.z = 0; v.pos.copy(P.pos); P.veh = v; vsync(v); pose(v);
}
function ptGo(p, q, h) {   // 큰 지도에서 명소 p, 가게 q, 집 h 가운데 하나를 눌렀다
  if (p ? ptOn(p.id) : q ? ptOn(q) : myHome(h)) return p ? warpTo(() => travel(p.id)) : q ? warpTo(() => visitShop(q)) : warpTo(() => visit(h.i), h);
  const g = p ? { n: p.n, x: p.x, z: p.z } : q ? shopPos(q) : housePos(h); NAV = { ...g, y: g.y ?? TY(g.x, g.z), F: null }; JB.nT = 0; jsay(p || q ? `🔒 ${jo(g.n, '은', '는')} 아직 안 가 본 곳이에요 · 🧭 길을 안내할게요` : `🧭 ${g.n}까지 안내할게요`, 3.4);
}
function ptMap(cv) {   // 안 가 본 곳은 흐리게 덮고 자물쇠를 단다
  const S = cv.width, g = cv.getContext('2d'), k = S / 2048, X = v => (v + HALF) * k, f = Math.max(13, S * .0185); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const q of shops) if (!ptOn(q)) { g.fillStyle = '#5b6478b8'; g.beginPath(); g.arc(X(q.x - q.s * q.d / 2), X(q.z - q.c * q.d / 2), S * .0105, 0, 7); g.fill(); }
  for (const p of PLACES) if (!ptOn(p.id)) { const x = X(p.lx ?? p.x), y = X(p.lz ?? p.z); g.font = `800 ${f}px "Malgun Gothic",sans-serif`; const w = g.measureText(p.n).width + f * 2.5; g.fillStyle = '#5b6478a8'; g.beginPath(); g.roundRect(x - w / 2, y - f, w, f * 2, f * .7); g.fill(); g.font = `${f * 1.1}px sans-serif`; g.fillText('🔒', x + w / 2, y - f * .7); } g.restore();
}
function goHome() { if (BG.ko || ST.fd) return; if (jobBusy()) navPick({ ...homeP(ME.home), n: '내 집' }); else { P.fly = null; ptHome(); } }   // 메뉴와 지도의 '내 집으로'
$('hm').addEventListener('click', () => { goHome(); canvas.focus(); });   // 화면 위 단추
$('bhome').addEventListener('click', e => { e.stopPropagation(); goHome(); bigMap(false); canvas.focus(); });
function homeTag(g, s) {   // 큰 지도: 내 집에 이름표
  const p = homeP(ME.home), x = (p.x + HALF) * s, y = (p.z + HALF) * s, w = 116, h = 40; g.fillStyle = '#ff7a3c'; g.strokeStyle = '#23283a'; g.lineWidth = 4; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 13); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 24px "Malgun Gothic",sans-serif'; g.fillText('🏡 내 집', x, y + 1);
}
function homeTap(x, z, k) {   // k 섬 1m가 화면에서 몇 픽셀인지.  손가락으로도 눌리게 이름표 둘레를 넉넉히 잡는다
  const p = homeP(ME.home), K_ = 1400 / 2048; if (Math.abs(p.x - x) > Math.max(58 / K_, 24 / k) || Math.abs(p.z - z) > Math.max(20 / K_, 20 / k)) return false; goHome(); bigMap(false); return true;
}
function ptStep() {
  const W = ME.flag.wp, p = here?.pl; if (p && !W[p.id] && P.pos.y - TY(P.pos.x, P.pos.z) < 25) { W[p.id] = 1; note('wp'); beep(988, .12, 'sine', .06); beep(1319, .22, 'sine', .06, .1); jsay(`📍 ${p.i} ${p.n} · 빠른 이동이 열렸어요`, 4); }
  for (const q of shops) if (!ptOn(q) && (SH.cur === q || hyp(shopPos(q), P.pos) < 9)) { W[ptKey(q)] = 1; BG.dirty = true; }
}
// ---------------------------------------------------------------- 알림: 새로 들어온 차, 얻은 특수 차량, 살 만큼 모았을 때
function newsStep() {
  const c = chN(), F = ME.flag, G = [...Object.keys(SPR).filter(k => GATE[k].own()), ...['race', 'monster'].filter(k => sqD(k === 'race' ? 'racer' : k))].filter(k => !F.gf[k]), N = G.filter(k => SPR[k]); if (G.length) { for (const k of G) F.gf[k] = 1; if (N.length) VG.q.push(`🎁 이제 ${jo(N.map(catN).join(', '), '을', '를')} ${storyOver() ? '언제든 부를 수 있어요' : '내 집 차고에서 부를 수 있어요'}!`); if (G.includes('monster')) VG.q.push('🎁 이제 덜컹 폐차장의 몬스터 트럭을 몰 수 있어요!'); if (G.includes('race')) VG.q.push('🎁 이제 서킷에 서 있는 경주차를 모두 몰 수 있어요!'); }
  if (F.stk !== c) { const L = Object.keys(UNL).filter(k => UNL[k] <= c && UNL[k] > F.stk); F.stk = c; if (L.length) VG.q.push(`🔓 부릉 오토샵에 ${jo(L.map(catN).join(', '), '이', '가')} 들어왔어요`); }
  const k = nextCar(); if (k && k !== F.aff && unl(k) && ME.won >= CPRI[k] && !partJobs().length && c > 1) { F.aff = k; VG.q.push(`💡 ${jo(catN(k), '을', '를')} 살 만큼 모았어요 · ${!buyNo(k) ? '부릉 오토샵에 들러 보세요' : ME.home ? '차고가 꽉 찼으니 집도 넓혀 보세요' : '차고가 있는 집도 알아보세요'}`); }
}
{ const F = ME.flag, ob = k => { if (!F[k] || typeof F[k] !== 'object') F[k] = {}; }, old = !!F.hut; ob('gf'); if (!F.wp || typeof F.wp !== 'object') {   // 이미 하던 사람은 이야기와 단서로 가 본 곳을 열어 준다
    const W = F.wp = {}, c = chN(); if (old) { for (const [n, ...L] of [[1, 'port'], [2, 'mush'], [3, 'race'], [4, 'obs', 'spa'], [6, 'lab'], [10, 'can', 'heli']]) if (c >= n) for (const id of L) W[id] = 1; const Q = [...SQK.flatMap(k => (ME.sq[k]?.c || []).map(i => ({ x: SQ[k].c[i][0], z: SQ[k].c[i][1] })))].filter(Boolean); for (const p of PLACES) if (Q.some(q => hyp(q, p) < p.r)) W[p.id] = 1; for (const q of shops) if (PLACES.some(p => W[p.id] && hyp(p, q) < 260)) W[ptKey(q)] = 1; } }
  if (!F.sv) { F.sv = 1; if (old && chN() === 3 && F.sts > 0) F.sts += 2; } F.stk ??= old ? chN() : 0; VG.on = 1; }   // sv: 4장 앞에 대목 둘이 더해졌다
{ const base = updLife; updLife = dt => { base(dt); if (TTL.on || (VG.t -= dt) > 0) return; VG.t = .4; ptStep(); newsStep(); if (VG.q.length && msgT <= 0 && !BG.on && !DL && !ST.fd && ME.flag.hut) jsay(VG.q.shift(), 4.6); }; }
Object.assign(window.demo, { VG, WORK, dutyK, onDuty, UNL, unl, nextCar, nextRow, GATE, SPR, specials, spVeh, callL, lockOf, rentW, rentDue, rideTag, rideOk, warpTo, warpSpot, ptOn, ptHome, ptGo, ptKey, KTOP, SPEC, storyOver });
