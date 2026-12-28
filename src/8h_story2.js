// ================================================================ 메인 스토리 2막 「별을 쫓아서」 (4~7장).  대목의 모양과 진행은 8g_story.js
// 대목에 더 쓰는 것: lab 연구소 담 안에서 하는 일 (밖에 있으면 들어가는 길을 안내한다)
Object.assign(WHO, { prof: ['🔭', '천문대 박사'], capy: ['♨️', '카피바라'], black: ['🕶️', '검은 차 운전사'], sign: ['🪧', '담에 걸린 팻말'], chief: ['🥼', '연구소 소장'] });
var STP = { chief: { by: { n: '연구소 소장', look: 18, x: LAB.x + 5.5, z: LAB.z - 4, hi: '', bye: '나는 뻥튀기가 아니라네. 진짜로 봤다니까!' } } };   // 이야기에만 나오는 사람
const DIGP = { x: CRATER.x, z: CRATER.z - 5.2 }, BLKP = { x: LAB.x + 14, z: LAB.z + 7 }, MEMA = [LAB.x + 5, LAB.z + 3], MEMB = [LAB.x - 5, LAB.z + 9], TUNP = { x: TUNE.x - 7.5, z: TUNE.z };
const itemAt = id => { for (const L of [worldItems, ...spaces.map(s => s.items || [])]) for (const t of L) if (t.id === id) return t.pos; return null; }, seeItem = (id, go_, o) => { const p = itemAt(id); return see(p.x, p.z, go_, { y: p.y - .4, ...o }); };
// ---------------------------------------------------------------- 이야기에서 쓰는 차
const inVeh = (v, f) => { if (v === P.veh && broke(v)) { exitVeh(); if (P.veh) go(P.pos.x, P.pos.z, P.yaw); } if (v === P.veh) { repair(v); v.hp = 1; } else { if (v.held) { const m = vehs.find(m => m.arm?.o === v); if (m) mechFree(m); v.held = false; } f?.(); homeVeh(v); } };
function stDig() { if (ST.dig) return ST.dig; const v = addWork('digger', CRATER.x, CRATER.z - 17.5, 0); v.story = 1; return ST.dig = v; }   // 박사가 빌려 놓은 굴삭기
function stBlk() {   // 연구소 마당에 세워 둔 검은 차
  if (ST.blk) return ST.blk; const m0 = matSet, l = limbo(96); matSet = 'w'; const v = addVeh('car', mkCar('sport', '#2f3342', 0), l.x, l.y, l.z, 0, { S: { ...CARS.sport, n: '소장의 검은 차' }, kind: 'sport', c: '#2f3342' }); matSet = m0; v.story = 1; v.item.label = () => '검은 차 살펴보기'; v.item.act = () => { beep(1320, .05, 'sine', .05); beep(1760, .05, 'sine', .04, .1); jsay('🔒 문이 잠겨 있어요 · 트렁크에서 삑삑 소리가 나요', 3); }; return ST.blk = v;
}
const blkHome = () => { const v = stBlk(); inVeh(v, () => { v.home = { ...BLKP, y: LAB.y + .1, yaw: HPI }; }); }, blkPut = () => { if (!ST.bk && hyp(stBlk().pos, BLKP) > 20) blkHome(); };
function stVeh(k) { return k === 'story' ? stCar() : k === 'sdig' ? P.veh?.type === 'digger' ? P.veh : stDig() : k === 'tuned' ? vehs.find(v => v.kind === 'tuned') : null; }
function tidyCars() {   // 볼일이 끝난 차는 안 보이는 사이에 치운다
  for (const [v, c0, c1] of [[ST.dig, 3, 3], [ST.blk, 5, 6]]) { const c = ME.flag.stc | 0; if (v && v.home.x < 3000 && (c < c0 || c > c1) && v !== P.veh && !v.held && hyp(v.pos, P.pos) > 70 && !inView(v.pos)) { v.home = limbo(96 + c0); homeVeh(v); } }
}
// ---------------------------------------------------------------- 별자리 보기, 땅 파기
const RBT = V3(0, Math.sin(.75), Math.cos(.75));
function starChk(dt) {   // 망원경으로 로봇자리를 화면 가운데에 둔다.  오래 못 찾으면 저절로 그쪽을 본다
  if (!P.sit?.star) { ST.t = ST.u = 0; return false; } if (todGo !== null || night < .5) return false; ST.t += dt; if (ST.t > 3.6 && !ST.h) { ST.h = 1; jsay('🔭 로봇 모양 별자리를 찾아 가운데에 두세요', 5); }
  if (ST.t > 13) { const k = 1 - Math.exp(-dt * 1.6); cam.yaw += wrapA(Math.PI - cam.yaw) * k; cam.pitch = lerp(cam.pitch, -.75, k); } if (camera.getWorldDirection(_f).dot(RBT) > .955) ST.u += dt; else ST.u = 0; return ST.u > 1.3;
}
function digChk() {   // 삽이 표시된 곳을 두 번 떠내면 나온다
  const v = P.veh; if (v?.type !== 'digger') return false; const w = v.wt || 0, a = ST.w || 0; ST.w = w; if (a < 2.9 && w >= 2.9) { const q = { x: v.pos.x + Math.sin(v.yaw) * 4.7, z: v.pos.z + Math.cos(v.yaw) * 4.7 }; ST.ok = hyp(q, DIGP) < 4; if (!ST.ok) jsay('여기가 아니에요 · 표시된 곳을 바로 앞에 두고 파 보세요', 3); }
  if (a < 5.3 && w >= 5.3 && ST.ok) { ST.ok = 0; if (++ST.dn > 1) return true; jsay('🥫 낡은 깡통이 나왔어요 · 조금 더 깊이!', 3.4); beep(420, .1, 'square', .05); beep(300, .14, 'square', .05, .1); } return false;
}
// ---------------------------------------------------------------- 검은 차: 도둑이 타던 수상한 스포츠카(EV.crook)를 이야기 길 위로 몬다
// 길 = 숲길 옆 풀밭 → 도로 → 연구소 진입로 → 정문 → 마당.  ST.bk = { st: 0 기다린다, 1 달아난다, 2 담 안에 들어갔다 }
let blkL = null; function blkLine() {
  if (blkL) return blkL; const Q = { x: -760, z: -341 }, W = LAB.way.pts, W0 = W[0]; let l = null; for (const e of LP) if (e[0] !== l && hyp(e[2], Q) < 14) { const d = nearS(e[0], W0) - nearS(e[0], Q); if (d > 100 && d < 1000) l = e[0]; }
  const s0 = nearS(l, Q), s1 = nearS(l, W0) - 10, at_ = s => { const q = samp(l, s, {}); return { p: { x: q.x, y: q.y, z: q.z }, d: [Math.sin(q.yaw), Math.cos(q.yaw)] }; }, a = at_(s0 + 24), b = at_(s1), p0 = { x: Q.x - 9, z: Q.z }, w = i => ({ x: W[i].x, y: TY(W[i].x, W[i].z) + .12, z: W[i].z }), g = z => ({ x: LAB.x, y: LAB.y + .1, z: LAB.z + z }), V = [], pts = [], add = (L, v) => { for (const [i, q] of L.entries()) { pts.push(q); V.push(typeof v === 'number' ? v : v(i)); } };
  p0.y = TY(p0.x, p0.z) + .05; add(link(p0, ...a.d, a.p, ...a.d), 11); const n0 = l.c.findIndex(c => c > s0 + 25), n1 = l.c.findIndex(c => c > s1 - 1); add(l.p.slice(n0, n1).map(p => ({ x: p.x, y: p.y, z: p.z })), i => Math.max(12, l.v?.[n0 + i] ?? 12)); add(link(b.p, ...b.d, w(5), ...dirAt(W, 5)), 6); add(W.slice(6).map((_, i) => w(i + 6)), 7); add(link(g(24), 0, -1, g(17), 0, -1, 1), 7); add(link(g(16), 0, -1, { x: BLKP.x, y: LAB.y + .1, z: BLKP.z }, 1, 0, 1), 5);
  const e = pts.at(-1), stub = mkLine([e, { x: e.x + 200, y: e.y, z: e.z }], { next: [] }); stub.next.push(stub); return blkL = mkLine(pts, { v: V, next: [stub] });
}
function blkGo(st = 0) { ST.bk = { st, t: 0, far: 0 }; }
function blkOff() { const c = EV.crook; if (ST.bk && c.on && c.r[0] === blkL) offCar(c); c.vmax = 18.5; ST.bk = null; GT.st = 0; }
function blkStep(dt) {
  const B = ST.bk, c = EV.crook, l = blkLine(), v = P.veh; if (v?.kind === 'tuned' && B.st < 2 && v.hp < .6) v.hp = .6;   // 쫓는 동안에는 부딪혀도 버틴다
  EVT.at.chase = Math.max(EVT.at.chase, clock + 40);
  if (!c.on || !c.r.includes(l)) { if (B.st) return B.gone = 1; if (hyp(l.p[0], P.pos) > 210) return; if (EVT.chase) chaseEnd(); if (c.loose) endLoose(c.loose); crookAs('crook'); evPut(c, [l], .1, 0); c.siren = false; c.halt = true; c.goal = { l, s: l.L - .4 }; c.stopT = 0; return; }
  c.wreck = c.bail = 0; if (c.tp?.r) { if ((B.up = (B.up || 0) + dt) > 1.4) { const s = c.s; B.up = 0; evPut(c, [l], s, 0); c.siren = false; c.goal = { l, s: l.L - .4 }; c.halt = !B.st; } } const d = hyp(c, P.pos); c.halt = !B.st; c.vmax = d < 26 ? 20.5 : d < 55 ? 18 : d < 100 ? 14.5 : 10;
  const z = c.z - LAB.z - LAB.hd, x = Math.abs(c.x - LAB.x); GT.st = +(B.st === 1 && x < 8 && z < 26 && z > -5); if (B.st === 1 && x < 20 && z < -5) { B.st = 2; B.t = 0; } if (B.st === 2 && ((B.t += dt) > 9 || c.left < 1.6 && c.v < .3)) { blkOff(); blkHome(); }
}
function chaseChk(m, dt) {
  const B = ST.bk, c = EV.crook, s = stepOf(m), v = P.veh; if (!B) return false; if (B.gone) { fail(m, '검은 차를 놓쳤어요'); return false; } if (B.st === 2) return B.t > 1.6; if (c.on) { s.x = c.x; s.z = c.z; s.y = c.y; } const d = hyp(c, P.pos);
  if (!B.st) { if (v?.kind === 'tuned' && !ST.h) { ST.h = 1; jsay('📝 운전대의 쪽지: “열쇠는 꽂아 뒀음. 제발 누가 좀 태워 줘.”', 4); } if (c.on && v?.kind === 'tuned' && d < 42) { B.st = 1; m.left = 85; s.go = '검은 차 놓치지 않기'; JB.nT = 0; noise(.8, 700, .2, 'bandpass'); beep(170, .7, 'sawtooth', .05, 0, 420); jsay('💨 검은 차가 달아나요!', 2.6); } return false; }
  B.far = d > 180 ? B.far + dt : 0; if (B.far > 2.5) fail(m, '검은 차를 놓쳤어요'); return false;
}
// ---------------------------------------------------------------- 연구소: 담 밖에 있으면 고른 방법(ME.flag.way 1 불도저, 2 열기구)으로 안내한다
const inYard = () => labIn(P.pos.x, P.pos.z) && P.pos.y < LAB.y + 7;
function labGoal() {
  if (inYard()) return null; const v = P.veh, S = v?.S, gate = { x: LAB.x, y: LAB.y, z: LAB.z + LAB.hd + 1, n: '연구소 정문' }; if (S?.air && !S.heli) return { x: LAB.x, y: LAB.y, z: LAB.z + 4, n: '연구소 마당' }; if (S?.work || S?.mech || GT.br) return gate;
  const q = ME.flag.way === 2 ? vehOf('air') : vehs.filter(o => o.type === 'dozer' && !broke(o) && !o.away).sort((a, b) => hyp(a.pos, LAB) - hyp(b.pos, LAB))[0]; return q ? { x: q.pos.x, y: q.pos.y, z: q.pos.z, n: q.S.n, v: 1 } : gate;
}
function throwChk(m, dt) {   // 메카가 던진 검은 차가 땅에 떨어지면 트렁크가 열린다
  const v = stBlk(), s = stepOf(m), g = P.veh?.arm?.o === v ? '검은 차를 멀리 던지기' : '메카로 검은 차 집기'; if (s.go !== g) { s.go = g; JB.nT = 0; } if (!v.held && !ST.u && (v.sink || v.flat > .4 || hyp(v.pos, LAB) > 70)) blkHome(); if (!v.held && !v.thr) { s.x = v.pos.x; s.z = v.pos.z; s.y = v.pos.y; }
  if (v.thr) ST.u = 1; if (ST.u && !v.held && (v.thr?.n || !v.thr)) { if (!ST.t) { beep(150, .2, 'square', .06, 0, 90); for (let i = 0; i < 5; i++) beep(1400 + i * 180, .06, 'sine', .05, .1 + i * .07); } ST.t += dt; } return ST.t > 1.3;
}
// ---------------------------------------------------------------- 이야기
STORY.push(
  { n: '로봇자리', act: 2, won: 50000, re: '천문대 박사는 내 가슴의 빈칸이 로봇자리와 똑같다고 했다. 운석 구덩이에서 파낸 두 번째 조각을 온천에서 씻자, 누군가 나를 “막내야” 하고 불렀다.', b: [
    { skip: () => ME.home > 0, who: 'pirate', s: talkTo('pirate'), hi: '이보게! 자네 오두막에 큰일이 났네!', talk: () => [
      ['fisher', '어젯밤 하늘이 번쩍하더니 오두막 지붕이 새기 시작했어. 침대가 어항이 됐다네.'], ['me', '…혹시 UFO 바람 때문일까요?'], ['fisher', '내가 낚싯대로 찔러 본 것도 조금은 있고.'],
      { ask: [['그럼 저는 어디서 자요?', [['fisher', '걱정 말게. 나는 물에서 건진 건 끝까지 책임진다네.']]], ['낚싯대가 더 큰 원인 같은데요', [['fisher', '…자네, 기억만 없지 눈치는 멀쩡하구먼.']]]] },
      ['fisher', `마침 저 앞 ${houses[HM[1].i].no}번지 주인이 육지로 이사를 가네. 내가 잘 말해서 십만 원짜리를 오만 원에 깎아 놨지.`], ['me', '집이요? 저는 빚이 오억 원인데요!'], ['fisher', '오억이나 오억 오만이나 그게 그거지!'],
      ['fisher', '차고도 두 칸이라네. 앞으로 갈 천문대는 섬 반대쪽 끝이니, 튼튼한 탈것도 하나씩 장만해 두게.']] },
    { skip: () => ME.home > 0, on: () => { ME.flag.hd = 1; ST.mv = 1; }, s: () => { const p = HM[1].it.pos; return see(p.x, p.z, `${houses[HM[1].i].no}번지 푯말에서 집 사기`, { n: HM[1].n }); }, chk: () => ME.home > 0 && !BG.on, end: () => !ST.mv ? null : (ST.mv = 0, [
      ['me', '내 집이다! 지붕도 안 새고, 침대에 물고기도 없어!'], ['sys', '「주거 등록 완료. 차고 한 칸이 비어 있습니다.」'], ['me', '한 칸쯤은 비어 있어도 되잖아.'], ['sys', '「카트. 경차. 카트. 경차.」'], ['me', '…알았어. 돈 모으면 살게.'], ['sys', '「약속으로 저장했습니다. 이제 별빛 천문대로 가십시오.」']]) },
    { who: 'star', s: talkTo('star'), hi: '자, 자네! 그 가슴! 꼼짝 말고 거기 있게!', talk: () => [
      ['prof', '별 모양 빈칸이 다섯 개… 자네, 혹시 하늘에서 왔나?'],
      ...(ME.sq.star?.d ? [['prof', '지난번에는 별 조각을 가져오더니, 이번에는 통째로 왔구먼!']] : []),
      ['me', '저도 몰라요. UFO가 차를 가져갔고, 저는 빚이 오억 원이에요.'],
      { ask: [['UFO를 보신 적 있어요?', [['prof', '사십 년을 기다렸는데 한 번도 못 봤네. 꼭 내가 화장실에 간 사이에 지나간다더군.']]], ['오억 원만 빌려주세요!', [['prof', '이 망원경이 왜 이렇게 낡았는지 아나? 돈이 없어서라네.']]]] },
      ['prof', '일단 큰 망원경으로 로봇자리를 보게. 보면 깜짝 놀랄 걸세!']] },
    { s: () => seeItem('천문대 망원경', '큰 망원경으로 로봇자리 찾기', { n: '큰 망원경' }), chk: starChk, end: [
      ['prof', '보이나? 가슴에 나란히 뜬 작은 별 다섯 개! 자네랑 판박이일세.'],
      ['me', '정말이네… 그럼 저는 별자리예요?'],
      ['prof', '별자리는 알바를 안 하지. 자네는 저쪽 어딘가에서 온 게 분명해.'],
      ['prof', '자네가 나타난 그날 밤, 저 아래 구덩이에도 뭔가 떨어졌네. 땅속 깊이 박혀서 맨손으로는 어림없지.'],
      ['sys', '삑. 삑. 「운석 구덩이 방향. 큰 삽을 준비하십시오.」'],
      ['prof', '그래서 굴삭기를 빌려 놨네. 빌린 사람 이름은… 자네로 적었어.']] },
    { on: () => { ST.dn = ST.w = ST.ok = 0; const v = stDig(); inVeh(v, () => { v.home = { x: CRATER.x, z: CRATER.z - 17.5, y: TY(CRATER.x, CRATER.z - 17.5), yaw: 0 }; }); v.wt = 0; digAt(v, 0); }, s: () => see(DIGP.x, DIGP.z, '굴삭기로 표시된 곳 파기', { veh: 'sdig', o: 'mound', n: '운석 구덩이' }), chk: digChk, end: [
      ['sys', '삑삑삑삑!'], ['me', '나왔다! 별 모양… 인데 진흙 범벅이네.'],
      ['sys', '「세척이 필요합니다. 가까운 온천을 추천합니다. 본인도 같이 씻으십시오.」'], ['me', '…지금 나한테 냄새난다고 한 거야?']] },
    { mem: 2, s: () => seeItem('온천', '솔숲 온천에 들어가 조각 씻기', { n: '솔숲 온천' }), chk: dt => { if (!P.sit?.spa) { ST.t = 0; return false; } return (ST.t += dt) > 2.6; }, end: [
      ['me', '아~ 따뜻하다. 조각도 뽀득뽀득…'], ['capy', '…뀨.'],
      ['mem', '둥근 창밖으로 별이 흐른다. 식탁 위에는 접시가 둥둥 떠다닌다.'],
      ['voice', '“밥 먹을 때는 중력 좀 켜라니까! 국이 또 천장에 붙었잖니.”'],
      ['mem', '까르르 웃는 작은 목소리. 그건… 내 목소리다.'],
      ['voice', '“막내야, 어디 가면 꼭 말하고 가야 한다. 길을 잃으면 데리러 갈게.”'],
      ['me', '막내…? 나한테 가족이 있었어?']] },
  ] },
  { n: '검은 차', won: 50000, re: '세 번째 조각을 검은 차가 먼저 주워 달아났다. 숲속 창고의 튜닝카로 뒤쫓았지만, 검은 차는 높은 담 안으로 사라졌다.', b: [
    { on: () => blkGo(), s: () => { const p = blkLine().p[0]; return see(p.x, p.z, '서쪽 숲길에서 세 번째 조각 신호 찾기', { n: '조각 신호' }); }, chk: dt => { const p = blkLine().p[0], d = hyp(p, P.pos); stPing(d, dt); return d < 17 && EV.crook.on && P.speed < 6; }, at: () => blkLine().p[0], pt: -.07, end: [
      ['me', '신호가 여기서… 어? 저 검은 차 안에서 나는데?'],
      ['black', '“소장님, 목표물을 주웠습니다. 별 모양입니다. 예쁩니다.”'], ['me', '저기요! 그거 제 거예요!'],
      ['black', '“…들켰습니다. 이럴 때는 도망가라고 배웠습니다.”'], ['me', '그걸 왜 다 말하고 있는데요?'],
      ['sys', '「뒤쪽 숲속 낡은 창고에서 빠른 차가 감지됩니다.」']] },
    { on: () => { const v = stVeh('tuned'); const L = ST.lost && (P.veh || !P.kart && !P.sit); blkOff(); ST.lost = 0; if (L) { go(TUNP.x, TUNP.z, HPI); ST.say = '📖 검은 차가 다시 숲길에 나타났어요 · 창고 앞에서 다시 출발!'; } if (v !== P.veh || broke(v)) inVeh(v); if (L) enterVeh(v); blkGo(); }, s: () => { const p = blkLine().p[0]; return see(p.x, p.z, '검은 차에 다가가기', { veh: 'tuned', mv: 1, n: '검은 차' }); }, chk: (dt, m) => chaseChk(m, dt), end: [
      ['me', '담 안으로 들어가 버렸어! 저렇게 높은 담은 처음 봐.'], ['sys', '「세 번째 조각, 담 안쪽. 네 번째 조각도 담 안쪽.」'], ['me', '누가 내 기억을 모으고 있는 거야?']] },
  ] },
  { n: '담 너머', won: 60000, re: '검은 차를 쫓아 비밀 연구소의 담을 넘었다. 연구소 소장이 내 가슴의 별 모양 빈칸을 알아보았다.', b: [
    { on: blkPut, s: () => see(LAB.x, LAB.z + LAB.hd + 9, '높은 담 앞 정문 살펴보기', { n: '정문' }), chk: () => inYard() || Math.hypot(P.pos.x - LAB.x, P.pos.z - LAB.z - LAB.hd - 8) < 11 && P.speed < 4, at: () => ({ x: LAB.x, z: LAB.z + LAB.hd }), end: () => inYard() ? null : [
      ['sign', '“접근 금지. 아무것도 없습니다. 진짜로.”'], ['me', '이렇게까지 말하면 뭔가 있다는 뜻이잖아.'],
      ['sys', '「문 두께 30센티미터. 두드려도 소용없습니다. 들어가는 방법은 두 가지입니다.」'],
      { ask: [['🚜 불도저로 문을 부순다', [['sys', '「마침 길목에 불도저가 서 있습니다. 누가 세워 두었는지는 묻지 마십시오.」']], () => { ME.flag.way = 1; }], ['🎈 열기구로 담을 넘는다', [['sys', '「구름 놀이공원에 열기구가 있습니다. 조금 멀지만 경치가 좋습니다.」'], ['me', '하늘에는 문이 없으니까!']], () => { ME.flag.way = 2; }]] }] },
    { lab: 1, on: blkPut, s: () => see(LAB.x, LAB.z + 6, '높은 담 안으로 들어가기', { lab: 1, n: '연구소 마당' }), chk: dt => { if (P.veh) ST.by = P.veh.S.air ? 2 : 1; return inYard() && P.pos.y < LAB.y + 2.5 && P.speed < 5 && !(P.veh?.S.air) && (ST.t += dt) > .7; }, end: () => [
      ...(GT.br ? [['chief', '누구냐! 문은 여는 거지, 부수는 게 아니야!'], ['me', '초인종이 없어서요.'], ['chief', '…그건 내 잘못이군.']] : ST.by === 2 ? [['me', '사뿐히 내렸어. 완벽한 잠입이야.'], ['chief', '다 보였네. 그렇게 크고 알록달록한 걸로 어떻게 몰래 들어오나?'], ['me', '……']] : [['chief', '누구냐! 대체 어디로 들어온 거지?'], ['me', '그러게요. 저도 신기해요.']]),
      ['chief', '잠깐, 그 가슴의 별 모양 빈칸… 이리 와 보게!']] },
  ] },
  { n: '소장의 비밀', won: 70000, re: '소장은 어릴 때 본 UFO를 증명하려고 메카를 만들었다. 되찾은 조각 두 개가 마지막 밤을 보여 주었다. 나는 그 UFO에서 떨어졌고, 저 위에는 내 가족이 있다.', b: [
    { on: blkPut, who: 'chief', lab: 1, s: () => see(STP.chief.by.x, STP.chief.by.z, '연구소 소장과 이야기하기', { lab: 1, n: '연구소 소장' }), hi: '이쪽일세! 겁먹지 말고!', talk: [
      ['chief', '나는 이 연구소의 소장이네. 자네가 찾는 조각은 내가 두 개 가지고 있지.'], ['me', '돌려주세요! 그건 제 기억이에요.'],
      ['chief', '여덟 살 때 나는 하늘에서 UFO를 봤네. 온 동네에 말했지만 아무도 안 믿었어. 그날부터 내 별명은 ‘뻥튀기’였지.'],
      { ask: [['저는 믿어요', [['chief', '……'], ['chief', '흠, 눈에 먼지가 들어갔군. 이 연구소는 청소가 문제야.']]], ['뻥튀기 소장님…?', [['chief', '그렇게 부르지 말게. 사십 년째 아프네.']]]] },
      ['chief', '그래서 저 메카를 만들었네. UFO를 붙잡아서 모두에게 보여 줄 거야. 그런데 문제가 하나 생겼어.'], ['chief', '…메카 면허 시험에 서른두 번 떨어졌네.'],
      ['chief', '자네가 시험 운전을 해 주면 조각을 돌려주지. 조각은 저 검은 차 트렁크에 있네.'], ['me', '트렁크 열쇠는요?'], ['chief', '트렁크 안에 있지.'], ['me', '…메카로 열어 볼게요.']] },
    { lab: 1, on: () => { ST.u = 0; const v = vehOf('mech'); if (v !== P.veh && (broke(v) || v.away || hyp(v.pos, LAB) > 45) || broke(v)) inVeh(v); if (!ST.bk) blkHome(); }, s: () => see(BLKP.x, BLKP.z, '메카로 검은 차 집기', { lab: 1, veh: 'mech', n: '검은 차' }), chk: (dt, m) => throwChk(m, dt), end: [
      ['chief', '내 차아아아!'], ['me', '트렁크가 열렸어요!'], ['chief', '…실험 12일차에도 이랬는데. 놀라운 성능이군.'], ['sys', '삑삑! 「조각 두 개가 마당에 떨어졌습니다.」']] },
    { mem: 3, lab: 1, s: () => see(...MEMA, '마당에서 세 번째 기억 조각 줍기', { lab: 1, y: LAB.y + .5, oy: LAB.y + .95, o: 'mem', n: '기억 조각' }), end: [
      ['mem', '창 아래로 작은 섬이 보인다. 반짝이는 것들이 줄지어 달린다.'], ['voice', '“저 섬에는 네모난 것들이 사나 봐. 바퀴가 네 개나 있네!”'],
      ['mem', '나는 더 잘 보고 싶어서 문에 몸을 기댄다.'], ['voice', '“막내야, 그 문 고장 났다니까. 어서 떨어…”'], ['me', '…떨어?']] },
    { mem: 4, lab: 1, s: () => see(...MEMB, '마당에서 네 번째 기억 조각 줍기', { lab: 1, y: LAB.y + .5, oy: LAB.y + .95, o: 'mem', n: '기억 조각' }), end: [
      ['mem', '덜컹. 문이 열리고, 별이 빙글빙글 돈다.'], ['voice', '“막내야—!”'], ['mem', '점점 작아지는 둥근 불빛. 노란 등과 분홍 등이 번갈아 깜빡인다.'],
      ['me', '생각났어. 나는 저 UFO에서 떨어졌어.'], ['me', '저건 도둑이 아니야. 우리 집이야!']] },
    { who: 'chief', lab: 1, s: () => see(STP.chief.by.x, STP.chief.by.z, '소장에게 사실을 말하기', { lab: 1, n: '연구소 소장' }), hi: '자네, 표정이 왜 그런가?', talk: [
      ['me', '소장님, UFO를 잡으면 안 돼요. 저기에 우리 가족이 타고 있어요!'], ['chief', '가족? 그럼 자네가… 외계인?'], ['chief', '사십 년 만에 나를 믿어 준 사람이 하필 외계인이라니.'],
      ['me', '그럼 안 잡으실 거죠?'], ['chief', '……'], ['chief', '미안하네. 딱 한 번만, 증거만 남기면 돼. 메카는 자동 운전으로 바꾸면 되고.'], ['me', '자동 운전이요? 그게 더 무서운데요!'],
      ['sys', '삑… 삑… 「다섯 번째 조각 신호. 방향은… 위쪽입니다.」'], ['me', '위? 하늘이잖아. 소장님보다 먼저 UFO를 만나야 해!']] },
  ] },
);
Object.assign(window.demo, { stVeh, stDig, stBlk, blkLine, blkGo, blkOff, blkHome, labGoal, inYard, DIGP, BLKP, STP, itemAt });
