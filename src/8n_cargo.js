// ================================================================ 짐 나르기 알바와 캠핑카
// 짐이 많아서 큰 차(CGK)로만 할 수 있는 일.  짐을 싣는 단계(ld)를 지나면 m.ld = 1이 되고, 그때부터 시간을 재고 실은 차에 묶인다.  cg 짐을 싣고 달리는 단계
var CGO = { hint: 0, g: {}, it: null, v: null, t: 0 };
const CGK = { van: 1, pickup: 1, camper: 1 }, cargoOk = v => seatOk(v) && (!!CGK[v.kind] || v.type === 'truck'), cgCar = m => JB.use.get(m.id)?.[0];
function cargoGo(m, s, v) {   // 이 단계를 지금 탄 차 v로 할 수 있나 (checkStep)
  const c = m.ld && cgCar(m); if (c) return c === v; if (cargoOk(v)) { if (m.ld) useCar(m, v); return true; }
  if (Math.hypot(s.x - P.pos.x, s.z - P.pos.z) < s.r + 3 && P.speed < 1.2 && !(CGO.hint > clock)) { CGO.hint = clock + 9; jsay(v || P.kart ? '📦 이 차에는 다 못 실어요 · 미니밴, 픽업트럭, 캠핑카나 배달 트럭이 필요해요' : '📦 짐을 실을 큰 차를 여기에 세워 주세요 · 미니밴, 픽업트럭, 캠핑카, 배달 트럭', 3.6); } return false;
}
function cargoLoad(m, v) { m.ld = 1; useCar(m, v); for (let i = 0; i < 3; i++) { noise(.08, 500, .2, 'lowpass', i * .16); beep(150 - i * 12, .08, 'sine', .08, i * .16, 90); } }
function cargoGoal(m, s) { const c = s.cargo && m.ld && cgCar(m); return c && c !== P.veh ? { x: c.pos.x, y: c.pos.y, z: c.pos.z, n: c.S.n, v: 1 } : null; }
// at 싣는 곳, D 내릴 곳 [{ x, z, n, door 문 앞까지 들고 간다 }], len 싣는 곳부터 마지막 곳까지
function cargoJob(i, t, d, what, at_, D, len, o = {}) {
  const a = roadBy(at_, 140), R = D.map(p => roadBy(p, 140)); if (!a || !D.length || R.some(r => !r)) return null; const S = [drive(a, at_.n, `${at_.n} 앞에 큰 차를 세우고 짐 싣기`, { cargo: 1, ld: 1, r: 9, say: `📦 ${jo(what, '을', '를')} 실었어요 · ${D[0].n} 쪽으로 출발!` })];
  D.forEach((p, j) => { const nx = D[j + 1]; S.push(drive(R[j], p.n, `${p.n} 앞에 차 세우기`, { cargo: 1, cg: 1, r: 8, say: p.door ? `📦 ${p.n} 문 앞까지 들고 가세요` : `📦 ${p.n}에 내렸어요` + (nx ? ` · 다음은 ${nx.n}` : '') })); if (p.door) S.push(hand(p, `${what} 건네기`, `${p.n} 문 앞에 ${what} 전하기`, { box: 1, say: o.say })); });
  S[1].tm = Math.round((60 + D.length * 22 + len / 6) / 5) * 5; return job('cargo', i, t, `${d}. 짐이 많아서 미니밴이나 픽업트럭처럼 큰 차가 있어야 해요 (주민 차를 빌려도 돼요). 짐을 실은 뒤부터 ${mmss(S[1].tm)} 안에 끝내 주세요` + (o.fr ? '. 부서지기 쉬우니 부딪히지 마세요' : ''), (CGP[0] + len * CGP[1] + D.length * CGP[2]) * (o.fr ? 1.2 : 1), null, S, o.fr ? { fr: 1 } : {});
}
const CGP = [6000, 10, 700], names = L => L.map(p => p.n).join(', '), byNear = (a, L) => { const o = []; while (L.length) { L.sort((x, y) => hyp(x, a) - hyp(y, a)); o.push(a = L.shift()); } return o; };
function cgHouse(F, p, L, n, o = {}) { const [i, w] = pickOne(L), H = byNear(p, someHouses(F, n, 90, 760).map(h => ({ ...housePos(h[0]), door: 1 }))); return H.length < n ? null : cargoJob(i, `${w} 배달 ${n}집`, `${p.n}에서 ${jo(w, '을', '를')} 가득 싣고 ${names(H)}에 가져다주세요`, w, p, H, wayLen(F, H[0]) + tour(H), o); }
function cgShop(F, p, me, L, ks, n, o = {}) { const [i, w] = pickOne(L), H = byNear(p, someShops(F, ks, n, me, o.b || 1500).map(h => shopPos(h[0]))); return H.length < n ? null : cargoJob(i, n > 1 ? `${w} 납품 ${n}곳` : `${H[0].n}에 ${w} 납품`, `${p.n}에서 ${jo(w, '을', '를')} 가득 싣고 ${names(H)}에 내려 주세요`, w, p, H, wayLen(F, H[0]) + tour(H), o); }
function cgPlace(F, p, L, ids, o = {}) { const [i, w] = pickOne(L), [q] = placeP(F, ids, o.b || 2400); return q ? cargoJob(i, `${q.n}까지 ${w} 나르기`, `${p.n}에서 ${jo(w, '을', '를')} 가득 싣고 ${q.n}까지 옮겨 주세요`, w, p, [{ x: q.x, z: q.z, n: q.n }], wayLen(F, roadBy(q, 140)), o) : null; }
function cgMove(F) {   // 이사: 한 집에서 살림을 싣고 다른 집으로
  const A = someHouses(F, 1, 40, 420)[0], a = A && { ...housePos(A[0]) }, B = a && houses.map(h => [h, hyp(housePos(h), a)]).filter(q => q[1] > 170 && q[1] < 620), b = B?.length && { ...housePos(pickOne(B)[0]), door: 1 }; if (!b) return null;
  return cargoJob('🛋️', `${a.n} → ${b.n} 이사 돕기`, `${a.n}에서 이삿짐을 싣고 ${ro(b.n)} 옮겨 주세요`, '이삿짐', a, [b], wayLen(navField(a), b) + A[1] * .5, { say: '이사를 도와줘서 고마워요! 이제 여기가 우리 집이에요' });
}
const CJS = {
  mart: (F, p) => [() => cgHouse(F, p, [['🍚', '쌀 포대'], ['🥬', '김장 배추'], ['🎁', '명절 선물 세트']], 2 + rint(2))],
  conv: F => [() => cgMove(F)],
  post: (F, p) => [() => cgHouse(F, p, [['📦', '큰 택배 상자'], ['🪑', '조립식 가구'], ['🧺', '빨래 건조대']], 3 + rint(2)), () => cgMove(F)],
  bakery: (F, p, q) => [() => cgPlace(F, p, [['🎂', '대형 결혼 케이크'], ['🧁', '잔치용 디저트']], ['park', 'flower', 'light', 'beach', 'port'], { fr: 1 }), () => cgShop(F, p, q, [['🍞', '빵 상자']], ['mart', 'conv', 'cafe', 'school'], 3)],
  pizza: (F, p) => [() => cgPlace(F, p, [['🍕', '축제용 피자 50판'], ['🥤', '음료수 통']], ['park', 'race', 'beach', 'bowl', 'port'])],
  book: (F, p, q) => [() => cgShop(F, p, q, [['📚', '새 학기 교과서'], ['📚', '도서관 책 상자']], ['school', 'cafe', 'post', 'clinic'], 2)],
  flower: (F, p) => [() => cgPlace(F, p, [['🌳', '묘목'], ['🪴', '큰 화분']], ['park', 'light', 'beach', 'farm', 'race', 'spa'], { fr: 1 }), () => cgHouse(F, p, [['🪴', '정원 꾸미기 화분'], ['🌱', '잔디 묶음']], 2)],
  laundry: (F, p) => [() => cgPlace(F, p, [['🛏️', '침구 세트'], ['🧻', '수건 상자']], ['spa', 'park', 'beach', 'light'], { b: 4000 })],
  gas: (F, p) => [() => cgPlace(F, p, [['🛢️', '기름통'], ['🛞', '타이어']], ['port', 'race', 'site', 'farm', 'yard'])],
  school: (F, p) => [() => cgPlace(F, p, [['🏐', '운동회 용품'], ['🎪', '학예회 무대 장치']], ['park', 'beach', 'race', 'farm'])],
}, CJB = {
  farm: (F, p) => [() => cgShop(F, p, null, [['🥕', '갓 캔 당근'], ['🍅', '토마토 상자'], ['🎃', '늙은 호박']], ['mart', 'bunsik', 'pizza', 'conv', 'cafe'], 2, { b: 2600 })],
  port: (F, p) => [() => cgShop(F, p, null, [['🐟', '생선 상자'], ['🦀', '꽃게 상자'], ['🧊', '얼음 상자']], ['mart', 'bunsik', 'pizza', 'conv'], 2, { b: 2600 })],
  site: (F, p) => [() => cgHouse(F, p, [['🧱', '벽돌'], ['🪵', '목재'], ['🪣', '페인트 통']], 2)],
  park: (F, p) => [() => cgPlace(F, p, [['🎪', '이동 공연 장비'], ['🎈', '풍선 기계']], ['beach', 'port', 'flower', 'race'])],
  race: (F, p) => [() => cgPlace(F, p, [['🛞', '닳은 타이어'], ['⚙️', '경주차 부품']], ['yard', 'site', 'port'])],
  bowl: (F, p) => [() => cgPlace(F, p, [['🎳', '헌 볼링핀'], ['🎳', '볼링공']], ['yard', 'park', 'race', 'port'])],
  light: (F, p) => [() => cgPlace(F, p, [['🔭', '등대 렌즈'], ['🖼️', '전시용 그림']], ['port', 'obs', 'flower', 'park'], { fr: 1, b: 4000 })],
  spa: (F, p) => [() => cgHouse(F, p, [['♨️', '온천수 통'], ['🧂', '목욕 소금']], 2)],
};
for (const [T, C] of [[SJ, CJS], [BJ, CJB]]) for (const k in C) { const base = T[k]; if (!base) { console.warn('짐 알바를 붙일 곳 없음', k); continue; } T[k] = (F, p, q) => [...base(F, p, q), ...C[k](F, p, q)]; }
// ---------------------------------------------------------------- 실은 짐: 픽업은 짐칸에, 미니밴은 지붕에 상자 네 개.  내릴 때마다 줄어든다 (캠핑카와 트럭은 안에 싣는다)
const CGB = { pickup: [.95, [-.4, .4], [-.83, -1.61], .8, .78, [.5, .62, .56, .47]], van: [1.86, [-.4, .4], [-.15, -1.13], .76, .92, [.36, .28, .3, .38]] };
function cgMesh(k) {
  return CGO.g[k] ??= (() => { const [y, X, Z, w, d, H] = CGB[k], m0 = matSet, g = new THREE.Group(); matSet = 'w'; [0, 1, 2, 3].forEach(i => { const x = X[i % 2], z = Z[i >> 1], h = H[i]; g.add(part(() => { cb(i % 3 ? '#d9ae78' : '#c98d5a', x, y, z, w - .01, h, d - .01); cb('#fff3d6', x, y + .004, z, w - .004, h, .12); })); }); if (k === 'van') g.add(part(() => { for (const z of [-1.5, -.7, .2]) cb('#33364a', 0, 1.83, z, 1.7, .035, .06); })); matSet = m0; g.visible = false; scene.add(g); return g; })();
}
function cargoShow() {
  let on = null, n = 0; for (const m of ME.jobs) if (m.ld && m.state === 'on') { const v = cgCar(m); if (!v || !CGB[v.kind]) continue; const all = m.steps.filter(s => s.cg).length, left = m.steps.filter((s, i) => s.cg && i >= m.st).length; on = v; n = Math.ceil(4 * left / all); break; }
  for (const k in CGO.g) if (!on || k !== on.kind) CGO.g[k].visible = false; if (!on) return; const g = cgMesh(on.kind); g.visible = n > 0 && on.g.visible && hyp(on.pos, camera.position) < 90; if (!g.visible) return; g.position.copy(on.g.position); g.quaternion.copy(on.g.quaternion); for (let i = 0; i < 4; i++) g.children[i].visible = i < n;
}
// ---------------------------------------------------------------- 캠핑카: 산 캠핑카는 옆문에서 잠을 잘 수 있다
CGO.it = { pos: V3(0, -999, 0), label: () => night > .5 ? '캠핑카에서 아침까지 자기' : '캠핑카에서 밤까지 자기', act: () => campSleep(CGO.v), r: 1.7, pri: .42, tall: 1.4, id: '캠핑카 옆문' }; worldItems.push(CGO.it);
const CAMPHP = 60, campOk = v => !!v && !!v.rec && v.kind === 'camper' && v !== P.veh && !v.held && !v.sink && !v.tp && v.hp !== 0 && !(v.flat > .1);
function campSleep(v) {
  if (!campOk(v) || ST.fd) return; for (const [i, f] of [330, 294, 262].entries()) beep(f, .5, 'sine', .06, i * .35);
  stFade(() => { const h = night > .5 ? 7.5 : 21.5; tod += ((h - tod) % 24 + 24) % 24 || 24; todGo = null; ME.en = enMax(); ME.hp = Math.min(hpMax(), ME.hp + CAMPHP); note('sleep'); note('camp'); say(`🏕️ 캠핑카에서 푹 잤어요 · 에너지 가득, 내구도 +${CAMPHP}`); msgT = 3.4; saveMe(); }, { a: .9, hold: 1.2, z: .9 });
}
function campStep(dt) {
  if ((CGO.t -= dt) > 0) return; CGO.t = .2; let b = null, d = 14; for (const v of HS.v) if (campOk(v)) { const e = hyp(v.pos, P.pos); if (e < d) { d = e; b = v; } } CGO.v = b; if (!b) { CGO.it.pos.y = -999; return; }
  const s = Math.sin(b.yaw), c = Math.cos(b.yaw), x = -1.16, z = -.95; CGO.it.pos.set(b.pos.x + c * x + s * z, b.pos.y + 1, b.pos.z - s * x + c * z);
}
{ const base = updLife; updLife = dt => { base(dt); if (!TTL.on) { cargoShow(); campStep(dt); } }; }
Object.assign(window.demo, { CGO, CGP, cargoOk, cargoGo, cargoJob, cgHouse, cgShop, cgPlace, cgMove, CJS, CJB, cargoShow, campSleep, campStep, getOff, stFade });
