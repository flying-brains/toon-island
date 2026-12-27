// ================================================================ 알바와 길찾기: 돈은 알바로만 번다
// 임무 m = { id, k 종류, i 그림, t 이름, q 맡긴 곳, d 설명, pay, left 남은 초(null이면 없음), st 지금 단계, steps, state 'on'|'fail', why, cl 손님, in 손님이 탔다, fr 조심 운반(1 온전함 → 0) }
// 단계 s = { a, n 곳 이름, x, y, z, r, go 지금 할 일 }.  a: hand 내려서 E로 건네기 / drive 차를 몰고 가서 멈추기 / pass 차로 지나가기 / fire 불 끄기 / win 놀거리 성공(e)
//   box 등에 짐, c 손님이 있는 곳, need 필요한 물건, veh 정해진 차, seat 손님을 태울 수 있는 차, pick 태우기, drop 내려 주기, l 단추 글, say 끝냈을 때 하는 말
// ME.jobs에 그대로 저장되므로 m에는 글자와 숫자만 담는다.  차·손님·불은 그때그때 찾는다
var NG = null, NAV = null, JB = { src: null, tab: 'job', reqT: 25, near: {}, lastHp: 1, lastV: null, lastMe: 100, nT: 0, txt: '', ang: 999, fire: 0 };
const JMAX = 3, R500 = v => Math.round(v / 500) * 500, pickOne = L => L[rint(L.length)], onJobs = () => ME.jobs.filter(m => m.state === 'on'), stepOf = m => m.steps[m.st], mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
function jobBusy() { return onJobs().length > 0; }
// ---------------------------------------------------------------- 길: 모든 도로를 8m마다 끊은 점으로 잇는다.  목적지 하나에서 모든 점까지를 한 번에 재 두면 길을 벗어나도 다시 계산할 것이 없다
function navGraph() {
  if (NG) return NG; const N = [], add = (p, l) => { N.push({ x: p.x, z: p.z, l, e: [] }); return N.length - 1; }, join = (a, b, k = 1) => { const d = hyp(N[a], N[b]) * k; N[a].e.push([b, d]); N[b].e.push([a, d]); };
  const L = [...RD.map(r => [r.pts, r.k === 'd' ? 1.35 : 1]), [RACE.way.pts, 1.1], [RACE.pit.pts, 1.1], [LAB.way.pts, 1.3]]; L.forEach(([p, k], l) => { let o = -1; p.forEach((q, i) => { if (i % 4 && i !== p.length - 1) return; const n = add(q, l); if (o >= 0) join(o, n, k); o = n; }); });
  const n0 = N.length; for (let a = 0; a < n0; a++) for (let b = a + 1; b < n0; b++) if (N[a].l !== N[b].l && Math.abs(N[a].x - N[b].x) < 8 && Math.abs(N[a].z - N[b].z) < 8 && hyp(N[a], N[b]) < 8) join(a, b);
  for (let a = 0; a < n0; a++) { if (N[a].e.length > 1 || N[a].e.some(([b]) => N[b].l !== N[a].l)) continue; let b = -1, d = 45; for (let i = 0; i < n0; i++) if (N[i].l !== N[a].l) { const h = hyp(N[i], N[a]); if (h < d) { d = h; b = i; } } if (b >= 0) join(a, b, 1.3); }   // 끝이 끊긴 길은 가까운 길에 잇는다
  const nr = p => { let b = 0, d = 1e9; for (let i = 0; i < n0; i++) { const e = hyp(N[i], p); if (e < d) { d = e; b = i; } } return b; };
  BRIDGES.forEach(([x0, z0, x1, z1], j) => { const a = { x: x0, z: z0 }, b = { x: x1, z: z1 }, k = Math.max(1, Math.round(hyp(a, b) / 8)); let o = nr(a); for (let i = 0; i <= k; i++) { const n = add({ x: lerp(x0, x1, i / k), z: lerp(z0, z1, i / k) }, 90 + j); join(o, n); o = n; } join(o, nr(b)); }); return NG = N;
}
function navField(g) {   // g에서 모든 길 점까지: D 거리, B 다음 점
  const N = navGraph(), D = new Float64Array(N.length).fill(1e9), B = new Int16Array(N.length).fill(-1), H = [], push = (d, i) => { let k = H.length; H.push([d, i]); while (k) { const p = k - 1 >> 1; if (H[p][0] <= d) break; H[k] = H[p]; k = p; } H[k] = [d, i]; }, popH = () => { const t = H[0], e = H.pop(); if (H.length) { let k = 0; for (;;) { let c = k * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[k] = H[c]; k = c; } H[k] = e; } return t; };
  let s = 0, d = 1e9; N.forEach((n, i) => { const e = hyp(n, g); if (e < d) { d = e; s = i; } }); D[s] = d; push(d, s); while (H.length) { const [q, i] = popH(); if (q > D[i]) continue; for (const [j, w] of N[i].e) if (q + w < D[j]) { D[j] = q + w; B[j] = i; push(D[j], j); } } return { D, B, x: g.x, z: g.z };
}
const enter = (F, p, k) => { let b = -1, d = 1e9; NG.forEach((n, i) => { const e = hyp(n, p) * k + F.D[i]; if (e < d) { d = e; b = i; } }); return [b, d]; }, wayLen = (F, p) => Math.min(enter(F, p, 1.3)[1], hyp(F, p) * 1.7);
// ---------------------------------------------------------------- 목적지
const NAV0 = ['clinic', 'police', 'fire', 'gas', 'pharm', 'mart', 'post', 'bank'], shopPos = q => { const [x, z] = toW(q, q.dx || 0, 1.7); return { x, z, y: q.y + .95, n: q.n }; }, housePos = h => { const [x, z] = toW(h, h.p.dx, h.stepZ + .9); return { x, z, y: TY(x, z) + .95, n: h.no + '번지' }; };
const roadBy = (p, R = 95) => { const e = laneNear(p, 45); if (e) return { x: e[2].x, z: e[2].z, y: e[2].y }; let b = null, d = R; for (const n of navGraph()) if (n.l < 90) { const h = hyp(n, p); if (h < d) { d = h; b = n; } } return b && { x: b.x, z: b.z, y: TY(b.x, b.z) }; };
function navTo(m) { NAV = m && { job: m.id, F: null }; if (m) JB.free = 0; JB.nT = 0; }
const ro = w => { const c = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (c > 0 && c !== 8 ? '으로' : '로'); };
const vehKey = { tractor: '트랙터', dump: '덤프트럭', boat: '모터보트', police: '경찰차', amb: '구급차', fire: '소방차' };
function vehOf(k) {   // truck:번호 = 그 가게 앞 트럭, 나머지 = 타고 있거나 가장 가까운 그 종류의 차
  if (k.startsWith('truck:')) return TRUCKS.find(v => v.q === shops[+k.slice(6)]); if (P.veh?.type === k) return P.veh; const L = vehs.filter(v => v.type === k).sort((a, b) => hyp(a.pos, P.pos) - hyp(b.pos, P.pos)); return L.find(v => !broke(v)) || L[0];
}
const broke = v => v.hp === 0 || !!v.sink || v.flat > .1 || !!v.cube || !!v.tp?.r && !canUp(v), homeFree = v => !vehs.some(o => o !== v && !o.away && hyp(o.pos, v.home) < 4.5) && !(K.on && hyp(K, v.home) < 4.5) && hyp(P.pos, v.home) > 3.4;
const vehReady = k => { const v = vehOf(k); return !!v && !broke(v) && !v.held && !v.tp && (!v.away || homeFree(v)); };
function jobVeh(v) { return ME.jobs.some(m => m.state === 'on' && m.steps.some(s => s.veh?.startsWith('truck:') && vehOf(s.veh) === v)); }   // updTrucks: 임무에 쓰는 트럭은 치우지 않는다
function truckOn(v) { if (!v.away || !homeFree(v)) return; const h = v.home; v.away = false; v.space.cols = v.cols; v.pos.set(h.x, h.y, h.z); v.yaw = h.yaw; vsync(v); pose(v); }
const seatOk = v => !!v && !v.S.ride && !v.S.boat && !v.S.air && !v.S.mech && !v.S.work && v.type !== 'tractor';
// 임무가 지금 가리키는 곳
function goalOf(m) {
  const s = stepOf(m); if (!s) return null; if (s.a === 'fire') { const v = vehOf('fire'), F = EVT.fire; return P.veh === v || !v || v.held ? F && { x: F.x, z: F.z, y: F.y, n: '불난 건물' } : { x: v.pos.x, y: v.pos.y, z: v.pos.z, n: '소방차', v: 1 }; }
  if (s.veh) { const v = vehOf(s.veh); if (v && v !== P.veh) return { x: v.pos.x, y: v.pos.y, z: v.pos.z, n: v.S.n, v: 1 }; }
  if (s.need && !has(s.need)) { const q = shops.filter(q => q.k === 'conv' || q.k === 'mart').sort((a, b) => hyp(a, P.pos) - hyp(b, P.pos))[0]; return { ...shopPos(q), buy: 1 }; }
  return s.c && s.a === 'hand' ? { ...m.cl } : s;
}
const goText = m => { const s = stepOf(m), g = goalOf(m); return !s ? '' : g?.v ? `${g.n} 타기` : g?.buy ? `${ITEMS[s.need].i} ${ITEMS[s.need].name} 사기` : s.go; };
// ---------------------------------------------------------------- 임무 만들기
const job = (k, i, t, d, pay, left, steps, o = {}) => ({ k, i, t, d, pay: R500(pay), left: left && Math.round(left / 5) * 5, st: 0, steps, state: 'on', ...o });
const hand = (p, l, go_, o = {}) => ({ a: 'hand', x: p.x, y: p.y, z: p.z, n: p.n, l, go: go_, ...o }), drive = (p, n, go_, o = {}) => ({ a: 'drive', x: p.x, y: p.y ?? TY(p.x, p.z), z: p.z, r: 7, n, go: go_, ...o });
function someHouses(F, n, a = 130, b = 620) { const L = houses.map(h => [h, wayLen(F, housePos(h))]).filter(q => q[1] > a && q[1] < b), o = []; while (L.length && o.length < n) o.push(L.splice(rint(L.length), 1)[0]); return o; }
const someShops = (F, ks, n = 1, me = null, b = 900) => { const L = shops.filter(q => q !== me && ks.includes(q.k)).map(q => [q, wayLen(F, shopPos(q))]).filter(q => q[1] < b), o = []; while (L.length && o.length < n) o.push(L.splice(rint(L.length), 1)[0]); return o; };
const tour = L => { let s = 0; for (let i = 1; i < L.length; i++) s += hyp(L[i], L[i - 1]) * 1.35; return s; };   // 여러 곳을 도는 길이 (어림)
const walkers = () => { const L = []; for (let k = 0; k < 400 && L.length < 40; k++) { const [w, , p, h] = WP[rint(WP.length)]; if (!w.br && h > 0) L.push(p); } return L; };
const newCli = (p, n, o = {}) => ({ x: p.x, y: p.y, z: p.z, yaw: Math.random() * 6, p: rint(PEOPLE.length), n, ...o });
// 음식·물건을 집으로 배달한다.  fr이면 부딪히지 않게, back이면 돌려받아 온다
function toHouse(F, at_, i, what, o = {}) {
  const [H] = someHouses(F, 1, o.a, o.b); if (!H) return null; const p = housePos(H[0]), L = H[1], S = [hand(p, `${what} 건네기`, `${p.n}에 ${what} 배달하기`, { box: 1, say: o.say || '감사합니다! 잘 받았어요' })]; if (o.back) S.push(hand(at_, `${o.back} 돌려주기`, `${o.back} 돌려주기`, { box: 1 }));
  return job('deliver', i, `${p.n} ${what} 배달`, `${p.n} 현관 앞까지 ${jo(what, '을', '를')} 가져다주세요` + (o.back ? `. ${jo(o.back, '을', '를')} 받아서 돌아와야 해요` : '') + (o.fr ? '. 망가지기 쉬우니 부딪히지 마세요' : ''), (2500 + L * (o.back ? 13 : 9)) * (o.fr ? 1.25 : 1) * (o.x || 1), (45 + L * (o.back ? 2 : 1) / 5.5) * (o.t || 1), S, o.fr ? { fr: 1 } : {});
}
function toShops(F, at_, i, what, ks, n, o = {}) { const L = someShops(F, ks, n, o.me); if (L.length < n) return null; const P_ = L.map(q => shopPos(q[0])), len = L[0][1] + tour(P_); return job('deliver', i, n > 1 ? `${what} 배달 ${n}곳` : `${P_[0].n}에 ${what} 배달`, `${P_.map(p => p.n).join(', ')} 앞까지 ${jo(what, '을', '를')} 가져다주세요` + (o.fr ? '. 망가지기 쉬우니 부딪히지 마세요' : ''), (2500 + len * 9 + n * 500) * (o.fr ? 1.25 : 1) * (o.x || 1), (50 + len / 5.5) * (o.t || 1), P_.map(p => hand(p, `${what} 건네기`, `${p.n}에 ${what} 전하기`, { box: 1 })), o.fr ? { fr: 1 } : {}); }
function collect(F, at_, i, what, n) { const H = someHouses(F, n, 80, 480); if (H.length < n) return null; const P_ = H.map(h => housePos(h[0])), len = H[0][1] + tour([...P_, at_]); return job('collect', i, `${what} 거두기 ${n}집`, `${P_.map(p => p.n).join(', ')}에서 ${jo(what, '을', '를')} 받아 돌아오세요`, 3500 + len * 9, 60 + len / 5.5, [...P_.map(p => hand(p, `${what} 받기`, `${p.n}에서 ${what} 받기`)), hand(at_, `${what} 맡기기`, `${at_.n}에 돌아가기`, { box: 1 })]); }
function fetch_(F, at_, i, what, from) { const p = shopPos(from), L = wayLen(F, p); return job('fetch', i, `${from.n}에서 ${what} 가져오기`, `${from.n} 앞에서 ${jo(what, '을', '를')} 받아 돌아오세요`, 3000 + L * 14, 50 + L * 2 / 5.5, [hand(p, `${what} 받기`, `${from.n}에서 ${what} 받기`), hand(at_, `${what} 전하기`, `${at_.n}에 돌아가기`, { box: 1 })]); }
function haul_(F, q, key, what, to) {   // 가게 앞 트럭으로 실어 나르고 돌아온다
  if (!vehReady(key)) return null; const a = roadBy(shopPos(to)), b = roadBy(shopPos(q)); if (!a || !b) return null; const L = wayLen(F, a), n = vehOf(key).S.n; return job('truck', '🚚', `${to.n}까지 ${what} 운송`, `가게 앞 ${jo(n, '을', '를')} 몰고 가서 ${jo(what, '을', '를')} 내려 준 뒤, 트럭을 돌려주세요`, 6000 + L * 17, 90 + L * 2 / 6, [drive(a, to.n, `${to.n} 앞에 멈추기`, { veh: key, say: `📦 ${jo(what, '을', '를')} 내렸어요 · 이제 트럭을 돌려주세요` }), drive(b, q.n, `${q.n} 앞에 트럭 돌려주기`, { veh: key })]);
}
const SJ = {   // 가게마다 맡기는 일.  F 가게에서 잰 거리, p 가게 문 앞, q 가게
  bunsik: (F, p) => [() => toHouse(F, p, '🍜', pickOne(['떡볶이', '라면 두 그릇', '돈가스']), { t: .95 }), () => toHouse(F, p, '🍲', '우동', { back: '빈 그릇' })],
  pizza: (F, p) => [() => toHouse(F, p, '🍕', '치즈피자', { t: .85, x: 1.15 }), () => toHouse(F, p, '🍗', '바삭치킨', { t: .85, x: 1.15 }), () => toShops(F, p, '🍕', '피자', ['school', 'police', 'fire'], 1)],
  cafe: (F, p, q) => [() => toShops(F, p, '☕', '커피', ['police', 'bank', 'book', 'post', 'fire'], 1, { fr: 1, me: q }), () => toHouse(F, p, '🍰', '딸기케이크', { fr: 1 })],
  bakery: (F, p) => [() => toShops(F, p, '🥐', '갓 구운 빵', ['cafe', 'school', 'conv'], 2), () => toHouse(F, p, '🎂', '생일 케이크', { fr: 1, say: '우와, 케이크다! 고마워요' })],
  mart: (F, p, q) => [() => { const [t] = someShops(F, ['conv'], 1, null, 1500); return t && haul_(F, q, 'truck:' + shops.indexOf(q), '과자 상자', t[0]); }, () => toHouse(F, p, '🛒', '장바구니'), () => { const [t] = someShops(F, ['bunsik', 'cafe'], 1, null, 1200); return t && haul_(F, q, 'truck:' + shops.indexOf(q), '식재료', t[0]); }],
  conv: (F, p, q) => [() => toHouse(F, p, '🍱', '도시락'), () => { const m = shops.find(s => s.k === 'mart'); return wayLen(F, shopPos(m)) < 1500 && haul_(F, q, 'truck:' + shops.indexOf(q), '재활용 상자', m); }, () => toHouse(F, p, '🥤', '음료수 상자')],
  pharm: (F, p) => [() => toHouse(F, p, '💊', '감기약', { t: .72, x: 1.35, say: '콜록… 정말 고마워요!' }), () => toShops(F, p, '🩹', '구급상자', ['school', 'fire', 'police'], 1)],
  clinic: (F, p, q) => [() => { if (!vehReady('amb')) return null; const L = walkers().map(w => [w, wayLen(F, w)]).filter(w => w[1] > 170 && w[1] < 650); if (!L.length) return null; const [w, d] = pickOne(L), h = roadBy(p); return job('amb', '🚑', '구급차로 환자 모셔 오기', '의원 앞 구급차를 몰고 가서 환자를 태우고 돌아오세요', 8000 + d * 18, 70 + d * 2 / 7.5, [drive(w, '환자', '환자 곁에 멈추기', { c: 1, veh: 'amb', pick: 1, say: '환자를 태웠어요 · 의원으로 가세요' }), drive(h, q.n, '포근의원 앞에 멈추기', { veh: 'amb', drop: 1 })], { cl: newCli(w, '환자', { h: ['아야야… 다리 나사가 빠졌나 봐요', '머리가 핑핑 돌아요…'][rint(2)] }) }); }, () => toHouse(F, p, '💊', '처방약')],
  book: (F, p) => [() => collect(F, p, '📚', '빌려준 책', 2), () => toHouse(F, p, '📕', '새 책')],
  flower: (F, p) => [() => toHouse(F, p, '💐', '꽃다발', { fr: 1, b: 900, say: '어머, 꽃이네요! 누가 보냈을까요?' }), () => toShops(F, p, '🌷', '꽃 화분', ['cafe', 'clinic', 'hair', 'bank'], 1, { fr: 1, b: 1600 })],
  hair: (F, p) => [() => fetch_(F, p, '🧴', '염색약', shops.find(s => s.k === 'mart')), () => toHouse(F, p, '🧴', '새 광택제')],
  laundry: (F, p) => [() => collect(F, p, '🧺', '빨래', 2), () => toHouse(F, p, '👕', '다린 옷')],
  post: (F, p) => [() => { const H = someHouses(F, 4, 60, 520); if (H.length < 4) return null; const L = []; let a = p; while (H.length) { H.sort((x, y) => hyp(x[0], a) - hyp(y[0], a)); L.push(housePos(H.shift()[0])); a = L.at(-1); } const len = tour([p, ...L]); return job('mail', '✉️', '편지 배달 4집', `${L.map(q => q.n).join(', ')}에 편지를 넣어 주세요`, 4000 + len * 9, 70 + len / 5.5, L.map(q => hand(q, '편지 전하기', `${q.n}에 편지 전하기`, { box: 1 }))); }, () => toHouse(F, p, '📦', '큰 소포', { fr: 1 })],
  bank: (F, p, q) => [() => toShops(F, p, '💰', '잔돈 가방', ['mart', 'conv', 'gas', 'pizza'], 1, { t: .85, x: 1.3 }), () => { const [t] = someShops(F, ['mart', 'gas', 'conv'], 1); return t && fetch_(F, p, '💰', '하루 매출', t[0]); }],
  police: (F, p, q) => [() => { if (!vehReady('police')) return null; const L = []; for (let k = 0; k < 300 && L.length < 4; k++) { const e = LP[rint(LP.length)], d = wayLen(F, e[2]); if (d > 90 && d < 620 && !L.some(o => hyp(o, e[2]) < 110)) L.push(e[2]); } if (L.length < 4) return null; L.sort((a, b) => Math.atan2(a.x - p.x, a.z - p.z) - Math.atan2(b.x - p.x, b.z - p.z)); const len = tour([p, ...L, p]); return job('patrol', '🚓', '경찰차로 순찰 돌기', '파출소 앞 경찰차를 몰고 표시된 네 곳을 지나 돌아오세요', 5000 + len * 9, 80 + len / 7, [...L.map((e, i) => ({ a: 'pass', x: e.x, y: e.y, z: e.z, r: 9, n: `순찰 지점 ${i + 1}`, go: `순찰 지점 지나기 (${i + 1}/4)`, veh: 'police' })), drive(roadBy(p), q.n, '파출소 앞으로 돌아가기', { veh: 'police' })]); }, () => { const [t] = someShops(F, ['post', 'bank', 'mart'], 1); return t && fetch_(F, p, '🎒', '분실물', t[0]); }],
  fire: (F, p) => [() => !EVT.fire && vehReady('fire') ? job('fire', '🔥', '화재 진압', '근처 건물에 난 불을 소방차로 끄세요. 불 앞에서 물 뿌리기를 켜고 불을 바라보세요', 20000, 240, [{ a: 'fire', x: p.x, y: p.y, z: p.z, n: '불난 건물', go: '소방차로 불 끄기' }]) : null, () => toShops(F, p, '🧯', '새 소화기', ['mart', 'school', 'pizza', 'cafe', 'bunsik'], 2)],
  gas: (F, p) => [() => { const L = walkers().map(w => [w, wayLen(F, w)]).filter(w => w[1] > 150 && w[1] < 750); if (!L.length) return null; const [w, d] = pickOne(L); return job('fuel', '⛽', '기름 떨어진 손님 돕기', '길가에서 기다리는 손님에게 휴대용 연료를 가져다주세요', 3500 + d * 11, 45 + d / 5.5, [hand(w, '연료 건네기', '손님에게 연료 전하기', { c: 1, box: 1, say: '살았다! 정말 고마워요' })], { cl: newCli(w, '기름 떨어진 손님', { h: '여기요! 차에 기름이 똑 떨어졌어요' }) }); }, () => toShops(F, p, '🛢️', '엔진 오일', ['police', 'fire', 'mart'], 1)],
  school: (F, p) => [() => { const H = someHouses(F, 1, 150, 700)[0], kid = PEOPLE.findIndex(o => o.size < .8 && !o.n); if (!H || kid < 0) return null; const b = roadBy(housePos(H[0])), d = H[1]; if (!b) return null; const c = { ...p, y: TY(p.x, p.z) + .02 }; return job('ride', '🎒', `아이를 ${H[0].no}번지까지 태워 주기`, '학교 앞에서 기다리는 아이를 자동차에 태워 집까지 데려다주세요', 5000 + d * 12, 120 + d / 5, [drive(roadBy(p) || c, '아이', '학교 앞에 차를 멈추기', { c: 1, seat: 1, pick: 1, r: 10, say: '아이가 탔어요 · 안전하게 데려다주세요' }), drive(b, H[0].no + '번지', `${H[0].no}번지 앞에 멈추기`, { seat: 1, drop: 1 })], { cl: { ...newCli(c, '아이', { h: '오늘은 차 타고 집에 간다! 신난다!' }), p: kid }, fr: 1 }); }, () => fetch_(F, p, '🥛', '급식 우유', shops.find(s => s.k === 'mart'))],
};
// 가게가 아닌 곳에는 알바 게시판을 세운다 [명소, 이름, 그림]
const BD = [], BJ = {
  farm: (F, p) => [() => { if (!vehReady('tractor')) return null; const L = [FARM[3], FARM[2], FARM[1]].map(f => ({ x: f[0], z: f[1], y: TY(f[0], f[1]) })), len = tour([p, ...L, p]); return job('farm', '🚜', '트랙터로 밭 돌보기', '트랙터를 몰고 밭 세 곳을 지난 뒤 농장으로 돌아오세요', 6000 + len * 14, 150 + len / 3.5, [...L.map((e, i) => ({ a: 'pass', ...e, r: 13, n: `밭 ${i + 1}`, go: `밭 지나기 (${i + 1}/3)`, veh: 'tractor' })), drive(p, p.n, '농장으로 돌아가기', { veh: 'tractor', r: 16 })]); }, () => toShops(F, p, '🥛', '갓 짠 우유', ['conv', 'cafe', 'bunsik', 'mart'], 1, { x: 1.2 })],
  site: (F, p) => [() => { const y = PLACES.find(q => q.id === 'yard'), a = roadBy(y), b = roadBy(p); if (!vehReady('dump') || !a || !b) return null; const L = wayLen(F, a); return job('dump', '🚚', '덤프트럭으로 고철 나르기', '덤프트럭을 폐차장 앞까지 몰고 갔다가 공사장으로 돌아오세요', 9000 + L * 20, 150 + L * 2 / 4, [drive(a, y.n, '폐차장 앞에 멈추기', { veh: 'dump', say: '고철을 실었어요 · 공사장으로 돌아가세요' }), drive(b, p.n, '공사장 앞으로 돌아가기', { veh: 'dump' })]); }, () => { const [t] = someShops(F, ['bunsik'], 1, null, 1600); return t && fetch_(F, p, '🍱', '일꾼들 도시락', t[0]); }],
  port: (F, p) => [() => { const a = seaBy(-330, 700), b = seaBy(40, 565); return a && b && vehReady('boat') ? job('boat', '🚤', '모터보트로 해적섬 다녀오기', '부두의 모터보트로 해적섬 앞바다에 물자를 내려 주고 돌아오세요', 16000, 260, [drive(a, '해적섬 앞바다', '해적섬 앞에 배 멈추기', { veh: 'boat', r: 14, say: '물자를 내렸어요 · 항구로 돌아가세요' }), drive(b, '항구 앞바다', '항구로 돌아가기', { veh: 'boat', r: 16 })]) : null; }, () => toShops(F, p, '🐟', '싱싱한 생선', ['mart', 'bunsik'], 1), () => toHouse(F, p, '🐟', '생선 상자')],
  park: (F, p) => [() => toShops(F, p, '🎪', '공연 전단지', ['cafe', 'mart', 'book', 'conv', 'school'], 2, { b: 2000 }), () => winJob('🎡', '인간 대포 시범 공연', '인간 대포를 타고 과녁 안에 착지해 관객을 즐겁게 해 주세요', 'cannon', FUN.can, '인간 대포', 9000)],
  race: () => [() => winJob('🏁', '레이싱카 시험 주행', '서킷을 지름길 없이 한 바퀴 돌아 주세요', 'race', RACE.pts[0], '번개 서킷', 9000)],
  yard: () => [() => winJob('♻️', '차 한 대 압축하기', '압축기 자리에 아무 차나 가져다 놓고 고철 덩어리로 만들어 주세요', 'scrap', FUN.yard, '덜컹 폐차장', 9000)],
  bowl: () => [() => winJob('🎳', '볼링 시범 보이기', '차를 굴려 스트라이크나 스페어를 성공시켜 주세요', 'bowl', FUN.bowl, '우당탕 볼링장', 9000)],
  light: (F, p) => [() => { const [t] = someShops(F, ['mart', 'gas', 'police'], 1, null, 2500); return t && fetch_(F, p, '💡', '등대 전구', t[0]); }],
  obs: (F, p) => [() => rideTo(F, p, '🔭', '천문대 관람객 모셔 오기', '관람객')],
  spa: (F, p) => [() => rideTo(F, p, '♨️', '온천 손님 모셔 오기', '온천 손님')],
};
const winJob = (i, t, d, e, p, n, pay) => job('win', i, t, d, pay, null, [{ a: 'win', e, x: p.x, y: TY(p.x, p.z), z: p.z, n, go: t }]);
function rideTo(F, p, i, t, who) { const b = roadBy(p, 140), L = walkers().map(w => [w, wayLen(F, w)]).filter(w => w[1] > 250 && w[1] < 1500); if (!L.length || !b) return null; const [w, d] = pickOne(L); return job('ride', i, t, `길가에서 기다리는 손님을 자동차에 태워 ${ro(p.n)} 모셔 오세요`, 6000 + d * 14, 120 + d * 2 / 6, [drive(w, who, '손님 곁에 차를 멈추기', { c: 1, seat: 1, pick: 1, say: '손님이 탔어요 · 살살 모셔다드리세요' }), drive(b, p.n, `${p.n} 앞에 멈추기`, { seat: 1, drop: 1 })], { cl: newCli(w, who, { h: '여기예요! 태우러 오셨죠?' }), fr: 1 }); }
const seaBy = (x, z) => { for (let i = 0; i < 500; i++) { const r = Math.sqrt(i) * 6, a = i * 2.4, u = x + Math.cos(a) * r, w = z + Math.sin(a) * r; let ok = true; for (let k = 0; k < 8 && ok; k++) ok = TY(u + Math.cos(k * .785) * 13, w + Math.sin(k * .785) * 13) < waterY(u, w) - 1.6; if (ok) return { x: u, z: w, y: waterY(u, w) }; } return null; };
function offersFor(b) {   // b 가게 또는 게시판.  같은 곳의 일거리는 4분 동안 그대로 두고, 맡은 만큼 새로 채운다
  if (b.jo && clock - b.joT < 240 && b.jo.length) return b.jo; const p = b.bd ? b : shopPos(b), F = navField(p), G = (b.bd ? BJ[b.k] : SJ[b.k])?.(F, p, b) || [], o = []; for (const g of G) { let m = null; for (let k = 0; k < 3 && !m; k++) m = g(); if (m) { m.q = b.n; o.push(m); } } b.joT = clock; return b.jo = o;
}
// ---------------------------------------------------------------- 주민의 부탁: 길 가던 주민 머리 위에 느낌표가 뜬다
const ERR = ['milk', 'samgak', 'choco', 'water', 'jelly', 'sandwich', 'juice'], RIDEP = ['port', 'light', 'flower', 'park', 'beach', 'farm', 'race', 'obs', 'spa', 'site'];
function folkOffer(n) {
  const at_ = { x: n.x, y: n.y, z: n.z, n: n.name }, F = navField(at_), me = PEOPLE.indexOf(n.id), cl = h => ({ x: n.x, y: n.y, z: n.z, yaw: n.yaw, p: me, n: n.name, h });
  const L = [
    () => { const D = [...PLACES.filter(p => RIDEP.includes(p.id)), ...shops.filter(q => ['clinic', 'mart', 'school', 'bank'].includes(q.k))].map(p => [p, roadBy(p, 140)]).filter(q => q[1]).map(q => [...q, wayLen(F, q[1])]).filter(q => q[2] > 250 && q[2] < 1300); if (!D.length) return null; const [p, b, d] = pickOne(D); return job('ride', '🚕', `${n.name} 님을 ${p.n}까지 태워 주기`, '자동차를 몰고 와서 태워 주세요. 손님이 있으니 살살 운전하세요', 5000 + d * 12, 150 + d / 5, [drive(at_, n.name, `${n.name} 님 곁에 차를 멈추기`, { c: 1, seat: 1, pick: 1, say: `${n.name} 님이 탔어요 · 살살 운전하세요` }), drive(b, p.n, `${p.n} 앞에 멈추기`, { seat: 1, drop: 1 })], { cl: cl('저 여기 있을게요. 차를 몰고 와 주세요!'), fr: 1 }); },
    () => { const m = toHouse(F, at_, '📦', '무거운 짐', { x: 1.15, a: 100, b: 700 }); if (m) { m.k = 'carry'; m.t = `${n.name} 님의 짐 옮기기`; } return m; },
    () => { const q = ITEMS[pickOne(ERR)], s = shops.filter(s => s.k === 'conv' || s.k === 'mart').map(s => wayLen(F, shopPos(s))).sort((a, b) => a - b)[0]; return s > 900 ? null : job('errand', q.i, `${n.name} 님의 심부름`, `편의점이나 마트에서 ${jo(q.name, '을', '를')} 사다 주세요. 물건값은 임무비에 들어 있어요`, q.won + 3000 + s * 11, 90 + s * 2 / 5.5, [hand(at_, `${q.name} 건네기`, `${n.name} 님에게 ${q.name} 주기`, { c: 1, need: q.id, say: '딱 이게 먹고 싶었어요. 고마워요!' })], { cl: cl('천천히 다녀오세요. 여기서 기다릴게요') }); },
    () => { const W = walkers().map(w => [w, wayLen(F, w)]).filter(w => w[1] > 90 && w[1] < 420); if (!W.length) return null; const [w, d] = pickOne(W); return job('lost', '👛', `${n.name} 님의 지갑 찾기`, '길가에 떨어뜨린 지갑을 찾아서 가져다주세요', 3500 + d * 14, 80 + d * 2 / 5, [hand({ x: w.x, y: w.y + .5, z: w.z, n: '지갑을 잃어버린 곳' }, '지갑 줍기', '떨어진 지갑 줍기', { say: '지갑을 찾았어요! 주인에게 돌려주세요' }), hand(at_, '지갑 돌려주기', `${n.name} 님에게 지갑 돌려주기`, { c: 1, say: '제 지갑! 정말 고마워요' })], { cl: cl('분명 저쪽 길에서 떨어뜨린 것 같은데…') }); },
  ]; for (let i = 0; i < 6; i++) { const m = pickOne(L)(); if (m) { m.q = n.name; m.pal = palKey(n); return m; } } return null;
}
const REQ = [];   // 부탁이 있는 주민
const REQG = [0, 1].map(() => { const g = part(() => { cb('#ff6a2a', 0, .19, 0, .14, .36, .14); cb('#ff6a2a', 0, 0, 0, .14, .13, .14); }); g.visible = false; scene.add(g); return g; });
for (const i of [0, 1]) marks.push({ i: '❗', get on() { return !!REQ[i]; }, get x() { return REQ[i]?.x; }, get z() { return REQ[i]?.z; } });
function reqStep(dt) {
  for (let i = REQ.length - 1; i >= 0; i--) { const n = REQ[i]; if (!n.on || n.id !== n.req.id) { n.req = null; REQ.splice(i, 1); } else if (!n.req.hi && hyp(n, P.pos) < 7 && !P.veh && !P.kart) { n.req.hi = 1; n.wave = 1.4; n.stop = 2.5; speak(n, pickOne(['저기요! 잠깐 도와주실 수 있어요?', '혹시 시간 있으세요? 부탁이 하나 있는데…', '아르바이트 하나 해 보실래요?']), 3.4); } }
  if ((JB.reqT -= dt) < 0) { JB.reqT = 6; const L = REQ.length < (touch ? 1 : 2) && folk.filter(n => n.on && !n.spot && !n.cross && !n.req && n.id && !n.way?.br && hyp(n, P.pos) > 9 && hyp(n, P.pos) < 70); if (L && L.length) { const n = pickOne(L); n.req = { id: n.id, hi: 0 }; REQ.push(n); JB.reqT = 45 + Math.random() * 45; } }
  REQG.forEach((g, i) => { const n = REQ[i]; g.visible = !!n && n.m.visible && !(bubN === n && bubT > 0); if (g.visible) { g.position.set(n.x, n.y + (n.top + .3) * n.size + Math.abs(Math.sin(clock * 3)) * .1, n.z); g.rotation.y = clock * 2; } });
}
function askReq(n) { if (!n.req.m) { n.req.m = folkOffer(n); if (!n.req.m) { n.req = null; return false; } } n.stop = 6; openOffers({ n: n.name, i: '🙋', folk: n }); return true; }
// ---------------------------------------------------------------- 손님: 임무가 끝날 때까지 그 자리에서 기다린다
const CLI = Array.from({ length: JMAX + 1 }, (_, i) => { addFolk({ look: i * 4 + 1 }); const n = folk.pop(); n.on = false; n.job = null; n.bye = 0; n.item.pri = .4; n.item.label = () => { const m = ME.jobs.find(m => m.id === n.job), s = m && stepOf(m); return s?.c && s.a === 'hand' && (!s.need || has(s.need)) ? s.l : jo(n.name, '과', '와') + ' 이야기하기'; }; n.item.act = () => { const m = ME.jobs.find(m => m.id === n.job), s = m && stepOf(m); if (s?.c && s.a === 'hand') return handOver(m); n.stop = 3; speak(n, m?.cl?.h || '고마웠어요. 조심히 가세요!'); }; return n; });
const offCli = n => { if (n.id?.n === n) n.id.n = null; n.id = null; n.job = null; n.bye = 0; n.on = n.m.visible = false; n.y = n.item.pos.y = -999; };
function putCli(m, p, bye) {
  const n = CLI.find(n => !n.on) || CLI.find(n => n.bye > 0); if (!n) return null; offCli(n); const o = PEOPLE[m.cl.p] || PEOPLE[0]; if (o.n && o.n !== n) { const u = o.n; if (u.on && !u.spot && u.way) offFolk(u); } setId(n, o); Object.assign(n, { on: true, job: bye ? null : m.id, bye: bye ? 30 : 0, x: p.x, y: p.y, z: p.z, hx: p.x, hz: p.z, yaw: p.yaw || 0, want: undefined, v: 0, stuck: 0, hop: 0, wave: 0, gasp: 0, met: true, stop: 0, talk: 0, hi: 0 }); return n;
}
function cliStep(dt) {
  const keep = [QS, QC]; for (const m of ME.jobs) if (m.state === 'on' && m.cl && !m.in && !CLI.some(n => n.on && n.job === m.id) && hyp(m.cl, P.pos) < 150) putCli(m, m.cl);
  for (const n of CLI) { if (!n.on) continue; const d = hyp(n, P.pos), m = n.job !== null && ME.jobs.find(m => m.id === n.job); if (n.job !== null && (!m || m.state !== 'on')) { n.job = null; n.bye = 30; } if (n.bye > 0 && ((n.bye -= dt) <= 0 && !inView(n) || d > 70) || d > 170) { offCli(n); continue; } n.stop = Math.max(0, n.stop - dt); if (m && !n.hi && d < 14) { n.hi = 1; n.wave = 2; speak(n, m.cl.h || '여기예요!', 3.4); } if (d < 5) n.stop = Math.max(n.stop, .2); footStep(n, Math.hypot(n.x - n.hx, n.z - n.hz) > .7 && d > 3 ? [n.hx, n.hz] : null, 1.3, dt); } [QS, QC] = keep;
}
// ---------------------------------------------------------------- 게시판
{ const g0 = part(() => { for (const s of [-1, 1]) cb('#8a5a3a', s * .62, -.4, 0, .1, 2.15, .1); cb('#c98d5a', 0, .72, 0, 1.42, .98, .08); cb('#8a5a3a', 0, 1.7, 0, 1.6, .1, .22); for (const [x, y, c, r] of [[-.42, .84, '#fffdf5', .05], [.02, .8, '#ffd45e', -.06], [.42, .86, '#bfe3f2', .04]]) at(x, y, .045, 0, () => rotAt(0, 0, 0, 0, () => cb(c, r * .4, 0, 0, .32, .4, .012))); mesh(new THREE.PlaneGeometry(1.34, .34), board(1.34, .34, (g, w, h) => { g.fillStyle = '#33506e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd45e'; g.font = `800 ${h * .6}px ${FONT}`; g.fillText('💼 알바 구함', w / 2, h * .54); }), 0, 1.47, .056); });
  const keep = [QS, QC]; for (const k in BJ) { const p = PLACES.find(p => p.id === k); let o = null; for (let i = 6; i < 500 && !o; i++) { const r = Math.sqrt(i) * .8, a = i * 2.4, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = TY(x, z); if (y < waterY(x, z) + .4 || roadGap(x, z) < 1.4 || raceGap(x, z) < 9 || shopAt(x, z, 1) || lotAt(x, z, 1) || Math.abs(TY(x + .8, z) - TY(x - .8, z)) + Math.abs(TY(x, z + .8) - TY(x, z - .8)) > .3 || vehs.some(v => hyp(v.pos, { x, z }) < v.S.hl + 2) || worldItems.some(t => hyp(t.pos, { x, z }) < 2.6 && Math.abs(t.pos.y - y) < 4) || BRK.some(q => hyp(q, { x, z }) < 1.7)) continue; const c = V3(x, y, z); gather(c, 4); if (clearAt(x, z, y, 1.1, 2.2, false)) o = { x, z, y }; }
    if (!o) { console.warn('게시판 자리 없음', k); continue; } const a = Math.atan2(p.x - o.x, p.z - o.z), g = g0.clone(), s = { sx: 1, x: o.x, y: o.y, z: o.z, c: Math.cos(a), s: Math.sin(a), R: 1.2, cols: [{ x0: -.72, y0: -.3, z0: -.08, x1: .72, y1: 1.8, z1: .08, cam: false, on: true }] }; spaces.push(s); g.position.set(o.x, o.y, o.z); g.rotation.y = a; scene.add(g);
    const b = { bd: 1, k, n: p.n, i: p.i, x: o.x + Math.sin(a) * .9, z: o.z + Math.cos(a) * .9, y: o.y + .95, g }; BD.push(b); worldItems.push({ pos: V3(o.x + Math.sin(a) * .15, o.y + 1, o.z + Math.cos(a) * .15), label: () => '알바 게시판 보기', act: () => openOffers(b), r: 2, id: '알바 게시판' }); marks.push({ i: '💼', x: o.x, z: o.z }); } [QS, QC] = keep; }
// ---------------------------------------------------------------- 표시: 목적지의 노란 기둥과 화살, 등에 진 짐, 건네는 자리
const pilM = basic({ color: '#ffd45e', transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide }, false), pil = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0), pilM), pin = part(() => { addGeo(new THREE.ConeGeometry(.42, .8, 4).rotateX(Math.PI), new THREE.Matrix4().makeTranslation(0, .4, 0), '#ffb52e'); cb('#ffb52e', 0, .8, 0, .3, .5, .3); }), pack = part(() => { cb('#d9ae78', 0, .42, -.365, .4, .34, .24); cb('#fff3d6', 0, .42, -.365, .08, .345, .246); }); pil.visible = pin.visible = pack.visible = false; scene.add(pil, pin); bot.add(pack);
const SLOT = Array.from({ length: JMAX }, () => { const o = { m: null }; o.it = { pos: V3(0, -999, 0), label: () => o.m ? stepOf(o.m)?.l || '' : '', act: () => o.m && handOver(o.m), r: 2.3, tall: 1.7, pri: .4, id: '임무' }; worldItems.push(o.it); return o; });
// ---------------------------------------------------------------- 진행
const jsay = (t, s = 3.4) => { say(t); msgT = s; }, dropNav = m => { if (NAV?.job === m.id) { const o = onJobs().find(q => q !== m); navTo(o || null); } };
function accept(b, i) {
  const L = b.folk ? [b.folk.req?.m] : b.jo, m = L[i]; if (!m) return; if (onJobs().length >= JMAX) { BG.note = `임무는 한 번에 ${JMAX}개까지 맡을 수 있어요`; return drawBag(); }
  const ks = m.steps.map(s => s.veh).filter(Boolean); if (ks.some(k => !vehReady(k)) || ks.length && onJobs().some(o => o.steps.some(s => ks.includes(s.veh)))) { BG.note = '지금은 그 차를 쓸 수 없어요 · 다른 일을 골라 주세요'; return drawBag(); }
  if (m.k === 'fire') { let ok = !EVT.fire && vehReady('fire'); for (let k = 0; ok && k < 12 && !EVT.fire; k++) fireStart(1); if (!EVT.fire) { BG.note = '지금은 출동할 불이 없어요'; return drawBag(); } EVT.fire.job = 1; EVT.fire.come = 1e9; JB.fire = 1; }
  if (m.cl && b.folk) { const n = b.folk; Object.assign(m.cl, { x: n.x, y: n.y, z: n.z, yaw: n.yaw }); if (stepOf(m).c) Object.assign(stepOf(m), { x: n.x, y: n.y, z: n.z }); offFolk(n); } if (b.folk) { b.folk.req = null; const j = REQ.indexOf(b.folk); if (j >= 0) REQ.splice(j, 1); b.folk.stop = 0; } else L.splice(i, 1);
  m.id = 1 + Math.max(0, ...ME.jobs.map(o => o.id)); ME.jobs.push(m); for (const k of ks) { const v = vehOf(k); if (v?.away) truckOn(v); } note('job'); navTo(m); closeBag(); jsay(`${m.i} ${goText(m)}`); beep(660, .12, 'triangle', .08, 0, 880); beep(880, .18, 'triangle', .08, .12, 1180); saveMe();
}
function done(m, s) {
  ME.jobs.splice(ME.jobs.indexOf(m), 1); const w = R500(m.pay * (ME.read.mystery ? 1.2 : 1)); earn(w, 'job'); note('done:' + m.k); if (m.pal) ME.pal[m.pal] = Math.min(60, (ME.pal[m.pal] || 0) + 6); jsay(`✅ ${m.t} 완료! +${won(w)}` + (s.say && s.a === 'hand' && !s.c ? ` “${s.say}”` : ''), 4); [523, 659, 784, 1047].forEach((f, i) => beep(f, .14, 'triangle', .08, i * .08)); dropNav(m); saveMe();
}
function fail(m, why) { if (m.state !== 'on') return; m.state = 'fail'; m.why = why; if (m.k === 'fire' && EVT.fire) EVT.fire.job = 0; if (m.in) { m.in = 0; const c = P.veh || P.kart; if (c && m.cl) dropOff(m); } note('fail'); jsay(`❌ 임무 실패 · ${why}`, 4); beep(300, .25, 'square', .05, 0, 200); beep(200, .4, 'square', .05, .25, 110); dropNav(m); saveMe(); }
function next(m) { const s = stepOf(m); m.st++; if (m.st >= m.steps.length) return done(m, s); jsay(s.say && !s.c || s.say && s.a !== 'hand' ? s.say : `${m.i} ${goText(m)}`); beep(784, .1, 'triangle', .08, 0, 988); JB.nT = 0; saveMe(); }
function handOver(m) {
  const s = stepOf(m); if (!s) return; if (s.need && !takeItem(s.need)) return jsay(`${jo(ITEMS[s.need].name, '이', '가')} 필요해요 · 편의점이나 마트에서 팔아요`); P.reach = 1; const n = s.c && CLI.find(n => n.on && n.job === m.id); if (n) { n.stop = 4; n.wave = 1.5; } next(m); if (n && s.say) speak(n, s.say, 4);
}
function dropOff(m) { const v = P.veh; if (!v) return; const n = putCli(m, { ...xyz(outSpot(v)), yaw: v.yaw }, 1); if (n) { n.wave = 1.6; n.stop = 4; return n; } }
const xyz = p => ({ x: p.x, y: p.y, z: p.z });
function checkStep(m, dt) {
  const s = stepOf(m), v = P.veh; if (s.a === 'fire') { const F = EVT.fire; if (!F || !F.job) return fail(m, '불이 다 번지기 전에 끄지 못했어요'); if (F.ph !== 'burn') return next(m); return; } if (s.a === 'win' || s.a === 'hand') return;
  if (s.veh) { const q = vehOf(s.veh); if (!q || broke(q)) return fail(m, `${jo(q?.S.n || '차', '이', '가')} 망가졌어요`); if (q.away) truckOn(q); if (q !== v) return; } else if (s.seat && !seatOk(v)) return;
  const p = s; if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > s.r || Math.abs(p.y - P.pos.y) > 7 || s.a === 'drive' && P.speed > 1.2 || v?.tp) return;
  if (s.pick) { const n = CLI.find(n => n.on && n.job === m.id); if (n) offCli(n); m.in = 1; beep(200, .16, 'square', .05, 0, 90); } if (s.drop && m.in) { m.in = 0; const n = dropOff(m); if (n) speak(n, pickOne(['덕분에 편하게 왔어요. 고마워요!', '운전 잘하시네요! 고맙습니다', '벌써 도착했네요!']), 4); } next(m);
}
onNote.push(k => { if (!k.startsWith('win:')) return; const m = onJobs().find(m => stepOf(m)?.a === 'win' && stepOf(m).e === k.slice(4)); if (m) setTimeout(() => m.state === 'on' && next(m), 1600); });
function jobStep(dt) {
  if (TTL.on) return; reqStep(dt); const A = onJobs(), car = P.veh || (P.kart ? K : null), hp = car ? car.hp ?? 1 : 1, hit = (car && car === JB.lastV ? Math.max(0, JB.lastHp - hp) * 2 : 0) + Math.max(0, JB.lastMe - ME.hp) * .015; JB.lastV = car; JB.lastHp = hp; JB.lastMe = ME.hp;
  for (const m of A) {
    if (m.left !== null && (m.left -= dt) <= 0) { m.left = 0; fail(m, '시간이 다 됐어요'); continue; }
    if (m.fr !== undefined && hit > .004 && (m.in || stepOf(m).box)) { m.fr = Math.max(0, m.fr - hit); if (m.fr <= 0) { fail(m, m.cl ? '손님이 겁을 먹고 내렸어요' : '배달하던 물건이 망가졌어요'); continue; } if (!(JB.frT > clock)) { JB.frT = clock + 4; jsay(m.cl ? `😨 손님이 깜짝 놀랐어요 (${Math.round(m.fr * 100)}%)` : `📦 물건이 흔들렸어요 (${Math.round(m.fr * 100)}%)`, 2.2); } }
    checkStep(m, dt);
  }
  const H = onJobs().filter(m => stepOf(m)?.a === 'hand' && !stepOf(m).c); SLOT.forEach((o, i) => { o.m = H[i] || null; const s = o.m && stepOf(o.m); if (s) o.it.pos.set(s.x, s.y, s.z); else o.it.pos.y = -999; });
  cliStep(dt); pack.visible = !P.veh && !P.kart && !P.swim && onJobs().some(m => stepOf(m)?.box); navStep(dt);
}
// ---------------------------------------------------------------- 안내: 화면 위 화살표와 지도 위의 길
const navEl = $('nav'), navA = navEl.querySelector('svg'), navT = navEl.querySelector('b'), navS = navEl.querySelector('small');
function navStep(dt) {
  let m = NAV?.job !== undefined ? ME.jobs.find(m => m.id === NAV.job && m.state === 'on') : null; if (NAV && NAV.job !== undefined && !m) NAV = null; if (!NAV && !JB.free && (m = onJobs()[0])) navTo(m);
  const g = m ? goalOf(m) : NAV; if ((JB.nT -= dt) < 0) { JB.nT = .25;
    if (g) { if (!NAV.F || Math.hypot(NAV.F.x - g.x, NAV.F.z - g.z) > 12) NAV.F = navField(g); const v = P.veh, d0 = hyp(g, P.pos), free = v?.S.boat || v?.S.air || P.swim || P.pos.y - TY(P.pos.x, P.pos.z) > 25, [i, d] = enter(NAV.F, P.pos, 1.6); let L = []; if (free || d0 < 28 || d0 * (v || P.kart ? 2 : 1.45) < d) NAV.d = d0; else { for (let k = i; k >= 0; k = NAV.F.B[k]) L.push(NG[k]); NAV.d = d - hyp(NG[i], P.pos) * .6; }
      L.push(g); NAV.L = L; const look_ = 13 + P.speed * .7; let a = P.pos, s = 0, t = g; for (const q of L) { const e = a === P.pos ? 0 : hyp(a, q); if (s + e >= look_) { const k = (look_ - s) / e; t = { x: lerp(a.x, q.x, k), z: lerp(a.z, q.z, k) }; break; } s += e; a = q; t = q; } if (L.length === 1) t = g; NAV.t = t; if (!m && d0 < (v || P.kart ? 16 : 9)) { jsay(`🏁 ${NAV.n}에 도착했어요`, 2.4); beep(880, .16, 'triangle', .07, 0, 1180); NAV = null; } }
    const T = NAV ? [m ? goText(m) : NAV.n, `${NAV.d < 1000 ? Math.max(0, Math.round(NAV.d / 5) * 5) + 'm' : (NAV.d / 1000).toFixed(1) + 'km'}` + (m ? (m.left !== null ? ` · ⏱ ${mmss(m.left)}` : '') + (m.fr !== undefined && (m.in || stepOf(m)?.box) ? ` · ${m.cl ? '🙂' : '📦'} ${Math.round(m.fr * 100)}%` : '') : '')] : ['임무 · 길찾기', ''], key = T.join('|') + (m && m.left !== null && m.left < 30); if (key !== JB.txt) { JB.txt = key; navT.textContent = T[0]; navS.textContent = T[1]; navEl.classList.toggle('on', !!NAV); navEl.classList.toggle('hot', !!m && m.left !== null && m.left < 30); } }
  if (NAV?.t) { const x = NAV.t.x - P.pos.x, z = NAV.t.z - P.pos.z, f = camera.getWorldDirection(_f), a = Math.round(-wrapA(Math.atan2(x, z) - Math.atan2(f.x, f.z)) * 180 / Math.PI / 3) * 3; if (a !== JB.ang) { JB.ang = a; navA.style.transform = `perspective(110px) rotateX(38deg) rotate(${a}deg)`; } }
  const on = !!(NAV && g) && hyp(g, camera.position) < 170 && !(P.veh && g.v), s = m && stepOf(m), r = s && s.r && !g.v && !g.buy ? s.r : g?.v ? 0 : 1; pin.visible = on; pil.visible = on && r > 0; if (on) { const y = g.v ? g.y + (P.veh ? 0 : 3.2) : s?.a === 'fire' ? g.y + 7 : g.y + (s && s.a !== 'hand' ? 3 : 1.5) + (s?.c ? .4 : 0), b = Math.abs(Math.sin(clock * 2.4)) * .3, k = clamp(hyp(g, camera.position) / 22, 1, 4) * (s && s.a === 'hand' || !m ? .6 : 1); pin.position.set(g.x, y + b, g.z); pin.rotation.y = clock * 1.6; pin.scale.setScalar(k); if (r > 0) { pil.position.set(g.x, (s && s.a !== 'hand' ? g.y : TY(g.x, g.z)) - .7, g.z); pil.scale.set(r, r > 2 ? 2 : 1.25, r); } }
}
function navPick(g) { NAV = { ...g, y: g.y ?? TY(g.x, g.z), F: null }; JB.nT = 0; jsay(`임무 중에는 빠른 이동을 할 수 없어요 · 🧭 ${g.n}까지 안내할게요`, 3.4); }
function navMap(g, X, w) {   // 지도에 길과 깃발.  X는 섬 좌표를 그림 좌표로
  if (!NAV?.L) return; const e = NAV.L.at(-1); g.save(); g.lineJoin = g.lineCap = 'round'; for (const [c, l] of [['#23283a', w * 1.7], ['#ffd45e', w]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(...X(P.pos)); for (const p of NAV.L) g.lineTo(...X(p)); g.stroke(); } g.restore(); return X(e);
}
// ---------------------------------------------------------------- 창
function openOffers(b) { JB.src = b; openBag('offer'); if (HELLO[b.k] && !b.bd) { BG.note = HELLO[b.k]; drawBag(); } }
function openJobs(tab) { if (TTL.on || BG.on) return; JB.tab = tab || (jobBusy() || ME.jobs.length ? 'job' : 'nav'); openBag('job'); }
const btn = (j, t, c = '', dis) => `<button data-j="${j}" class="${c}"${dis ? ' disabled' : ''}>${t}</button>`, distT = p => { const d = hyp(p, P.pos); return `${where8(p.x, p.z)}쪽 ${d < 1000 ? Math.round(d / 10) * 10 + 'm' : (d / 1000).toFixed(1) + 'km'}`; };
const payT = m => `<b>${won(R500(m.pay * (ME.read.mystery ? 1.2 : 1)))}</b>` + (m.left !== null ? ` · ⏱ ${mmss(m.left)}` : '');
function navList() { const L = []; for (const k of NAV0) { const q = shops.filter(q => q.k === k).sort((a, b) => hyp(a, P.pos) - hyp(b, P.pos))[0]; if (q) L.push([q.i, q.n, shopPos(q)]); } const M = [...shops.filter(q => !NAV0.includes(q.k)).map(q => [q.i, q.n, shopPos(q)]), ...PLACES.filter(p => !p.hid).map(p => [p.i, p.n, { x: p.x, z: p.z }])].sort((a, b) => hyp(a[2], P.pos) - hyp(b[2], P.pos)); return JB.L = [...L, ...M]; }
function jobView(k) {
  if (k === 'offer') { const b = JB.src, L = b.folk ? [b.folk.req?.m].filter(Boolean) : offersFor(b), full = onJobs().length >= JMAX; return [`${b.i} ${b.folk ? b.n + ' 님의 부탁' : b.n + ' 알바'}`, `<div class="list">${L.map((m, i) => `<div class="it"><span class="ic">${m.i}</span><div>${m.t}<small>${m.d}</small><small class="py">${payT(m)}</small></div>${btn('take:' + i, '맡기', 'go', full)}</div>`).join('') || '<p class="none">지금은 맡길 일이 없어요 · 조금 뒤에 다시 와 주세요</p>'}</div>` + (full ? `<small>임무는 한 번에 ${JMAX}개까지예요</small>` : '')]; }
  const n = ME.jobs.length, tabs = `<div class="tabs" role="tablist">${btn('tab:job', `임무 ${n || ''}`, JB.tab === 'job' ? 'on' : '')}${btn('tab:nav', '길찾기', JB.tab === 'nav' ? 'on' : '')}</div>`; let h;
  if (JB.tab === 'job') h = ME.jobs.map(m => m.state === 'fail' ? `<div class="it bad"><span class="ic">${m.i}</span><div>${m.t} <i class="fl">실패</i><small>${m.why}</small></div>${btn('del:' + m.id, '삭제')}</div>` : `<div class="it"><span class="ic">${m.i}</span><div>${m.t}<small>${m.q} · 지금 할 일: ${goText(m)}${m.steps.length > 1 ? ` (${m.st + 1}/${m.steps.length})` : ''}</small><small class="py">${payT(m)}</small></div>${NAV?.job === m.id ? '<span class="nw">안내 중</span>' : btn('go:' + m.id, '안내', 'go')}${btn('quit:' + m.id, JB.quit === m.id ? '정말?' : '포기')}</div>`).join('') || '<p class="none">맡은 임무가 없어요 · 가게 카운터나 💼 알바 게시판, ❗ 표시가 뜬 주민에게 물어보세요</p>';
  else { const J = onJobs(); h = (NAV ? `<div class="it"><span class="ic">🧭</span><div>${NAV.job !== undefined ? goText(ME.jobs.find(m => m.id === NAV.job)) : NAV.n}<small>안내하고 있어요</small></div>${btn('off', '안내 끝')}</div>` : '') + J.map(m => { const g = goalOf(m); return g ? `<div class="it"><span class="ic">${m.i}</span><div>${g.n}<small>임무 · ${m.t} · ${distT(g)}</small></div>${btn('go:' + m.id, '안내', 'go', NAV?.job === m.id)}</div>` : ''; }).join('') + navList().map(([i, n, p], j) => `<div class="it"><span class="ic">${i}</span><div>${n}<small>${distT(p)}</small></div>${btn('to:' + j, '안내', 'go')}</div>`).join(''); }
  return ['🧭 임무 · 길찾기', tabs + `<div class="list">${h}</div>`];
}
function jobClick(j) {
  const [a, b] = j.split(':'), m = ME.jobs.find(m => m.id === +b); BG.note = ''; if (a !== 'quit') JB.quit = null;
  if (a === 'take') return accept(JB.src, +b); if (a === 'offer') { const q = BG.q; closeBag(); return openOffers(q); } if (a === 'tab') { JB.tab = b; drawBag(); el_('bag').querySelector('.list').scrollTop = 0; return; }
  if (a === 'go' && m) { JB.free = 0; navTo(m); closeBag(); return jsay(`🧭 ${goText(m)}`, 2.4); } if (a === 'to') { const [i, n, p] = JB.L[+b]; NAV = { n, x: p.x, z: p.z, y: p.y ?? TY(p.x, p.z), F: null }; JB.nT = 0; closeBag(); return jsay(`🧭 ${i} ${n}까지 안내할게요`, 2.4); } if (a === 'off') { NAV = null; JB.free = 1; JB.nT = 0; closeBag(); return; }
  if (a === 'del' && m) { ME.jobs.splice(ME.jobs.indexOf(m), 1); saveMe(); } if (a === 'quit' && m) { if (JB.quit !== m.id) JB.quit = m.id; else { JB.quit = null; fail(m, '스스로 포기했어요'); } } drawBag();
}
navEl.addEventListener('click', () => openJobs());
// ---------------------------------------------------------------- 도둑 검거 보상: 플레이어가 들이받은 뒤 경찰이 잡으면
function crookHit() { const E = EVT.chase; if (E && !E.help && E.ph !== 'got' && E.ph !== 'back') { E.help = 1; jsay('💥 도둑 차를 들이받았어요! 경찰이 잡으면 보상금을 받아요', 3); } }
function crookTouch(A, B) { const m = A.me || A.o === P ? B : B.me || B.o === P ? A : null, c = EV.crook, E = EVT.chase; if (m && E && (m.o === c || c.loose && m.o === c.loose || E.L && m.o === E.L)) crookHit(); }
function crookPaid() { const E = EVT.chase; if (!E?.help || E.paid) return false; E.paid = 1; earn(30000, 'crook'); note('crook'); jsay(`👮 도둑을 잡게 도와주셔서 고맙습니다! 보상금 +${won(30000)}`, 4.5); [523, 659, 784, 1047].forEach((f, i) => beep(f, .14, 'triangle', .08, i * .08)); return true; }
{ const base = updLife; updLife = dt => { base(dt); jobStep(dt); }; }
Object.assign(window.demo, { ME, BG, BD, SJ, BJ, CLI, REQ, PIL: pil, PIN: pin, JB, navField, wayLen, navGraph, offersFor, folkOffer, askReq, accept, onJobs, stepOf, goalOf, vehOf, vehReady, openOffers, openJobs, jobClick, handOver, housePos, shopPos, clearNav() { NAV = null; }, crookHit });
Object.defineProperty(window.demo, 'NAV', { get: () => NAV });
