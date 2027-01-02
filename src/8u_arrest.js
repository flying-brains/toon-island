// ================================================================ 경찰차 추격: 경찰차를 몰고 다니면 이따금 도주 차량이 나타난다
// 앞을 막거나 여러 번 들이받으면 범인이 내려서 뛴다 → 따라가 E로 묶는다 → 줄에 묶여 따라온다 → 차에 타면 범인도 탄다 → 파출소 앞에 서면 유치장에 갇힌다
// 임무 m = { k: 'arrest', lk: ARL의 번호, tied 묶었다 }.  시간제한이 없고 알바 개수에도 들지 않는다.  순찰 알바의 시간은 그동안 멈춘다 (arHold).  차는 EV.crook을 함께 쓴다
// 현상수배범(8t_wanted.js)도 묶은 뒤부터는 여기서 함께 맡는다 (arTake)
// [이름, 생김새(LOOK), 체형(BODY), 키, 달아나며, 차에서 내려, 잡혔을 때, 끌려오며, 차 안에서, 유치장에서]
const ARL = [
  ['붕어빵 도둑', ['#3a3f52', '#2b2e3d', 'beanie', '#23283a', 'loot'], 1, 1, '붕어빵이 식기 전에 집에 가야 한다고요!', '뛰면 안 식겠지? 뛰자!', '팥 말고 슈크림만 가져갔는데…', ['줄 좀 살살 당겨 주세요', '붕어빵 하나 드릴 테니 못 본 걸로…'], ['안전벨트는 맸어요', '창문 좀 열어도 돼요?'], ['여기 밥은 언제 나와요?', '붕어빵은 머리부터 먹어야 제맛인데…']],
  ['화분 도둑', ['#5a4a6a', '#33364a', 'cap', '#23283a', 'loot'], 3, .98, '화분들이 저를 따라온 거라니까요!', '에잇, 차는 두고 튄다!', '알았어요, 선인장은 찔려서 못 숨기겠어요', ['저 다리가 길어서 보폭이 안 맞아요', '화분에 물은 누가 주죠…'], ['뒷자리가 생각보다 넓네요', '사이렌은 안 켜요? 멋있는데'], ['창가에 화분 하나만 놔 주세요', '햇볕이 잘 드네. 식물 키우기 딱 좋아']],
  ['간판 도둑', ['#4f5a4a', '#2b2e3d', 'beanie', '#6b2f2f', 'loot'], 6, 1.03, '글자를 모으는 게 취미일 뿐이에요!', '두 다리야, 나 살려라!', '이제 "빵" 자만 모으면 끝이었는데!', ['천천히 가요. 어차피 못 도망가요', '동네 사람들이 다 쳐다보잖아요…'], ['저 간판 글씨체 좀 봐. 탐난다…', '과속은 불법 아니에요?'], ['유치장 간판은 글씨가 별로네', '"유치장" 세 글자도 모을 만한데…']],
  ['양말 한 짝 도둑', ['#6a4a4a', '#3d4560', 'cap', '#2f4d8a', 'loot'], 9, .96, '한 짝씩만 가져갔으니 반만 도둑이에요!', '양말아, 꽉 잡아!', '그래서 다들 양말이 한 짝씩 없던 거예요…', ['신발 끈 좀 묶고 가면 안 돼요?', '묶인 김에 양말도 짝을 맞춰 묶을까 봐'], ['발이 시려요. 히터 좀 틀어 주세요', '파출소에 빨래 건조기 있어요?'], ['양말 짝 맞추기 천 켤레… 벌이 너무 무거워요', '발은 따뜻하네요']],
];
// 현상수배범: 끌려오며, 차 안에서, 유치장에서
const ARN = ARL.length, WTA = [
  [['천천히 가요, 배가 출렁거려요', '가는 길에 통통마트 들르면 안 될까요?'], ['차 안에 과자 없어요?', '배에서 나는 소리예요. 엔진 아니에요'], ['여기 밥은 시식 되나요?', '식판이 작네요. 세 개만 더 주세요']],
  [['앗, 저기 반짝이는 거! 잠깐만요!', '줄 끝에 단추 달아도 돼요?'], ['이 차 단추가 참 많네요…', '백미러가 반짝반짝하네…'], ['열쇠가 반짝이네요. 구경만 할게요', '창살도 닦으면 꽤 반짝이겠는데요']],
  [['발밑 조심하세요. 제가 깔아 둔 게 있을지도…', '묶여서 끌려가다니, 이건 좀 미끄럽지 않네'], ['커브에서 미끄러지면 재밌겠다!', '바나나 드실래요? 껍질은 저 주시고요'], ['바닥이 너무 뽀송해서 재미가 없어요', '바나나는 간식으로 나오나요?']],
  [['하나 둘, 하나 둘, 박자 맞춰 걸어요!', '제 색소폰은 누가 챙겼나요?'], ['라디오 좀 틀어 주세요. 재즈로요', '엔진 소리가 시 플랫이네요'], ['여기 울림이 아주 좋은데요?', '오늘 밤 여덟 시간 공연, 관객은 경찰관 한 명!']],
  [['줄값은 외상으로 달아 놔 주세요', '저기 가게 앞은 빨리 지나가요. 외상값이…'], ['택시비는 내일 드릴게요', '기름값은 나눠 내는 거 아니죠?'], ['방값은 외상 되죠?', '나가면 꼭 갚을게요. 내일요, 내일!']],
  [['저 표지판, 콧수염이 있으면 더 멋질 텐데', '줄에 무늬 좀 그려 넣어도 돼요?'], ['창문에 김이 서렸네. 콧수염 그리기 딱 좋아', '이 차 앞에도 콧수염 하나 어때요?'], ['벽이 새하얗네요… 붓 하나만 주세요', '경찰관 아저씨는 콧수염이 잘 어울릴 얼굴이에요']],
]; WTL.forEach((D, i) => ARL.push([D[0], D[2], D[3], D[4], D[9], D[10], D[11], ...WTA[i]]));
const ARQ = shops.find(q => q.k === 'police'), ARW = 40000;
// ph: '' 없다 / 'run' 차로 달아난다 / 'foot' 뛰어서 달아난다 / 'tied' 묶여서 따라온다 / 'ride' 차에 탔다 / 'book' 파출소로 들어간다 / 'jail' 갇혔다.  dr 경찰차로 달린 시간, nx 다음에 나타날 때
const AR = { ph: '', t: 0, hp: 1, i: 0, v: null, L: null, dr: 0, nx: 25 - Math.log(1 - Math.random() * .95) * 55, g: [], b: [], hit: 0 };
const AN = (() => { addFolk({ look: 0 }); const n = folk.pop(); n.on = false; n.id = { met: false }; n.no = 0; n.name = ''; n.y = -999; n.b.forEach(b => b.scale.setScalar(1)); n.item.pri = .35; n.item.act = () => arAct(); n.item.label = () => AR.ph === 'jail' ? `${jo(n.name, '과', '와')} 이야기하기` : `${n.name} 붙잡아 묶기`; ACT.push(n); return n; })();
function arBusy() { return !!AR.ph && AR.ph !== 'jail'; }
function arHold(m) { return m.k === 'patrol' && arBusy(); }
function arCar(v) { return arBusy() ? v === AR.v : v === AR.kv && clock < AR.kt; }   // 범인을 쫓는 동안에는 세워 둔 차가 제자리로 돌아가지 않는다.  놓친 뒤에도 1분 반은 기다려 준다
function arRam(o) { return AR.ph === 'run' && o !== K && o === P.veh; }
const arJob = () => ME.jobs.find(m => (m.k === 'arrest' || m.k === 'wanted' && m.lk !== undefined) && m.state === 'on'), arSeat = v => seatOk(v) && !v.S.pax, arDoor = (() => { if (!ARQ) return null; const [x, z] = toW(ARQ, ARQ.dx || 0, 1.1); return { x, z, y: ARQ.y }; })(); let arRd = null; const arRoad = () => arRd ||= roadBy(shopPos(ARQ));
// ---------------------------------------------------------------- 모습: 몸에 감긴 줄, 손까지 이어진 줄, 유치장 문
const BANDX = { apron: .03, bagS: .065, tie: .03 }, bandOf = ([bx, by, bz, , , , kind], ex) => { const ad = (BANDX[ex] || 0) * bz, egg = kind === 'egg', rx = .25 * bx, rz = .18 * bz, kx = ex === 'tieS' || egg ? 1.16 : 1.06, g = part(() => {   // ad: 몸 앞에 걸친 앞치마·넥타이·가방끈 위로 감는다
  if (kind && kind !== 'one') { let z = 0; for (const u of [.58, .34]) { const y = .4 + .44 * by * u, e = (y - .39 - .43 * by) / (.43 * by), f = egg ? Math.sqrt(1 - e * e) : 1; z = rz * f * kx + ad; at(0, 0, ad / 2, 0, () => tube('#d9a95e', y - .022, .045, rx * f * kx, rz * f * kx + ad / 2)); cb('#d9a95e', 0, y, 0, .5 * bx + .26, .045, .17); } cb('#b98840', 0, .385 + .44 * by * .34, z, .1, .14, .04); return; }
  for (const u of [.34, .58]) { const y = .4 + .44 * by * u; cb('#d9a95e', 0, y, ad / 2, .5 * bx + .03, .045, .36 * bz + .03 + ad); cb('#d9a95e', 0, y, 0, .5 * bx + .26, .045, .17); } cb('#b98840', 0, .385 + .44 * by * .34, .18 * bz + .02 + ad, .1, .14, .04); }); g.visible = false; AN.m.add(g); return g; };   // 몸통과 두 팔에 딱 맞게 감는다
const ROPN = 8, ropM = (() => { const g = new THREE.CylinderGeometry(.022, .022, 1, 5), m0 = matSet, c = new THREE.Color('#d9a95e'), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); matSet = 'w'; const m = new THREE.InstancedMesh(g, toon('', 'w'), ROPN); matSet = m0; m.frustumCulled = false; m.visible = false; scene.add(m); return m; })(), _ra = V3(), _rb = V3(), _rc = V3(), _ru = V3(0, 1, 0);
function arRope(on) {
  AR.b.forEach((g, i) => { g.visible = i === AR.i && (on || AR.ph === 'book'); }); ropM.visible = on && !P.veh && !P.kart && AN.m.visible; if (!ropM.visible) return; const s = Math.sin(P.yaw), k = Math.cos(P.yaw), n = AN, ha = clamp(armR.rotation.x * .25, -.2, .2) + .4 - P.reach * 1.2, hy = -.44 * Math.sin(ha), x0 = P.pos.x + k * .32 + s * hy, z0 = P.pos.z - s * .32 + k * hy, y0 = bot.position.y + .78 - .44 * Math.cos(ha), x1 = n.x + Math.sin(n.yaw) * .24, z1 = n.z + Math.cos(n.yaw) * .24, y1 = n.y + .6 * n.size, d = Math.hypot(x1 - x0, z1 - z0), sag = clamp((2.6 - d) * .3, .04, .42);
  armR.rotation.x = ha; const at_ = (v, u) => v.set(lerp(x0, x1, u), lerp(y0, y1, u) - sag * 4 * u * (1 - u), lerp(z0, z1, u)); at_(_ra, 0); for (let i = 0; i < ROPN; i++) { at_(_rb, (i + 1) / ROPN); _rc.copy(_rb).sub(_ra); const l = _rc.length() || .001; _o.position.copy(_ra).add(_rb).multiplyScalar(.5); _o.quaternion.setFromUnitVectors(_ru, _rc.divideScalar(l)); _o.scale.set(1, l * 1.05, 1); _o.updateMatrix(); ropM.setMatrixAt(i, _o.matrix); _ra.copy(_rb); } _o.rotation.set(0, 0, 0); _o.scale.setScalar(1); ropM.instanceMatrix.needsUpdate = true;
}
const ARC = (() => {   // 트인 문 자리에 창살문을 단다.  갇힌 사람이 있을 때만 닫힌다
  const q = ARQ; if (!q) return null; const g = part(() => { for (let i = 0; i <= 6; i++) cyl('#5b6078', 4.1 + 1.3 * i / 6, 0, -5.6, .025, 2.4, .025, 6); for (const y of [.12, 1.1, 2.3]) cb('#5b6078', 4.75, y, -5.6, 1.36, .07, .07); cb('#d9a95e', 5.2, 1.02, -5.56, .16, .2, .1); }); g.visible = false; g.traverse(m => { m.castShadow = false; }); q.nr.add(g);
  const c = { x0: 4.05, y0: 0, z0: -5.66, x1: 5.45, y1: 2.4, z1: -5.54, cam: false, on: false }; spaces.push({ sx: 1, x: q.x, y: q.y, z: q.z, c: q.c, s: q.s, R: 9, cols: [c] }); const [x, z] = toW(q, 4.75, -6.1); return { g, c, x, z };
})();
function cellDoor(on) { if (ARC) ARC.g.visible = ARC.c.on = on; }
function arLook(i) { const n = AN, D = ARL[i], b = BODY[D[2]]; if (i >= ARN) AR.g[i] = wtGeo(i - ARN); else if (!AR.g[i]) { const m0 = matSet; matSet = 'w'; AR.g[i] = lookGeo(D[1], D[2]); matSet = m0; } const g = AR.g[i], { J, top } = g.userData; AR.i = i; n.name = D[0]; n.m.geometry = g; n.top = top; n.size = D[3]; n.m.scale.setScalar(n.size); for (let j = 1; j < 6; j++) { n.b[j].position.set(...J[j]); n.m.skeleton.boneInverses[j].makeTranslation(-J[j][0], -J[j][1], -J[j][2]); } AR.b[i] ||= bandOf(b, D[1][4]); }
// ---------------------------------------------------------------- 나타나기
function arCan() {
  const v = P.veh, c = EV.crook, L = c.loose; if (v?.type !== 'police' || v.tp || v.sink || v.hp === 0 || v.held || P.speed < 2 || P.pos.y - TY(P.pos.x, P.pos.z) > 12 || LAP.on || BG.ko || inShip() || EVT.chase || wtBusy() || ST.bk || ACC.run || RUSH.on || arJob() || onJobs().some(m => m.left !== null && m.k !== 'patrol')) return false;
  if (L) { if (hyp(L.pos, P.pos) < 70 || inView(L.pos) || L.held || L.tow || L.hk || jobCar(L)) return false; endLoose(L); } return !c.on;
}
function arStart() {
  const s = P.speed * 4, a = approach({ x: P.pos.x + Math.sin(P.yaw) * s, z: P.pos.z + Math.cos(P.yaw) * s }, null, 140); if (!a) return false; const c = EV.crook, K = Object.keys(CRK).filter(k => k !== c.ck && k !== 'ckScoot' && k !== 'ckMoto');
  arEnd(); crookAs(pickOne(K)); evPut(c, a.r, a.s, Math.min(13, c.vmax)); Object.assign(c, { siren: false, tail: null, path: null, stopT: 0 }); const i = (AR.i + 1 + rint(ARN - 1)) % ARN; arLook(i); Object.assign(AR, { ph: 'run', t: 0, hp: 1, v: P.veh, L: null, hit: 0, bk: 0, fr: false, w: 0, seen: 0, kx: 0, hitT: 0, sp: 0 });
  const m = job('arrest', '🚨', `${jo(ARL[i][0], '을', '를')} 잡아라!`, '도주 차량을 세우고 범인을 붙잡아 파출소 유치장까지 데려가세요', ARW, null, [{ a: 'win', e: 'arrest', x: c.x, y: c.y, z: c.z, n: '', go: '' }], { q: '섬 파출소', lk: i, tied: 0 }); m.id = 1 + Math.max(0, ...ME.jobs.map(o => o.id)); ME.jobs.push(m); navTo(m); note('job');
  jsay(`🚨 ${where8(c.x, c.z)}쪽에 도주 차량! 앞을 막거나 들이받아 세우세요` + (onJobs().some(arHold) ? ' · 순찰 시간은 멈춰 있어요' : ''), 5); for (const w of [0, .3]) { beep(740, .14, 'square', .045, w, 988); beep(988, .14, 'square', .045, w + .15, 740); } return true;
}
function arEnd() {   // 모두 거둔다
  const c = EV.crook; if (AR.ph === 'run' && !c.loose && c.on) offCar(c); if (AR.ph === 'book') offAct(COP); if (AR.v) { AR.kv = AR.v; AR.kt = clock + 90; } if (AR.ph) { offAct(AN); evBox(c).on = true; } c.halt = false; AR.ph = ''; AR.L = AR.v = null; cellDoor(false); arRope(false);
}
function arDrop() { if (AR.ph === 'run') { const m = arJob(); arEnd(); arNext(); if (m) { ME.jobs.splice(ME.jobs.indexOf(m), 1); dropNav(m); } } }   // 이야기에서 그 차를 써야 할 때 비켜 준다
function arNext() { AR.dr = 0; AR.nx = 90 - Math.log(1 - Math.random() * .95) * 60; }
function arLose() { const m = arJob(); arEnd(); arNext(); if (m?.k === 'wanted') { m.tied = 0; delete m.lk; return wtLose(m); } if (m) { ME.jobs.splice(ME.jobs.indexOf(m), 1); dropNav(m); } jsay('💨 범인을 놓쳤어요 · 순찰하다 보면 또 만날 수 있어요', 3.6); beep(330, .2, 'triangle', .06, 0, 240); saveMe(); }
// 충돌(crash): r은 부딪힌 빠르기.  내 차에 받힌 만큼 도주 차량의 내구도가 준다
function arHit(A, B, r) {
  const m = A.me || A.o === P ? B : B.me || B.o === P ? A : null, c = EV.crook; if (AR.ph !== 'run' || !m || m.o !== c) return false; if (AR.hit > clock) return true; AR.hit = clock + .45; AR.seen = 1; AR.hp = Math.max(0, AR.hp - clamp((Math.abs(r) - .8) * .07, .05, .55) / (c.ck === 'ckSuv' || c.ck === 'ckVan' ? 1.25 : 1)); JB.nT = 0; return true;
}
{ const base = crookTouch; crookTouch = (A, B, r = -3) => { if (!arHit(A, B, r)) base(A, B, r); }; }
// ---------------------------------------------------------------- 진행
function arOut(L) {   // 차를 버리고 뛴다
  const n = AN, D = ARL[AR.i]; looseItem(L); L.used = 1; if (L.hp !== 0) { L.hp = clamp(AR.hp, .05, 1); if (L.hp < .6) smO = L; } Object.assign(AR, { ph: 'foot', t: 0, L, kx: 0, dir: undefined }); evBox(EV.crook).on = true; putAct(n, outSpot(L), L.yaw, ['']); Object.assign(n, { ear: 16, au: clock + 7 }); n.item.r = 2.4; near1(n, D[5], 3); JB.nT = 0; beep(180, .14, 'square', .05, 0, 90);
}
function arAct() {
  const n = AN, m = arJob(), D = ARL[AR.i]; if (AR.ph === 'jail') { n.hop = .3; return speak(n, pickOne(D[9]), 3.6); } if (AR.ph === 'foot' && m) arTie(n, m, D);
}
function arTake(m, o, L, v) {   // 붙잡은 현상수배범을 넘겨받는다: 그 자리에 똑같은 모습으로 세우고 묶는다
  arEnd(); m.lk = ARN + m.wt; arLook(m.lk); putAct(AN, o, o.yaw, ['']); Object.assign(AR, { L, v: v && !v.away ? v : null }); arTie(AN, m, ARL[m.lk]);
}
function arTie(n, m, D) {
  Object.assign(AR, { ph: 'tied', t: 0, say: clock + 9, bt: 0 }); m.tied = 1; n.hop = .5; n.stuck = 0; n.item.r = -1; P.reach = 1; speak(n, D[6], 3.6); noise(.12, 1600, .1); beep(1480, .05, 'square', .05); beep(1180, .07, 'square', .05, .09); JB.free = 0; navTo(m); JB.nT = 0; if (!m.tip) { m.tip = 1; jsay(m.k === 'wanted' ? '⛓️ 줄에 묶었어요! 파출소까지 데려가면 포상금을 받아요' : '⛓️ 범인을 묶었어요! 차에 타면 범인도 함께 타요', 3.6); } saveMe();
}
function arNear(n) {   // 내 뒤쪽 빈자리로 옮긴다: 벽이나 울타리에 걸렸거나 빠른 이동을 했을 때
  const keep = [QS, QC]; gather(P.pos, 4); let q = null; for (const r of [1.3, .9, 1.9]) for (const a of [0, .7, -.7, 1.5, -1.5, 2.6]) if (!q) { const y = P.yaw + Math.PI + a; q = clearAt(P.pos.x + Math.sin(y) * r, P.pos.z + Math.cos(y) * r, P.pos.y, .28, 1.2, false); } [QS, QC] = keep; if (!q) return false; n.x = q.x; n.y = q.y; n.z = q.z; n.stuck = 0; return true;
}
const arPose = n => { const b = n.b, u = Math.sin(n.ph) * .05; b[2].rotation.set(u, 0, .02); b[3].rotation.set(-u, 0, -.02); b[1].rotation.x = .16; };   // 묶여서 팔을 못 쓴다
function arBook(v) {   // 파출소 앞에 닿았다
  const n = AN; if (!v && SH.cur === ARQ) return arJail(); if (v) { putAct(n, outSpot(v), v.yaw, ['']); n.item.r = -1; } AR.ph = 'book'; AR.t = 0; const [x, z] = toW(ARQ, (ARQ.dx || 0) + 1.3, 1.5); putAct(COP, { x, y: arDoor.y, z }, ARQ.a, ['수고하셨습니다! 덕분에 섬이 안전해졌어요']); COP.y = floorAt(V3(x, 0, z), .15, arDoor.y + .6); near1(COP, '수고하셨습니다! 이제 저희가 맡을게요', 3.4); beep(180, .14, 'square', .05, 0, 90); JB.nT = 0;
}
function arJail() {
  const n = AN, m = arJob(), D = ARL[AR.i]; offAct(COP); AR.ph = 'jail'; AR.t = 0; AR.L = AR.v = null; putAct(n, { x: ARC.x, y: ARQ.y, z: ARC.z }, ARQ.a, ['']); { const keep = [QS, QC]; gather(V3(n.x, n.y, n.z), 2); n.y = floorAt(V3(n.x, 0, n.z), .15, ARQ.y + .7); [QS, QC] = keep; } n.hop = 0; n.item.r = 2.9; n.au = clock + 2; cellDoor(true); arRope(false); arNext();
  noise(.3, 420, .22); beep(240, .25, 'square', .06, 0, 120); beep(1900, .06, 'square', .04, .28); if (!m) return; ME.jobs.splice(ME.jobs.indexOf(m), 1); earn(m.pay, m.k); note('done:' + m.k); if (m.k === 'wanted') { ME.flag.wtn = (ME.flag.wtn | 0) + 1; WT.pub = clock + 240; } jsay(`🔒 ${jo(D[0], '을', '를')} 유치장에 가뒀어요! ${m.k === 'wanted' ? '포상금 ' : ''}+${won(m.pay)}`, 4.6); [523, 659, 784, 1047].forEach((f, i) => beep(f, .14, 'triangle', .08, .3 + i * .08)); dropNav(m); saveMe();
}
function arTied(n, m, dt) {
  const v = P.veh, d = hyp(n, P.pos), bus = P.sit?.bus; if (v && arSeat(v) || bus) {   // 차에 타면 따라 탄다
    AR.bt += dt; const c = bus || v, S = c.S, w = S.hw + .35, yw = bus ? c.yaw : P.yaw, s = Math.sin(yw), k = Math.cos(yw), x = P.pos.x, z = P.pos.z, a = (n.x - x) * k - (n.z - z) * s > 0 ? 1 : -1, t = [x + k * a * w - s * .4, z - s * a * w - k * .4]; footStep(n, t, 5, dt); arPose(n);
    if (Math.hypot(n.x - t[0], n.z - t[1]) < .55 || AR.bt > 1.3) { AR.ph = 'ride'; AR.bt = 0; if (v) AR.v = v; AR.c = c; n.m.visible = false; n.item.pos.y = -999; AR.say = clock + 8 + Math.random() * 8; beep(200, .16, 'square', .05, 0, 90); noise(.1, 300, .12); JB.nT = 0; saveMe(); } return;
  } AR.bt = 0;
  const mv = v || P.kart; if (mv && n.au < clock && d < 9) { n.au = clock + 9; speak(n, pickOne(['저는 어디에 앉죠? 뒷자리 있는 차로 가요', '설마 저더러 뛰어서 따라오라고요?', '혼자 타는 거잖아요! 자동차로 바꿔 타세요']), 3.4); }
  if (d > 40 || !mv && !P.swim && (d > 6.5 || n.stuck > 1.1) || Math.abs(n.y - P.pos.y) > 2.2 && !P.swim && P.ground) { if (!arNear(n) && d > 40) { n.x = P.pos.x; n.z = P.pos.z; n.y = P.pos.y; } } else if (mv && d > 17) { Object.assign(AR, { ph: 'foot', t: 0, dir: undefined }); m.tied = 0; n.item.r = 2.4; n.hop = .5; speak(n, '줄이 풀렸다! 이때다!', 3); jsay('🏃 줄이 풀려서 범인이 달아나요!', 3); JB.nT = 0; return; }
  const go_ = d > 1.75 || d > 1.35 && n.v > .4; footStep(n, go_ ? [P.pos.x, P.pos.z] : null, go_ ? clamp(d > 3 ? 7 : Math.max(P.speed * 1.02, 1.5), 1.5, 7) : 0, dt); if (!go_ && P.speed < .3) n.want = Math.atan2(P.pos.x - n.x, P.pos.z - n.z); if (!go_) n.stuck = 0; arPose(n);
  if (bubT <= 0 && AR.say < clock) { AR.say = clock + 13 + Math.random() * 9; speak(n, pickOne(ARL[AR.i][7]), 3.2); }
}
function arStep(dt) {
  const n = AN, c = EV.crook, m = arJob(); AR.t += dt; if (AR.ph === 'jail') {   // 창살을 잡고 서 있다
    const d = hyp(n, P.pos); if (d > 90 && AR.t > 300) { offAct(n); AR.ph = ''; cellDoor(false); return; } n.stop = 0; n.want = ARQ.a; n.v = 0; poseFolk(n, dt, d); n.m.visible &&= d < 45; n.b[2].rotation.set(-1.45, 0, .1); n.b[3].rotation.set(-1.45, 0, -.1); if (d < 7 && bubT <= 0 && clock > n.au && SH.cur === ARQ) { n.au = clock + 15; speak(n, pickOne(ARL[AR.i][9]), 3.4); } return;
  }
  if (!m) { if (AR.ph) { arEnd(); arNext(); } if (P.veh?.type === 'police' && P.speed > 2) { AR.dr += dt; if (AR.dr > AR.nx) { AR.nx = AR.dr + 3; if (arCan()) arStart(); } } return; }
  if (!AR.ph) { if (!m.tied && m.k === 'wanted') { delete m.lk; return; } if (!m.tied) { ME.jobs.splice(ME.jobs.indexOf(m), 1); return; } if (P.swim || P.veh || P.sit || !P.ground || BG.ko || inShip()) return; arLook(m.lk | 0); putAct(n, P.pos, P.yaw, ['']); n.item.r = -1; if (!arNear(n)) return offAct(n); Object.assign(AR, { ph: 'tied', t: 0, bt: 0, say: clock + 8, v: null }); n.au = clock; return; }   // 이어서 할 때
  if (arSeat(P.veh) && AR.ph !== 'run') AR.v = P.veh; if (BG.ko && AR.ph !== 'run') return;
  if (AR.ph === 'run') {
    if (c.loose) { const L = c.loose; L.drv = 0; if (!L.held && L !== P.veh && !(L.tp && !L.tp.r)) AR.w += dt * (L.k ? .4 : 1); if (AR.w > .5) arOut(L); else if (hyp(L.pos, P.pos) > 260) arLose(); return; } if (!c.on) return arLose();
    const e = hyp(c, P.pos), ride = P.veh || P.kart, s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = P.pos.x - c.x, z = P.pos.z - c.z, lx = x * k - z * s, lz = x * s + z * k, D = ARL[AR.i]; if (e < 60) AR.seen = 1; const weak = AR.hp <= .3 || c.wreck || c.tp?.r;
    c.vmax = !AR.seen ? 13 : Math.min(CRK[c.ck][1] * (.66 + .24 * AR.hp), P.veh ? Math.max(6, P.veh.S.top * .8) : 12, !ride || e > 120 ? 7 : e > 65 ? 10.5 : 17); if (weak) { c.bail ||= clock + .5; c.v = Math.max(0, c.v - (AR.wk > 1.2 ? 24 : 5) * dt); } else { c.bail = 0; if (c.hit) c.hit.st = Math.min(c.hit.st, .45); }
    if (e < 34 && !AR.sp && AR.seen && AR.t > 2 && bubT <= 0) { AR.sp = clock + 14; Object.assign(n, { x: c.x, z: c.z, on: true }); n.m.visible = false; speak(n, D[4], 3); } if (AR.sp) { n.x = c.x; n.y = c.y + .4; n.z = c.z; n.item.pos.y = -999; if (bubT <= 0 || bubN !== n) { offAct(n); if (clock > AR.sp) AR.sp = 0; } } crookRam(AR, c, dt);
    const S = P.veh?.S, L1 = c.S.hl + (S ? S.hl : 1), front = ride && P.speed < 9 && Math.abs(P.pos.y - c.y) < 2 && (Math.abs(lx) < c.S.hw + (S ? S.hl : 1) + 1.3 + Math.max(0, lz - 6) * .2 && lz > 0 && lz < L1 + (AR.fr ? 9 : 4) + c.v * c.v / 12 || AR.fr && e < L1 + 2.5 && lz > -2.5); AR.fr = c.halt = front; if (front) { c.latT = c.lat; c.v = Math.max(0, c.v - 12 * dt); } AR.bk = c.v < 1.5 && front ? AR.bk + dt : Math.max(0, AR.bk - dt);   // 앞을 막으면 급히 멈춘다
    if (S && P.speed > 3 && e < L1 + .5 && AR.hp > 0) { AR.hp = Math.max(0, AR.hp - dt * .07); }   // 바짝 붙어 밀어붙여도 조금씩 상한다
    AR.wk = weak ? (AR.wk || 0) + dt : 0;   // 뒤에서 계속 밀어도 3초 안에는 선다
    if (AR.t > 2 && !(c.tp && !c.tp.r) && (!c.k && (AR.bk > .7 || weak && c.v < .5) || AR.bk > 1.6 || AR.wk > 3 || c.stopT > 3 && e < 26)) { c.v = Math.min(c.v, 2); AR.wk = 0; const q = c.g.rotation.x, L = toLoose(c); L.pitch = L.tp ? 0 : q; L.drv = 0; if (e < 40 && !weak) jsay('🛑 길을 막아 세웠어요!', 2.2); return arOut(L); } if (AR.t > 10 && e > 280 || AR.t > 300) arLose(); return;
  }
  const d = hyp(n, P.pos); if (AR.ph === 'foot') {   // 뛰다가 지쳐서 점점 느려진다
    if (d > 150 || AR.t > 240) return arLose(); const a = Math.atan2(n.x - P.pos.x, n.z - P.pos.z), sp = lerp(4.5, 3.1, clamp(AR.t / 22, 0, 1)) * (d > 45 ? .6 : 1), puff = d > 20 && AR.t % 9 > 7; AR.dir = AR.dir === undefined ? a : AR.dir + wrapA(a - AR.dir) * Math.min(1, dt * 1.2); if (n.stuck > .4) { n.stuck = 0; AR.dir += 1.1 + Math.random(); }
    footStep(n, puff ? null : [n.x + Math.sin(AR.dir) * 4, n.z + Math.cos(AR.dir) * 4], sp, dt); if (bubT <= 0 && d < 16 && clock > n.au) { n.au = clock + 7; speak(n, pickOne(['헉헉… 그만 좀 쫓아와요!', '저 말고 다른 사람이에요!', '앗, 저기 UFO다! …안 속네']), 2.6); } return;
  }
  const near = hyp(P.pos, arDoor); if (AR.ph === 'tied') { arTied(n, m, dt); if (AR.ph === 'tied' && !P.veh && d < 6 && (near < 4 || SH.cur === ARQ)) arBook(null); return; }
  if (AR.ph === 'ride') {
    const v = P.veh, C = AR.c; if (v ? v !== C : P.sit?.bus !== C) { putAct(n, C.g?.visible !== false ? outSpot(C) : P.pos, C.yaw, ['']); n.item.r = -1; Object.assign(AR, { ph: 'tied', t: 0, bt: 0, say: clock + 6 }); beep(200, .16, 'square', .05, 0, 90); JB.nT = 0; return; }
    n.x = P.pos.x; n.z = P.pos.z; n.y = P.pos.y + .4; n.m.visible = false; n.item.pos.y = -999; if (bubT <= 0 && AR.say < clock) { AR.say = clock + 16 + Math.random() * 12; speak(n, pickOne(ARL[AR.i][8]), 3.2); } if (v && P.speed < 1.2 && !v.tp && Math.abs(P.pos.y - arDoor.y) < 5 && (near < 13 || hyp(P.pos, arRoad()) < 8)) arBook(v); return;
  }
  if (AR.ph === 'book') { const D = hyp(n, arDoor); footStep(n, [arDoor.x, arDoor.z], 2.3, dt); arPose(n); footStep(COP, null, 0, dt); COP.want = Math.atan2(n.x - COP.x, n.z - COP.z); if (D < .8 || n.stuck > 1.5 || AR.t > 8) arJail(); }
}
{ const base = wtGoal; wtGoal = m => {
  if (m.lk === undefined) return base(m); const c = AR.L && AR.ph === 'run' ? AR.L.pos : EV.crook.loose ? EV.crook.loose.pos : EV.crook, n = AN, D = ARL[m.lk | 0]; if (AR.ph === 'run') return { x: c.x, y: c.y + 2.2, z: c.z, n: '도주 차량', t: `도주 차량 세우기 · 내구도 ${Math.round(AR.hp * 100)}%`, in: 1 }; if (AR.ph === 'foot') return { x: n.x, y: n.y + .5, z: n.z, n: D[0], t: P.veh || P.kart ? '내려서 범인 붙잡기' : '따라가서 범인 붙잡기', in: 1 };
  const v = AR.v; if (AR.ph === 'tied' && v && v !== P.veh && !broke(v) && !v.away && hyp(v.pos, P.pos) < 150 && hyp(P.pos, arDoor) > 30) return { x: v.pos.x, y: v.pos.y + 2, z: v.pos.z, n: v.S.n, t: '범인을 차에 태우기', in: 1 }; if (AR.ph === 'ride') return { ...arRoad(), r: 7, n: '섬 파출소', t: '파출소 앞에 차 세우기' }; return { x: arDoor.x, y: arDoor.y + 1, z: arDoor.z, n: '섬 파출소', t: '파출소로 범인 데려가기', in: 1 };
}; }
{ const base = chaseStart; chaseStart = () => arBusy() || P.veh?.type === 'police' ? false : base(); }
{ const base = wtSpawn; wtSpawn = m => arBusy() ? false : base(m); }
for (let i = ME.jobs.length - 1; i >= 0; i--) { const m = ME.jobs[i]; if (m.tied) continue; if (m.k === 'arrest') ME.jobs.splice(i, 1); else if (m.k === 'wanted') delete m.lk; }   // 이어서 할 때: 쫓던 차는 사라졌다
marks.push({ i: '🚨', get on() { return AR.ph === 'run' || AR.ph === 'foot'; }, get x() { return AR.ph === 'run' ? EV.crook.x : AN.x; }, get z() { return AR.ph === 'run' ? EV.crook.z : AN.z; } });
LINES.push(() => '경찰차로 순찰하다 보면 도주 차량과 마주칠 때가 있대요. 앞을 딱 막으면 꼼짝 못 한다던데요');
{ const base = updLife; updLife = dt => { base(dt); if (TTL.on || !ARQ) return; const keep = [QS, QC]; arStep(dt); arRope(AR.ph === 'tied'); [QS, QC] = keep; }; }
Object.assign(window.demo, { AR, ARL, AN, arStart });
