// ================================================================ 교통사고와 렉카: 주민 차끼리 또는 주민의 실수로 나는 사고, 이미 멈춰 서 있는 사고 차, 카센터로 끌고 가는 렉카
// ACC.at 다음 사고 때(npc 주민끼리, me 플레이어 차, pre 이미 난 사고), run 지금 벌어지는 사고 { a 한눈판 차, b 받히는 차 또는 'me' }, cs 렉카가 맡은 일
// 주민 차 L에 더 쓰는 것: acc 사고 난 차(2 플레이어를 받았다), tow 렉카를 기다린다, tw 부를 때까지 남은 시간, pre 아직 못 본 사고 차, noTow 끌 수 없거나 이미 끌었다, fix 카센터에서 고쳐질 때
const ACC = { at: { npc: 380 + Math.random() * 420, me: 620 + Math.random() * 640, pre: 300 + Math.random() * 460 }, run: null, cs: null, tick: 0 };
const accNext = (k, a, b) => ACC.at[k] = clock + a + Math.random() * (b - a);
const accCar = c => c.on && !c.ev && c.rare === undefined && !c.item && !c.call && c.y > -900 && c.S.hw >= .7 && !c.hit && !c.bail && !c.wreck && !c.tp && !c.r[0].conn;
// a가 볼 때 b가 앞(f)과 왼쪽(l)으로 얼마나 있는가
const relOf = (a, x, z) => { const s = Math.sin(a.yaw), c = Math.cos(a.yaw), dx = x - a.x, dz = z - a.z; return { f: dx * s + dz * c, l: dx * c - dz * s }; };
function touchB(A, B) {   // 두 차가 닿았는가.  차마다 원 여러 개로 본다.  n: B에서 A로
  const row = b => { const n = Math.max(1, Math.ceil(b.S.hl / b.S.hw / .9)), e = b.S.hl - b.S.hw, o = []; for (let i = 0; i < n; i++) { const t = n > 1 ? lerp(-e, e, i / (n - 1)) : 0; o.push([b.x + Math.sin(b.yaw) * t, b.z + Math.cos(b.yaw) * t]); } return o; }; let best = null;
  for (const [ax, az] of row(A)) for (const [bx, bz] of row(B)) { const d = Math.hypot(ax - bx, az - bz) || .01, g = d - A.S.hw - B.S.hw; if (g < (best?.g ?? .05)) best = { g, n: V3((ax - bx) / d, 0, (az - bz) / d), x: bx + (ax - bx) / d * B.S.hw, z: bz + (az - bz) / d * B.S.hw }; } return best;
}
// ---------------------------------------------------------------- 사고 내기.  k: 0 앞차가 갑자기 멈춘다, 1 졸다가 맞은편으로 넘어간다
function accPick(me) {
  const L = traffic.filter(accCar), O = []; for (const a of L) { const d = hyp(a, P.pos); if (a.v < 4 || !me && (d > 85 || d < 14)) continue; for (const b of me ? ['me'] : L) { if (b === a) continue; const q = b === 'me' ? P.pos : b, y = b === 'me' ? P.yaw : b.yaw, v = b === 'me' ? P.speed : b.v; if (Math.abs(q.y - a.y) > 1.2) continue; const { f, l } = relOf(a, q.x, q.z), t = Math.cos(y - a.yaw), w = inView(a) ? 0 : 1; if (t > .88 && Math.abs(l) < 1.3 && f > 9 && f < 27 && v < 10.5) O.push({ a, b, k: 0, w }); else if (t < -.88 && l > 2 && l < 5.4 && f > 20 && f < 46 && (me ? v < 10 : v > 4)) O.push({ a, b, k: 1, w }); } }
  const k = rint(2); return O.length ? O.sort((a, b) => a.w - b.w || (a.k === k ? -1 : 0) - (b.k === k ? -1 : 0))[0] : null;
}
function accGo(R) { ACC.run = R; R.t = 0; R.a.vic = R.b; if (R.k) R.a.drift = 2.9; else if (R.b !== 'me') R.b.brk = clock + 6; const d = hyp(R.a, P.pos); if (d < 60) { noise(.7, 1900, .07 * near01(d, 70), 'bandpass'); if (R.b !== 'me') for (const w of [0, .22]) beep(410, .16, 'sawtooth', .05 * near01(d, 70), .3 + w); } }
function accDone(ok) { const { a, b } = ACC.run; a.vic = null; a.drift = 0; if (b !== 'me') b.brk = 0; ACC.run = null; return ok; }
function accRun(dt) {
  const R = ACC.run, { a, b } = R, me = b === 'me'; R.t += dt; if (!a.on || !me && !b.on || me && (!P.veh && !P.kart || P.sit) || R.t > 7) { const k = me ? 'me' : 'npc'; accDone(); return accNext(k, 12, 40); }
  const B = me ? meBody() : bodyOf(b.space), A = bodyOf(a.space), q = B && touchB(A, B); if (!q && !a.k) return; const near = hyp(a, P.pos) < 70;
  if (q) { a.v = Math.min(a.v, me ? R.k ? 5 : Math.max(2, B.v) + 6.5 : 7.5); if (!me) b.v = Math.min(b.v, 6); A.v = a.v; if (!me) B.v = b.v; crash(A, B, q.n, q.x, q.z); }
  for (const c of me ? [a] : [a, b]) { c.bail ||= clock + 1.3; c.acc = me ? 2 : 1; } accDone(); accNext(me ? 'me' : 'npc', me ? 900 : 560, me ? 1900 : 1250); if (near) { say(me ? '💥 한눈판 주민 차가 들이받았어요!' : '💥 주민 차끼리 부딪혔어요!'); msgT = 3; }
}
// 이미 난 사고: 아직 안 보이는 길에 부딪힌 채 멈춘 두 대를 놓는다
function accPre() {
  const f0 = P.speed > 4 ? [Math.sin(P.yaw), Math.cos(P.yaw)] : null, free = traffic.filter(c => !c.ev && !c.H && !c.loose && !c.item && c.S.hw >= .7 && c.rare === undefined && (!c.on || !c.call && hyp(c, P.pos) > 130 && !inView(c))).sort((a, b) => a.on - b.on || Math.random() - .5); if (free.length < 2) return false;
  for (let k = 0; k < 40; k++) {
    const [l, i, p] = LP[rint(LP.length)], d = hyp(p, P.pos), s = l.c[i]; if (d < 115 || d > 185 || d < 155 && inView(p) || l.e?.br || s < 14 || s > l.L - 14 || f0 && ((p.x - P.pos.x) * f0[0] + (p.z - P.pos.z) * f0[1]) / d < .35 || Math.abs(P.pos.y - p.y) > 40 || traffic.some(o => o.on && !free.slice(0, 2).includes(o) && hyp(o, p) < 22) || [...LOOSE].some(o => hyp(o.pos, p) < 40)) continue;
    const kind = rint(3), T = free.slice(0, 2).map((c, j) => { offCar(c); Object.assign(c, { on: true, r: [l], s, prev: null, v: 0, wait: 0, honk: 0 }); poseCar(c, .001); const L = toLoose(c); L.pitch = c.g.rotation.x; L.k = null; Object.assign(L, { acc: 1, pre: 1, hp: j ? .3 : .45 }); return L; }), [A, B] = T, sn = Math.random() < .5 ? 1 : -1, put = (L, u, w, a) => { const q = samp(l, s + u, {}), x = Math.cos(q.yaw) * w, z = -Math.sin(q.yaw) * w; L.pos.set(q.x + x, q.y, q.z + z); L.yaw = q.yaw + a; };
    put(A, 0, 0, .12 * sn); if (kind === 0) put(B, -(A.S.hl + B.S.hl) + .15, .35 * sn, -.16 * sn); else if (kind === 1) put(B, .5 * sn, A.S.hw + B.S.hl - .1, HPI - .2 * sn); else put(B, A.S.hl + B.S.hl - .15, 1 * sn, Math.PI + .28 * sn);
    for (const [L, o] of [[A, B], [B, A]]) { const x = o.pos.x - L.pos.x, z = o.pos.z - L.pos.z, e = Math.hypot(x, z) || 1, c = Math.cos(L.yaw), n = Math.sin(L.yaw), lx = (x * c - z * n) / e, lz = (x * n + z * c) / e; dent(L, L.S, clamp(lx * L.S.hl, -L.S.hw, L.S.hw), clamp(lz * L.S.hl, -L.S.hl, L.S.hl), -lx, -lz, .3); if (kind === 1 && L === A && Math.random() < .35 && L.S.hl < 2.5) { L.tp = { a: Math.PI, w: 0, t: 0, r: 1, n: 6 }; L.hp = 0; } vsync(L); pose(L); syncL(L); L.drv = 0; driverOut(L); }
    smO ??= B; return true;
  } return false;
}
// ---------------------------------------------------------------- 렉카가 지나갈 길 찾기: 1.5m 칸을 가까운 쪽부터 살핀다 (한 프레임에 조금씩).  인도와 풀밭도 되고, 부서지는 물건은 뚫고 간다
const PFC = 1.5, _pf = V3();
function pfCell(J, x, z, y, r) {   // 렉카가 (x, z)에 설 수 있으면 { y, c 지나는 값 }
  _pf.set(x, 0, z); gather(_pf, r + .3); QS = QS.filter(t => !J.skip.includes(t.s) && !(t.s.tc && t.s.tc.v > 2.5)); const f = floorAt(_pf, .3, y + .6); if (Math.abs(f - y) > .85 || f < waterY(x, z) - .05) return null;
  if (J.men.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + .1)) return null; if (pushOut(_pf, r, f, f + 2.1, .45) && Math.hypot(_pf.x - x, _pf.z - z) > .03) return null; const g = roadGap(x, z); let c = g < -1 ? 1 : g < 2 ? 1.12 : 1.6; if (g > 2 && lotAt(x, z)) c += 1.2; if (J.br.some(q => Math.abs(q.x - x) < 1.7 && Math.abs(q.z - z) < 1.7)) c += 1.3; return { y: f, c };
}
function pfTry(J, fn) {   // 부서지는 것을 잠깐 치우고 살핀다
  const k0 = QS, k1 = QC, B = J.br.map(q => [q.col?.on, q.cir?.off]); for (const q of J.br) { if (q.col) q.col.on = false; if (q.cir) q.cir.off = true; } const o = fn(); J.br.forEach((q, i) => { if (q.col) q.col.on = B[i][0]; if (q.cir) q.cir.off = B[i][1]; }); QS = k0; QC = k1; return o;
}
function pfJob(c, to, skip) { const D = hyp(c, to); return { c, to, x0: c.x, z0: c.z, skip: [c.space, ...skip], br: BRK.filter(q => !q.st && hyp(q, c) + hyp(q, to) < D + 50), open: [{ i: 0, j: 0, x: c.x, z: c.z, y: c.y, g: 0, f: D, p: null }], G: new Map([[0, 0]]), n: 0, men: OB.filter(o => (o.o === 'me' || o.o !== c && !o.o.S && o.r < .5) && o.v < .3 && o.r > .15 && hyp(o, c) + hyp(o, to) < D + 40) }; }   // men: 서 있는 사람
function pfStep(J, N = 12) {   // 0 찾는 중, -1 길이 없다, 아니면 지점 목록
  return pfTry(J, () => { while (N-- > 0) {
    if (!J.open.length || J.n++ > 1100) return -1; let k = 0; for (let i = 1; i < J.open.length; i++) if (J.open[i].f < J.open[k].f) k = i; const q = J.open[k]; J.open[k] = J.open.at(-1); J.open.pop(); if (q.g > J.G.get(q.i * 1000 + q.j) + 1e-6) continue;
    if (hyp(q, J.to) < PFC * .8) { const o = [{ x: J.to.x, z: J.to.z, y: q.y, g: q.g + 1 }]; for (let e = q; e; e = e.p) if (hyp(e, o[0]) > .7) o.unshift(e); return o; }
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const i = q.i + a, j = q.j + b, h = i * 1000 + j, x = J.x0 + i * PFC, z = J.z0 + j * PFC, e = Math.hypot(a, b) * PFC, G = J.G.get(h); if (G <= q.g + e) continue; const t = pfCell(J, x, z, q.y, 1.22); if (!t) { J.G.set(h, -1); continue; } const g = q.g + e * t.c; if (G <= g) continue; J.G.set(h, g); J.open.push({ i, j, x, z, y: t.y, g, f: g + hyp({ x, z }, J.to) * 1.1, p: q }); }
  } return 0; });
}
// 지점 목록 → 임시 차선.  (hx, hz): 도착할 때의 방향.  차선처럼 evDrive가 따라 달린다
function pfLane(J, W, hx, hz) {
  const c = J.c, d0 = [Math.sin(c.yaw), Math.cos(c.yaw)]; W[0] = { ...W[0], x: c.x, y: c.y, z: c.z }; return pfTry(J, () => {
    const see = (a, b) => { const D = hyp(a, b), n = Math.ceil(D / 1.1); let y = a.y, g = 0; for (let i = 1; i <= n; i++) { const t = pfCell(J, lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n), y, 1.15); if (!t) return false; y = t.y; g += t.c * D / n; } return g <= (b.g - a.g) * 1.08 + 1; }, A = [W[0]]; for (let i = 0; i < W.length - 1;) { let j = W.length - 1; while (j > i + 1 && (hyp(W[i], W[j]) > 26 || !see(W[i], W[j]))) j--; A.push(W[j]); i = j; }
    const make = Q => { const o = [{ x: c.x - d0[0] * (c.S.wb + .6), z: c.z - d0[1] * (c.S.wb + .6) }], m = Q.length - 1; for (let i = 0; i < m; i++) { const e = i === m - 1 && hx !== undefined ? [hx, hz] : dirAt(Q, i + 1), s = i ? dirAt(Q, i) : d0; o.push(...link(Q[i], s[0], s[1], Q[i + 1], e[0], e[1]).slice(i ? 1 : 0)); } let y = c.y, bad = 0; for (const p of o) { const t = pfCell(J, p.x, p.z, y, .95); if (t) y = t.y; else { bad++; _pf.set(p.x, 0, p.z); y = clamp(floorAt(_pf, .3, y + .6), y - .3, y + .3); } p.y = y + .05; } return { o, bad }; };
    let q = make(A); if (q.bad) { const e = make(W.filter((_, i) => i % 3 === 0 || i === W.length - 1)); if (e.bad < q.bad) q = e; } const p = q.o, V = p.map((e, i) => { const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], t = Math.abs(wrapA(Math.atan2(b.x - e.x, b.z - e.z) - Math.atan2(e.x - a.x, e.z - a.z))), k = e === a || e === b ? 0 : t / ((hyp(a, e) + hyp(e, b)) / 2 || 1); return clamp(Math.sqrt(2.6 / Math.max(k, 1e-3)), 2.4, 8); });
    const T = tmpLane(p, V); T.bad = q.bad; return T; });
}
function tmpLane(p, v) { const e = p.at(-1), g = p.at(-2), l = hyp(e, g) || 1, stub = mkLine([e, { x: e.x + (e.x - g.x) / l * 200, y: e.y, z: e.z + (e.z - g.z) / l * 200 }], { next: [] }); stub.next.push(stub); return mkLine(p, { v, next: [stub] }); }   // 끝을 곧게 이어 둔다
function onLane(c, l, s, tmp) {   // 지금 서 있는 자리와의 차이는 hit에 넘겨 달리면서 없앤다
  const x = c.x, z = c.z, a = c.yaw; freeRes(c); Object.assign(c, { r: [l], s, prev: null, hit: null, lat: 0, latT: 0, latV: 0, goal: null, left: 999, plan: null, path: null, tail: null, tmp, man: 0, stopT: 0 }); poseCar(c, 0); const h = { x: x - c.x, z: z - c.z, a: wrapA(a - c.yaw), st: 0 }; if (Math.hypot(h.x, h.z) > .03 || Math.abs(h.a) > .02) { c.hit = h; poseCar(c, 0); }
}
// ---------------------------------------------------------------- 렉카가 하는 일: come 길로 온다 → path → dock 사고 차를 지나쳐 선다 → back 후진 → hook 걸기 → path → join 차선으로 → haul 카센터로 → path → yard 마당에 → bye
const near_ = p => near01(hyp(p, P.pos), 60), CFX = {}; function cfixHome() { if (CFX.q) return CFX; const q = CFX.q = shops.find(q => q.k === 'cfix'), [x, z] = toW(q, 0, q.f + 3), S = new Map(); for (const [l, i, p] of LP) { const d = hyp(p, { x, z }); if (d < 22 && d < (S.get(l)?.d ?? 99)) S.set(l, { l, d, at: l.c[i] }); } CFX.L = [...S.values()].map(e => ({ l: e.l, s: Math.max(4, e.at - 15) })); CFX.x = x; CFX.z = z; return CFX; }
const towable = L => LOOSE.has(L) && L !== P.veh && !L.sink && !L.cube && !(L.flat > .45) && !L.H && !L.S.work && !L.S.mech && !L.S.trl && L.S.hw >= .7 && !L.noTow && !(L.c.rider) && (!L.c.ev || L.c === EV.crook && !EVT.chase && !ST.bk) && (L.acc || L.dn || L.hp === 0 || !!L.tp?.r);
const svcOK = L => towable(L) && (!L.held || L.hk === EV.svc.H);
function svcOff() { const c = EV.svc, H = c.H, L = H.v; if (L) { hkOff(H, { x: 0, z: 0 }); L.k = null; if (LOOSE.has(L) && L !== P.veh) endLoose(L); else if (L.pool) toPool(L); } HZ.delete(c); ACC.cs = null; c.man = c.tmp = 0; offCar(c); }
function svcCall(L) {
  const c = EV.svc; if (c.on || c.loose) return false; const N = laneNear(L.pos, 45), a = N && approach(L.pos, N, L.try > 3 ? 240 : 165); if (!a) { if ((L.try = (L.try || 0) + 1) > 9 || !N) { L.noTow = 1; L.tow = 0; } return false; }
  evPut(c, a.r, a.s, 11); c.siren = false; c.fast = 1; c.vmax = 14.5; c.left = 999; let D = -a.s, k = 0; for (const l of a.r) { if (l === a.l) break; D += l.L; } D += a.at; let s = a.s + Math.max(3, D - 26); while (s > a.r[k].L && k < a.r.length - 1) s -= a.r[k++].L; c.goal = { l: a.r[k], s }; ACC.cs = { L, ph: 'come', t: 0, T: 0, seen: 0, n: 0 }; return true;
}
const svcPh = (C, ph) => { C.ph = ph; C.t = 0; };
function svcPath(C, to, h, then) { const c = EV.svc; c.v = Math.min(c.v, 2); C.J = pfJob(c, to, [C.L?.space].filter(Boolean)); C.h = h; C.then = then; c.halt = true; svcPh(C, 'path'); }
// 사고 차의 어느 쪽에 댈까: 차선 방향, 반대, 옆.  멈출 자리와 그 앞이 비어 있어야 한다
function dockFind(L) {
  const c = EV.svc, N = laneNear(L.pos, 45); if (!N) return null; const [fx, fz] = dirAt(N[0].p, N[1]), J = pfJob(c, L.pos, [L.space]); return pfTry(J, () => { for (const [x, z] of [[fx, fz], [-fx, -fz], [fz, -fx], [-fz, fx]]) { const w = Math.abs(Math.sin(L.yaw) * x + Math.cos(L.yaw) * z), e = w * L.S.hl + Math.sqrt(Math.max(0, 1 - w * w)) * wide(L) + HKZ + .8; let y = L.pos.y, ok = true; for (const u of [e - 1.6, e, e + 1.6, e + 3.2, e + 4.6]) { const t = ok && pfCell(J, L.pos.x + x * u, L.pos.z + z * u, y, 1.1); if (t) y = t.y; else ok = false; } if (ok) return { x: L.pos.x + x * e, z: L.pos.z + z * e, hx: x, hz: z }; } return null; });
}
function joinFind(c, hx, hz) { let b = null, bs = 1e9; const x = c.x + hx * 17, z = c.z + hz * 17; for (const [l, i, p] of LP) { const d = hyp(p, { x, z }); if (d > 38 || Math.abs(p.y - c.y) > 6 || hyp(p, c) < 12) continue; const [a, e] = dirAt(l.p, i), t = a * hx + e * hz, s = d + (1 - t) * 14; if (s < bs) { bs = s; b = { l, s: l.c[i], x: p.x, z: p.z, h: [a, e] }; } } return b; }
function svcJoin(C, then) { const c = EV.svc, j = joinFind(c, Math.sin(c.yaw), Math.cos(c.yaw)); if (!j) return svcPh(C, 'idle'); C.j = j; svcPath(C, j, j.h, then); }
function svcRoute(C) {   // 카센터까지 가는 길
  const c = EV.svc, F = cfixHome(), l = c.r[0]; let b = null; for (const g of F.L) { const w = l === g.l ? c.s < g.s - 3 ? [] : null : routeTo(l, g.l); if (!w) continue; let D = 0; for (const q of w) D += q.L; if (!b || D < b.D) b = { D, w, g }; } if (!b) { c.rel = false; return svcPh(C, 'idle'); }
  c.plan = [...b.w]; c.goal = b.g; c.left = 999; c.fast = 0; c.vmax = 10.5; svcPh(C, 'haul');
}
function svcYard(C) { const F = cfixHome(), c = EV.svc, G = [-3.6, 3.6].map(x => { const [a, b] = toW(F.q, x, 9); return { x: a, z: b }; }).sort((a, b) => hyp(b, c) - hyp(a, c)); C.yd = (C.yd ?? -1) + 1; if (C.yd > 1) return svcPh(C, 'idle'); const g = G[C.yd], o = G[1 - C.yd], e = hyp(g, o); svcPath(C, g, [(g.x - o.x) / e, (g.z - o.z) / e], 'yard'); }
function putC(c, x, y, z, yaw) { c.x = x; c.y = y; c.z = z; c.yaw = yaw; const s = c.space, k = Math.sin(yaw), q = Math.cos(yaw), w = c.S.wb; s.x = x; s.y = y; s.z = z; s.c = q; s.s = k; c.g.position.set(x, y, z); c.g.rotation.set(Math.abs(TY(x, z) - y) < .5 ? Math.atan2(TY(x - k * w, z - q * w) - TY(x + k * w, z + q * w), w * 2) : 0, yaw, 0); }
function svcStep(C, dt) {
  const c = EV.svc, H = c.H, L = C.L; C.t += dt; C.T += dt; if (c.loose) { c.loose.used = 1; C.L.tow = 0; ACC.cs = null; return; } if (!c.on) { ACC.cs = null; return; }
  const d = hyp(c, P.pos), far = d > 190 || d > 75 && !inView(c); if (!C.seen && d < 70 && C.ph !== 'haul') { C.seen = 1; say('🪝 렉카가 사고 난 차를 가지러 왔어요'); msgT = 2.8; }
  if (d > 210 && C.ph !== 'come') return svcOff(); if (c.man) { const l = c.g.children, k = l.length - 1, e = hyp(c, camera.position); c.g.visible = e <= 150; for (let i = 0; i <= k; i++) l[i].visible = (i === k) === e > 80; }
  if (c.tmp || c.man) { c.haz = clock + 1; HZ.add(c); if (c.v > .2 || C.ph === 'back') { const v = Math.max(3.2, c.v) * (C.ph === 'back' ? -1 : 1); smash(SVS, c.x, c.y, c.z, c.yaw, Math.sin(c.yaw) * v, Math.cos(c.yaw) * v, dt); } }
  if (c.man && (c.k || c.bail || c.wreck)) { c.bail ||= clock + 1; if (c.k) { _pf.set(c.x, c.y, c.z); const a = slideB(c, _pf, c.yaw, c.S, c.space, dt, 1); putC(c, _pf.x, c.y, _pf.z, c.yaw + a); return; } if (c.bail < clock) { const q = toLoose(c); q.used = 1; driverOut(q); } return; }
  // 사고 차가 사라졌거나 다른 데로 갔다
  if (L && !C.done && !svcOK(L)) { L.tow = 0; C.done = 1; C.L = null; if (H.v) hkOff(H, { x: 0, z: 0 }); if (c.man || c.tmp || C.ph === 'path') return svcJoin(C, 'gone'); c.goal = c.plan = null; c.rel = true; ACC.cs = null; return; }
  if (C.ph === 'path') { c.man || (c.halt = true); const W = pfStep(C.J, d < 120 ? 12 : 30); if (!W) return; c.halt = false; if (W === -1 || c.k) { if (c.k) return svcPath(C, C.J.to, C.h, C.then); return svcFail(C); } const T = pfLane(C.J, W, ...(C.h || [])); C.J = null; onLane(c, T, c.S.wb + .6, 1); c.vic = L; if (C.then === 'dock' || C.then === 'yard') c.goal = { l: T, s: T.L - .05 }; c.fast = 1; C.bad = T.bad; return svcPh(C, C.then); }
  if (C.ph === 'come') { if (c.left < 1.6 && c.v < .4 || c.stopT > 1.8 && hyp(c, L.pos) < 80) { const D = C.D = dockFind(L); if (!D) { if (++C.n > 5) return svcFail(C); C.t = 0; c.stopT = 0; return; } return svcPath(C, { x: D.x + D.hx * 4.6, z: D.z + D.hz * 4.6 }, [D.hx, D.hz], 'dock'); } if (C.t > 75) { L.noTow = 1; L.tow = 0; c.goal = null; c.rel = true; ACC.cs = null; } return; }
  const there = c.left < 1.1 && c.v < .15, stuck = c.tmp && c.stopT > 7;
  if (C.ph === 'dock') { if (there) { const D = C.D, s = Math.sin(c.yaw), k = Math.cos(c.yaw); C.bk = mkLine(link({ x: c.x, y: c.y, z: c.z }, -s, -k, { x: D.x, y: TY(D.x, D.z) + c.y - TY(c.x, c.z), z: D.z }, -D.hx, -D.hz)); C.s = 0; c.man = 1; c.v = 0; return svcPh(C, 'back'); } if (stuck) { svcPh(C, 'come'); c.left = 0; } return; }
  if (C.ph === 'back') { if (OB.some(q => q.o !== c && q.o !== L && q.v !== undefined && Math.abs(q.y - c.y) < 1.5 && (e => e.f < -1.5 && e.f > -c.S.hl - q.r - .5 && Math.abs(e.l) < c.S.hw + q.r)(relOf(c, q.x, q.z)) && (q.o === 'me' || q.o.b)) && C.t < 14) return; C.s += 1.7 * dt; const q = samp(C.bk, C.s, _p); putC(c, q.x, q.y, q.z, q.yaw + Math.PI); if (clock > (C.bp || 0)) { C.bp = clock + .75; beep(1180, .28, 'square', .035 * near_(c)); } if (C.s >= C.bk.L) svcPh(C, 'hook'); return; }
  if (C.ph === 'hook') {
    if (!H.v) { if (L.drv) { L.k = null; driverOut(L); } if (L.k || L.tp && !L.tp.r) return; if (L.tp) { if (L.tp.up === undefined) { const T = L.tp; T.up = 0; T.a0 = T.a; T.a1 = Math.round(T.a / (Math.PI * 2) + (T.a > 0 ? -1e-3 : 1e-3)) * Math.PI * 2; noise(.5, 400, .2 * near_(c)); beep(150, .6, 'sawtooth', .05 * near_(c), 0, 260); } return; } if (C.t < 1.4) return; hitch(H, c, L, Math.sin(L.yaw) * Math.sin(c.yaw) + Math.cos(L.yaw) * Math.cos(c.yaw) >= 0 ? 1 : -1, true); if (smO === L) smO = null; noise(.15, 900, .25 * near_(c), 'bandpass'); beep(150, .9, 'sawtooth', .04 * near_(c), .1, 260); C.t = 2; return; }
    const n = DRV.find(n => n.on && n.L === L); if (H.gap || H.l < 1 || n && C.t < 11) return; if (n) offDrv(n); return svcJoin(C, 'join');
  }
  if (C.ph === 'join' || C.ph === 'gone') { if (c.r[0] === C.j.l || c.s >= c.r[0].L - .6) { const j = C.j; onLane(c, j.l, c.r[0] === j.l ? j.s + c.s : Math.max(0, j.s - c.r[0].L + c.s), 0); c.vic = null; if (C.ph === 'gone') { c.fast = 0; c.rel = true; HZ.delete(c); ACC.cs = null; return; } if (hyp(c, cfixHome()) < 40) return svcYard(C); return svcRoute(C); } if (stuck) svcJoin(C, C.ph); return; }
  if (far) return svcOff();
  if (C.ph === 'haul') { if (c.left < 1.6 && c.v < .4 || c.stopT > 5 && hyp(c, cfixHome()) < 45) svcYard(C); return; }
  if (C.ph === 'yard') { if (there) { hkOff(H, { x: 0, z: 0 }); Object.assign(L, { t: 0, tow: 0, acc: 0, noTow: 1, fix: clock + 5 }); beep(260, .4, 'sawtooth', .04 * near_(c), 0, 130); C.done = 1; C.L = null; if (d < 60) { say('🔧 렉카가 사고 난 차를 카센터에 내려놓았어요'); msgT = 2.8; } return svcJoin(C, 'gone'); } if (stuck) { C.yd = -1; svcYard(C); } return; }
}
function svcFail(C) { const c = EV.svc, L = C.L; if (C.then === 'yard') return svcYard(C); if (C.ph === 'path' && (C.then === 'join' || C.then === 'gone')) { const j = C.j, s = Math.sin(c.yaw), k = Math.cos(c.yaw); onLane(c, tmpLane([{ x: c.x - s * 2.4, y: c.y, z: c.z - k * 2.4 }, ...link({ x: c.x, y: c.y, z: c.z }, s, k, { ...j, y: samp(j.l, j.s, {}).y }, ...j.h)]), c.S.wb + .6, 1); c.goal = null; c.fast = 1; c.halt = false; return svcPh(C, C.then); } if (L) { L.noTow = 1; L.tow = 0; } C.done = 1; C.L = null; c.halt = false; if (c.tmp || c.man) return svcJoin(C, 'gone'); c.goal = c.plan = null; c.fast = 0; c.rel = true; ACC.cs = null; }
const SVS = { hw: 1.05, hl: 2.95, lv: 4 };   // 렉카는 가로등도 밀고 지나간다
// ---------------------------------------------------------------- 매 프레임
{ const base = updLife; updLife = dt => {
  base(dt); if (ACC.run) accRun(dt); if (ACC.cs) { svcStep(ACC.cs, dt); if (ACC.cs?.ph === 'idle') { const c = EV.svc; c.man = 1; c.v = 0; if (hyp(c, P.pos) > 190 || hyp(c, P.pos) > 45 && !inView(c)) svcOff(); } } if ((ACC.tick -= dt) > 0) return; ACC.tick = .5;
  let w = null; for (const L of LOOSE) { const d = hyp(L.pos, P.pos); if (d < 90) L.pre = 0; if (L.fix && clock > L.fix) { L.fix = 0; if (LOOSE.has(L) && L !== P.veh && !L.held) { repair(L); L.hp = 1; if (smO === L) smO = null; const q = near01(d, 50); sparks(q > .1 ? 8 : 0, L.pos.x, L.pos.y + .7, L.pos.z, 0, 0); [160, 190, 240].forEach((f, i) => beep(f, .2, 'sawtooth', .05 * q, .2 + i * .16)); } }
    if (!towable(L) || L.held) { if (!L.held) L.tow = 0; continue; } if (!L.tow) { L.tow = 1; L.tw = 13 + Math.random() * 12; } if (d > 45 && !inView(L.pos) ? d < 90 : d < 130) L.tw -= .5; if (d < 90 && L.acc && L.c.S !== LCAR.bus) { L.haz = clock + 1.2; HZ.add(L); } if (L.tw <= 0 && !L.k && (!w || L.tw < w.tw)) w = L; }
  if (w && !ACC.cs && !svcCall(w)) w.tw = 4;
  if (ACC.run || ACC.cs || w || EVT.chase || ST.bk || RUSH.on || P.sit || P.pos.y - TY(P.pos.x, P.pos.z) > 12 || P.veh?.S.air) return; const T = ACC.at, near = [...LOOSE].some(L => L.tow); if (near) return;
  if (clock > T.me && (P.veh ? !P.veh.S.lite && !P.veh.S.boat && !P.veh.S.mech && !P.veh.S.work && !P.veh.sink && !P.veh.held : P.kart) && !jobBusy() && !LAP.on && roadGap(P.pos.x, P.pos.z) < 0) { const R = accPick(1); if (R) return accGo(R); }
  if (clock > T.npc) { const R = accPick(0); if (R) return accGo(R); }
  if (clock > T.pre && P.speed > 3) { if (accPre()) accNext('pre', 620, 1400); else T.pre = clock + 15; }
}; }
Object.assign(window.demo, { ACC, accPick, accGo, accPre, svcCall, svcOff, towable, touchB, cfixHome });
