// ================================================================ 이름난 주민들: 저마다 고유한 이름, 생김새, 버릇, 대사가 있다.  folk 명부 밖에 있어서 알바·택시·부탁에는 나오지 않는다
// 찰싹이 차 뒤에 매달려 다닌다 / 번쩍이 윌리로 세단을 넘는다 / 헉헉이 쉬지 않고 뛴다 / 킁킁이 몰래 미행한다 / 쿨쿨이 차 지붕에서 잔다 / 두리번 길을 잃었다 / 들썩이 춤춘다 / 허풍선 허풍을 떤다
Object.assign(HAT, {
  helm: c => { addGeo(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.Matrix4().makeScale(.335, .27, .3).setPosition(0, .23, -.01), c); addGeo(new THREE.SphereGeometry(1, 6, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.Matrix4().makeScale(.07, .295, .325).setPosition(0, .23, -.01), '#fffdf5'); cb('#33364a', 0, .235, .25, .42, .09, .08); for (const s of [-1, 1]) cb('#8fd8f0', s * .1, .25, .295, .15, .06, .012); },
  bolt: c => { addGeo(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.Matrix4().makeScale(.335, .3, .305).setPosition(0, .21, -.01), c); cb(c, 0, .02, -.17, .5, .22, .1); for (const s of [-1, 1]) { cb(c, s * .235, .02, -.02, .05, .24, .3); extrude('#e8433b', [[-.12, .14], [.03, .22], [0, .15], [.12, .15], [-.03, .05], [0, .12]], 'x', s > 0 ? .262 : -.274, s > 0 ? .274 : -.262); } addGeo(new THREE.ConeGeometry(.05, .2, 4), new THREE.Matrix4().makeRotationX(-.6).setPosition(0, .55, -.08), '#e8433b'); },
  band: c => { cb(c, 0, .22, 0, .465, .07, .385); cb('#fffdf5', 0, .235, .194, .12, .035, .012); for (let i = 0; i < 4; i++) addGeo(new THREE.ConeGeometry(.06, .16, 5), new THREE.Matrix4().setPosition(-.13 + i * .087, .4, i % 2 * .1 - .05), '#6b4630'); },
  tour: c => { cyl(c, 0, .31, 0, .37, .04, .34, 16); cyl(c, 0, .345, 0, .23, .13, .2, 14); cyl('#fffdf5', 0, .355, 0, .235, .035, .205, 14); cb('#33364a', 0, -.13, .22, .16, .11, .07); cyl('#8fd8f0', 0, -.075, .258, .035, .03, .035, 10, 'z'); },
  afro: c => { blob(c, 0, .36, -.03, .33, .25, .28); for (const s of [-1, 1]) { cyl('#ffd45e', s * .26, .15, 0, .11, .08, .11, 12, 'x'); beam('#ffd45e', V3(s * .27, .2, 0), V3(s * .2, .55, 0), .045); } beam('#ffd45e', V3(-.21, .55, 0), V3(.21, .55, 0), .045); },
  tache: () => { HAT.top(); for (const s of [-1, 1]) extrudeTache(s); cb('#ffd45e', .1, .1, .208, .13, .13, .008); },
  sher: c => { cyl(c, 0, .31, 0, .25, .13, .21, 14); for (const s of [-1, 1]) cb(c, 0, .305, s * .25, .34, .03, .16); cb('#5a4330', 0, .325, 0, .47, .035, .4); blob('#5a4330', 0, .46, 0, .035); beam('#5a4330', V3(.08, .03, .2), V3(.12, -.03, .3), .025); cyl('#5a4330', .13, -.03, .32, .035, .06, .035, 8); },
  night: c => { cb('#fffdf5', 0, .28, 0, .48, .08, .4); addGeo(new THREE.ConeGeometry(.22, .34, 10), new THREE.Matrix4().setPosition(0, .53, 0), c); blob('#fffdf5', 0, .72, 0, .065); cb('#23283a', 0, .09, .206, .34, .15, .02); for (const s of [-1, 1]) cb('#a8e0ff', s * .085, .14, .218, .1, .02, .012); },
});
function extrudeTache(s) { beam('#23283a', V3(0, .06, .215), V3(s * .1, .035, .215), .045); beam('#23283a', V3(s * .1, .035, .215), V3(s * .17, .085, .215), .03); }
const STARS = [], _sv = V3(), _sq = new THREE.Quaternion(), _sr = new THREE.Raycaster();
function star(name, look, body, size, o) {
  const m0 = matSet; matSet = 'w'; LOOKG.push(lookGeo(look, body)); matSet = m0; addFolk({ look: 0 }); const n = folk.pop(), p = { name, no: 901 + STARS.length, x: 0, z: 0, look: LOOKG.length - 1, size, n: null, t: 0, met: false }; setId(n, p);
  Object.assign(n, { on: false, y: -999, p, k: 0, cd: 0, au: 0, stuck: 0, ph: 0, ...o }); n.item.act = () => starTalk(n); n.item.pri = .7; STARS.push(n); return n;
}
const starOff = (n, cd) => { n.on = n.m.visible = false; n.y = n.item.pos.y = -999; n.c = null; n.st = 0; n.cd = clock + cd; };
const starSet = (n, o) => { Object.assign(n, { on: true, t: 0, v: 0, stop: 0, stuck: 0, ax: 0, az: 0, hop: 0, wave: 0, want: undefined, cross: null, gasp: 0, ...o }); starStand(n); };
function starStand(n) { n.m.rotation.set(0, n.yaw, 0); n.b[0].position.set(0, 0, 0); for (const b of n.b) { b.rotation.set(0, 0, 0); b.scale.setScalar(1); } }
const starSay = (n, t, d = 3) => { if (n.on && hyp(n, P.pos) < (n.ear || 14)) speak(n, Array.isArray(t) ? t[rint(t.length)] : t, d); };
// 혼잣말: 다른 말풍선이 떠 있지 않을 때만, 이따금
function starMut(n, L, r, gap) { if (n.au > clock || bubT > 0 || hyp(n, P.pos) > r) return; n.au = clock + gap * (.7 + Math.random() * .6); speak(n, L[n.ak = ((n.ak ?? rint(L.length)) + 1) % L.length], 3); }
function starTalk(n) {
  note('talk'); n.stop = 4.6; if (n !== SN_.run) n.wave = 1.1; beep(620, .09, 'triangle', .08, 0, 760); beep(780, .1, 'triangle', .07, .1, 640); beep(700, .12, 'triangle', .07, .21, 880); if (n.onTalk?.()) return; const L = n.say_; speak(n, L[Math.min(n.k, L.length - 1)], 4.8); if (++n.k >= L.length) n.k = 1; n.au = clock + 9;
}
// 팔다리 끝을 세계 좌표 t로 뻗는다 (n.m의 행렬을 먼저 갱신해 둘 것)
function starLimb(n, i, t, len = .4, hi = 1.5) { const b = n.b[i], v = n.m.worldToLocal(t).sub(b.position), d = v.length() || 1; v.divideScalar(d); b.rotation.set(Math.atan2(-v.z, -v.y), 0, Math.asin(clamp(v.x, -1, 1))); b.scale.y = clamp(d / len, .6, hi); }
function starSee(n, far) { const e = hyp(n, camera.position); n.m.visible = e < far; n.m.castShadow = e < 30; return n.m.visible; }
// 걸어 다닐 인도를 정한다: lo~hi m 떨어진 안 보이는 곳
function starWay(n, lo, hi) { for (let k = 0; k < 10; k++) { const [w, i, p] = WP[rint(WP.length)], d = hyp(p, P.pos); if (d < lo || d > hi || inView(p) && d < 85 || w.br) continue; starSet(n, { way: w, s: w.c[i], dir: Math.random() < .5 ? 1 : -1, dx: 0, dz: 0, sh: 0, next: 15, bx: undefined, x: p.x, y: p.y, z: p.z }); return true; } return false; }
// (x, z) 둘레 r 안의 빈자리
function starSpot(x, z, r) { const keep = [QS, QC]; let o = null; for (let k = 0; k < 24 && !o; k++) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * r, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, y = TY(X, Z); if (roadGap(X, Z) < 1 || y < waterY(X, Z) + .3) continue; gather(V3(X, y, Z), 1.6); const p = clearAt(X, Z, y, .45, 1.4, false); if (p && Math.abs(p.y - y) < .3) o = p; } [QS, QC] = keep; return o; }
const SN_ = {};
// ---------------------------------------------------------------- 찰싹이와 쿨쿨이가 함께 쓰는 것: 차에서 뛰어내려 가까운 인도로 걸어간다
const starCar = (c, big) => c.on && !c.ev && !c.star && !c.H && !c.S.trl && !c.S.big && !c.rider && !c.item && c.S.hw >= (big ? .99 : .7) && c.y > -900 && !hangBad(c);
function starJump(n) {   // 차 곁의 빈 바닥으로
  const c = n.c, o = { pos: c.veh ? P.pos : c, yaw: c.yaw }, S = c.S, keep = [QS, QC]; let q = null; gather(_sv.set(o.pos.x, o.pos.y, o.pos.z), S.hl + 4); for (const [x, z] of [[-S.hw - .9, -S.hl], [-S.hw - .9, 0], [S.hw + .9, -S.hl], [0, -S.hl - 1.3], [-S.hw - 1.8, -S.hl - .5]]) if (!q) { const [X, Z] = carAt(o, x, z); q = clearAt(X, Z, o.pos.y, .3, 1.2, false); } [QS, QC] = keep; if (!q) return false;
  const y = n.yaw; n.c = null; n.st = 'drop'; n.t = 0; n.f0 = n.m.position.clone(); n.f1 = V3(q.x, q.y, q.z); n.yaw = y; starStand(n); n.way = null; n.item.pos.y = -999; return true;
}
function starDrop(n, dt) { n.t += dt; const u = Math.min(1, n.t / .45); _sv.lerpVectors(n.f0, n.f1, u); _sv.y += Math.sin(u * Math.PI) * .45; n.m.position.copy(_sv); n.x = _sv.x; n.y = _sv.y; n.z = _sv.z; n.b[2].rotation.z = -1.1 * Math.sin(u * Math.PI); n.b[3].rotation.z = 1.1 * Math.sin(u * Math.PI); starSee(n, 90); if (u < 1) return; Object.assign(n, { st: 'side', t: 0, y: n.f1.y, stuck: 0, v: 0, stop: 0 }); let b = null, d = 16; for (const [w, i, p] of WP) if (!w.br) { const e = hyp(p, n); if (e < d) { d = e; b = [w, i, p]; } } n.goal = b; }
function starWalk(n, dt) {   // 인도까지 간 다음 길을 따라 걷는다.  걷고 있으면 true
  if (n.stop > 0) n.stop -= dt; if (n.st === 'side') { const g = n.goal; footStep(n, g && n.stop <= 0 ? [g[2].x, g[2].z] : null, 2.2, dt); if (g && (hyp(n, g[2]) < .4 || n.stuck > 2)) { Object.assign(n, { st: 'walk', way: g[0], s: g[0].c[g[1]], dir: Math.random() < .5 ? 1 : -1, dx: n.x - g[2].x, dz: n.z - g[2].z, sh: 0, next: 30, bx: undefined, cross: null }); } return false; }
  updWalk(n, dt); poseFolk(n, dt, hyp(n, P.pos)); return true;
}
// ---------------------------------------------------------------- 찰싹이.  st: 'on' 매달렸다 / 'leap' 뛰어오르는 중 / 'drop' 'side' 'walk' 걷는다.  c 매달린 차 (내 차는 { veh, S, yaw, v })
const CLN = SN_.cling = star('찰싹이', ['#a8d84e', '#33364a', 'helm', '#ff7a3c', 'scarf', '#8a6bbf'], 1, .98, { spd: 1.5, ear: 20, cd: 12, my: 100, say_: ['찰싹! 저는 찰싹이예요. 버스비는 태어나서 한 번도 안 내 봤어요', '초보는 트럭부터예요. 뒷문 손잡이가 아주 튼튼하거든요', '비결요? 차가 느려지는 굽은 길에서 기다렸다가, 하나, 둘, 찰싹!', '제 꿈은 기차예요. 이 섬에는 왜 기차가 없을까요?', '한번은 청소차에 매달렸다가 사흘 동안 혼자 밥을 먹었어요', '운전사님들도 다 알아요. 모른 척해 주시는 거죠. 아마도요'] });
const CL_ON = ['오늘 바람 좋~다!', '기사님, 다음 모퉁이에서 우회전이요!', '손잡이 상태 양호! 승차감 별 네 개!', '여기가 일등석이에요!', '안녕하세요~! 안녕히 계세요~!'];
const clMine = v => v?.S.cab && v.S.hw >= .7 && !v.H && !v.tp && !v.sink && !v.k && v.hp !== 0 && !v.S.boat && !v.S.air && !v.S.trl, clBack = c => c.veh ? { g: c.veh.g, z: -c.S.hl, w: c.S.hw, yaw: c.yaw, all: 1 } : hangBack(c);
const clVeh = v => ({ veh: v, S: v.S, get yaw() { return v.yaw; }, get v() { return Math.abs(v.v); } });
function clOn(n, c, leap) {
  const A = clBack(c); if (!A) return false; A.g.updateMatrixWorld(true); const w = Math.max(0, Math.min(.42, A.w - .45)), me = HNG.c === c ? HNG.h.x : null, x = me === null ? (Math.random() < .5 ? -1 : 1) * w * .7 : me > 0 ? -w : w, h = hangHold(A, x);
  n.f0 = n.m.position.clone(); const p = c.veh ? P.pos : c; starSet(n, { c, h, x: p.x, y: p.y, z: p.z, bye: 0, st: leap ? 'leap' : 'on', dur: 24 + Math.random() * 30, tr: 0, met: false }); n.item.pos.y = -999; return true;
}
function clPose(n, dt, u) {
  const A = clBack(n.c), h = n.h, g = A.g, b = n.b; g.updateMatrixWorld(); _sv.set(h.x, h.f, h.z - .26).applyMatrix4(g.matrixWorld); if (u < 1) { _sv.lerp(n.f0, 1 - u); _sv.y += Math.sin(u * Math.PI) * .7; } n.m.position.copy(_sv); n.m.quaternion.copy(g.quaternion); n.x = _sv.x; n.y = _sv.y; n.z = _sv.z; n.yaw = A.yaw; if (!starSee(n, 90)) return; n.m.updateMatrixWorld();
  // 이따금 한 손을 놓고 바깥으로 몸을 내밀어 손을 흔든다
  const s = Math.sign(h.x) || 1, near = hyp(n, P.pos) < 22, on = u >= 1 && n.t % 9 > 5.5 && n.c.v > 3; n.tr = lerp(n.tr, on ? 1 : 0, 1 - Math.exp(-dt * 5)); const T = n.tr, I = s > 0 ? 2 : 3, O = s > 0 ? 3 : 2; b[0].rotation.set(0, 0, 0); if (u < 1) { for (const i of [2, 3]) { b[i].rotation.set(-2.2, 0, 0); b[i].scale.y = 1; } b[4].rotation.x = -.7; b[5].rotation.x = .5; return; }
  for (const i of [I, O]) starLimb(n, i, _sv.set(h.x + (i === 3 ? .22 : -.22), h.y, h.zh).applyMatrix4(g.matrixWorld)); if (T > .01) { const r = b[O].rotation; r.set(lerp(r.x, 0, T), 0, lerp(r.z, s * (1.9 + Math.sin(clock * 11) * .35), T)); b[O].scale.y = lerp(b[O].scale.y, 1, T); }
  b[1].rotation.set(0, lerp(Math.sin(clock * .8) * .4, near ? clamp(wrapA(Math.atan2(P.pos.x - n.x, P.pos.z - n.z) - n.yaw), -1.3, 1.3) : s * 1.1, T), 0); b[4].rotation.set(0, 0, s < 0 ? -.75 * T : 0); b[5].rotation.set(0, 0, s > 0 ? .75 * T : 0);
}
function clStep(dt) {
  const n = CLN, d = n.on ? hyp(n, P.pos) : 0; if (!n.on) { if (clock < n.cd) return; n.cd = clock + 1.5; const L = traffic.filter(c => starCar(c) && c.v > 3 && c !== SN_.nap?.c && HNG.c !== c).map(c => [hyp(c, P.pos), c]).filter(([e, c]) => e > 38 && e < 250 && (e > 150 || !inView(c))).sort((a, b) => a[0] - b[0]); if (L.length) clOn(n, L[0][1]); return; }
  if (n.st === 'on' || n.st === 'leap') {
    const c = n.c, me = c.veh; if (me ? P.veh !== me || !clMine(me) : !c.on || hangBad(c) || !clBack(c)) { if (me ? hyp(me.pos, P.pos) < 60 : c.y > -900 || c.loose) { if (c.loose) Object.assign(c, { x: c.loose.pos.x, y: c.loose.pos.y, z: c.loose.pos.z }); if (d < 90 && starJump(n)) { starSay(n, ['으악, 꽉 잡았는데!', '찰싹이 하차합니다아!']); return; } } return starOff(n, 40); }
    n.t += dt; const u = n.st === 'leap' ? Math.min(1, n.t / .5) : 1; if (n.st === 'leap' && u >= 1) { n.st = 'on'; noise(.08, 600, .16 * near01(d, 30)); } clPose(n, dt, u); if (d > 290) return starOff(n, 30);
    if (HNG.c === c && !n.duo) { n.duo = 1; const w = Math.max(0, Math.min(.42, c.S.hw - .45)); if (Math.abs(HNG.h.x - n.h.x) < .75) { n.f0.copy(n.m.position); n.h = hangHold(clBack(c), HNG.h.x > 0 ? -w : w); n.st = 'leap'; n.t = 0; } speak(n, ['어? 여긴 제 자리인데… 반가워요, 옆으로 좀!', '오, 매달릴 줄 아는 분이네! 손잡이는 거기가 명당이에요'][rint(2)], 4); n.au = clock + 9; } else if (HNG.c !== c) n.duo = 0;
    if (u >= 1) starMut(n, me ? ['저 없다고 생각하고 편하게 운전하세요', '기사님, 운전 잘하시네요!', '아, 저는 신경 쓰지 마세요. 짐이에요, 짐', '이 차 승차감 별 다섯 개!'] : CL_ON, 18, 13);
    if (n.t > n.dur + 6 && !me && !n.bye && d < 130 && !c.r[0].conn) { n.bye = 1; c.brk = Math.max(c.brk || 0, clock + 3.2); if (bubT <= 0) starSay(n, '기사님, 여기서 세워 주세요!', 2.4); }   // 얻어 타는 주제에 세워 달라고 한다
    if (n.t > n.dur && c.v < 1.6 && starJump(n)) { n.my = clock + 240; starSay(n, me ? '여기서 내릴게요. 잘 탔습니다!' : ['다 왔다! 감사합니다, 기사님~', '이번 정류장은 찰싹이네 앞입니다']); } return;
  }
  if (n.st === 'drop') return starDrop(n, dt); n.t += dt; starWalk(n, dt); if (d > 150 && !inView(n) || d > 190) return starOff(n, 25 + Math.random() * 40); if (n.t < 7 || n.stop > 0 || n.cross) return;
  // 걷다가 천천히 지나가는 차가 있으면 뛰어오른다
  const near = (x, z, y) => Math.abs(y - n.y) < 1 && Math.hypot(x - n.x, z - n.z) < 4.6, v = P.veh; if (clock > n.my && v && clMine(v) && v.v > 1.5 && v.v < 10 && near(...carAt(v, 0, -v.S.hl), P.pos.y)) { n.my = clock + 300; if (clOn(n, clVeh(v), 1)) starSay(n, ['찰싹! 기사님, 조금만 얻어 탈게요!', '마침 같은 방향이네요. 찰싹!'], 3.5); return; }
  for (const c of traffic) if (starCar(c) && c.v > 1 && c.v < 9 && near(...carAt({ pos: c, yaw: c.yaw }, 0, -c.S.hl), c.y)) { if (clOn(n, c, 1)) starSay(n, ['하나, 둘… 찰싹!', '실례합니다~!', '기사님, 저 탔어요!'], 2.4); return; }
}
// ---------------------------------------------------------------- 쿨쿨이: 지붕이 평평한 차 위에 누워 잔다
const NAP = SN_.nap = star('쿨쿨이', ['#9fb8e8', '#5e6a9a', 'night', '#6f7fd0', ''], 7, 1, { spd: .8, ear: 24, cd: 20, say_: ['하암… 쿨쿨이예요. 방금 어디까지 왔어요?', '차 지붕이 최고의 침대예요. 흔들흔들, 자장가도 필요 없죠', '눈 떠 보면 매번 다른 동네예요. 여행하는 기분이랄까요', '어제는 등대에서 잠들었는데 농장에서 일어났어요. 옆에 양이 있더라고요', '잠깐만요, 서서 자는 중이에요… 쿨…'] });
const NP_ON = ['쿨… 쿨…', '음냐… 5분만 더…', '엄마, 오늘 학교 안 가요… 쿨…', '드르렁… 푸우…', '음… 그 떡볶이 내 거예요…'];
function napRoof(c) {   // 지붕에서 1.4 m쯤 평평한 자리 [높이, 앞뒤]
  if (c.S.rf !== undefined) return c.S.rf; const g = c.g, m = g.children.slice(0, -1), H = z => { _sr.near = 0; _sr.far = 6; _sr.ray.origin.set(0, 5, z).applyMatrix4(g.matrixWorld); _sr.ray.direction.set(0, -1, 0).transformDirection(g.matrixWorld); const h = _sr.intersectObjects(m, true)[0]; return h ? 5 - h.distance : 0; }; g.updateMatrixWorld(true); let b = null;
  for (let z = -c.S.hl + 1; z <= c.S.hl - 1; z += .2) { const h = [-.7, -.35, 0, .35, .7].map(q => H(z + q)); if (Math.max(...h) - Math.min(...h) < .05 && h[0] > 1.6 && (!b || Math.abs(z) < Math.abs(b[1]))) b = [Math.max(...h), z]; } return c.S.rf = b;
}
function napStep(dt) {
  const n = NAP, d = n.on ? hyp(n, P.pos) : 0; if (!n.on) { if (clock < n.cd) return; n.cd = clock + 2; const L = traffic.filter(c => c.on && (starCar(c, 1) || c.S === LCAR.bus && !c.rider && !hangBad(c)) && c !== CLN.c).map(c => [hyp(c, P.pos), c]).filter(([e, c]) => e > 45 && e < 280 && (e > 150 || !inView(c))).sort((a, b) => a[0] - b[0]); for (const [, c] of L) if (napRoof(c)) { starSet(n, { c, x: c.x, y: c.y, z: c.z, st: 'on', v0: c.v }); break; } return; }
  if (n.st === 'on') {
    const c = n.c; if (!c.on || hangBad(c)) { if (d < 90 && (c.on || c.loose)) { if (c.loose) Object.assign(c, { x: c.loose.pos.x, y: c.loose.pos.y, z: c.loose.pos.z }); if (starJump(n)) { starSay(n, ['어? 벌써 종점이에요?', '으악! 누가 침대를 흔들어요!'], 3.5); return; } } return starOff(n, 60); }
    if (d > 300) return starOff(n, 40); const [h, z] = c.S.rf, b = n.b; c.g.updateMatrixWorld(); n.t += dt; _sv.set(0, h + .2 * n.size, z + .62).applyMatrix4(c.g.matrixWorld); n.m.position.copy(_sv); n.m.quaternion.copy(c.g.quaternion).multiply(_sq.setFromAxisAngle(_ox, -HPI)); _sv.set(0, h + .2, z).applyMatrix4(c.g.matrixWorld); n.x = _sv.x; n.y = _sv.y - n.top * .55; n.z = _sv.z; n.yaw = c.yaw;
    if (starSee(n, 100)) { const w = Math.sin(clock * 1.5); b[0].scale.set(1, 1, 1 + w * .03); b[1].rotation.set(0, .5 + w * .06, 0); b[2].rotation.set(0, 0, -.5); b[3].rotation.set(0, 0, 2.5); b[4].rotation.set(0, 0, -.16); b[5].rotation.set(-.5 - w * .02, 0, .1); }
    if (n.v0 - c.v > 5.5 * dt && c.v < n.v0 && c.v > 1 && n.au < clock - 2 && d < 20 && bubT <= 0) { n.au = clock + 12; speak(n, '음냐… 지진인가…', 2.6); } n.v0 = c.v; starMut(n, NP_ON, 22, 12); return;
  }
  if (n.st === 'drop') return starDrop(n, dt); n.t += dt; starWalk(n, dt); if (d > 120 && !inView(n) || d > 190) starOff(n, 60);
}
// ---------------------------------------------------------------- 번쩍이: 차선을 달리는 바이크(8b_life.js의 'wil').  앞에 세단이 있으면 트렁크를 타고 올라 지붕에서 날아 앞에 내린다
// c.over 넘을 차('me'는 내 차), c.ot 그 차의 { S, p(), yaw, v }, c.ovV 넘는 동안의 빠르기, c.hy 떠 있는 높이, c.ap 0 다가간다 1 타고 오른다 2 날아간다
const WLC = traffic.find(c => c.star), WLN = SN_.bolt = star('번쩍이', ['#fffdf5', '#23283a', 'bolt', '#ffc21f', 'scarf', '#e8433b'], 0, 1, { ear: 34, say_: ['번쩍! 내 이름은 번쩍이. 앞바퀴는 장식이지!', '세단은 피하는 게 아니야. 넘는 거야', '겁나지 않냐고? 겁은 저기 뒤에 떨어뜨리고 왔어', '비결은 트렁크 끝을 정확히 밟는 거야. 지붕은 거들 뿐', '엄마한테는 자전거 탄다고 했어. 비밀이다?'], cnt: 0 });
const wlRel = (c, o) => { const p = o.p, s = Math.sin(o.yaw), k = Math.cos(o.yaw), x = c.x - p.x, z = c.z - p.z; return [x * k - z * s, x * s + z * k]; };
const wlT = c => c === 'me' ? { S: P.veh.S, p: P.pos, get yaw() { return P.yaw; }, get v() { return Math.max(0, P.veh?.v || 0); } } : { S: ncar(c.S).S, p: c, get yaw() { return c.yaw; }, get v() { return c.v; } };
function wlFind(c) {
  if (c.hit || c.k || c.tp || c.wreck || c.bail || c.v < 5 || c.r[0].conn) return null; let D = -c.s; for (const l of c.r) { if (l.conf?.length) { if (D < 50) return null; break; } D += l.L; }
  const v = P.veh, L = traffic.filter(o => o !== c && o.on && !o.ev && !o.H && !hangBad(o) && !o.hit && o !== HNG.c && o !== CLN.c && o !== NAP.c && o.v < 13); if (v && !v.tp && !v.sink && !v.vy && v.v > -.5 && v.v < 13 && v.S.cab) L.push('me');
  for (const o of L) { const T = wlT(o); if (Math.abs(T.p.y - c.y) > 1.6 || !T.S.cab || !lowF(T.S, -1)) continue; const [x, z] = wlRel(c, T); if (z > -5.6 || z < -26 || Math.abs(x) > .75 || Math.cos(T.yaw - c.yaw) < .985) continue; let ok = true; const y0 = c.yaw; for (let d = 2; d < 24 - z && ok; d += 3) { ahead(c, d, _p); if (Math.cos(_p.yaw - y0) < .975 || OB.some(q => q.o !== c && q.o !== o && Math.abs(q.y - _p.y) < 2 && Math.hypot(q.x - _p.x, q.z - _p.z) < q.r + .9)) ok = false; } if (ok) return o; } return null;
}
// 내 쪽으로 오는 세단의 20여 m 뒤, 안 보이는 곳에서 나타난다.  한동안 그런 차가 없으면 아무 세단 뒤나
function wlCome(c) {
  const late = clock > c.rare + 25; for (const o of traffic) { if (o === c || !starCar(o) || !lowF(ncar(o.S).S, -1) || o.r[0].conn || o.s < 34) continue; const d = hyp(o, P.pos), x = P.pos.x - o.x, z = P.pos.z - o.z; if (d < 60 || d > 190 || !late && (x * Math.sin(o.yaw) + z * Math.cos(o.yaw)) / d < .4) continue;
    const s = o.s - 24, q = samp(o.r[0], s, _q), e = hyp(q, P.pos); if (e < 45 || e < 152 && inView(q) || traffic.some(t => t !== o && t.on && hyp(t, q) < 13)) continue; offCar(c); Object.assign(c, { on: true, r: [o.r[0]], s, prev: null, v: o.v, wait: 0, honk: 0, nj: 0 }); poseCar(c, 0); return; }
}
function wlEnd(c) { c.over = c.ot = null; c.ap = 0; c.nj = clock + 7 + Math.random() * 9; }
// 바이크 g에 앉힌다
function wlSit(n, g, up) {
  const S = VS.rbike, b = n.b; g.updateMatrixWorld(); n.m.quaternion.copy(g.quaternion).multiply(_sq.setFromAxisAngle(_ox, S.tilt * .75 + (WLC.wh || 0) * .4)); n.m.position.set(0, S.seat[0] + .4, S.seat[1]).applyMatrix4(g.matrixWorld).sub(_sv.set(0, .4 * n.size, 0).applyQuaternion(n.m.quaternion)); n.x = g.position.x; n.y = g.position.y + .2; n.z = g.position.z; n.yaw = g.rotation.y; n.on = true; n.m.visible = g.visible && hyp(n, camera.position) < 80; n.m.castShadow = hyp(n, camera.position) < 30; if (!n.m.visible) return; n.m.updateMatrixWorld();
  for (const s of [-1, 1]) { starLimb(n, s < 0 ? 2 : 3, _sv.set(s * S.grip[0], S.grip[1], S.fz + S.grip[2]).applyMatrix4(g.matrixWorld)); starLimb(n, s < 0 ? 4 : 5, _sv.set(s * S.foot[0], S.foot[1], S.foot[2]).applyMatrix4(g.matrixWorld), .4, 1.2); } n.up = lerp(n.up || 0, up, .2); if (n.up > .02) { b[3].rotation.set(lerp(b[3].rotation.x, 0, n.up), 0, lerp(b[3].rotation.z, 2.7, n.up)); b[3].scale.y = 1; } b[1].rotation.set(-S.tilt * .6, 0, 0);
}
function wlStep(dt) {
  const c = WLC, n = WLN, L = c.loose; if (!c.on || L) { c.over = c.ot = null; c.ap = c.hy = c.wh = 0; c.nj = Math.max(c.nj || 0, clock + 5); if (!L && clock > c.rare && clock > (c.nx || 0)) { c.nx = clock + 1; wlCome(c); } if (L?.drv) { c.y = L.pos.y; wlSit(n, L.g, 0); } else if (n.on) starOff(n, 0); return; }
  const d = hyp(c, P.pos), q = near01(d, 60); c.hy ||= 0; c.wh ||= 0; if (c.over && c.ap < 1 && (c.over === 'me' ? !P.veh || P.veh.tp || P.veh.sink || P.veh.vy : !c.over.on || c.over.loose || c.over.hit)) wlEnd(c); if ((c.hit || c.wreck || c.tp || c.k) && c.ap < 2) { if (c.over) wlEnd(c); c.hy = 0; }
  if (!c.over && c.ap !== 2 && clock > (c.nj || 0)) { c.nj = clock + .4; const o = c.brk > clock || d > 85 ? null : wlFind(c); if (o) { c.over = o; c.ot = wlT(o); c.ap = 0; c.at = clock; c.y1 = 0; } }
  if (c.ot) {
    const T = c.ot, z = wlRel(c, T)[1], z0 = -(T.S.hl + .75), z1 = -Math.max(.5, cabEnd(T.S, -1) - .45), H = T.S.h + .03; c.ovV = T.v + 7;
    if (!c.ap) { if (clock - c.at > 7) wlEnd(c); else if (z > z0) { c.ap = 1; c.fz = z; noise(.12, 320, .22 * q); beep(300, .25, 'square', .03 * q, 0, 760); if (c.over !== 'me') c.over.sh = { t: clock, p: .1, r: 0 }; } }
    if (c.ap === 1) { c.v = Math.max(c.v, T.v + 5); const u = clamp((z - c.fz) / (z1 - c.fz), 0, 1); c.hy = H * u ** 1.1; if (u >= 1) { c.ap = 2; c.vy = 5.6; if (c.over !== 'me') { c.over.sh = { t: clock, p: -.08, r: 0 }; } } }
    else if (c.ap === 2 && z < T.S.hl + 1.4) c.v = Math.max(c.v, T.v + 6.5);
  }
  if (c.ap === 2) { c.vy -= 14 * dt; c.hy += c.vy * dt; if (c.hy <= 0) { c.hy = 0; const me = c.over === 'me', o = c.over; wlEnd(c); noise(.22, 240, .3 * q); if (!me && o.on) o.brk = Math.max(o.brk || 0, clock + .5); n.cnt++; const t = me ? ['지붕 잠깐 빌렸어! 고마워!', '그 차, 넘기 딱 좋은 높이네!'] : [`번쩍! 오늘 ${n.cnt}대째!`, '봤지? 앞바퀴는 장식이라니까!', '세단은 넘으라고 있는 거야!']; starSay(n, t, 3); n.au = clock + 9; if (!me && !P.veh && !P.kart && !P.sit && d < 26 && clock > (c.sho || 0)) { c.sho = clock + 90; c.brk = clock + 8; } } }
  // 혼자 달릴 때도 이따금 앞바퀴를 든다
  const w = c.over && c.ap < 1 ? .72 : c.ap === 1 ? .6 : c.ap === 2 ? clamp(.25 + c.vy * .06, -.2, .6) : c.v > 6 && clock % 11 < 5 ? .62 + Math.sin(clock * 5.3) * .05 : 0; c.wh = lerp(c.wh, w, 1 - Math.exp(-dt * (c.ap ? 9 : 5)));
  const g = c.g, [a, r] = VS.rbike.whl; if (c.hy || Math.abs(c.wh) > .003) { g.position.y += c.hy; g.rotation.x -= c.wh; _sv.set(0, r - r * Math.cos(c.wh) + a * Math.sin(c.wh), -a + a * Math.cos(c.wh) + r * Math.sin(c.wh)); g.position.x += Math.sin(c.yaw) * _sv.z; g.position.z += Math.cos(c.yaw) * _sv.z; g.position.y += _sv.y; } if (c.ap || c.ot && wlRel(c, c.ot)[1] > -7) c.space.y = -999;   // 넘는 동안에는 부딪히지 않는다
  wlSit(n, g, c.ap === 2 ? 1 : 0); if (c.v < .6 && !c.hit && d < 20) n.item.pos.set(c.x, c.y + .5, c.z); else n.item.pos.y = -999; if (n.stop > 0) { n.stop -= dt; if (c.v < .6) c.brk = Math.max(c.brk || 0, clock + .6); }
}
// ---------------------------------------------------------------- 헉헉이: 섬을 끝없이 달린다.  나란히 달리면 경주인 줄 안다
const RUN = SN_.run = star('헉헉이', ['#7fd0c8', '#e8705a', 'band', '#e8433b', ''], 3, 1, { spd: 3.4, ear: 18, cd: 8, rc: 0, say_: ['헉, 헉! 헉헉이예요! 멈추면, 헉, 기록이, 헉, 끊겨요!', '오늘, 헉, 마흔두 바퀴째예요! 헉!', '왜 뛰냐고요? 헉… 그러게요? 헉, 언제부터 뛰었더라…', '물이요? 헉, 아뇨, 저는 기름을 마셔요! 헉!', '잠은, 헉, 뛰면서 자요! 쿨쿨이랑은, 헉, 생각이 달라요!'] });
const RUN_ON = ['헉, 헉, 헉!', '하나둘, 헉, 하나둘!', '비켜 주세요, 헉, 지나갑니다!', '좋은 하루예요! 헉!'];
function runStep(dt) {
  const n = RUN; if (!n.on) { if (clock > n.cd && !starWay(n, 50, 112)) n.cd = clock + 1; if (n.on) { n.rt = 0; n.tired = 0; } return; } const d = hyp(n, P.pos); if (d > 145) return starOff(n, 30 + Math.random() * 40); if (n.stop > 0) n.stop -= dt; const sp = P.veh ? Math.abs(P.veh.v) : P.speed;
  if (n.tired > 0) { n.tired -= dt; n.stop = Math.max(n.stop, .1); updWalk(n, dt); n.sk = 0; poseFolk(n, dt, d); const w = Math.sin(clock * 7) * .05, b = n.b; b[0].rotation.x = .55 + w; b[4].rotation.x = b[5].rotation.x = -.55 - w; b[2].rotation.set(-.75, 0, 0); b[3].rotation.set(-.75, 0, 0); b[1].rotation.x = -.3; if (n.tired <= 0) { starStand(n); n.rc = clock + 40; starSay(n, '한 판, 헉, 더 하실래요?', 2.6); } return; }
  if (n.rt > 0) { n.rt -= dt; n.stop = 0; n.next = 9; n.spd = lerp(n.spd, clamp(sp + .7, 4, 10.5), 1 - Math.exp(-dt * 2)); const x = P.pos.x - n.x, z = P.pos.z - n.z, k = x * Math.sin(n.yaw) + z * Math.cos(n.yaw); if (n.rt <= 0 || d > 24) { n.rt = 0; n.spd = 3.4; n.tired = 6; starSay(n, k > 1 || d > 24 ? '졌…다… 헉… 다리에… 기름칠을… 할걸…' : '이겼…다…! 헉… 헉… 살려… 주세요…', 4.5); } }
  else { n.spd = 3.4; const with_ = clock > n.rc && d < 7 && sp > 2.8 && sp < 15 && Math.cos(P.yaw - n.yaw) > .75 && !P.sit; n.rw = with_ ? (n.rw || 0) + dt : 0; if (n.rw > .9) { n.rw = 0; n.rt = 13; starSay(n, ['지금, 헉, 저한테 도전하신 거죠?!', '어? 경주예요? 헉! 안 질 거예요!'], 3); } else starMut(n, RUN_ON, 13, 11); }
  updWalk(n, dt); if (n.stop > 0) n.sk = 2.4; poseFolk(n, dt, d);   // 이야기하는 동안에도 제자리에서 뛴다
}
// ---------------------------------------------------------------- 킁킁이: 자칭 탐정.  걸어 다니는 나를 멀찍이 따라오다가 돌아보면 가로등인 척한다
const SPY = SN_.spy = star('킁킁이', ['#b08a5a', '#4a4f5e', 'sher', '#8a6a45', 'scarf', '#5a4330'], 5, .96, { ear: 20, cd: 70, say_: ['들, 들켰다! 저는 명탐정 킁킁이. 당신을 미행한 게 아니라, 어… 산책 중이었습니다', '이번에도 눈치채다니, 보통 분이 아니군요. 수첩에 적어 두겠습니다', '사건 기록 17호: 용의자가 자꾸 뒤를 돌아본다. 매우 수상함', '사실 의뢰인은 없어요. 그냥 심심해서요', '저를 가로등으로 착각하고 불 켜 달라던 분도 있었죠. 완벽한 변장이었습니다'], onTalk() { SPY.st = 'caught'; SPY.t = 0; } });
const SPY_ON = ['…저는 가로등입니다', '…(깜빡, 깜빡)', '…나무입니다. 나뭇잎은 가을이라 떨어졌고요', '…표지판입니다. 앞으로 200m 직진', '…킁킁. 아니, 바람 소리입니다'];
const spyFoot = () => !P.veh && !P.kart && !P.sit && !P.swim && !BG.ko && !here?.in && P.ground;
function spySees(n) { camera.getWorldDirection(_f); const x = n.x - camera.position.x, z = n.z - camera.position.z, l = Math.hypot(x, z) || 1, k = Math.hypot(_f.x, _f.z) || 1; return (x * _f.x + z * _f.z) / l / k > .66; }
function spyStep(dt) {
  const n = SPY; if (!n.on) { if (clock < n.cd || !spyFoot()) return; n.cd = clock + 2; const keep = [QS, QC]; camera.getWorldDirection(_f); const a0 = Math.atan2(-_f.x, -_f.z); for (let k = 0; k < 6 && !n.on; k++) { const a = a0 + (Math.random() - .5) * 1.4, r = 20 + Math.random() * 12, x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r, y = TY(x, z); if (Math.abs(y - P.pos.y) > 3 || roadGap(x, z) < .6 && !WP.length || lotAt(x, z, 0) || shopAt(x, z, 0)) continue; gather(V3(x, y, z), 1.6); const p = clearAt(x, z, y, .35, 1.4, false); if (p) starSet(n, { x: p.x, y: p.y, z: p.z, yaw: a + Math.PI, st: 'tail', fr: 0, seen: 0 }); } [QS, QC] = keep; return; }
  const d = hyp(n, P.pos), see = spySees(n); n.t += dt; if (d > 75 || n.st !== 'tail' && d > 34 && !see) return starOff(n, 170 + Math.random() * 130);
  if (n.st === 'caught') { if (n.stop > 0) { n.stop -= dt; footStep(n, null, 0, dt); return; } n.st = 'flee'; n.t = 0; starStand(n); starSay(n, ['그럼 이만! 휘리릭!', '아무것도 못 본 겁니다!'], 2.4); }
  if (n.st === 'flee') { const a = Math.atan2(n.x - P.pos.x, n.z - P.pos.z) + (n.ta || 0); if (n.stuck > .5) { n.stuck = 0; n.ta = (Math.random() - .5) * 2.4; } footStep(n, [n.x + Math.sin(a) * 4, n.z + Math.cos(a) * 4], 4.6, dt); if (n.t > 14 && !see) starOff(n, 170 + Math.random() * 130); return; }
  if (!spyFoot() && !here?.in) { if (n.t < 1e3 && (P.veh || P.kart)) { n.t = 1e3; starSay(n, '어어, 탈것은 반칙이죠!', 2.8); } n.fr = 0; footStep(n, null, 0, dt); if (!see) starOff(n, 150); return; }
  if (n.t > 95 && !see) return starOff(n, 170 + Math.random() * 130);
  if (see && d < 34) {   // 굳는다: 팔을 뻗은 채 숨도 쉬지 않는다
    if (!n.fr) { n.fr = 1; n.v = 0; n.sg = 0; n.pz = rint(3); noise(.05, 900, .08 * near01(d, 20)); } n.want = undefined; n.gasp = 0; poseFolk(n, 0, 99); const b = n.b, z = n.pz; for (let i = 1; i < 6; i++) b[i].rotation.set(0, 0, 0); b[2].rotation.z = z === 0 ? -3 : z === 1 ? -1.55 : -.05; b[3].rotation.z = z === 0 ? 1.5 : z === 1 ? 1.55 : 2.9; n.m.position.y = n.y; if (d < 11) starMut(n, SPY_ON, 11, 7); return;
  }
  n.fr = 0; footStep(n, d > 6.5 ? [P.pos.x, P.pos.z] : null, clamp(P.speed + (d > 14 ? 1.6 : .3), 1.6, 7.5), dt); if (n.stuck > 3 && !see) starOff(n, 40);
}
// ---------------------------------------------------------------- 한자리에 있는 셋: 두리번, 들썩이, 허풍선.  L 나타나는 곳 [x, z, 반경, 그곳에서 하는 첫마디]
const LOST = SN_.lost = star('두리번', ['#f2c14e', '#6b4f45', 'tour', '#5aa37c', 'bag'], 8, 1, { say_: ['', '저는 두리번이에요. 길눈이 아주 밝죠. 지금은 잠깐 어두운 거고요', '왼쪽으로 세 번 돌았더니 바다였어요. 그래서 한 번 더 돌았죠', '지도를 거꾸로 들었다고요? 에이, 섬이 거꾸로 있는 거예요', '집에서 나온 지… 오늘이 무슨 요일이죠?', '두리번거리는 게 아니라 경치를 보는 거예요. 두리번은 제 이름이고요'] });
const DANCE = SN_.dance = star('들썩이', ['#e07ac0', '#4a3f8f', 'afro', '#3a2b57', ''], 9, 1, { say_: ['', '들썩들썩! 제 이름이 왜 들썩이겠어요?', '음악이 안 들린다고요? 마음으로 들으세요, 마음으로!', '어제는 신호등이랑 췄어요. 박자를 잘 맞추더라고요', '세탁기 앞에서 배운 춤이에요. 탈수 부분이 제일 어려워요', '같이 뛰어요! 당신이 뛰면 저도 뛸게요. 폴짝!'] });
const FIB = SN_.fib = star('허풍선', ['#8a5a9f', '#33364a', 'tache', '', 'tie'], 2, 1.02, { say_: ['', '구름 봉우리 말인가? 내가 어릴 때 모래놀이하다 쌓은 걸세', '바다가 왜 짠지 아나? 내가 라면 국물을 쏟았거든', '번쩍이가 세단을 넘는다고? 나는 섬을 넘었네. 세발자전거로', '달에 가 봤냐고? 거기 내 우산을 두고 왔지. 비가 안 와서 못 찾으러 갔네', '등대 불? 내 손전등일세. 건전지 갈아 줄 때가 됐는데…', '내 말이 거짓말 같나? 내가 거짓말을 하면 콧수염이 길어지네. …이건 원래 길었네'] });
{ const at_ = id => PLACES.find(p => p.id === id), mart = shops.find(q => q.k === 'mart'), M = mart ? toW(mart, 2, mart.f * .5) : [40, 480], q = (id, dx, dz, r, t) => { const p = at_(id); return [p.x + dx, p.z + dz, r, t]; };
  LOST.L = [q('peak', 3, 3, 7, '저기요! 지하철역 입구가 이 근처라고 했는데… 산꼭대기라고요?'), q('beach', 6, -4, 12, '여기 스키장 맞죠? 눈이 참 노랗고 따뜻하네요'), q('mush', 8, 8, 14, '우산 가게를 찾는데요. 와, 여긴 우산을 땅에 심어 놨네요!'), q('farm', 14, -8, 14, '구름이 왜 땅에 내려와서 풀을 먹고 있죠? 여기 전망대 맞죠?'), q('lake', 6, 6, 14, '바다 건너 집에 가려는데, 이 바다는 참 좁네요'), q('obs', 6, 8, 12, '이 대포는 어디로 쏘는 거예요? 저 좀 집까지 쏴 주실래요?'), q('light', -8, -8, 12, '저 큰 촛불은 누구 생일이에요? 그리고 여긴 어디예요?'), q('fall', 3, 3, 9, '누가 수도를 틀어 놓고 갔어요! 관리실이 어디죠?'), q('flower', 6, 6, 14, '선풍기 매장이라고 들었는데, 선풍기가 너무 크네요')];
  DANCE.L = [[...M, 2.5, '빠밤! 장보기 전에 한 박자 쉬고 가세요!'], q('port', -8, 2, 10, '파도 소리에 맞춰서, 왼쪽! 오른쪽!'), q('park', 8, 6, 14, '회전목마보다 제가 더 잘 돌아요. 보실래요?'), q('beach', -4, 6, 12, '모래 위에서는 발바닥으로 리듬을 타야 해요!')];
  FIB.L = [q('port', 10, -4, 9, '어서 오게! 나는 허풍선. 이 바다는 내가 물뿌리개로 채웠다네'), q('spa', 5, 5, 8, '이 온천은 말이야, 내가 발을 담갔더니 따뜻해진 걸세. 아, 나는 허풍선이라네'), q('park', -9, 4, 12, '저 관람차? 내 자전거 바퀴 한 짝일세. 나는 허풍선이네'), q('farm', -10, 8, 12, '저 양들이 다 내 스웨터에서 태어났지. 허풍선일세, 반갑네')]; }
// 두리번이 든 지도 (이따금 거꾸로 돌려 본다)
const LOMAP = part(() => { cb('#fffdf5', 0, -.16, 0, .46, .32, .012); cb('#8fd0ea', 0, -.14, -.009, .42, .28, .006); cb('#8fc26a', -.03, -.09, -.015, .24, .17, .006); cb('#e8433b', .06, -.02, -.021, .05, .05, .006); }); LOMAP.position.set(0, .72, .42); LOMAP.rotation.x = .35; LOST.m.add(LOMAP);
function spotStep(n, dt, fn) {
  if (!n.on) { if (clock < n.cd) return; n.cd = clock + 1; const i = n.L.findIndex(([x, z], i) => i !== n.li && Math.hypot(x - P.pos.x, z - P.pos.z) < 115); if (i < 0) return; const [x, z, r] = n.L[i], p = V3(x, 0, z), e = Math.hypot(x - P.pos.x, z - P.pos.z); if (e < 60 && inView(p)) return; const o = starSpot(x, z, r); if (!o || inView(o) && hyp(o, P.pos) < 70) return; starSet(n, { x: o.x, y: o.y, z: o.z, yaw: Math.random() * 6.28, li: i, hey: 0 }); n.k = 0; n.say_[0] = n.L[i][3]; return; }
  const d = hyp(n, P.pos); if (d > 150) { n.away = clock; return starOff(n, 25); } if (n.stop > 0) n.stop -= dt; n.t += dt; footStep(n, null, 0, dt); if (n.m.visible) fn(n, dt, d);
  if (!n.hey && d < 7.5 && !P.veh && !P.kart && bubT <= 0 && Math.abs(n.y - P.pos.y) < 2) { n.hey = 1; n.k = 1; n.au = clock + 12; n.wave = 1.1; speak(n, n.say_[0], 4.6); } else if (n.hey && n.stop <= 0) starMut(n, n.mut, 8, 16);
}
LOST.mut = ['음… 북쪽이 위쪽이면, 위쪽은 하늘인데…', '분명히 이 길이 아까 그 길인데…', '여기가 거기고, 거기가 저기니까…']; DANCE.mut = ['원, 투, 들썩, 들썩!', '무릎! 어깨! 무릎! 어깨!', '♪ 둠칫 두둠칫 ♪']; FIB.mut = ['내가 왕년에는 말이야…', '에헴! 오늘은 고래를 한 마리만 들어 볼까', '어허, 바람이 부는군. 내가 하품을 했거든'];
const lostPose = n => { const b = n.b, f = clock % 9; if (n.wave > 0) { b[2].rotation.set(-1.25, 0, .1); return; } b[2].rotation.set(-1.25, 0, .12); b[3].rotation.set(-1.25, 0, -.12); LOMAP.rotation.z = f < 1 ? sm(0, 1, f) * Math.PI : f < 5 ? Math.PI : f < 6 ? (1 + sm(5, 6, f)) * Math.PI : 0; if (n.stop <= 0) { b[1].rotation.set(.18, Math.sin(clock * 1.1) * (f > 6 ? 1.2 : .2), 0); if (clock > (n.tn || 0)) { n.tn = clock + 5 + Math.random() * 6; n.want = Math.random() * 6.28; } } };
const dancePose = (n, dt, d) => {
  const b = n.b, T = clock * 7.6, m = Math.floor(clock / 6) % 3, s = Math.sin(T), h = Math.abs(Math.sin(T)); if (!P.ground && P.vy > 2 && d < 9 && n.hop <= 0 && !P.veh && !P.kart) { n.hop = .5; n.jp = (n.jp || 0) + 1; if (n.jp % 4 === 1 && bubT <= 0) speak(n, ['바로 그거예요! 폴짝!', '오, 박자 좀 아시네요!'][rint(2)], 2.4); } if (n.hop > 0 || n.stop > 0) return; n.m.position.y = n.y + h * .07;
  if (m === 0) { b[2].rotation.set(0, 0, -1.7 - s * .8); b[3].rotation.set(0, 0, 1.7 - s * .8); b[4].rotation.set(0, 0, -.25 * h); b[5].rotation.set(0, 0, .25 * h); b[0].rotation.set(0, 0, s * .12); }
  else if (m === 1) { b[2].rotation.set(-1.5 + s * .5, 0, .2); b[3].rotation.set(-1.5 - s * .5, 0, -.2); b[4].rotation.set(s * .5, 0, 0); b[5].rotation.set(-s * .5, 0, 0); b[0].rotation.set(0, s * .35, 0); }
  else { b[2].rotation.set(0, 0, -.7); b[3].rotation.set(0, 0, 2.6 + s * .25); b[4].rotation.set(0, 0, -.2); b[5].rotation.set(-.4 * h, 0, .15); b[0].rotation.set(0, 0, 0); n.want = undefined; n.yaw += dt * 2.6; }
  b[1].rotation.set(h * .16, 0, s * .16);
};
const fibPose = n => { const b = n.b, k = n.stop > 0 || bubN === n && bubT > 0 ? 1 : .25, s = Math.sin(clock * 2.1); if (n.wave > 0) return; b[2].rotation.set(-.4 * k, 0, -.25 - 1.2 * k - s * .25 * k); b[3].rotation.set(-.4 * k, 0, .25 + 1.2 * k + s * .25 * k); b[1].rotation.x = -.14 * k; };
// ---------------------------------------------------------------- 경적에 답한다
{ const base = horn; horn = v => { base(v); if (NAP.st === 'on' && hyp(NAP, P.pos) < 18) { NAP.au = clock + 8; speak(NAP, ['아유, 시끄러워… 5분만요…', '알람 좀 꺼 주세요… 쿨…'][rint(2)], 2.8); } else if (DANCE.on && hyp(DANCE, P.pos) < 16) DANCE.hop = .5; }; }
// 주민들도 소문을 안다
LINES.push(() => '차 뒤에 매달려 다니는 찰싹이 보셨어요? 버스비를 한 번도 안 냈대요', () => '번쩍이가 바이크로 제 차 지붕을 넘어갔어요! 세단은 조심하세요', () => '버스 지붕에서 코 고는 소리가 났어요. 쿨쿨이가 또 거기서 자나 봐요', () => '요즘 누가 자꾸 따라오는 것 같아요. 돌아보면 가로등밖에 없는데…', () => '허풍선 아저씨 말은 반만 믿으세요. 그 반의 반만요');
{ const base = updLife; updLife = dt => { base(dt); if (TTL.on) return; const keep = [QS, QC]; clStep(dt); napStep(dt); wlStep(dt); runStep(dt); spyStep(dt); spotStep(LOST, dt, lostPose); spotStep(DANCE, dt, dancePose); spotStep(FIB, dt, fibPose); [QS, QC] = keep; }; }
Object.assign(window.demo, { STARS, SN_ });
