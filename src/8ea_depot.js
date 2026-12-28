// ================================================================ 재활용센터·카센터·오토샵 알바: 쓰레기 수거, 길 청소, 견인, 차 배송
// 임무에 딸린 차: m.jc = { key 'jc:POOL 번호:난수', x, y, z, yaw 놓을 자리, hp, on 'haul'이면 운반 트럭에 실려 있다, use 플레이어가 맡아서 움직이기 시작했다 }.  실물은 POOL의 차 v이고 v.jb = key
// 단계에 더 쓰는 것: hook 렉카에 걸기 / load 운반 트럭에 싣기 / park 딸린 차를 몰아 세우기,  jc 딸린 차가 필요한 단계, hk 그 차가 걸리거나 실려 있어야 하는 단계, o·ox·oz 길에 놓인 쓰레기 (PILE), car 차를 다치지 않게
var JD = { t: 0, L: new Map() };
const jcKey = v => `jc:${POOL.indexOf(v)}:${rint(1e6)}`, jcCar = k => POOL[+k.split(':')[1]], yardP = (q, x, z) => { const [a, b] = toW(q, x, z); return { x: a, y: q.y + .1, z: b, yaw: q.a, n: q.n }; };
const shopOfK = k => shops.find(q => q.k === k), parkedOn = v => v.hk?.k === 'haul' && !!v.hk.o && !v.hk.o.out;
const jcNeed = m => m.k === 'fixcar' || m.steps.some((s, i) => i >= m.st && (s.jc || s.veh) === m.jc.key);   // 앞으로도 그 차가 필요한가
function jcTruck(k) { if (k === 'haul' || k === 'tow') for (const [j, m] of JD.L) { const c = jcCar(j); if (m.state === 'on' && c.jb === j && jcNeed(m) && c.hk?.k === k && c.hk.o) return c.hk.o; } return null; }   // 두 대 가운데 임무 차를 싣거나 끌고 있는 것
const oneOf = (k, m) => !onJobs().some(o => o !== m && o.jc && o.k === k);   // 배송과 견인은 한 번에 하나만
function jcReady(m) { const v = m.jc && jcCar(m.jc.key); if (m.jc && (m.k === 'haul' || m.k === 'tow') && !oneOf(m.k, m)) return false; return !m.jc || !!v && !v.jb && (v.away || m.jc.on === 'haul' && parkedOn(v)); }
function jcOf(k) { const v = jcCar(k); if (!v || v.jb === k) return v || null; const m = ME.jobs.find(m => m.state === 'on' && m.jc?.key === k); return m && jcNeed(m) ? jcPut(v, m) : v; }
function jcPut(v, m) {   // 딸린 차를 제자리에 놓는다 (맡을 때, 저장한 임무를 이어 할 때)
  const c = m.jc, H = c.on === 'haul' && vehOf('haul')?.H; if (H) { if (v.hk !== H) { toPool(v); if (H.v) H.v.pool ? toPool(H.v) : hkOff(H, { x: 0, z: 0 }); v.away = false; loadCar(H, v); } }
  else { toPool(v); let p = c; for (const u of [0, 3.2, -3.2, 6.4]) { const q = { x: c.x + Math.cos(c.yaw) * u, z: c.z - Math.sin(c.yaw) * u }; if (!vehs.some(o => o !== v && !o.away && hyp(o.pos, q) < 2.6)) { p = q; break; } } Object.assign(v, { away: false, out: true, held: false, yaw: c.yaw, hp: c.hp ?? 1 }); v.pos.set(p.x, c.y ?? TY(p.x, p.z), p.z); v.space.cols = v.cols; vsync(v); pose(v); }
  v.jb = c.key; c.use = 0; return v;
}
function jcTick() {   // 임무가 끝난 차는 놓아준다: 멀어지고 안 보일 때 updVehs가 치운다
  for (const m of ME.jobs) if (m.state === 'on' && m.jc && !JD.L.has(m.jc.key)) { if (jcOf(m.jc.key)) JD.L.set(m.jc.key, m); }
  for (const [k, m] of JD.L) { const v = jcCar(k); if (ME.jobs.includes(m) && m.state === 'on') { if (v.hp === 0 && !smO && hyp(v.pos, P.pos) < 90) smO = v; continue; } JD.L.delete(k); if (v.jb !== k) continue; v.jb = null; v.out = true; if (v.hk?.k === 'tow') hkOff(v.hk, { x: 0, z: 0 }); if (m.k === 'fixcar' && m.state === 'on') { repair(v); v.hp = 1; if (smO === v) smO = null; [160, 190, 240].forEach((f, i) => beep(f, .2, 'sawtooth', .05, .2 + i * .16)); } }
}
function jcCheck(m, s, v) {   // 참이면 이 단계는 여기서 다 살폈다
  if (!m.jc || !(s.jc || s.veh === m.jc.key)) return false; const J = m.jc, c = jcOf(J.key); if (!c) { fail(m, '맡은 차를 찾을 수 없어요'); return true; } const n = c.S.n, hk = c.hk;
  if (c.sink || c.cube || c.flat > .45 || J.hp !== 0 && c.hp === 0 || c.tp?.r) { fail(m, `${jo(n, '이', '가')} 망가졌어요`); return true; } if (c === v) J.use = 1; if (J.use && !c.held && c !== v && hyp(c.pos, P.pos) > HOME_D) { fail(m, `${jo(n, '을', '를')} 길에 두고 떠났어요`); return true; }
  if (s.a === 'hook' || s.a === 'load') { const k = s.a === 'hook' ? 'tow' : 'haul', q = vehOf(k); if (!q || broke(q)) { fail(m, `${jo(VS[k].n, '이', '가')} 망가졌어요`); return true; } if (v === q) { useCar(m, v); if (k === 'haul' && v.H.v && v.H.v !== c && v.H.v.pool) { toPool(v.H.v); jsay('🚛 적재함을 비웠어요 · 새 차를 실으러 가요'); } } if (hk?.k === k && hk.o && c !== v) { J.use = 1; useCar(m, hk.o); next(m); } return true; }
  if (s.a === 'park') { if (!c.held && Math.abs(c.v || 0) < .7 && !c.k && hyp(c.pos, s) < s.r && Math.abs(c.pos.y - s.y) < 4 && (c !== v || P.speed < .7)) next(m); else if (hk?.o && hyp(hk.o.pos, s) > 60) { m.st--; JB.nT = 0; } return true; }
  if (s.hk && hk?.k !== s.hk) { if (m.steps[m.st + 1]?.a === 'park') m.st++; else { m.st--; jsay(s.hk === 'tow' ? '🪝 차가 풀렸어요 · 다시 걸어 주세요' : '🚛 차가 내려왔어요 · 다시 실어 주세요'); } JB.nT = 0; return true; } return false;
}
function jcGoal(m, s) {
  if (!m.jc || !s.jc && s.veh !== m.jc.key) return null; const c = jcOf(m.jc.key), v = P.veh; if (!c) return null; const to = (o, t, x) => ({ x: o.pos.x, y: o.pos.y, z: o.pos.z, n: o.S.n, t, ...x });
  if (s.a === 'hook') return v?.type === 'tow' ? to(c, s.go) : null; if (s.a === 'park') return v === c ? null : to(c, null, { v: 1 });
  if (s.a === 'load') { const h = vehOf('haul'); if (!h) return null; const d = hyp(h.pos, c.pos); if (v === c) return d < 3.4 ? to(c, '적재함 위에서 내리기') : { ...to(h, '발판을 타고 운반 트럭에 올라가기'), x: h.pos.x - Math.sin(h.yaw) * 6, z: h.pos.z - Math.cos(h.yaw) * 6 }; if (v === h) return to(c, d > 20 ? `${n_(c)} 가까이 가기` : `발판을 내리고 ${n_(c)}에 옮겨 타기`); return d < 26 ? to(c, null, { v: 1 }) : null; } return null;
}
const n_ = c => c.S.n;
// ---------------------------------------------------------------- 자리 찾기
// 길가의 빈터: 인도 바깥, 평평하고 아무것도 없는 곳.  near = { x, z, R }이면 그 둘레에서 찾는다
function sideSpot(F, a, b, near) {
  const keep = [QS, QC], L = near ? LP.filter(e => hyp(e[2], near) < near.R) : LP; let o = null; if (L.length) for (let k = 0; k < 260 && !o; k++) {
    const [l, i, p] = L[rint(L.length)], q = l.p[i + 1]; if (!q || l.e?.br) continue; const e = hyp(p, q) || 1, dx = (q.x - p.x) / e, dz = (q.z - p.z) / e, w = 4.6 + Math.random() * 1.6, x = p.x - dz * w, z = p.z + dx * w, g = roadGap(x, z), y = TY(x, z); if (g < 2.5 || g > 4.4 || y < waterY(x, z) + .5 || Math.abs(y - p.y) > .9 || lotAt(x, z, 2.5) || shopAt(x, z, 2) || raceGap(x, z) < 12) continue;
    if (Math.abs(TY(x + dx * 2, z + dz * 2) - TY(x - dx * 2, z - dz * 2)) > .5 || Math.abs(TY(x - dz, z + dx) - TY(x + dz, z - dx)) > .4) continue; const d = near ? 0 : wayLen(F, p); if (!near && (d < a || d > b)) continue;
    if (vehs.some(v => !v.away && hyp(v.pos, { x, z }) < 6) || BRK.some(t => hyp(t, { x, z }) < 2.6) || STOPS.some(t => hyp(t, { x, z }) < 6) || worldItems.some(t => t.id !== '주민' && t.id !== '동물' && hyp(t.pos, { x, z }) < 3 && Math.abs(t.pos.y - y) < 4)) continue; gather(V3(x, y, z), 6); if (![-1.3, 0, 1.3].every(u => clearAt(x + dx * u, z + dz * u, TY(x + dx * u, z + dz * u), 1.05, 1.5, false))) continue;
    o = { x, y, z, yaw: Math.atan2(dx, dz), d, sx: -dz, sz: dx, road: { x: p.x, y: p.y, z: p.z } };
  } [QS, QC] = keep; return o;
}
const driveP = h => { const [x, z] = toW(h, (h.drive[0] + h.drive[1]) / 2, 10); return { x, y: TY(x, z), z, n: h.no + '번지' }; };
// 집 앞 길가의 쓰레기 봉투: 울타리 바깥, 진입로와 다른 물건을 피한 자리
function kerbAt(h) { for (const u of [2.3, -2.3, 3.4, -3.4, 4.6, -4.6]) { const X = h.p.dx + u; if (X > h.drive[0] - .7 && X < h.drive[1] + .7) continue; const [x, z] = toW(h, X, 13.15); if (roadGap(x, z) > .4 && !BRK.some(b => hyp(b, { x, z }) < (b.k === 'fence' ? .68 : 1.1))) return { ox: x, oz: z }; } return null; }
const order_ = (a, L) => { const o = []; L = [...L]; while (L.length) { L.sort((x, y) => hyp(x, a) - hyp(y, a)); o.push(a = L.shift()); } return o; };
// ---------------------------------------------------------------- 재활용센터
function trashRun(F, p, q, sh) {
  if (!vehReady('trash')) return null; let D; if (sh) D = someShops(F, ['bunsik', 'cafe', 'pizza', 'bakery', 'conv', 'pharm', 'clinic', 'book', 'flower', 'laundry', 'bank', 'school', 'police', 'gas', 'auto', 'cfix'], 3, q, 1000).map(([s]) => { const r = roadBy(shopPos(s)), [ox, oz] = toW(s, -s.lw / 2 + 1, s.f + .2); return r && { ...r, n: s.n, ox, oz }; }); else D = someHouses(F, 4 + rint(2), 40, 560).map(([h]) => { const e = kerbAt(h), r = e && roadBy({ x: e.ox, z: e.oz }); return r && { ...r, ...e, n: h.no + '번지' }; });
  D = D.filter(Boolean); if (D.length < 3) return null; D = order_(p, D); const n = D.length, back = yardP(q, -3.2, 7), len = wayLen(F, D[0]) + tour(D) + wayLen(F, D.at(-1)), w = sh ? '가게 쓰레기' : '집 쓰레기';
  return job('trash', '🗑️', `${w} 수거 ${n}곳`, `쓰레기 수거차를 몰고 ${D.map(r => r.n).join(', ')} 앞에 놓인 봉투를 거둬 재활용센터로 돌아오세요. 봉투 옆에 멈추면 실려요. 차를 두고 멀리 가면 실패예요`, 6500 + n * 900 + len * 8, 100 + n * 10 + len / 5.5,
    [...D.map((r, i) => drive(r, r.n, `${r.n} 쓰레기 싣기 (${i + 1}/${n})`, { veh: 'trash', r: 8.5, o: 'bag', ox: r.ox, oz: r.oz, say: `🗑️ 봉투를 실었어요 (${i + 1}/${n})` + (i < n - 1 ? '' : ' · 재활용센터로 돌아가세요') })), drive(back, q.n, '재활용센터에 쓰레기 내리기', { veh: 'trash', r: 8 })]);
}
function sweepRun(F, p, q) {   // 센터에서 뻗은 길을 따라 40m마다 한 무더기
  if (!vehReady('sweep')) return null; const N = navGraph(), ok = n => RD[n.l]?.k === 'a', C = N.map((n, i) => i).filter(i => ok(N[i]) && F.D[i] > 270 && F.D[i] < 480); if (!C.length) return null;
  for (let t = 0; t < 8; t++) { const L = []; for (let i = C[rint(C.length)]; i >= 0; i = F.B[i]) L.push(N[i]); L.reverse(); if (!L.every(ok)) continue; const S = []; for (let i = 3; i < L.length - 1 && S.length < 9; i += 5) { const a = L[i - 1], b = L[i + 1], d = hyp(a, b) || 1, x = L[i].x - (b.z - a.z) / d * 1.6, z = L[i].z + (b.x - a.x) / d * 1.6; S.push({ x, y: TY(x, z), z }); } if (S.length < 6) continue;
    const n = S.length, len = tour([p, ...S]) * 2; return job('sweep', '🧹', `큰길 청소 ${n}구간`, `청소차를 몰고 길에 떨어진 쓰레기 ${n}무더기 위를 지나가며 쓸어 담은 뒤 재활용센터로 돌아오세요. 차를 두고 멀리 가면 실패예요`, 6000 + n * 500 + len * 7, 100 + len / 4.2, [...S.map((r, i) => ({ a: 'pass', ...r, r: 3.4, n: `청소 구간 ${i + 1}`, go: `길에 떨어진 쓰레기 쓸기 (${i + 1}/${n})`, veh: 'sweep', o: 'lit', say: `🧹 깨끗해졌어요 (${i + 1}/${n})` + (i < n - 1 ? '' : ' · 재활용센터로 돌아가세요') })), drive(yardP(q, -3.2, 7), q.n, '재활용센터에 청소차 돌려주기', { veh: 'sweep', r: 8 })]); } return null;
}
function litterWalk(F) {   // 걸어서 줍기
  const D = PLACES.filter(p => ['port', 'beach', 'park', 'flower', 'spa', 'light', 'obs'].includes(p.id)).map(p => [p, wayLen(F, p)]).filter(e => e[1] < 1500); if (!D.length) return null; const [p, d] = pickOne(D), keep = [QS, QC], L = [];
  for (let k = 0; k < 300 && L.length < 5; k++) { const a = Math.random() * 6.283, r = 6 + Math.random() * 22, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = TY(x, z); if (y < waterY(x, z) + .35 || roadGap(x, z) < 1 || lotAt(x, z, 1) || shopAt(x, z, 1) || L.some(o => hyp(o, { x, z }) < 5) || worldItems.some(t => t.id !== '주민' && t.id !== '동물' && hyp(t.pos, { x, z }) < 2.4 && Math.abs(t.pos.y - y) < 4)) continue; gather(V3(x, y, z), 3); if (clearAt(x, z, y, .6, 1.4, false)) L.push({ x, y, z }); }
  [QS, QC] = keep; if (L.length < 5) return null; return job('litter', '🥤', `${p.n} 쓰레기 줍기`, `${p.n}에 떨어진 쓰레기 다섯 무더기를 주워 주세요`, 4500 + d * 6, 100 + d / 5, order_(L[0], L).map((o, i) => hand({ ...o, y: o.y + .4, n: p.n }, '쓰레기 줍기', `${p.n}에서 쓰레기 줍기 (${i + 1}/5)`, { o: 'can', say: i < 4 ? `🥤 주웠어요 (${i + 1}/5)` : '덕분에 깨끗해졌어요!' })));
}
function recyJobs(F, p, q) { return [() => trashRun(F, p, q), () => trashRun(F, p, q, 1), () => sweepRun(F, p, q), () => litterWalk(F), () => gather_(F, p, [['🍾', '빈 병'], ['📦', '헌 종이 상자'], ['🥫', '빈 캔'], ['🧥', '헌 옷']]), () => shopTo(F, p, [['🧻', '재생 화장지'], ['📓', '재생 공책']], ['school', 'conv', 'mart', 'police', 'fire'])]; }
// ---------------------------------------------------------------- 카센터
function towJob(F, p, q, bad) {
  const v = fromPool(), s = oneOf('tow') && vehReady('tow') && v && sideSpot(F, 180, 850); if (!s) return null; const n = v.S.n, key = jcKey(v), back = yardP(q, -4.1, 7), cl = bad && { x: s.x + s.sx * 2.1, z: s.z + s.sz * 2.1 };
  return job('tow', '🪝', bad ? `고장 난 ${n} 견인` : `잘못 세운 ${n} 견인`, (bad ? `길가에 멈춰 선 ${jo(n, '을', '를')}` : `길가에 함부로 세워 둔 ${jo(n, '을', '를')}`) + ` 렉카로 끌어 카센터 앞에 가져다주세요. 렉카 뒤쪽을 그 차의 앞이나 뒤에 대고 ‘연결’을 누르면 걸려요. 렉카를 두고 멀리 가면 실패예요`, 7500 + s.d * 13, 150 + s.d * 2 / 5,
    [{ a: 'hook', x: s.x, y: s.y, z: s.z, r: 2.6, n, go: `${n}에 뒤쪽을 대고 연결하기`, veh: 'tow', jc: key, say: '🪝 차를 걸었어요 · 카센터로 끌고 가세요' }, drive(back, q.n, `카센터 앞으로 ${n} 끌고 가기`, { veh: 'tow', hk: 'tow', jc: key, r: 7.5 })],
    { jc: { key, x: s.x, y: s.y, z: s.z, yaw: s.yaw, hp: bad ? 0 : 1 }, ...(bad ? { cl: newCli({ ...cl, y: TY(cl.x, cl.z) + .02 }, '차 주인', { h: pickOne(['갑자기 연기가 나더니 멈췄어요!', '렉카가 와 주다니, 살았다!']) }) } : {}) });
}
function fixJob(F, p, q) {
  const v = fromPool(), s = v && sideSpot(F, 120, 620); if (!s) return null; const n = v.S.n, key = jcKey(v), k = v.S.hl + .5, cl = { x: s.x + s.sx * 2.1, z: s.z + s.sz * 2.1 };
  return job('fixcar', '🧰', `고장 난 ${n} 출동 수리`, `길가에 멈춰 선 ${jo(n, '을', '를')} 찾아가 고쳐 주세요. 공구는 챙겨 드려요`, 4000 + s.d * 14, 70 + s.d / 5, [hand({ x: s.x + Math.sin(s.yaw) * k, y: s.y + .8, z: s.z + Math.cos(s.yaw) * k, n }, `${n} 고치기`, `고장 난 ${n} 고쳐 주기`, { box: 1, say: '와, 시동이 걸려요! 고맙습니다' })],
    { jc: { key, x: s.x, y: s.y, z: s.z, yaw: s.yaw, hp: 0 }, cl: newCli({ ...cl, y: TY(cl.x, cl.z) + .02 }, '차 주인', { h: '시동이 안 걸려요. 좀 봐 주시겠어요?' }) });
}
// 딸린 차를 직접 몰아 집 앞에 세운다
function valetJob(F, p, q, at_, t, d) {
  const v = fromPool(), [H] = someHouses(F, 1, 200, 900); if (!v || !H) return null; const n = v.S.n, key = jcKey(v), b = driveP(H[0]);
  return job('valet', '🚗', `${b.n} ${t(n)}`, `${q.n} 앞에 세워 둔 ${jo(n, '을', '를')} 몰고 ${b.n} 진입로에 세워 주세요. ${d} 흠집이 많이 나거나 두고 멀리 가면 실패예요`, 5500 + H[1] * 11, 90 + H[1] / 6, [drive(b, b.n, `${b.n} 진입로에 세우기`, { veh: key, r: 4, car: 1 })], { jc: { key, ...at_, hp: 1 }, fr: 1 });
}
function cfixJobs(F, p, q) { return [() => towJob(F, p, q, 1), () => towJob(F, p, q, 0), () => fixJob(F, p, q), () => valetJob(F, p, q, yardP(q, -.2, 6), n => `수리 끝난 ${n} 돌려주기`, '막 고친 차예요.'), () => towJob(F, p, q, 1), () => from(F, p, [['🔩', '부품 상자'], ['🛢️', '엔진 오일'], ['🔋', '배터리']], ['gas', 'auto'], 1500)]; }
// ---------------------------------------------------------------- 오토샵
const haulBack = q => { const r = roadBy(shopPos(q)); return drive(r, q.n, '오토샵 앞에 운반 트럭 돌려주기', { veh: 'haul', r: 11 }); };
function haulOut(F, p, q, far) {   // 운반 트럭에 실린 차를 가져가 내려 준다
  const h = oneOf('haul') && vehReady('haul') && vehOf('haul'), v = h && (h.H.v?.pool && !h.H.v.jb ? h.H.v : fromPool()); if (!v) return null; let a, b, d; if (far) { const D = PLACES.filter(p => ['port', 'race', 'light', 'beach', 'farm', 'obs', 'spa'].includes(p.id)).map(p => [p, wayLen(F, p)]).filter(e => e[1] > 250 && e[1] < 1600); if (!D.length) return null; const [g, w] = pickOne(D); b = sideSpot(F, 0, 0, { x: g.x, z: g.z, R: 110 }); if (!b) return null; a = b.road; d = w; b.n = g.n; } else { const [H] = someHouses(F, 1, 220, 950); if (!H) return null; b = driveP(H[0]); a = roadBy(b); d = H[1]; } if (!a) return null; const n = v.S.n, key = jcKey(v);
  return job('haul', '🚛', `${b.n}에 ${n} 배송`, `자동차 운반 트럭에 실린 ${jo(n, '을', '를')} ${b.n}까지 가져가 내려 준 뒤, 트럭을 돌려주세요. 도착하면 트럭에서 내려 실린 차에 타고 후진으로 내려오면 돼요. 트럭을 두고 멀리 가면 실패예요`, 9500 + d * 14, 200 + d * 2 / 5.5,
    [drive(a, b.n, `${n} 싣고 ${ro(b.n)} 가기`, { veh: 'haul', hk: 'haul', jc: key, r: 10, say: `📍 도착했어요 · 내려서 실린 ${n}에 타세요` }), { a: 'park', x: b.x, y: b.y, z: b.z, r: 4, n: b.n, go: `${jo(n, '을', '를')} 표시된 자리에 세우기`, jc: key, say: `🎉 ${jo(n, '을', '를')} 전해 줬어요 · 이제 운반 트럭을 돌려주세요` }, haulBack(q)], { jc: { key, on: 'haul', x: h.home.x, z: h.home.z, yaw: q.a, hp: 1 } });
}
function haulIn(F, p, q) {   // 빈 트럭을 몰고 가서 차를 실어 온다
  const v = oneOf('haul') && vehReady('haul') && fromPool(); if (!v) return null; const D = PLACES.filter(p => ['port', 'race', 'light', 'farm'].includes(p.id)).map(p => [p, wayLen(F, p)]).filter(e => e[1] > 200 && e[1] < 1500); if (!D.length) return null; const [g, d] = pickOne(D), s = sideSpot(F, 0, 0, { x: g.x, z: g.z, R: 110 }); if (!s) return null; const n = v.S.n, key = jcKey(v);
  return job('haul', '🚛', `${g.n}에서 ${n} 실어 오기`, `자동차 운반 트럭을 몰고 ${g.n}에 가서 ${jo(n, '을', '를')} 싣고 오토샵으로 돌아오세요. ‘내리기’로 발판을 내리고, 그 차를 몰고 올라간 뒤 내리면 실려요. 트럭을 두고 멀리 가면 실패예요`, 11000 + d * 14, 240 + d * 2 / 5.5,
    [{ a: 'load', x: s.x, y: s.y, z: s.z, r: 2.8, n, go: `${n} 싣기`, veh: 'haul', jc: key, say: `🚛 ${jo(n, '을', '를')} 실었어요 · 오토샵으로 돌아가세요` }, { ...haulBack(q), go: `오토샵으로 ${n} 가져가기`, hk: 'haul', jc: key }], { jc: { key, x: s.x, y: s.y, z: s.z, yaw: s.yaw, hp: 1 } });
}
function autoJobs(F, p, q) { return [() => haulOut(F, p, q), () => haulOut(F, p, q, 1), () => haulIn(F, p, q), () => valetJob(F, p, q, yardP(q, 2.7, 4.2), n => `${n} 새 차 배달`, '갓 나온 새 차예요.'), () => shopTo(F, p, [['🔑', '자동차 열쇠'], ['📄', '자동차 서류']], ['police', 'bank', 'post', 'gas', 'cfix']), () => one(F, p, [['🔑', '새 차 열쇠'], ['💐', '새 차 축하 꽃바구니', FRG]])]; }
// ---------------------------------------------------------------- 길에 놓인 쓰레기: 가까운 것만 그리고, 거두면 차나 로봇에게 빨려 든다
const PILE = { bag: [6, () => blobN(8, () => { for (const [x, z, r, c] of [[-.34, 0, .34, '#5b6478'], [.3, .1, .31, '#4d7f6a'], [0, -.36, .28, '#e9edf0'], [.02, .34, .24, '#5b6478']]) { blob(c, x, r * .78, z, r, r * .84, r); blob(c, x, r * 1.7, z, r * .22, r * .3, r * .22); } })],
  lit: [7, () => { for (const [x, z, a, w, h, d, c] of [[-.9, 1.6, .4, .3, .02, .4, '#fffdf5'], [.5, 1.9, 1.2, .16, .16, .3, '#e8433b'], [.9, .7, .2, .34, .03, .3, '#c98d5a'], [-.4, .5, 2, .14, .14, .3, '#7fc4e6'], [.1, -.3, .7, .4, .02, .28, '#ffd45e'], [-1, -.7, 1.5, .24, .2, .24, '#fffdf5'], [.8, -1, .9, .15, .15, .3, '#5aa37c'], [-.3, -1.8, .3, .36, .03, .3, '#c98d5a'], [.5, -2.1, 1.9, .26, .02, .34, '#e9edf0']]) rotAt(x, .03, z, a, () => cb(c, 0, 0, 0, w, h, d)); }],
  can: [5, () => { cyl('#e8433b', -.16, .07, .1, .07, .22, .07, 10, 'x'); cyl('#7fc4e6', .18, .08, -.12, .075, .3, .05, 10, 'z'); cb('#fffdf5', .06, 0, .22, .26, .03, .2); cb('#c98d5a', -.2, 0, -.2, .2, .13, .16); }] };
const PILES = []; { const m0 = matSet; matSet = 'w'; for (const k in PILE) { const g0 = part(PILE[k][1]); for (let i = 0; i < PILE[k][0]; i++) { const g = g0.clone(); g.visible = false; g.traverse(m => { m.castShadow = k === 'bag'; }); scene.add(g); PILES.push({ k, g, key: null, m: null, i: 0, t: -1 }); } } matSet = m0; }
function pileStep(dt, scan) {
  for (const c of PILES) if (c.t >= 0) { c.t += dt / .55; const v = P.veh, w = v?.type === 'trash' ? v.S.hl : 0, x = P.pos.x - Math.sin(P.yaw) * w, z = P.pos.z - Math.cos(P.yaw) * w, k = Math.min(1, c.t), e = k * k; c.g.position.set(lerp(c.x, x, e), lerp(c.y, P.pos.y + (v ? .9 : .7), e) + Math.sin(k * 3.14) * .5, lerp(c.z, z, e)); c.g.scale.setScalar(1 - .85 * e); c.g.rotation.y += dt * 5; if (k >= 1) { c.t = -1; c.key = null; c.g.visible = false; c.g.scale.setScalar(1); } }
  if (!scan) return; const W = []; for (const m of onJobs()) m.steps.forEach((s, i) => { if (s.o && PILE[s.o] && !m.sq && i >= m.st) { const x = s.ox ?? s.x, z = s.oz ?? s.z, d = hyp({ x, z }, P.pos); if (d < 140) W.push({ key: m.id + ':' + i, k: s.o, x, z, d, m, i }); } }); W.sort((a, b) => a.d - b.d);
  for (const c of PILES) if (c.key && c.t < 0 && !W.some(w => w.key === c.key && w.m === c.m)) { if (c.m.state === 'on' && hyp(c, P.pos) < 16) { c.t = 0; noise(.3, 500, .16); beep(300, .2, 'triangle', .05, .1, 620); } else { c.key = null; c.g.visible = false; } }
  for (const w of W) { if (PILES.some(c => c.key === w.key && c.m === w.m)) continue; const c = PILES.find(c => c.k === w.k && !c.key); if (!c) continue; Object.assign(c, w, { y: Math.max(TY(w.x, w.z), 0) + .01, t: -1 }); c.g.position.set(c.x, c.y, c.z); c.g.rotation.y = w.x * 3 % 6; c.g.visible = true; }
}
{ const base = updLife; updLife = dt => { base(dt); if (TTL.on) return; const scan = (JD.t -= dt) < 0; if (scan) { JD.t = .25; jcTick(); } pileStep(dt, scan); }; }
Object.assign(window.demo, { JD, jcOf, jcReady, PILES, sideSpot, trashRun, sweepRun, litterWalk, towJob, fixJob, valetJob, haulOut, haulIn, recyJobs, cfixJobs, autoJobs, towTarget_: towTarget, goText });
