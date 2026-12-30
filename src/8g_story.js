// ================================================================ 메인 스토리 「별에서 온 배달부」
// 진행은 ME.flag에 숫자로 저장한다: stc 장(0부터), sts 그 장의 몇 번째 대목, mem 찾은 기억 조각 수.  대목마다 단계 하나짜리 임무(sq 'main')를 만들어 길 안내와 표시를 그대로 쓴다
// 대목 b = { s 단계를 만드는 함수, who 말을 걸 사람(STP의 이름), hi 그 사람이 부르는 말, talk 나눌 이야기, end 단계를 마친 뒤의 이야기, at 이야기하며 볼 곳, on 시작할 때, chk(dt, 임무) 참이면 끝, skip 참이면 건너뛴다 }.  장의 act는 그 장부터 시작하는 막
var ST = { on: false, re: 0, t: 0, u: 0, hit: 0, bt: 0, car: null, mg: null, n: 0 }, DL = null;
const WHO = { me: ['🤖', '나'], fisher: ['🎣', '늙은 어부'], doc: ['🩺', '포근의원 의사'], tuner: ['🔩', '개조실 주인'], mech: ['🔧', '서킷 정비사'], letter: ['✉️', '오두막에 놓인 편지'], sys: ['📟', '가슴에서 나는 소리'], mem: ['✨', '되살아난 기억'], voice: ['💫', '누군가의 목소리'], ufo: ['🛸', '하늘의 목소리'], car: ['🏎️', '파란 번개'] };
const memN = () => clamp(ME.flag.mem | 0, 0, 5), stBeat = () => STORY[ME.flag.stc | 0]?.b[ME.flag.sts | 0], stJob = () => ME.jobs.find(m => m.sq === 'main'), roomAt = (k, x, z) => { const q = shops.find(q => q.k === k), w = toW(q, x, z); return { x: w[0], z: w[1], y: q.y + 1.1 }; };
function stWho() { return stJob() && !DL ? stBeat()?.who : null; }   // 지금 이야기를 나눌 차례인 사람
const see = (x, z, go_, o = {}) => ({ a: 'st', x, z, y: o.y ?? TY(x, z), n: o.n || '', go: go_, ...o });
// 정비사가 빌려주는 차, 별이 떨어진 언덕길, 반짝이는 것이 있는 풀밭, 첫 기억 조각이 있는 버섯
const PITS = [[304, 380.3], [312, 380.3]], HILL = { x: 90, z: 320 }, BAIT = [76, 334], CAP = [-21.5, -480.2], LETTER = toW(hutQ, 2.3, 3.7);
function stCar() { if (ST.car) return ST.car; const m0 = matSet; matSet = 'w'; const l = limbo(95), v = addVeh('car', mkCar('sport', '#2f6fd0', 0), l.x, l.y, l.z, 0, { S: { ...CARS.sport, n: '파란 번개', i: '⚡' }, kind: 'sport', c: '#2f6fd0' }); matSet = m0; v.story = 1; return ST.car = v; }
function stCarAt(x, z, yaw) { const v = stCar(); if (v === P.veh) { repair(v); v.hp = 1; return; } v.held = false; v.home = { x, z, y: TY(x, z), yaw }; homeVeh(v); }
function stCarOff() { const v = ST.car; if (!v || v === P.veh) return; v.held = false; v.home = limbo(95); homeVeh(v); }
const talkTo = k => { const y = STP[k].by; return () => see(y.x, y.z, `${y.n}에게 가서 이야기하기`, { n: y.n }); };
function hasCar() { return ME.cars.some(r => r.k !== 'board' && r.k !== 'fbike'); }   // 자전거보다 빠른 것을 샀다
const STORY = [
  { n: '낯선 아침', won: 15000, re: '바다에서 건져졌다는 나는 아무것도 기억나지 않는다. 의사는 내 부품이 이 섬 것이 아니라고 했다. 가슴에는 별 모양 빈칸이 다섯 개 있다.', b: [
    { s: () => sh_(LETTER[0], LETTER[1], '편지 읽기', '오두막 앞에 놓인 편지 읽기', { o: 'letter' }), end: [
      ['letter', '“일어났으면 항구 마을로 오게. 이 오두막이랑 자전거는 자네가 쓰게나.”'],
      ['letter', '“자네를 건진 지 벌써 사흘째라네. 사흘 내내 ‘삐—’ 소리만 내더군. 고장 난 주전자인 줄 알고 물을 끓일 뻔했네. — 늙은 어부”'],
      ['me', '…나는 누구지? 왜 아무것도 생각나지 않을까? 삐빅.']] },
    { who: 'pirate', s: talkTo('pirate'), hi: '오, 주전자가 걸어 다니는군!', talk: [
      ['fisher', '이제 일어났구먼! 몸은 좀 어떤가?'],
      { ask: [['저는 누구예요?', [['fisher', '그걸 나한테 물으면 어쩌나. 이름표도 안 달려 있던데.']]], ['설마 진짜로 물 끓이셨어요?', [['fisher', '…컵라면 딱 한 번만이네. 물 온도가 아주 좋더군.']]]] },
      ['fisher', '사흘 전 밤에 하늘에서… 아, 아니, 바다에서! 바다에서 건졌네. 첨벙 하고!'],
      ['me', '방금 하늘이라고 하셨는데요.'],
      ['fisher', '늙으면 하늘이랑 바다가 헷갈려. 둘 다 파랗지 않은가! 그보다 진찰부터 받게. 포근의원 선생이 용하다네.']] },
    { s: () => { const p = roomAt('clinic', 3.4, -3.7); return sh_(p.x, p.z, '진찰받으며 이야기하기', '포근의원 진료실에서 진찰받기', { y: p.y - .5, n: '포근의원' }); }, at: () => roomAt('clinic', 3.4, -5.1), end: [
      ['doc', '어디 볼까요, 청진기 댈게요. …어머, 심장이 안 뛰네요!'],
      ['me', '크, 큰일인가요?'],
      ['doc', '아니요, 이 섬에서는 다들 안 뛰어요. 아주 정상이에요.'],
      ['doc', '그런데 이상하네요. 이 나사도, 이 전선도 이 섬 부품이 아니에요. 육지 것도 아니고요.'],
      ['doc', '가슴에 별 모양 빈칸이 다섯 개 있는데… 원래 뭔가 들어 있던 자리 같아요.'],
      ['me', '거기에 제 기억이 있었을까요?'],
      ['doc', '그런 건 로봇 개조실 주인이 잘 알아요. 다만 상담료를 꽤 받는답니다. 알바부터 하나 하고 가세요. 가게 앞 노란 피켓을 찾아보세요!']] },
  ] },
  { n: '첫 월급', won: 25000, re: '가슴에서 나는 소리는 잃어버린 기억 조각을 찾는 탐지기였다. 버섯 숲에서 첫 조각을 찾자 별이 가득한 창문이 떠올랐다.', b: [
    { skip: () => Object.keys(ME.log).some(k => k.startsWith('done:')), s: () => { const b = BD.find(b => b.k === 'port'); return see(b.x, b.z, '가게 앞 피켓이나 게시판에서 알바 하나 끝내기', { n: '알바 게시판' }); }, chk: dt => ST.hit && (ST.t += dt) > 3.4, end: [
      ['sys', '삐—! 삑, 삑, 삑!'],
      ['me', '가, 가슴에서 소리가 나!'],
      ['sys', '「기억 장치가 비어 있습니다. 가까운 정비소로 가십시오. 별 다섯 개, 어쩌고저쩌고.」'],
      ['me', '…방금 자기 입으로 어쩌고저쩌고라고 했어?']] },
    { s: () => { const p = roomAt('tune', 3.4, -6); return sh_(p.x, p.z, '가슴의 빈칸 보여 주기', '로봇 개조실에서 상담받기', { y: p.y - .5, n: '로봇 개조실' }); }, at: () => roomAt('tune', 3.4, -7.4), end: () => [
      ['tuner', '어서 와! 상담료는 삼천 원… 잠깐, 그 별 모양 구멍! 공짜로 봐 줄게. 아니, 내가 돈을 낼게!'],
      ['tuner', '이건 기억 장치야. 별 모양 기억 조각 다섯 개가 몽땅 빠졌어. 떨어질 때 섬 여기저기로 흩어졌나 봐.'],
      ['me', '떨어질 때요? 저는 바다에서 건져졌다던데요.'],
      ['tuner', '바닷물에 빠졌다기엔 녹이 하나도 없는데? 아무튼 그 소리는 탐지기야. 조각에 가까워질수록 빨라져.'],
      ['sys', '삑. 삑. 삑. 「통통 버섯 숲 방향.」'],
      ['me', '이번에는 또 멀쩡하게 말하네…'],
      ...(hasCar() ? [] : [['tuner', '버섯 숲? 거기까지 1킬로미터가 넘는데, 설마 저 낡은 자전거로 가려고?'], ['me', '…안 되나요?'],
        ['tuner', '도착하기 전에 체인이 먼저 기억을 잃을걸. 자, 조사비 이만 원! 부릉 오토샵에서 스쿠터라도 한 대 사.'], ['me', '공짜 상담에 돈까지 주시다니. 이 가게, 괜찮은 거예요?']])] },
    { skip: hasCar, on: () => { if (!ME.flag.adv) { ME.flag.adv = 1; earn(20000, 'story'); } }, s: () => { const p = shopPos(shops.find(q => q.k === 'auto')); return see(p.x, p.z, '부릉 오토샵에서 새 탈것 사기', { y: p.y - .9, n: '부릉 오토샵' }); }, chk: () => hasCar() && !BG.on, end: () => ME.flag.adv !== 1 ? null : (ME.flag.adv = 2, [
      ['sys', '「새 탈것 감지. 자전거가 조금 서운해합니다.」'], ['me', '미안해. 그래도 네가 영원한 1호야.'], ['sys', '「새 탈것은 두고 가면 집으로 돌아갑니다. 자전거는 접어서 가지고 다닙니다. 이제 통통 버섯 숲으로 가십시오.」']]) },
    { mem: 1, s: () => see(CAP[0], CAP[1], '버섯 숲에서 첫 기억 조각 찾기', { y: TY(...CAP) + 5.2, oy: TY(...CAP) + 5.9, o: 'mem', n: '기억 조각' }), hint: '🍄 달리면서 작은 버섯부터 밟고 튀어 올라 보세요', end: [
      ['mem', '커다란 창밖으로 별이 강물처럼 흐른다. 작은 두 손이 유리창에 찰싹 붙어 있다.'],
      ['voice', '“창문에 기대지 말랬지. 그 문, 고장 났다니까.”'],
      ['mem', '누군가의 따뜻한 웃음소리. 그리고… 덜컹.'],
      ['me', '…덜컹?']] },
  ] },
  { n: '사라진 차', won: 40000, re: '정비사의 파란 번개를 빌려 언덕길에 갔다가 UFO에게 차를 빼앗겼다. UFO는 차에게 말을 걸었다. 정비사는 믿지 않았고, 나에게는 빚 오억 원이 생겼다.', b: [
    { who: 'racer', s: talkTo('racer'), hi: '어이, 거기 삑삑거리는 친구!', talk: [
      ['mech', '시끄러워서 엔진 소리가 안 들리잖아. 배 속에 알람 시계라도 삼켰냐?'],
      ['me', '별 모양 조각을 찾고 있어요. 혹시 보셨어요?'],
      ['mech', '별 모양? 사흘 전 밤에 서쪽 언덕길로 반짝이는 게 떨어지는 걸 봤지.'],
      { ask: [['태워다 주시면 안 돼요?', [['mech', '나는 바빠. 대신 차를 빌려주지.']]], ['차 좀 빌려주세요!', [['mech', '뻔뻔하군. 마음에 들어.']]]] },
      ['mech', '저 파란 차가 내 보물 1호, ‘파란 번개’다. 세차만 삼백 번 했어. 흠집 하나라도 나면… 알지?'],
      ['me', '당연하죠! 무슨 일이 있겠어요?']] },
    { on: () => { const p = PITS.find(p => Math.hypot(p[0] - P.pos.x, p[1] - P.pos.z) > 3.6) || PITS[0]; stCarAt(p[0], p[1], Math.PI / 2); }, s: () => drive(HILL, '서쪽 언덕길', '파란 번개를 몰고 서쪽 언덕길로 가기', { r: 9, veh: 'story' }), end: () => night > .5 ? [['me', '이 근처일 텐데… 어? 저쪽 풀밭에서 뭔가 반짝여!']] : [['me', '이 근처일 텐데… 너무 밝아서 안 보여. 해가 지면 반짝일지도 몰라.'], ['me', '조금만 기다려 보자. 삐빅.']] },
    { s: () => see(HILL.x, HILL.z, '해가 질 때까지 기다리기'), chk: () => { if (todGo !== null) return false; if (night > .5) return true; skipTo(21.4); return false; } },
    { s: () => sh_(BAIT[0], BAIT[1], '반짝이는 것 줍기', '풀밭의 반짝이는 것 살펴보기', { o: 'cap' }), end: [
      ['me', '찾았다! 기억 조…'], ['me', '…병뚜껑이네.'], ['me', '어? 밤인데 왜 이렇게 환하지?']] },
    { on: () => { ST.u = 0; }, s: () => see(HILL.x, HILL.z, '하늘의 불빛 지켜보기'), chk: ufoScene },
    { who: 'racer', s: talkTo('racer'), hi: '왔군! …그런데 왜 혼자 와?', talk: [
      ['mech', '내 파란 번개는 어디 있지?'],
      ['me', '그게… UFO가 가져갔어요.'],
      ['mech', '……'],
      ['mech', '삼십 년 동안 온갖 변명을 들었지만, 자네가 제일 창의적이야.'],
      ['me', '진짜예요! 차한테 말까지 걸었다니까요. “▲◇, ☆?” 하고요!'],
      ['mech', '…발음이 너무 자연스러운데. 연습했나?'],
      ['me', '어라. 그러게요. 저 왜 이걸 할 줄 알죠?'],
      ['mech', '하늘에서 생긴 일은 별빛 천문대 박사가 제일 잘 알지. 거기 가서 물어봐. 그리고 차값은 달아 둔다. 오억 원.'],
      ['me', '오, 오억이요?!']] },
  ] },
];
// ---------------------------------------------------------------- UFO가 파란 번개를 데려간다 (움직임은 8d_ufo.js의 ufoStep, U.st)
function ufoScene() {
  const v = stCar(); if (ST.u === 3) return !UF; if (P.veh === v) exitVeh(); if (P.veh === v) return false;
  if (!ST.u) { if (v.held || v.away || broke(v) || hyp(v.pos, HILL) > 45) stCarAt(HILL.x, HILL.z, laneNear(HILL, 45)?.[2]?.yaw ?? 1); if (hyp(P.pos, v.pos) > 62) return false; if (night < .5) { if (todGo === null) skipTo(21.4); return false; }
    if (UF) ufoEnd(); const a = Math.atan2(v.pos.x - P.pos.x, v.pos.z - P.pos.z) + .5; UF = EVT.ufo = { o: v, st: 1, ph: 'come', t: 0, x: v.pos.x + Math.sin(a) * 170, y: v.pos.y + 70, z: v.pos.z + Math.cos(a) * 170, vx: 0, vz: 0, tl: 0, bk: 0, s: 0 }; ufoG.visible = true; ST.u = 1; cam.yaw = a - .5 + Math.PI; cam.pitch = -.08; jsay('🛸 하늘에서 이상한 불빛이 내려와요!', 3.4); for (let i = 0; i < 5; i++) beep(500 + i % 2 * 260, .5, 'sine', .05, i * .34, 760 - i % 2 * 260); return false; }
  if (!UF?.st) { ST.u = 0; return false; }
  if (ST.u === 1 && UF.ph === 'fly' && UF.t > .9) { ST.u = 2; const a = Math.atan2(UF.x - P.pos.x, UF.z - P.pos.z); stTalk([['ufo', '“▲◇, ☆? ◎▽ ◇◇ ☆ …?”'], ['car', '……'], ['ufo', '“…◇◇. ☆ ▽▽….”'], ['me', '…지금 차한테 말을 건 거야? 그것도 엄청 공손하게?'], ['me', '잠깐, 그거 빌린 차라고요! 거기 서요!']], () => { ST.u = 3; if (UF) leaveU(UF); note('st:ufo'); }, { cam: [a + Math.PI, -.3, 7] }); }
  return false;
}
// ---------------------------------------------------------------- 대화 창: 섬이 멈춘 사이 화면 아래에 한 줄씩.  아무 데나 누르면 다음 말
// DL = { L 말들, i 지금, f 끝나면, o { at 바라볼 곳, cam [방향, 높이, 거리], mem 기억 장면 }, w 카메라가 자리 잡을 때까지 남은 프레임, k 돌려놓을 카메라 }
function stTalk(L, f, o = {}) { DL = { L: [...L], i: 0, f, o, w: 5, k: null }; }
function dlgCam() {
  const o = DL.o, foot = !P.veh && !P.kart && !P.sit; if (!DL.k) { DL.k = [cam.yaw, cam.pitch, cam.zoom]; let c = o.cam; const y0 = P.yaw;
    if (!c && foot && !o.mem) { const room = a => { let d = .9; while (d < 3.4 && clearAt(P.pos.x + Math.sin(a) * d, P.pos.z + Math.cos(a) * d, P.pos.y, .2, 1.4, 1)) d += .4; return Math.min(d, rayHit(V3(P.pos.x, P.pos.y + 1.3, P.pos.z), V3(Math.sin(a), .1, Math.cos(a)), 3.4, .2)); }; if (o.at) P.yaw = Math.atan2(o.at.x - P.pos.x, o.at.z - P.pos.z); const L = (o.at ? [.62, -.62, 1.15, -1.15, 1.6, -1.6].map(a => Math.PI + a) : [.5, -.5, 1, -1]).map(a => P.yaw + a), D = L.map(room), j = D.findIndex(d => d > 3.2); c = [L[j < 0 ? D.indexOf(Math.max(...D)) : j], o.pt ?? .1, 3.3]; if (o.at) DL.k[0] = P.yaw + Math.PI; else P.yaw = y0; } DL.c = c; }
  if (DL.c) { cam.fpv = cam.cut = false; [cam.yaw, cam.pitch, cam.zoom] = DL.c; } if (foot) P.speed = 0; if (!o.mm && !o.cam) { const w = innerWidth, h = innerHeight; camera.setViewOffset(w, h, 0, Math.min(h * .22, 84), w, h); }   // 창에 가리지 않게 그림을 위로 민다
}
VIEW.dlg = () => {
  const q = DL.L[DL.i]; if (q.ask) return ['', `<div class="dl"><span class="fc">🤖</span><div><b>나</b><div class="ak">${q.ask.map((a, j) => `<button data-s="${j}">${a[0]}</button>`).join('')}</div></div></div>`];
  const [i, n] = WHO[q[0]]; return ['', `<div class="dl"><span class="fc">${i}</span><div><b>${n}</b><p>${q[1]}</p></div></div><div class="df"><button data-s="skip">건너뛰기</button><button data-s="next" class="go">${DL.i < DL.L.length - 1 ? '다음 ▸' : '확인'}</button></div>`];
};
const dlgOn = on => { document.body.classList.toggle('dl', on); el_('bag').classList.toggle('dlg', on); dlgMem(on); }, dlgMem = on => { const o = DL?.o, w = on && DL?.L[DL.i]?.[0]; if (o?.mem && (w === 'mem' || w === 'voice')) o.mm = 1; el_('bag').classList.toggle('mem', !!on && !!o?.mm); }, dlgBeep = () => { const q = DL.L[DL.i], w = q?.[0]; if (!w) return; const f = { me: 720, fisher: 260, mech: 210, doc: 520, tuner: 460, sys: 1250, prof: 300, capy: 560, black: 190, sign: 330, chief: 235, mom: 820, dad: 350, sis: 980, folk: 440, mem: 620, voice: 390, letter: 330, ufo: 900 }[w] || 0; if (f) for (let i = 0; i < 3; i++) beep(f * (1 + (i * 7 % 3) * .09), .07, w === 'ufo' ? 'sine' : 'triangle', .045, i * .075); };
function dlgEnd() { const { f, k } = DL; dlgOn(false); camera.clearViewOffset(); if (k) [cam.yaw, cam.pitch, cam.zoom] = k; DL = null; if (BG.on === 'dlg') closeBag(); f?.(); }
function dlgNext(a) {
  const q = DL.L[DL.i]; if (q.ask) { const c = q.ask[+a]; if (!c) return; DL.L.splice(DL.i + 1, 0, ...c[1]); c[2]?.(); } else if (a === 'skip') { const j = DL.L.findIndex((q, i) => i > DL.i && q.must); if (j < 0) return dlgEnd(); DL.i = j - 1; } if (++DL.i >= DL.L.length) return dlgEnd(); dlgMem(true); drawBag(); dlgBeep(); el_('bag').querySelector('[data-s=next]')?.focus({ preventScroll: true });
}
el_('bag').addEventListener('click', e => { if (BG.on !== 'dlg') return; e.stopImmediatePropagation(); dlgNext(e.target.closest('[data-s]')?.dataset.s); }, true);
addEventListener('keydown', e => { if (BG.on !== 'dlg') return; e.stopImmediatePropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return; const f = document.activeElement?.closest?.('#bag [data-s]'), c = e.code; if ((c === 'Enter' || c === 'Space') && f) return; if (/^(Key|Digit|Space|Enter|Esc|Arrow)/.test(c)) e.preventDefault(); if (e.repeat) return; if (c === 'Escape') dlgNext('skip'); else if (/^Digit[12]$/.test(c)) dlgNext(c.at(-1) - 1); else if (c === 'KeyE' || c === 'Enter' || c === 'Space') dlgNext(); }, true);
// 장 제목
const chapEl = document.createElement('div'); chapEl.id = 'chap'; chapEl.setAttribute('role', 'status'); document.body.append(chapEl);
function chapCard(a, b) { chapEl.innerHTML = `<small>${a}</small><b>${b}</b>`; chapEl.classList.remove('go'); void chapEl.offsetWidth; chapEl.classList.add('go'); [392, 523, 659].forEach((f, i) => beep(f, .5, 'sine', .06, i * .16)); }
// ---------------------------------------------------------------- 진행
function stEnter() {   // 지금 대목을 시작한다 (불러왔을 때와 실패한 뒤에도)
  const o = stJob(), b = stBeat(); if (o) ME.jobs.splice(ME.jobs.indexOf(o), 1); ST.t = ST.hit = ST.bt = ST.h = 0; if (!b) return; if (b.skip?.()) return stTell(b);
  b.on?.(); const m = { ...job('side', '📖', STORY[ME.flag.stc | 0].n, '', 0, null, [b.s()]), sq: 'main', q: '메인 스토리', id: 1 + Math.max(0, ...ME.jobs.map(o => o.id)) }; ME.jobs.push(m); if (HS.g.k === b.who) HS.g.hi = 0; if (NAV?.job === undefined || !ME.jobs.some(q => q.id === NAV.job)) navTo(m); jsay(ST.say || `📖 ${goText(m)}`, 4); ST.say = 0; saveMe();
}
const stTell = b => { const L = typeof b.end === 'function' ? b.end() : b.end; L ? stTalk(L, stNext, { at: b.at?.(), mem: b.mem, pt: b.pt }) : stNext(); };
function storyDone(m) {   // 대목 하나를 마쳤다
  const b = stBeat(); ME.jobs.splice(ME.jobs.indexOf(m), 1); JB.use.delete(m.id); dropNav(m); if (!b) return; if (b.mem) { ME.flag.mem = Math.max(memN(), b.mem); memShow(); [784, 988, 1175, 1568, 1976].forEach((f, i) => beep(f, .3, 'sine', .07, i * .09)); note('st:mem'); } stTell(b);
}
function storyFail() { ST.re = clock + 4; if (ST.bk) { ST.lost = P.veh?.kind === 'tuned' && ST.bk.st === 1; } }
const chapNo = c => { let a = ''; if (STORY[c].act) a = `제${STORY[c].act}막 · `; return `${a}제${c + 1}장`; };
function stMeet(n) { const b = stBeat(); n.stop = 9; stTalk(typeof b.talk === 'function' ? b.talk() : b.talk, () => { const m = stJob(); if (m) storyDone(m); }, { at: n }); }
function stNext() {
  const c = ME.flag.stc | 0, q = STORY[c]; ME.flag.stc = c; ME.flag.sts = (ME.flag.sts | 0) + 1; if (ME.flag.sts < q.b.length) return stEnter(); ME.flag.stc = c + 1; ME.flag.sts = 0; note('st:ch'); earn(q.won, 'story'); saveMe();
  if (STORY[c + 1]) { chapCard(chapNo(c + 1), STORY[c + 1].n); stEnter(); } else { ST.on = false; storyEnd(); }
}
onNote.push(k => { if (k.startsWith('done:') && ST.on && stBeat()?.skip) { ST.hit = 1; ST.t = 0; } });
function storyStep(dt) {
  if (TTL.on || TTL.sw > 0) return; if (DL) { if (BG.on === 'dlg') return; if (DL.op) return dlgEnd(); if (BG.on) return; dlgCam(); if (DL.w-- > 0) return; DL.op = 1; redraw = true; openBag('dlg'); if (BG.on === 'dlg') { dlgOn(true); dlgBeep(); el_('bag').querySelector('[data-s=next]')?.focus({ preventScroll: true }); } return; }
  if (ST.fd) return; if (ST.bk) blkStep(dt); if ((ST.ti = (ST.ti || 0) - dt) < 0) { ST.ti = 2; tidyCars(); }
  const b = stBeat(); if (!ST.on) { if (b && ME.flag.hut && msgT <= 0 && !BG.on) { ST.on = true; if (!(ME.flag.sts | 0)) chapCard(chapNo(ME.flag.stc | 0), STORY[ME.flag.stc | 0].n); stEnter(); } return; }
  if (ST.re) { if (clock > ST.re) { ST.re = 0; stEnter(); } return; } const m = stJob(); if (!m || !b) return; if (b.mem && !b.chk) return memStep(m, b, dt);
  const s = stepOf(m); if (s.veh && s.a === 'st') { const v = vehOf(s.veh); if (broke(v)) return fail(m, `${jo(v.S.n, '이', '가')} 망가졌어요`); if (v === P.veh) useCar(m, v); } if (b.chk?.(dt, m)) storyDone(m);
}
function stPing(d, dt) { if (d < 240 && (ST.bt -= dt) < 0) { ST.bt = clamp(d / 42, .2, 3.4); beep(1320, .05, 'sine', .045); if (d < 60) beep(1760, .04, 'sine', .03, .07); } }
function memStep(m, b, dt) {   // 기억 조각: 가까울수록 신호음이 빨라지고, 몸이 닿으면 얻는다
  const s = stepOf(m), d = Math.hypot(s.x - P.pos.x, s.oy - P.pos.y - .6, s.z - P.pos.z), g = propOf('mem'); if (g.visible) g.rotation.y += dt * 1.8; if (b.hint && d < 45 && !ST.h && msgT <= 0) { ST.h = 1; jsay(b.hint, 5); } stPing(d, dt); if (d < 1.7) storyDone(m);
}
function storyTab() {
  const c = ME.flag.stc | 0, m = stJob(), n = memN(), q = STORY[c]; return (q ? `<div class="it"><span class="ic">📖</span><div>제${c + 1}장 ${q.n}<small>${m ? '지금 할 일: ' + goText(m) : '이야기가 이어지는 중이에요'}</small></div>${m ? NAV?.job === m.id ? '<span class="nw">안내 중</span>' : btn('go:' + m.id, '안내', 'go') : ''}</div>` : endRows()) + sigRows()
    + rowH('✨', `기억 조각 ${'★'.repeat(n)}${'☆'.repeat(5 - n)}`, n > 4 ? '가슴의 별 모양 빈칸을 모두 채웠어요' : n ? '가슴의 별 모양 빈칸을 하나씩 채우고 있어요' : '가슴에 별 모양 빈칸이 다섯 개 있어요', '') + `<div class="hd2">지난 이야기</div>` + (STORY.slice(0, c).map((q, i) => rowH('📕', `제${i + 1}장 ${q.n}`, q.re, '')).join('') || '<p class="none sm">아직 없어요</p>');
}
// ---------------------------------------------------------------- 물건과 가슴의 별
const starP = (r, x = 0, y = 0) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
PROPS.letter = () => { cb('#8a5a3a', 0, -.3, 0, .1, 1.3, .1); cb('#4d86c4', 0, 1, 0, .42, .3, .56); cb('#33506e', 0, 1.3, 0, .46, .06, .6); cb('#fffdf5', 0, 1.07, .3, .3, .2, .06); cb('#e8433b', 0, 1.13, .335, .07, .07, .02); cb('#ffcf4d', .24, 1.08, -.1, .04, .28, .1); };
PROPS.cap = () => { cyl('#ffd45e', 0, .02, 0, .11, .05, .13, 12); mesh(new THREE.OctahedronGeometry(.13), glow('#fff6c0'), 0, .42, 0); };
PROPS.mem = () => { const w = glow('#ffe066'), s = new THREE.Shape(starP(.55).map(p => new THREE.Vector2(...p))); mesh(new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: false }).translate(0, 0, -.1), w, 0, 0, 0); };
function memShow() { const n = memN(), m0 = matSet, on = '#ffd45e', off = '#8a90a6'; if (ST.mg) { bot.remove(ST.mg); ST.mg.traverse(o => o.geometry?.dispose()); } matSet = 'w'; ST.mg = part(() => { for (let i = 0; i < 5; i++) { extrude(i < n ? on : off, starP(.03, (i - 2) * .058, .69), 'z', .186, .196); const a = Math.PI / 2 - i * Math.PI * .4; extrude(i < n ? on : off, starP(.045, -Math.cos(a) * .075, .63 + Math.sin(a) * .075), 'z', -.25, -.238); } }); matSet = m0; bot.add(ST.mg); }
memShow(); const stGoal = () => { const m = stJob(); return m && goalOf(m); }; marks.push({ i: '📖', get on() { return !!stGoal(); }, get x() { return stGoal()?.x; }, get z() { return stGoal()?.z; } });
{ const base = updLife; updLife = dt => { base(dt); storyStep(dt); }; }
Object.assign(window.demo, { ST, STORY, stBeat, stJob, stEnter, stNext, stWho, storyTab, stCar, stTalk, dlgNext, memShow, chapCard }); Object.defineProperties(window.demo, { DL: { get: () => DL }, UFO: { get: () => UF } });
