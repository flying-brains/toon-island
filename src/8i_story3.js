// ================================================================ 메인 스토리 3막 「집으로」 (8~10장)과 결말.  대목의 모양과 진행은 8g_story.js
// 대목에 더 쓰는 것: ship UFO 안에서 하는 일, sky() UFO가 떠 있을 자리 (밤으로 바꾸고 그 대목 동안 계속 떠 있다), cars UFO가 섬의 차들을 매달고 있다
// 저장하는 값: ME.flag.sig 보낸 신호(비트), end 결말 1 남는다 2 떠난다, ep 뒷이야기를 봤다
var SHP = { x: 640, y: 320, z: -820, a: 0 }, LTS = 0;   // SHP UFO 안 (바다 위 아주 높은 곳), LTS 등대 불빛 0 평소 1 꺼짐 2 밝음 (7_places.js)
function inShip() { return !!SHP && P.pos.y > SHP.y - 3 && Math.hypot(P.pos.x - SHP.x, P.pos.z - SHP.z) < 14; }
Object.assign(WHO, { mom: ['👽', '엄마'], dad: ['👾', '아빠'], sis: ['🛸', '누나'], folk: ['🎉', '섬 주민들'] });
STP.boss = { by: { n: '연구소 소장', look: 18, x: -122, z: 474, hi: '', bye: '서른네 번째 면허 시험은 꼭 붙을 걸세!' } };
const BOARD = { x: 66, z: 324 }, JUNK = { x: -128, z: 491 }, MLOOP = { x: -120, z: 546, r: 22 }, FACE = { x: FARM[2][0], z: FARM[2][1] }, WORD = { x: 540, z: 484 }, TOPL = toW({ x: 815, z: 652, c: Math.cos(-HPI), s: Math.sin(-HPI), sx: 1 }, 0, 2.15), TOPP = { x: MT.x - 1, z: MT.z + 1.6 }, PORTP = { x: 50, z: 497 };
const plN = id => PLACES.find(p => p.id === id).n, outside = () => !here?.in && !inShip() && !P.sit;
// ---------------------------------------------------------------- 화면이 어두워진 사이에 자리를 옮긴다.  ST.fd = { t, f 할 일, h 어두운 채로 머무는 시간 }
const fdEl = document.createElement('div'); fdEl.id = 'fade'; document.body.append(fdEl);
function stFade(f, { now = 0, hold = .35 } = {}) { ST.fd = { t: now ? .5 : 0, f, h: hold }; FX.busy = Math.max(FX.busy, clock + 2 + hold); }
function fadeStep(dt) { const F = ST.fd; F.t += dt; if (F.t >= .5 && F.f) { const f = F.f; F.f = null; f(); } const k = F.t < .5 ? F.t / .5 : F.t < .5 + F.h ? 1 : 1 - (F.t - .5 - F.h) / .6; fdEl.style.opacity = clamp(k, 0, 1); if (k <= 0) ST.fd = null; }
function eyeCam(e) { camera.position.set(e[0], e[1], e[2]); camera.lookAt(e[3], e[4], e[5]); camera.updateMatrixWorld(true); const w = innerWidth, h = innerHeight; camera.setViewOffset(w, h, 0, Math.min(h * .22, 84), w, h); bot.visible = true; }   // 대화하는 동안 섬이 멈춰 있어서 한 번만 놓으면 된다
const eyeUfo = (d = 26, up = 2, dy = 2) => { const a = Math.atan2(P.pos.x - UF.x, P.pos.z - UF.z), x = UF.x + Math.sin(a) * d, z = UF.z + Math.cos(a) * d; return { eye: [x, Math.max(TY(x, z), waterY(x, z)) + up, z, UF.x, UF.y + dy, UF.z] }; };
const calm = () => { if (P.veh) exitVeh(); if (P.veh) park(P.veh); if (P.kart) leaveKart(); P.kart = false; P.fly = P.k = null; };
// ---------------------------------------------------------------- 이야기에 나오는 UFO: 차를 데려가지 않고 정한 자리에 떠 있다 (U.st 2).  U.st 3은 탈것 배달
function ufoAt(q, near) {
  if (UF) ufoEnd(); const a = Math.atan2(q.x - P.pos.x, q.z - P.pos.z), d = near ? 60 : 190; UF = EVT.ufo = { st: 2, ph: 'come', t: 0, tx: q.x, ty: q.y, tz: q.z, x: q.x + Math.sin(a) * d, y: q.y + (near ? 30 : 80), z: q.z + Math.cos(a) * d, vx: 0, vz: 0, tl: 0, bk: 0, s: 0 }; ufoG.visible = true; for (let i = 0; i < 5; i++) beep(500 + i % 2 * 260, .5, 'sine', .05, i * .34, 760 - i % 2 * 260); return UF;
}
function ufoHov(U, dt, fly) {   // ufoStep이 st 2, 3일 때 부른다.  떠났으면 참
  if (U.ph === 'leave') { U.y += (6 + U.t * 26) * dt; if (U.t > 4) { ufoEnd(); return true; } }
  else if (U.st === 3) dlvStep(U, dt);
  else { const l = fly(U.tx, U.ty, U.tz, 46); if (U.ph === 'come' && l < 3 && Math.abs(U.y - U.ty) < 4) { U.ph = 'hov'; U.t = 0; } if (U.bm && U.ph === 'hov') U.ph = 'beam'; }
  const g = U.cars ? skyCars() : ST.sc; if (g) { g.visible = !!U.cars; if (U.cars) { g.position.set(U.x, U.y, U.z); g.rotation.y = clock * .5; g.children.forEach((c, i) => { c.position.y = -8 - i % 3 * 2.6 + Math.sin(clock * 1.4 + i * 2) * .5; c.rotation.z = Math.sin(clock * 1.1 + i) * .16; }); } } return false;
}
function skyCars() {   // UFO 아래에 매달려 도는 차들 (그림뿐)
  if (ST.sc) return ST.sc; const g = ST.sc = new THREE.Group(); ['a', 'taxi', 'pick', 'mart', 'b', 'milk', 'c', 'pick2'].forEach((k, i) => { const m = LCAR[k].g.clone(), L = m.children, a = i * Math.PI / 4; L.forEach((o, j) => { o.visible = j < L.length - 1; }); m.traverse(o => { o.castShadow = false; }); m.visible = true; m.position.set(Math.sin(a) * 8.5, 0, Math.cos(a) * 8.5); m.rotation.order = 'YXZ'; m.rotation.y = a + HPI; g.add(m); }); scene.add(g); return g;
}
const ufoGone = () => { if (UF) ufoEnd(); if (ST.sc) ST.sc.visible = false; };
// ---------------------------------------------------------------- UFO 안: 둥근 거실.  처음 들어갈 때 한 번 만든다.  +z가 섬이 보이는 큰 창
function alien(c, h, o = {}) {
  const D = '#17171d', k = h / 1.5; return part(() => { const s = (v, x, y, z, a, b = a, e = a) => blob(v, x * k, y * k, z * k, a * k, b * k, e * k); s(c, 0, .42, 0, .3, .42, .26); s(c, 0, 1.08, 0, .42, .36, .38); s('#fffdf5', 0, .4, .1, .2, .28, .19); for (const e of [-1, 1]) { s(D, e * .17, 1.1, .32, .12, .17, .08); s('#fffdf5', e * .17 - .03, 1.17, .385, .035); s(c, e * .32, .5, .06, .09, .24, .09); s(c, e * .15, .06, .05, .13, .08, .18); beam(c, V3(e * .12 * k, 1.38 * k, 0), V3(e * .24 * k, 1.66 * k, 0), .035 * k); s(o.tip || '#ffd45e', e * .24, 1.68, 0, .075); }
    s('#c2476a', 0, .9, .37, .09, .035, .03); if (o.bow) for (const e of [-1, 1]) s('#ff6fb0', e * .12 + .02, 1.46, .1, .11, .08, .05); if (o.tie) { s('#e8433b', 0, .68, .25, .05, .04, .03); s('#e8433b', 0, .52, .28, .06, .13, .03); } if (o.apron) { s('#ffb35e', 0, .36, .16, .23, .22, .15); } });
}
function mkShip() {
  if (ST.ship) return ST.ship; const W = '#c9d3e6', T = '#8fe0c8', D = '#5a6480', R = 5.6, H = 3.7, S = ST.ship = { fam: {} }; SHP.a = Math.atan2(-SHP.x, -SHP.z);
  S.g = LM(SHP.x, SHP.z, SHP.a, (g, s) => {
    const all = (x0, y0, z0, x1, y1, z1) => col(x0, y0, z0, x1, y1, z1); cyl('#e6e0f2', 0, -.2, 0, 7.4, .2, 7.4, 24); cyl('#b9a8e0', 0, .005, 0, 2.6, .02, 2.6, 24); cyl('#efe9fa', 0, .012, 0, 2.1, .02, 2.1, 24); cyl(W, 0, H, 0, 7.4, .2, 7.4, 24); all(-8, -.6, -8, 8, 0, 8); all(-8, H, -8, 8, H + .6, 8);
    for (let i = 0; i < 8; i++) rotAt(0, 0, 0, i * Math.PI / 4, () => { const w = 4.72; if (i % 7 && i) { cb(W, 0, 0, R, w, H, .2); cb(T, 0, .9, R - .11, w, .14, .04); } else { cb(W, 0, 0, R, w, .75, .2); cb(W, 0, 3.05, R, w, H - 3.05, .2); cb(T, 0, .75, R - .08, w, .1, .3); for (const e of [-1, 1]) cb(D, e * w / 2, .75, R, .12, 2.3, .16); } });   // 앞쪽 세 칸은 창
    all(-3, 0, R - .1, 3, H, R + 1); all(-3, 0, -R - 1, 3, H, -R + .1); all(R - .1, 0, -3, R + 1, H, 3); all(-R - 1, 0, -3, -R + .1, H, 3); for (const x of [-1, 1]) for (const z of [-1, 1]) for (const [a, b] of [[2.4, 4.95], [3.2, 4.15], [4, 3.35], [4.8, 2.55]]) all(Math.min(x * a, x * 6.4), 0, Math.min(z * b, z * 6.4), Math.max(x * a, x * 6.4), H, Math.max(z * b, z * 6.4));
    mesh(new THREE.CylinderGeometry(1.5, 1.5, .06, 24), glow('#fff6d8'), 0, H - .03, 0);
    // 고장 난 문
    cb(D, -R + .13, 0, -.9, .1, 2.3, 1.5); cb('#e8433b', -R + .2, .95, -.9, .06, .1, 1.1); g.add(part(() => { const p = panel(['고장!', '기대지 마세요'], '#ffd45e', '#b8431a', 0, 0, 0, 1.3, .6); p.rotation.y = HPI; p.position.set(-R + .22, 1.65, -.9); }));
    // 식탁과, 천장에 붙은 국그릇
    cyl('#a87b52', -3.1, 0, -2.6, .2, .7, .3, 10); cyl('#c89a5e', -3.1, .7, -2.6, 1, .08, 1, 18); all(-4, 0, -3.5, -2.2, .78, -1.7); for (const [x, z] of [[-3.5, -2.8], [-2.7, -2.3]]) cyl('#fffdf5', x, .78, z, .24, .05, .16, 12); cyl('#ff9db0', -2.9, H - .22, -2.4, .2, .22, .32, 14); blob('#8cc46a', -2.9, H - .24, -2.4, .18, .06, .18);
    // 조종대
    cb(D, 2.9, 0, -3.1, 1.7, .9, .8, .1); cb('#33394d', 2.9, .9, -3.1, 1.5, .08, .6); all(2, 0, -3.6, 3.8, 1, -2.6); for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(.07, 8, 6), glow(['#ff6fb0', '#ffd45e', '#8fe0c8'][i % 3]), 2.3 + i * .3, 1.02, -3.1);
    // 가족사진과 다섯 번째 조각을 걸어 둔 벽
    cb('#8a5a3a', R - .16, 1.3, 1.1, .08, 1, 1.3); cb('#bfe3f5', R - .21, 1.38, 1.1, .04, .84, 1.14); for (const [z, y, r, c] of [[.75, 1.68, .15, '#7fd68a'], [1.02, 1.74, .16, '#5fbf9f'], [1.3, 1.62, .13, '#b6e26c'], [1.5, 1.52, .1, '#ff7a3c']]) blob(c, R - .22, y, z, .03, r, r);
    S.star = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(starP(.3).map(p => new THREE.Vector2(...p))), { depth: .1, bevelEnabled: false }).translate(0, 0, -.05), glow('#ffe066'), R - .3, 1.55, -1.1); S.star.rotation.y = HPI; cb('#8a5a3a', R - .15, 1.15, -1.1, .08, .06, .7);
    for (const [k, x, z, c, h, o] of [['mom', -1.15, 1.9, '#7fd68a', 1.5, { apron: 1 }], ['dad', .25, 2.35, '#5fbf9f', 1.62, { tie: 1, tip: '#ff6fb0' }], ['sis', 1.6, 1.75, '#b6e26c', 1.25, { bow: 1 }]]) { const m = S.fam[k] = alien(c, h, o); m.position.set(x, 0, z); m.rotation.y = Math.PI; g.add(m); all(x - .3, 0, z - .3, x + .3, 1.4, z + .3); }
    let t = 0; anims.push(dt => { t += dt; S.star.visible = memN() < 5; let i = 0; for (const k in S.fam) { const m = S.fam[k]; m.position.y = Math.abs(Math.sin(t * 2.6 + i++ * 1.3)) * .06; m.rotation.y = Math.PI + Math.sin(t * .9 + i) * .1; } });
  }, { y: SHP.y }); S.g.traverse(o => { o.castShadow = o.receiveShadow = false; }); return S;
}
const shipP = (x, z, y = 0) => { mkShip(); const s = { x: SHP.x, z: SHP.z, c: Math.cos(SHP.a), s: Math.sin(SHP.a), sx: 1 }, w = toW(s, x, z); return { x: w[0], z: w[1], y: SHP.y + y }; }, FAMP = () => shipP(.15, 1.9, 1);
function shipIn() { mkShip(); calm(); ufoGone(); const p = shipP(.1, -1.7); if (!inShip()) ST.zm = cam.zoom; go(p.x, p.z, SHP.a, SHP.y); cam.zoom = 4; }
function shipOut(x, z, yaw, f) { stFade(() => { calm(); if (ST.zm) cam.zoom = ST.zm; go(x, z, yaw); f?.(); }); }
const shipOn = () => { if (!inShip()) stFade(shipIn, { now: 1 }); };
// ---------------------------------------------------------------- 8장: 종이 자동차로 변장하고 빛기둥 속으로
const cartonM = () => { const C = '#d0a066', R = '#e8433b'; for (const s of [-1, 1]) { cb(C, s * .4, .2, 0, .05, .34, 1.3); cb(R, s * .43, .34, 0, .02, .07, 1.3); for (const z of [-.4, .42]) { cyl('#2b2e3d', s * .45, .2, z, .15, .05, .15, 14, 'x'); cyl('#fffdf5', s * .48, .2, z, .06, .03, .06, 10, 'x'); } } cb(C, 0, .2, .63, .8, .34, .05); cb(C, 0, .2, -.63, .8, .34, .05); cb(C, 0, .52, .48, .8, .04, .32); cb(C, 0, .52, -.5, .8, .04, .28); for (const s of [-1, 1]) cb('#ffd45e', s * .25, .36, .67, .16, .12, .04); cb('#fffdf5', 0, .27, .67, .22, .08, .03); };
PROPS.carton = () => { cartonM(); };
function boxOn(on) { if (on && !ST.box) { const m0 = matSet; matSet = 'w'; ST.box = part(cartonM); matSet = m0; bot.add(ST.box); } if (ST.box) ST.box.visible = !!on; }
function boardChk(m) {
  if (ST.u > 3) return ST.u === 5; const s = stepOf(m); if (hyp(P.pos, BOARD) > 60) { if (UF?.st === 2 && ST.u < 2) { leaveU(UF); ST.u = 0; } if (ST.u < 2) return false; } if (night < .5) { if (todGo === null) skipTo(21.4); return false; } EVT.at.ufo = Math.max(EVT.at.ufo, clock + 40);
  if (!ST.u || !UF || UF.st !== 2) { if (P.kart || P.veh) { if (!ST.h) { ST.h = 1; jsay('🚶 탈것에서 내려서 기다려 보세요', 3); } return false; } let q = null; gather(P.pos, 18); const keep = [QS, QC]; for (let i = 0; i < 12 && !q; i++) { const a = fanYaw(cam.yaw + Math.PI, i), x = P.pos.x + Math.sin(a) * 12, z = P.pos.z + Math.cos(a) * 12; [QS, QC] = keep; if (roadGap(x, z) > 3 && clearAt(x, z, ground(x, z), 1, 2)) q = { x, z }; } q ??= BOARD; ufoAt({ x: q.x, z: q.z, y: TY(q.x, q.z) + UH }); ST.u = 1; const a = Math.atan2(UF.x - P.pos.x, UF.z - P.pos.z); cam.yaw = a + Math.PI; cam.pitch = -.06; jsay('🛸 하늘에서 불빛이 내려와요!', 3); return false; }
  if (ST.u === 1 && UF.ph === 'hov' && !DL) { ST.u = 2; const a = Math.atan2(UF.x - P.pos.x, UF.z - P.pos.z); stTalk([['ufo', '“▲◇, ☆? ◎▽…”'], ['me', '왔다! 침착하게… 나는 자동차다. 나는 아주 평범한 자동차다.'], ['me', '빵! 빵빵!'], ['ufo', '“……◎◎!! ☆☆☆!!”'], ['sys', '「몹시 기뻐하고 있습니다. 자동차가 대답한 것은 처음이라고 합니다.」']], () => { ST.u = 3; if (UF) UF.bm = 1; s.go = '빛기둥 아래로 걸어 들어가기'; JB.nT = 0; jsay('✨ 빛기둥 아래로 걸어 들어가 보세요', 4); }, { eye: [P.pos.x - Math.sin(a + .4) * 8, P.pos.y + 1.2, P.pos.z - Math.cos(a + .4) * 8, lerp(P.pos.x, UF.x, .6), P.pos.y + 7.4, lerp(P.pos.z, UF.z, .6)] }); }
  if (ST.u === 3 && UF.ph === 'beam' && !ST.fd && !P.veh && Math.hypot(P.pos.x - UF.x, P.pos.z - UF.z) < 3 && P.pos.y > TY(P.pos.x, P.pos.z) + 2.6) { ST.u = 4; stFade(() => { shipIn(); ST.u = 5; }); } return false;
}
// ---------------------------------------------------------------- 9장: 하늘에서 읽을 수 있는 신호 다섯 가지 중 세 가지
const SIG = [
  { i: '🌾', n: '밭에 얼굴 그리기', s: () => see(FACE.x, FACE.z, '트랙터로 밭에 내 얼굴 그리기', { veh: 'tractor', n: plN('farm') }), L: [['me', '완성! 나랑 똑같이 생겼어.'], ['sys', '「이 섬 최초의 진짜 크롭서클입니다. 지난 서른 개는 천문대 박사가 직접 만들었습니다.」']], r: '밭에 우리 막내 얼굴이 납작하게 깔려 있어요!' },
  { i: '🎳', n: '볼링장 전광판 켜기', s: () => { const p = PLACES.find(p => p.id === 'bowl'); return see(p.x, p.z, '차를 굴려 스트라이크나 스페어 치기', { n: p.n }); }, L: [['me', '와장창! 전부 넘어졌다!'], ['sys', '「전광판이 하늘에서도 잘 보입니다. 내용은 “전멸!!”입니다.」'], ['me', '…다른 말은 없었어?']], r: '번쩍이는 글씨로 “전멸!!”이라고 적혀 있네!' },
  { i: '🗼', n: '등대 불빛으로 신호 보내기', l: '등대 불빛으로 신호 보내기', at: () => ({ x: TOPL[0], z: TOPL[1], y: TY(815, 652) + 23 }), s: () => see(TOPL[0], TOPL[1], '등대 꼭대기에서 불빛 신호 보내기', { n: plN('light'), y: TY(815, 652) + 22 }), L: [['me', '깜빡, 깜빡, 길게 한 번! “안녕”이라는 뜻이야.'], ['sys', '「외계인은 그 신호를 모릅니다.」'], ['me', '…그걸 왜 이제 말해?']], r: '등대가 눈이 아프도록 깜빡여요. 오지 말라는 뜻일까요?' },
  { i: '♻️', n: '고철로 글자 만들기', s: () => { const [x, z] = toW(FUN.yard, -8.5, -6); return see(x, z, '압축기로 차를 고철 덩어리로 만들기', { n: plN('yard') }); }, L: [['me', '고철 덩어리로 “안녕”을 썼어. 반듯하고 예쁘지?'], ['sys', '「재료가 재료인지라… 아무 말도 하지 않겠습니다.」']], r: '세상에, 자동차님들을 네모나게 눌러서 글씨를 썼어! 협박 편지야!' },
  { i: '🎆', n: '봉우리에서 불꽃 쏘기', l: '불꽃 설치하기', at: () => ({ ...TOPP, y: TY(MT.x, MT.z) + 1.2 }), s: () => see(TOPP.x, TOPP.z, '구름 봉우리 정상에 불꽃 설치하기', { n: plN('peak'), o: 'rocket', oy: TY(MT.x, MT.z) + .35 }), L: [['me', '하늘에서 제일 가까운 불꽃놀이야. 엄마도 봤을까?'], ['sys', '「확실히 봤습니다. 창문에 하나 맞았습니다.」']], r: '산꼭대기에서 우리 창문에 대포를 쐈어요!' },
];
const sigN = () => SIG.reduce((n, _, i) => n + ((ME.flag.sig | 0) >> i & 1), 0), sigHas = i => !!((ME.flag.sig | 0) >> i & 1), sigBeat = () => ST.on && !!stBeat()?.sig, sigPos = i => { const s = SIG[i].s(); return { x: s.x, z: s.z }; };
function sigTo(i, m = stJob()) { if (!m) return; ST.sg = i; JB.use.delete(m.id); m.steps[0] = SIG[i].s(); JB.nT = 0; if (NAV?.job === m.id) navTo(m); const a = SIG[i].at?.(); ST.it.pos.y = -999; if (a && !sigHas(i)) ST.it.pos.set(a.x, a.y, a.z); }
function sigDone(i) {
  if (sigHas(i)) return; ME.flag.sig = (ME.flag.sig | 0) | 1 << i; ST.sw = null; ST.it.pos.y = -999; saveMe(); note('st:sig'); [659, 784, 988].forEach((f, j) => beep(f, .16, 'triangle', .08, j * .1)); const n = sigN(), y = i ? TY(WORD.x, WORD.z) : TY(FACE.x, FACE.z), o = i === 0 ? { eye: [FACE.x, y + 38, FACE.z + 24, FACE.x, y, FACE.z - 1] } : i === 3 ? { eye: [WORD.x, y + 19, WORD.z + 15, WORD.x, y, WORD.z] } : i === 4 ? { eye: [TOPP.x, TY(MT.x, MT.z) + 5, TOPP.z + 8, TOPP.x, TY(MT.x, MT.z) + 9, TOPP.z - 30] } : {};
  sceneryStep(); stTalk(SIG[i].L, () => { if (n < 3) { const m = stJob(); if (m) sigTo(sigNear(), m); jsay(`📨 신호 ${n}/3 · 다음 신호를 골라 보세요 (임무 창)`, 4); } else ST.sd = 1; }, o);
}
const sigNear = () => { let b = 0, e = 1e9; SIG.forEach((_, i) => { if (sigHas(i)) return; const d = hyp(sigPos(i), P.pos); if (d < e) { e = d; b = i; } }); return b; };
function sigStart() { ST.sw = null; ST.sd = 0; ST.sg = sigNear(); ST.it ??= (() => { const t = { pos: V3(0, -999, 0), label: () => SIG[ST.sg]?.l || '', act: () => { const i = ST.sg; if (ST.sw || !sigBeat()) return; ST.sw = { i, t: 0 }; if (night < .5) skipTo(21.4); jsay(i === 2 ? '🗼 불빛을 준비하고 있어요…' : '🎆 불꽃을 준비하고 있어요…', 2.4); beep(520, .1, 'triangle', .07, 0, 700); }, r: 2.4, tall: 1.7, pri: .4, id: '신호' }; worldItems.push(t); return t; })(); }
function sigChk(m, dt) {
  if (sigN() >= 3) return !DL; const a = ST.sg; if (ST.sw) {
    const w = ST.sw; if (todGo !== null || night < .5) return false; w.t += dt; if (w.i === 2) { const t = w.t - .4, on = t > 0 && t < .4 || t > .9 && t < 1.3 || t > 1.8 && t < 3.2; if (LTS !== (on ? 2 : 1)) { LTS = on ? 2 : 1; if (on) beep(880, t > 1.8 ? 1.2 : .3, 'sine', .05); } if (w.t > 4) { LTS = 0; sigDone(2); } }
    else { if (!w.f) { w.f = 1; fwOn({ x: TOPP.x, y: TY(MT.x, MT.z), z: TOPP.z - 32 }, 5); cam.yaw = 0; cam.pitch = -.22; } if (w.t > 5.4) sigDone(4); } return false; }
  if (ST.it.pos.y < -900 && SIG[a]?.at && !sigHas(a)) { const q = SIG[a].at(); ST.it.pos.set(q.x, q.y, q.z); }
  if ((ST.st = (ST.st || 0) - dt) < 0) { ST.st = .5; if (hyp(sigPos(a), P.pos) > 70) SIG.forEach((_, i) => { if (i !== a && ST.sg === a && !sigHas(i) && hyp(sigPos(i), P.pos) < 60) { sigTo(i, m); jsay(`📨 ${SIG[i].i} ${goText(m)}`, 3); } }); } if (!sigHas(0)) faceStep(); return false;
}
onNote.push(k => { if (!sigBeat()) return; const i = k === 'win:bowl' ? 1 : k === 'win:scrap' ? 3 : -1; if (i >= 0 && !sigHas(i)) ST.sq = { i, t: 1.8 }; });
function sigRows() { return sigBeat() ? `<div class="hd2">하늘에 보낼 신호 ${sigN()}/3 · 마음에 드는 세 가지</div>` + SIG.map((q, i) => rowH(q.i, q.n, `${q.s().n} · ${sigHas(i) ? '보냈어요' : distT(sigPos(i))}`, sigHas(i) ? '<span class="nw">✅</span>' : ST.sg === i ? '<span class="nw">안내 중</span>' : `<button data-sg="${i}" class="go">안내</button>`)).join('') : ''; }
el_('bag').addEventListener('click', e => { const b = e.target.closest('[data-sg]'); if (!b) return; e.stopImmediatePropagation(); const m = stJob(); if (m && !ST.sw) { sigTo(+b.dataset.sg, m); JB.free = 0; navTo(m); closeBag(); jsay(`🧭 ${goText(m)}`, 2.4); } }, true);
// 밭의 얼굴: 점선을 따라 트랙터로 지나가면 노랗게 눕는다
const FPT = (() => { const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.abs(c) ** 3 + Math.abs(s) ** 3, -1 / 3); L.push([c * k * 15, s * k * 11.5 + 2]); } for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; L.push([e * 6 + Math.cos(a) * 1.9, -1.2 + Math.sin(a) * 1.9]); } for (let i = 0; i < 10; i++) { const u = i / 4.5 - 1; L.push([u * 7, 9.2 - u * u * 3]); } for (let i = 1; i < 5; i++) L.push([0, -9.5 - i * 1.7]); for (const [x, z] of [[-1.5, -17.6], [1.5, -17.6]]) L.push([x, z]); return L.map(([x, z]) => ({ x: FACE.x + x, z: FACE.z + z, on: false })); })();
function faceIM() { if (ST.fm) return ST.fm; const im = ST.fm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .5, 1), basic({ color: '#ffffff' }), FPT.length); im.frustumCulled = false; scene.add(im); faceDraw(); return im; }
function faceDraw() { const im = ST.fm; if (!im) return; FPT.forEach((p, i) => { setP(im, i, p.x, TY(p.x, p.z) + (p.on ? -.02 : -.1), p.z, p.on ? 2.3 : .75, 1); im.setColorAt(i, _c.set(p.on ? '#f7cf3a' : '#fffdf0')); }); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; }
function faceStep() { const v = P.veh; if (v?.type !== 'tractor' || hyp(P.pos, FACE) > 40) return; faceIM(); let c = 0; for (const p of FPT) { if (p.on) continue; const d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z); if (d < 2.7) { p.on = true; c++; } } const n = FPT.filter(p => p.on).length / FPT.length; if (!ST.fh) { ST.fh = 1; jsay('🚜 하얀 점을 따라 달리면 얼굴이 그려져요', 4); } if (!c) return; faceDraw(); beep(520 + n * 500, .06, 'triangle', .05); const q = Math.floor(n * 4); if (q > (ST.fq | 0) && n < .86) { ST.fq = q; jsay(`🌾 얼굴 ${q * 25}% 완성`, 1.8); } if (n >= .86) { for (const p of FPT) p.on = true; faceDraw(); sigDone(0); } }
// 고철로 쓴 글자
const WORDP = ['.###...#...#.....#.', '#...#..#...#...###.', '#...#..##..#.....#.', '#...#..#...#...###.', '.###...#...####..#.', '.......#...........', '.#...........####..', '.#..........#....#.', '.######......####..'];
function wordIM() { if (ST.wm) return ST.wm; const L = []; WORDP.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') L.push([WORD.x + (i - 9) * 1.15, WORD.z + (j - 4) * 1.15]); })); const im = ST.wm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.05, .95, 1.05), toon('', 'w'), L.length); { const n = im.geometry.attributes.position.count; im.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); } im.frustumCulled = false; L.forEach(([x, z], i) => { setP(im, i, x, TY(x, z) + .4, z, 1, 1); im.setColorAt(i, _c.set(['#e8433b', '#ffcf4d', '#4d86c4', '#6fd08c', '#fffdf5', '#ff9a3c'][i * 7 % 6])); }); scene.add(im); return im; }
function sceneryStep() { const f = hyp(P.pos, FACE) < 260, w = hyp(P.pos, WORD) < 240, a = f && (sigHas(0) || sigBeat() && ST.sg === 0); if (a && sigHas(0) && !FPT[0].on) { for (const p of FPT) p.on = true; faceDraw(); } if (a) faceIM().visible = true; else if (ST.fm) ST.fm.visible = false; if (w && sigHas(3)) wordIM().visible = true; else if (ST.wm) ST.wm.visible = false; }
// 불꽃놀이 (7a_sites.js 놀이공원의 불꽃과 같은 모양)
const FWK = { L: null, q: null, t: 0, nx: 0, i: 0 };
function fwOn(q, t) { FWK.L ??= ['#ff6b8a', '#ffd45e', '#7fe0ff'].map(c => { const g0 = G; G = scene; const m = swarm(44, basic({ color: c }, false)); G = g0; m.visible = false; return { m, t: 9, x: 0, y: 0, z: 0 }; }); FWK.q = q; FWK.t = t; FWK.nx = 0; }
function fwStep(dt) {
  if (!FWK.L) return; if (FWK.t > 0 && (FWK.t -= dt, FWK.nx -= dt) < 0) { const f = FWK.L[FWK.i++ % 3], q = FWK.q; Object.assign(f, { t: 0, x: q.x + (Math.random() - .5) * 40, y0: q.y, y: 22 + Math.random() * 14, z: q.z + (Math.random() - .5) * 20 }); FWK.nx = .95; beep(300, .5, 'sine', .035, 0, 900); noise(.6, 260, .2, 'lowpass', .55); }
  for (const f of FWK.L) { if (f.t > 2.6) { f.m.visible = false; continue; } f.t += dt; f.m.visible = true; const u = f.t - .55; for (let k = 0; k < 44; k++) { if (u < 0) { setP(f.m, k, f.x, f.y0 + f.y * (f.t / .55) - k * .12, f.z, k < 6 ? .22 : .001); continue; } const y = 1 - 2 * (k + .5) / 44, r = Math.sqrt(1 - y * y), a = k * 2.4, d = 11 * (1 - Math.exp(-u * 2.4)); setP(f.m, k, f.x + Math.cos(a) * r * d, f.y0 + f.y + y * d - u * u * 1.6, f.z + Math.sin(a) * r * d, Math.max(.001, .42 * (1 - u / 2.05))); } f.m.instanceMatrix.needsUpdate = true; }
}
PROPS.rocket = () => { cb('#8a5a3a', 0, 0, 0, .9, .3, .6); for (const [x, c] of [[-.26, '#ff6b8a'], [0, '#ffd45e'], [.26, '#7fe0ff']]) { cyl(c, x, .3, 0, .1, .6, .1, 10); cyl('#fffdf5', x, .9, 0, .01, .2, .13, 10); } };
function readChk(m, dt) {   // 가족이 신호를 읽는다
  if (ST.u === 3) return !UF; if (!outside() || P.veh?.S.air) { if (!ST.h) { ST.h = 1; jsay('🛸 바깥 땅에서 하늘을 지켜보세요', 3.4); } if (!UF) ST.u = 0; return false; } if (night < .5) { if (todGo === null) skipTo(21.4); return false; }
  if (!ST.u || !UF) { const a = cam.yaw + Math.PI, x = P.pos.x + Math.sin(a) * 42, z = P.pos.z + Math.cos(a) * 42; ufoAt({ x, z, y: Math.max(P.pos.y, hovY(x, z)) + 20 }); ST.u = 1; jsay('🛸 UFO가 신호를 보러 왔어요!', 3); return false; }
  if (ST.u === 1 && UF.ph === 'hov' && !DL) { ST.u = 2; const w = ['mom', 'dad', 'sis'], L = SIG.filter((_, i) => sigHas(i)).slice(0, 3).map((q, i) => [w[i], `“${q.r}”`]); stTalk([['me', '왔다! 내 편지를 읽고 있어!'], ...L, ['dad', '“막내가 위험해! 내일이 다 뭐야, 오늘 밤에 당장 차들을 전부 데려오자!”'], ['me', '…반대로 전해졌잖아!'], ['sys', '「신호 세 개, 모두 정확히 전달되었습니다. 뜻만 빼고요.」']], () => { ST.u = 3; if (UF) leaveU(UF); }, eyeUfo(24)); } return false;
}
// ---------------------------------------------------------------- 10장: 날뛰는 메카를 자석 헬리콥터로 멈춘다
const mechV = () => vehs.find(v => v.type === 'mech');
function stJunk() { if (ST.jk) return ST.jk; const m0 = matSet, l = limbo(110); matSet = 'w'; const v = addVeh('car', mkCar('mini', '#b9a27a', 0), l.x, l.y, l.z, 0, { S: { ...CARS.mini, n: '소장의 고물차' }, kind: 'mini', c: '#b9a27a' }); matSet = m0; v.story = 1; return ST.jk = v; }
function junkHome() { const v = stJunk(); if (v === P.veh) exitVeh(); if (heliV.mg.o === v) heliV.mg.o = null; v.held = false; v.home = { x: JUNK.x, z: JUNK.z, y: TY(JUNK.x, JUNK.z), yaw: .4 }; homeVeh(v); }
function mechOut() {   // 메카가 연구소를 뛰쳐나와 풀밭을 돈다
  const v = mechV(); if (v === P.veh) exitVeh(); if (v.arm.o) mechFree(v); if (!ST.mh) { ST.mh = { ...v.home }; const act = v.item.act, lab = v.item.label; v.item.act = () => v.auto ? jsay('⚠️ 메카가 날뛰고 있어서 탈 수 없어요', 2.6) : act(); v.item.label = () => v.auto ? '날뛰는 메카' : lab(); } const x = MLOOP.x, z = MLOOP.z + MLOOP.r; v.home = { x, z, y: TY(x, z), yaw: HPI }; homeVeh(v); v.home = ST.mh; v.auto = { a: 0, s: 7 };
}
function mechIn() { const v = mechV(); if (!ST.mh || !v.auto) return; v.auto = null; homeVeh(v); }   // 이야기가 다른 곳으로 갔으면 연구소로 돌려놓는다
function autoMech(v, dt) {   // mechStep이 v.auto일 때 부른다
  const A = v.auto; A.w = (A.w || 0) + dt; const go_ = A.w % 14 < 7; A.a += go_ ? dt * 2.3 / MLOOP.r : 0; const x = MLOOP.x + Math.sin(A.a) * MLOOP.r, z = MLOOP.z + Math.cos(A.a) * MLOOP.r; v.v = go_ ? 2.3 : 0; v.idle = 0; v.pos.set(x, TY(x, z), z); v.yaw = A.a + HPI; v.out = false; vsync(v); pose(v);
  if ((A.s -= dt) < 0) { A.s = 14; if (hyp(v.pos, P.pos) < 130 && msgT <= 0) jsay('🦾 “' + ['목표 발견! …달이었습니다.', '반짝이는 것을 붙잡습니다. 손이 안 닿습니다.', '잠시 멈추고 별을 세겠습니다. 하나, 둘…', '경로를 이탈했습니다. 원래 없었습니다.'][A.n = ((A.n ?? -1) + 1) % 4] + '”', 3); }
}
function mechChk(m, dt) {
  const v = mechV(), j = stJunk(), s = stepOf(m), M = heliV.mg; if (ST.hit) { m.left = null; return (ST.t += dt) > 2; } if (!v.auto) return false; if (heliV === P.veh && broke(heliV)) { fail(m, '헬리콥터가 망가졌어요'); return false; } if (!ST.u) { ST.u = 1; m.left = 300; JB.nT = 0; }
  const k = P.veh !== heliV ? 0 : M.o ? 2 : 1, g = ['자석 헬리콥터에 타기', '자석으로 고물차 집기', '메카 머리 위에서 차 떨어뜨리기'][k], q = [heliV.pos, j.held ? heliV.pos : j.pos, v.pos][k]; s.x = q.x; s.y = q.y + (k === 2 ? 3 : 0); s.z = q.z; if (s.go !== g) { s.go = g; s.n = ['헬리콥터', '고물차', '날뛰는 메카'][k]; JB.nT = 0; }
  if (!j.held && !j.thr && (j.sink || j.flat > .4 || j.away || hyp(j.pos, JUNK) > 160)) junkHome(); if (heliV !== P.veh && (broke(heliV) || heliV.away || hyp(heliV.pos, MLOOP) > 260)) homeVeh(heliV);
  for (const L of [vehs, LOOSE]) for (const o of L) if (o !== v && o.thr && !o.held && Math.hypot(o.pos.x - v.pos.x, o.pos.z - v.pos.z) < 5 && o.pos.y > v.pos.y + .6 && o.pos.y < v.pos.y + 6) { boom(.9, v.pos.x, v.pos.y + 3, v.pos.z, false, null); sparks(18, v.pos.x, v.pos.y + 3.2, v.pos.z, 0, 0); if (o.k) { o.k.x += Math.sin(v.yaw + HPI) * 5; o.k.z += Math.cos(v.yaw + HPI) * 5; } v.auto = null; v.v = 0; v.out = true; ST.hit = 1; ST.t = 0; m.left = null; jsay('💥 명중! 메카가 멈췄어요!', 3); [330, 247, 196, 131].forEach((f, i) => beep(f, .3, 'sawtooth', .06, .2 + i * .22, f * .7)); note('st:mech'); break; } return false;
}
// 인간 대포로 UFO까지
const CDIR = [Math.sin(FUN.can.a), Math.cos(FUN.can.a)], CANQ = () => ({ x: FUN.can.x + CDIR[0] * 76, z: FUN.can.z + CDIR[1] * 76, y: FUN.can.y + 47 }), HARQ = () => ({ x: 24, z: 548, y: 30 });
function canChk(m) {
  if (ST.u === 5) return true; if (P.sit !== CSIT) ST.cs = 0; else if (!ST.cs) { ST.cs = 1; cam.pitch = -.3; CN.yaw = FUN.can.a + .16; } { const s = stepOf(m), q = P.sit === CSIT && UF?.sky ? { x: UF.x, y: UF.y, z: UF.z } : itemAt('대포'); s.x = q.x; s.y = q.y - .4; s.z = q.z; } const fly = P.sit === CSIT && CN.ph > 0; if (fly && UF?.st === 2 && UF.ph !== 'leave') { ST.cf = 1; const r = 8 + Math.min(6, (ST.cm | 0) * 2); if (Math.hypot(P.pos.x - UF.x, P.pos.y - UF.y, P.pos.z - UF.z) < r) { ST.cf = 0; ST.u = 4; note('win:board'); beep(300, .5, 'sine', .1, 0, 1400); noise(.4, 900, .3); cnOff(); stFade(() => { shipIn(); ST.u = 5; }, { now: 1 }); return false; } }
  if (!P.sit && ST.cf && ST.u !== 4) { ST.cf = 0; ST.cm = (ST.cm | 0) + 1; jsay('💫 아깝다! 점선 끝이 UFO에 닿게 조준해 보세요', 4); } return false;
}
// ---------------------------------------------------------------- 결말
const HUTD = () => toW(hutQ, 1.6, 5.2);
function endChk(dt) {
  const a = UF ? Math.atan2(UF.x - P.pos.x, UF.z - P.pos.z) : 0, up = { cam: [a + Math.PI, -.2, 6] };
  if (!ST.u) { if (ST.fd) return false; ST.u = 1; if (ME.flag.end !== 2) { stTalk([['mom', '“그래. 좋은 이웃이 이렇게 많구나.”'], ['dad', '“그럼 별빛택배 배달 구역을 이 섬까지 넓히자!”'], ['sis', '“막내야, 그 하얀 트럭한테 안부 좀 전해 줘.”'], ['me', '자주 놀러 오세요. 다음에는 차 말고 저한테 물어보시고요!'], ['folk', '“잔치다! 외계인 이웃이 생겼다!”']], () => { ST.u = 2; ST.t = 0; const q = { x: 34, z: 540, y: TY(50, 497) }; fwOn(q, 7); cam.yaw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z) + Math.PI; cam.pitch = -.27; if (HS.g.on) HS.g.hop = .5; }, up); }
    else stTalk([['fisher', '밥은 꼭 챙겨 먹게. 충전도 잊지 말고.'], ['me', '다녀올게요. 자전거는 잘 부탁드려요.'], ['mom', '“막내야, 문에 기대지 말고 타렴!”'], ['me', '네, 네!']], () => { ST.u = 10; stFade(() => { ufoGone(); chapCard('그리고', '다음 날 아침'); tod = 8; todGo = null; calm(); const [x, z] = HUTD(), g = ground(x, z); go(x, z, hutQ.a + Math.PI - .25); ST.dp = g + 9; ST.u = 11; ST.t = 0; }, { hold: 2.6 }); }, up); return false; }
  if (ST.u === 2) return (ST.t += dt) > 8; if (ST.u === 11) { if (ST.dp || !P.ground) return false; ST.u = 12; noise(.3, 240, .3); const [x, z] = HUTD(); stTalk([['me', '아야야… 착지는 아직 연습이 필요해.'], ['sys', '「배달 완료. 받는 곳: 카툰 아일랜드. 내용물: 막내.」'], ['fisher', '자, 자네?! 간 지 하루도 안 됐는데?'], ['me', '휴가 받았어요!'], ['fisher', '허허, 며칠이나?'], ['me', '음… 백 년쯤이요. 삐빅!']], () => { ST.u = 13; }, { at: { x: x + 2, z } }); } return ST.u === 13;
}
function storyEnd() { chapCard('별에서 온 배달부 · 끝', ME.flag.end === 2 ? '휴가 받았어요!' : '여기가 제 집이에요'); jsay('🛸 이제 탈것을 부르면 가족이 UFO로 배달해 줘요!', 7); note('st:end'); saveMe(); }
const storyOver = () => (ME.flag.stc | 0) >= STORY.length;
function endRows() { const n = got, N = stars.length; return rowH('🎬', '이야기를 모두 마쳤어요', ME.flag.end === 2 ? '결말: 떠났다가 다음 날 돌아왔어요 · 휴가 받았어요!' : '결말: 섬에 남았어요 · 여기가 제 집이에요', '') + rowH('🛸', 'UFO 배송', '탈것을 부르면 하늘에서 내려 줘요', '') + rowH('🌌', ME.flag.ep ? '뒷이야기 · 다이아몬드 스물네 개' : `뒷이야기 · 숨겨진 다이아몬드 ${n}/${N}`, ME.flag.ep ? '섬에 숨겨진 다이아몬드는 가족이 나를 위해 놓아둔 길잡이 등불이었다.' : n < N ? '숨겨진 다이아몬드를 모두 모으면 이어져요' : '밤에 바깥에서 하늘을 올려다보세요', ''); }
function epiGo() {   // 숨겨진 다이아몬드 24개를 모두 모은 뒤의 짧은 이야기
  ME.flag.ep = 1; saveMe(); showStars(true); cam.yaw = Math.PI; stTalk([['me', '어? 로봇자리가 저렇게 밝았나?'], ['prof', '“이보게! 로봇자리 둘레에 다이아몬드 같은 빛이 스물네 개나 켜졌네! 이번에는 화장실에 안 가길 잘했어!”'], ['sys', '「숨겨진 다이아몬드 스물네 개, 모두 회수 완료. 보낸 사람을 확인합니다.」'], ['mom', '“그건 다이아몬드로 만든 길잡이 등불이란다. 네가 길을 잃었을까 봐, 밤마다 하나씩 섬에 놓아두었지.”'], ['me', '…그래서 어딜 가도 다이아몬드가 있었구나.'], ['dad', '“전부 찾았으니 이제 길 잃을 일은 없겠네!”'], ['sis', '“그래도 문에는 기대지 마.”'], ['me', '배달 완료. 삐빅!']], () => { showStars(false); earn(100000, 'story'); chapCard('뒷이야기', '다이아몬드 스물네 개'); note('st:ep'); saveMe(); }, { cam: [Math.PI, -.62, 5] });
}
// ---------------------------------------------------------------- UFO 배송: 이야기를 마치면 부른 탈것이 하늘에서 내려온다
function ufoPost(v, q, yaw, n) {   // callVeh가 자리를 정한 뒤에 부른다.  배달하면 참
  if (!storyOver() || UF || EVT.ufo) return false; const rs = v.rs, at0 = EVT.at.ufo; homeVeh(v); v.rs = rs || 0; grabV(v); UF = EVT.ufo = { st: 3, ph: 'come', t: 0, dv: v, q: { x: q.x, y: q.y, z: q.z }, yaw, n, at0, x: q.x, y: q.y + 80, z: q.z, vx: 0, vz: 0, tl: 0, bk: 0, s: 0 }; v.pos.set(q.x, q.y + 70, q.z); v.yaw = yaw; carryV(v); ufoG.visible = true; for (let i = 0; i < 3; i++) beep(520 + i * 130, .3, 'sine', .05, i * .14, 700 + i * 130); jsay('🛸 별빛택배예요! 머리 위를 조심하세요', 2.6); return true;
}
function dlvStep(U, dt) {
  const v = U.dv, ty = U.q.y + UH; if (!v) return; if (U.ph === 'come') { U.y = lerp(U.y, ty, 1 - Math.exp(-dt * 3.4)); if (U.y - ty < .8) { U.ph = 'fly'; U.t = 0; } }
  const k = U.ph === 'fly' ? sm(0, 1.7, U.t) : 0; v.pos.set(U.x, lerp(U.y - UD - v.S.h, U.q.y, k), U.z); v.yaw = U.yaw + (1 - k) * 2.4; v.pitch = Math.sin(clock * 1.7) * .1 * (1 - k); v.roll = Math.sin(clock * 1.3) * .1 * (1 - k); carryV(v); if (U.ph === 'fly' && U.t > 1.75) dlvDrop(U);
}
function dlvDrop(U) { const v = U.dv; if (!v) return; U.dv = null; v.held = false; v.space.cols = v.cols; v.pos.set(U.q.x, U.q.y, U.q.z); v.yaw = U.yaw; v.pitch = v.roll = 0; v.out = true; v.jam = 0; vsync(v); pose(v); EVT.at.ufo = Math.max(U.at0 || 0, clock + 60); [330, 440, 660].forEach((f, i) => beep(f, .1, 'triangle', .08, i * .07)); jsay(`📦 배달 완료! ${U.n}`, 2.6); leaveU(U); }
// ---------------------------------------------------------------- 이야기
STORY.push(
  { n: '빛기둥 속으로', act: 3, won: 70000, re: '종이 자동차로 변장하고 UFO에 올라탔다. 가족은 자동차가 이 섬의 주인이고, 로봇은 자동차가 기르는 애완동물이라고 믿고 있었다. 내 말은 전부 거꾸로 통역되었다.', b: [
    { who: 'star', s: talkTo('star'), hi: '이보게! UFO가 왜 차만 데려가는지 알아냈네!', talk: () => [
      ['prof', '사십 년 치 기록을 뒤졌지. UFO는 매번 혼자 서 있는 차 앞에 내려와서, 한참 말을 걸고, 대답이 없으면 데려가네.'], ['me', '맞아요. 지난번에도 차한테 아주 공손하게 물어봤어요.'],
      ['prof', '그러니까 저들은 차가 대답하기를 기다리는 걸세!'], { ask: [['그럼 차한테 대답하라고 시킬까요?', [['prof', '내가 해 봤네. 트럭이랑 세 시간을 이야기했는데 한마디도 안 하더군.']]], ['설마… 제가 차가 되라고요?', [['prof', '역시 자네는 눈치가 빨라!']]]] },
      ['prof', '언덕길 옆 풀밭에 종이 자동차를 놓아두었네. 밤을 새워 만들었지. 바퀴는 안 굴러가지만 마음은 굴러간다네.'], ['me', '…빵빵 소리는 제가 내면 되죠?']] },
    { on: () => boxOn(0), s: () => sh_(BOARD.x, BOARD.z, '종이 자동차 입기', '언덕길 풀밭에서 종이 자동차 입기', { o: 'carton', n: '언덕길 풀밭' }) },
    { on: () => { ST.u = 0; boxOn(1); }, s: () => see(BOARD.x, BOARD.z, '밤하늘을 보며 자동차인 척하기', { n: '언덕길 풀밭' }), chk: (dt, m) => boardChk(m), end: () => null },
    { ship: 1, on: () => { boxOn(1); shipOn(); }, s: () => { const p = FAMP(); return sh_(p.x, p.z, '가족에게 말 걸기', 'UFO 안에서 가족과 이야기하기', { y: p.y, r: 0, n: '우리 가족' }); }, at: FAMP, end: () => [
      ['mom', '어머나, 여보! 자동차님이 직접 올라오셨어요!'], ['dad', '드디어 대답해 주시는군요! 밤마다 여쭤봐도 다들 말씀이 없으셔서… 혹시 저희 아이 못 보셨나요?'], ['me', '엄마! 아빠! 저예요, 막내!'],
      ['sys', '「언어 조각이 없습니다. 방금 “바퀴! 휘발유! 밥 주세요, 냠냠!”이라고 말했습니다.」'], ['sis', '엄마, 이거 종이 상자야. 안에 로봇이 들어 있어.'], ['mom', '자동차님이 기르시는 애완 로봇이구나! 어쩜, 재롱도 부리네.'],
      ['dad', '가만, 우리 막내랑 똑 닮았는데?'], ['mom', '우리 막내는 가슴에 별이 다섯 개잖아요. 얘는 네 개예요.'], ['dad', '아, 그럼 다른 아이네.'],
      { ask: [['하나는 잃어버린 거예요!', [['sys', '「방금 “막내는 차들이 가뒀어요!”라고 말했습니다.」'], ['mom', '뭐라고?!']]], ['(몸짓으로 설명한다)', [['dad', '차가… 문을 쾅 닫고… 부웅… 막내를 가뒀다고?!']]]] },
      ['sis', '그래서 차들이 그렇게 입을 꾹 다물고 있었구나! 내일 밤에 섬의 차를 전부 데려와서 물어보자.'], ['me', '안 돼요! 그러면 일이 더 커져요!'], ['sys', '「방금 “좋아요! 한 대도 빠짐없이요!”라고 말했습니다.」'], ['me', '…너는 이제 통역하지 마.'],
      ['mom', '착하기도 하지. 너는 저 파란 분이랑 같이 댁에 데려다줄게. 저분은 끝까지 한마디도 안 하시더라.'], ['me', '잠깐, 저 벽에 걸린 별! 다섯 번째 조각이잖…']] },
    { on: () => { boxOn(0); const y = -.6; stCarAt(BOARD.x + 6, BOARD.z + 1, y); if (inShip()) shipOut(BOARD.x, BOARD.z, y); }, s: () => drive({ x: 308, z: 383 }, '서킷 정비소', '파란 번개를 정비사에게 돌려주기', { r: 9, veh: 'story' }), at: () => SQ.racer.by, end: [
      ['mech', '파, 파란 번개! 흠집 하나 없잖아! …그런데 지붕에 이 꽃목걸이는 뭐야?'], ['me', '외계인 가족이 손님으로 모셨대요.'], ['mech', '……자네 말이 다 진짜였군. 사과하지. 오억 원은 없던 일로 하세.'], ['me', '정말요?!'], ['mech', '대신 세차비 삼만 원.'],
      ['me', '…내일 밤에는 이 섬의 차를 전부 데려간대요. 말도 안 통하고, 어떡하죠?'], ['mech', '항구의 어부 영감한테 가 봐. 이 섬에서 밤하늘을 제일 오래 본 사람이야.']] },
  ] },
  { n: '하늘에 쓰는 편지', act: 3, won: 80000, re: '말이 안 통하니 하늘에서 보이는 편지를 쓰기로 했다. 섬 곳곳에서 신호를 세 개나 보냈지만, 가족은 전부 무서운 뜻으로 읽었다.', b: [
    { who: 'pirate', s: talkTo('pirate'), hi: '자네! 얼굴이 왜 그렇게 하얀가? 아, 원래 하얗군.', talk: () => [
      ['me', '저 위에 우리 가족이 있어요. 그런데 제 말이 전부 거꾸로 전해져요.'], ['fisher', '말이 안 통하면 글로 쓰면 되지. 하늘에서도 보이게 아주 커다랗게!'],
      ['fisher', '밭에 얼굴을 그려도 좋고, 볼링장 전광판도 있고, 등대 불빛, 폐차장 고철, 봉우리에서 쏘는 불꽃도 좋겠구먼. 마음에 드는 걸로 세 개면 충분하네.'], { ask: [['어떻게 그렇게 잘 아세요?', [['fisher', '내가 밤마다 하늘을 보거든. 그날도 내가… 아니, 그날은 일찍 잤네!']]], ['우리 가족이 알아볼까요?', [['fisher', '자네를 애타게 찾고 있을 텐데, 당연하지. 내가 진작… 진작 아침을 먹었어야 했는데!']]]] },
      ['me', '…? 아무튼 해 볼게요!']] },
    { sig: 1, on: () => sigStart(), s: () => SIG[ST.sg].s(), chk: (dt, m) => sigChk(m, dt), end: [['sys', '「신호 세 개 전송 완료. 답장이 오고 있습니다. 위를 보십시오.」']] },
    { on: () => { ST.u = 0; if (ST.it) ST.it.pos.y = -999; }, s: () => see(P.pos.x, P.pos.z, '하늘을 보며 답장 기다리기', { n: '밤하늘' }), chk: (dt, m) => readChk(m, dt), end: () => null },
  ] },
  { n: '마지막 밤', act: 3, won: 120000, re: '', b: [
    { who: 'boss', s: () => see(STP.boss.by.x, STP.boss.by.z, '항구 헬기장에서 소장 만나기', { n: '연구소 소장' }), hi: '살려 주게! 여기야, 여기!', talk: [
      ['chief', '큰일 났네! 메카가 UFO를 보자마자 혼자 뛰쳐나갔어!'], ['me', '자동 운전으로 바꾸셨다면서요. 어디로 가는 건데요?'], ['chief', '“반짝이는 것을 붙잡아라”라고 했더니, 아까부터 저 풀밭에서 별을 잡으려고 빙빙 돌고 있네!'],
      { ask: [['멈추는 단추는 없어요?', [['chief', '있지. 메카 안에.']]], ['그러게 면허부터 따시라니까요', [['chief', '서른세 번째 시험이 바로 내일이었네…']]]] },
      ['chief', '머리 위를 세게 때리면 멈출 걸세. 자석 헬리콥터로 저 차를 들어서 떨어뜨리게!'], ['me', '저건 누구 차예요?'], ['chief', '…내 출퇴근 차.'], ['me', '소장님 차는 왜 항상 던져질까요.']] },
    { on: () => { ST.u = 0; if (heliV.mg.o) magFree(heliV); junkHome(); if (heliV !== P.veh && (heliV.out || broke(heliV) || heliV.away)) homeVeh(heliV); else if (heliV === P.veh && broke(heliV)) inVeh(heliV); mechOut(); }, s: () => see(heliV.pos.x, heliV.pos.z, '자석 헬리콥터에 타기', { mv: 1, n: '헬리콥터' }), chk: (dt, m) => mechChk(m, dt), end: [
      ['sys', '「자동 운전을 마칩니다. 즐거운 여행이었나요? 별점을 남겨 주세요.」'], ['me', '…별 다섯 개는 내 가슴에만 있으면 돼.'], ['me', '어? 하늘이 왜 이렇게 환하지?']] },
    { who: 'boss', sky: () => ({ x: -100, z: 522, y: TY(-100, 522) + 27 }), cars: 1, show: [['me', '하늘을 봐! 섬의 차들이 떠오르고 있어!'], ['sis', '“아빠, 다들 이번에도 한마디도 안 하셔.”'], ['dad', '“긴장하셨나 보다. 더 공손하게 여쭤보자.”']], s: () => see(STP.boss.by.x, STP.boss.by.z, '소장에게 돌아가기', { n: '연구소 소장' }), hi: '저, 저걸 보게! 차들이 하늘에…!', talk: [
      ['me', '섬에 있는 차를 정말로 전부 데려가고 있어요!'], ['chief', '사십 년을 기다렸네. 여덟 살 때 본 그대로야. …그런데 사진기를 안 가져왔군.'], { ask: [['제 가슴에 사진 기능이 있을지도 몰라요', [['chief', '……아니, 됐네.']]], ['한 번만 더 기다려 달라고 할까요?', [['chief', '……아니, 괜찮네.']]]] },
      ['chief', '이제 보니 증거가 필요했던 게 아니었어. 같이 봐 줄 사람이 필요했던 거지.'], ['me', '소장님은 뻥튀기가 아니에요. 제가 봤어요.'], ['chief', '…흠. 여기도 먼지가 많군.'], ['me', '가족한테 가야 해요. 그런데 저 높이까지 어떻게 올라가죠?'], ['chief', '초록 미로 옆 들판에 사람을 쏘는 대포가 있네. 안전한지는 걱정 말게. 내가 만들었으니까.'], ['me', '방금부터 걱정되기 시작했어요.']] },
    { sky: CANQ, cars: 1, on: () => { ST.u = ST.cf = 0; }, s: () => seeItem('대포', '인간 대포로 UFO까지 날아가기', { n: '인간 대포' }), chk: (dt, m) => canChk(m), end: () => null },
    { mem: 5, ship: 1, on: shipOn, s: () => { const p = shipP(5, -1.1, 1.5); return see(p.x, p.z, '벽에 걸린 다섯 번째 조각 되찾기', { y: SHP.y, oy: p.y, n: '기억 조각' }); }, end: [
      ['mem', '딸깍. 다섯 번째 별이 제자리를 찾는다. 작은 작업대 위에서 배달 로봇 하나가 눈을 뜬다.'], ['voice', '“첫 번째 별은 아빠가, 두 번째는 엄마가, 세 번째는 누나가, 네 번째는 온 가족이 함께 넣었단다.”'], ['me', '그럼 다섯 번째는요?'], ['voice', '“그건 비워 두었지. 네가 좋아하는 것으로 직접 채우렴.”'],
      ['mem', '주전자 같다던 어부, 공짜 상담, 파란 차, 서른두 번 떨어진 면허…'], ['me', '…벌써 가득 찼네.'], ['sys', '「언어 기능 복구. 이제 통역은 필요 없습니다. …조금 서운합니다.」']] },
    { ship: 1, on: shipOn, s: () => { const p = FAMP(); return sh_(p.x, p.z, '가족에게 말하기', '가족에게 다시 말하기', { y: p.y, r: 0, n: '우리 가족' }); }, at: FAMP, end: () => [
      ['me', '엄마, 아빠, 누나. 저예요.'], ['sis', '별이… 하나, 둘, 셋, 넷, 다섯 개야.'], ['mom', '막내야!!'], ['dad', '왜 이제야 말했니! 아니, 우리는 왜 이제야 알아들었지!'], ['me', '그리고 차는 사람이 아니에요. 그냥 타고 다니는 거예요.'], ['dad', '……그럼 우리가 밤마다 존댓말로 여쭤본 건?'], ['sis', '나는 하얀 트럭한테 연애 상담도 했는데.'], ['mom', '어쩐지 잘 들어 주시더라.'],
      ['me', '차들은 제자리에 돌려주세요. 다들 내일 출근해야 해요.'], ['mom', '하루도 안 거르고 너를 찾았단다. 길을 잃으면 데리러 간다고 했잖니.'], ['me', '기억은 없었는데… 그건 왠지 알고 있었던 것 같아요.'], ['dad', '자, 이제 집에 가자!'], ['me', '…잠깐 인사하고 와도 돼요?']] },
    { who: 'pirate', sky: HARQ, on: () => { if (inShip()) shipOut(PORTP.x + 6, PORTP.z + 5, -2.3); }, s: talkTo('pirate'), hi: '…왔구먼.', talk: () => [
      ['fisher', '가족을 찾았구먼. 잘됐어. 아주 잘됐네.'], ['me', '왜 저를 안 보고 말씀하세요?'], ['fisher', '……할 말이 있네. 자네를 바다에서 건졌다는 건 거짓말이야.'], ['fisher', '그날 밤 하늘에서 떨어지는 자네를 봤네. 별똥별인 줄 알고 소원까지 빌었지.'], ['me', '무슨 소원이요?'], ['fisher', '…말동무 하나만 생기게 해 달라고.'],
      ['fisher', '사실대로 말하면 자네가 하늘로 돌아가 버릴까 봐 겁이 났어. 미안하네.'], ['me', '컵라면 물까지 끓여 드렸는데, 말동무는 진작에 됐죠.'], ['fisher', '허허… 그래, 이제 어쩔 텐가?'],
      { must: 1, ask: [['여기가 제 집이에요 (남는다)', [['me', '여기가 제 집이에요. 가족은 놀러 오면 되고요.'], ['fisher', '…오늘은 바람이 세구먼. 눈이 다 맵네.']], () => { ME.flag.end = 1; }], ['다녀올게요 (떠난다)', [['me', '가족이랑 다녀올게요. 너무 오래 기다리셨거든요.'], ['fisher', '그래야지. 오두막은 그대로 두겠네. 주전자도.']], () => { ME.flag.end = 2; }]] }] },
    { sky: () => ST.u < 10 ? HARQ() : null, on: () => { ST.u = 0; if (hyp(P.pos, PORTP) > 60) { ST.u = 0; stFade(() => { calm(); go(PORTP.x + 6, PORTP.z + 5, -2.3); }, { now: 1 }); } }, s: () => see(PORTP.x, PORTP.z, '가족과 인사하기', { n: '항구' }), chk: dt => endChk(dt), end: () => null },
  ] },
);
Object.defineProperty(STORY[9], 're', { get: () => '자석 헬리콥터로 메카를 멈추고, 인간 대포를 타고 UFO로 날아갔다. 다섯 번째 조각을 되찾은 나는 드디어 가족에게 말을 전했다. ' + (ME.flag.end === 2 ? '가족과 함께 떠났다가, 다음 날 아침 휴가를 받아 돌아왔다.' : '그리고 이 섬에 남기로 했다. 여기가 내 집이니까.') });
// ---------------------------------------------------------------- 매 프레임
function a3Step(dt) {
  fwStep(dt); if (ST.dp) { if (ST.fd && ST.fd.t < .35 + ST.fd.h) { P.pos.y = P.vis = ST.dp; P.vy = 0; P.ground = false; } else { P.vy = Math.max(P.vy, -8); if (P.ground) ST.dp = 0; } } if (ST.fd) fadeStep(dt); if (TTL.on || TTL.sw > 0) return; const c = ME.flag.stc | 0; if (ST.sq && (ST.sq.t -= dt) < 0 && !DL && !BG.on) { const i = ST.sq.i; ST.sq = null; if (sigBeat()) sigDone(i); }
  if ((ST.a3 = (ST.a3 || 0) - dt) < 0) {
    ST.a3 = .5; sceneryStep(); if (!sigBeat()) { if (LTS && !ST.sw) LTS = 0; if (ST.it) ST.it.pos.y = -999; } const far = (v, d = 70) => v && v !== P.veh && !v.held && v.home.x < 3000 && hyp(v.pos, P.pos) > d && !inView(v.pos); if (c > 7 && far(ST.car)) stCarOff(); if ((c !== 9 || (ME.flag.sts | 0) > 2) && far(ST.jk)) { ST.jk.home = limbo(110); homeVeh(ST.jk); } if (ST.mh && mechV().auto && !(ST.on && c === 9 && (ME.flag.sts | 0) === 1)) mechIn();
    if (ST.box?.visible && !(c === 7 && (ME.flag.sts | 0) > 1)) boxOn(0);
    if (storyOver() && !ME.flag.ep && got >= stars.length && night > .55 && todGo === null && outside() && !P.veh && !P.kart && P.ground && !DL && !BG.on && msgT <= 0 && !jobBusy() && !UF) epiGo();
  }
  if (inShip()) { hemi.color.set('#fff8ec'); hemi.groundColor.set('#b9aee0'); hemi.intensity = 2; sun.intensity = .35; }
  const b = ST.on ? stBeat() : null; if (b?.ship && !inShip() && !ST.fd && !DL) stFade(shipIn, { now: 1 });
  const q = b?.sky && !ST.fd && !inShip() && !(c === 9 && ST.u === 4) ? b.sky() : null;
  if (q) { EVT.at.ufo = Math.max(EVT.at.ufo, clock + 40); if (night < .5) { if (todGo === null) skipTo(21.4); } else if (UF?.st !== 2 || !UF.sky || hyp(UF, q) > 150 && hyp(P.pos, q) < 260) { ufoAt(q, 1); UF.sky = 1; } else Object.assign(UF, { tx: q.x, ty: q.y, tz: q.z }); if (UF?.st === 2) { UF.cars = b.cars; if (b.show && !UF.shown && UF.ph === 'hov' && UF.t > .6 && Math.hypot(UF.x - q.x, UF.z - q.z) < 6 && !DL && !BG.on) { UF.shown = 1; stTalk(b.show, () => { }, eyeUfo(32, 3, -1)); } } } else if (UF?.sky && UF.ph !== 'leave' && !ST.fd && !DL) leaveU(UF);
}
{ const base = updLife; updLife = dt => { base(dt); a3Step(dt); }; }
Object.assign(window.demo, { SHP, SIG, FPT, FWK, inShip, shipIn, sigDone, sigTo, sigN, sigHas, mechV, stJunk, stFade, ufoAt, ufoPost, epiGo, endChk, MLOOP, JUNK, BOARD, CANQ, shipP, storyOver });
Object.defineProperty(window.demo, 'LTS', { get: () => LTS });
