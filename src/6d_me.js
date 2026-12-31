// ================================================================ 나: 소지금, 가방, 능력치(내구도·에너지), 물건의 쓰임, 상점 창
// ME는 기기에 저장되는 진행 상태, BG는 창과 잠깐짜리 효과.  퀘스트용: note(이름, 수)로 쌓인 기록 ME.log, 자유로운 표시 ME.flag, 알림을 받을 함수 목록 onNote
// 물건 [그림, 이름, 값, 효과].  en 에너지, hp 내구도, fast 빨리 달리는 초, n 한 번 살 때 개수, dish 가게 자리에 앉으면 나오는 접시, cook 요리 결과 [물건, 개수], like 선물 호감 배율, d 설명
const ITEMS = {
  cola: ['🥤', '시원한 콜라', 1500, { en: 12, fast: 40, dr: 1 }], milk: ['🥛', '우유', 2800, { en: 18, hp: 6, dr: 1 }], juice: ['🧃', '오렌지주스', 2200, { en: 18, hp: 3, dr: 1 }], water: ['💧', '생수', 900, { en: 10, dr: 1 }], banamilk: ['🍼', '바나나우유', 1700, { en: 17, dr: 1 }],
  chips: ['🍟', '감자칩', 1800, { en: 15 }], choco: ['🍫', '초코과자', 1500, { en: 14 }], cupramen: ['🍜', '컵라면', 1300, { en: 8, dish: 'ramen', d: '편의점에서 뜨거운 물을 부으면 훨씬 든든해요' }], hotcup: ['🍜', '뜨거운 컵라면', 1300, { en: 32, dish: 'ramen' }], jelly: ['🍬', '젤리', 1200, { en: 10 }], samgak: ['🍙', '삼각김밥', 1400, { en: 16 }],
  dosirak: ['🍱', '도시락', 4800, { en: 45, hp: 4, dish: 'gimbap' }], sandwich: ['🥪', '샌드위치', 3200, { en: 30, dish: 'bread' }], gimbap: ['🍙', '김밥', 2700, { en: 27, dish: 'gimbap' }],
  apple: ['🍎', '사과', 1200, { en: 9, hp: 3 }], banana: ['🍌', '바나나', 3500, { en: 11, n: 3 }], orange: ['🍊', '귤', 5900, { en: 7, hp: 3, n: 8 }], carrot: ['🥕', '당근', 1000, { en: 8, d: '토끼가 아주 좋아해요' }], grape: ['🍇', '포도', 6900, { en: 14, hp: 6, n: 4 }],
  ice: ['🍦', '아이스크림', 1500, { en: 14, fast: 15 }], yogurt: ['🍓', '딸기요거트', 1900, { en: 14, hp: 4 }], cheese: ['🧀', '치즈', 4500, { en: 13, n: 4, d: '고양이가 좋아해요' }], cereal: ['🥣', '시리얼', 5900, { en: 18, n: 4 }], jam: ['🍯', '잼', 4300, { en: 14, n: 3 }], coffeemix: ['☕', '커피믹스', 7800, { en: 9, fast: 40, n: 6, dr: 1 }],
  rice: ['🍚', '쌀 4kg', 15900, { cook: ['friedrice', 7] }], ramen5: ['🍜', '라면 5개입', 4200, { cook: ['hotramen', 5] }], mandu: ['🥟', '냉동만두', 7900, { cook: ['gunmandu', 5] }], fpizza: ['🍕', '냉동피자', 6900, { cook: ['pizzaslice', 4] }], egg: ['🥚', '달걀 한 판', 6900, { cook: ['friedegg', 8] }],
  oil: ['🫙', '참기름', 6500, { n: 3, d: '가방에 있으면 요리할 때 한 번씩 들어가 요리가 2개 더 나와요' }],
  friedrice: ['🍛', '볶음밥', 3000, { en: 42, hp: 5 }], hotramen: ['🍜', '끓인 라면', 1500, { en: 32, dish: 'ramen' }], gunmandu: ['🥟', '군만두', 2000, { en: 30 }], pizzaslice: ['🍕', '피자 한 조각', 2200, { en: 30 }], friedegg: ['🍳', '달걀프라이', 1000, { en: 17, hp: 4 }],
  saltbread: ['🥐', '소금빵', 2800, { en: 25, dish: 'bread' }], croissant: ['🥐', '크루아상', 3200, { en: 28, dish: 'bread' }], donut: ['🍩', '딸기도넛', 2500, { en: 20, fast: 20, dish: 'bread' }], baguette: ['🥖', '바게트', 4000, { en: 36, dish: 'bread' }], loaf: ['🍞', '식빵', 4500, { en: 14, n: 4, dish: 'bread' }], anbread: ['🥯', '단팥빵', 1800, { en: 17, dish: 'bread' }], creambread: ['🧁', '크림빵', 2000, { en: 19, dish: 'bread' }], walnutpie: ['🥧', '호두파이', 5500, { en: 45, hp: 4, dish: 'bread' }],
  ramen: ['🍜', '분식집 라면', 4000, { en: 40, dish: 'ramen' }], tteok: ['🍢', '떡볶이', 4500, { en: 38, fast: 30, dish: 'tteok' }], sundae: ['🌭', '순대', 5000, { en: 42, hp: 4, dish: 'gimbap' }], donkatsu: ['🍛', '돈가스', 8000, { en: 70, hp: 8, dish: 'chicken' }], udon: ['🍲', '우동', 5500, { en: 48, hp: 5, dish: 'ramen' }],
  americano: ['☕', '아메리카노', 3500, { en: 18, fast: 80, dr: 1, dish: 'coffee' }], latte: ['☕', '라떼', 4200, { en: 26, fast: 60, dr: 1, dish: 'coffee' }], strawcake: ['🍰', '딸기케이크', 5800, { en: 40, hp: 8, dish: 'cake', like: 1.5 }], pizza: ['🍕', '치즈피자', 13000, { en: 100, hp: 12, dish: 'pizza' }], chicken: ['🍗', '바삭치킨', 18000, { en: 120, hp: 25, dish: 'chicken' }],
  battery: ['🔋', '건전지', 3500, { en: 50, v: '끼우기', d: '몸에 바로 끼우는 비상 전력' }],
  bandage: ['🩹', '반창고', 1500, { hp: 18, v: '붙이기' }], coldmed: ['💊', '감기약', 3000, { hp: 38, v: '먹기' }], vitamin: ['💊', '비타민', 12000, { vit: 600, n: 2, v: '먹기', d: '10분 동안 에너지가 절반만 닳아요' }], mask: ['😷', '마스크', 1000, { wear: 'face', d: '먼지를 걸러서 달릴 때 에너지가 덜 닳아요' }], helmet: ['⛑️', '안전 헬멧', 25000, { wear: 'head', d: '충돌하거나 떨어질 때 덜 다쳐요' }],
  toothbrush: ['🪥', '칫솔', 2500, { brush: 1, n: 3, v: '양치하기', d: '다음에 먹는 음식의 효과가 1.5배가 돼요' }], shampoo: ['🧴', '샴푸', 6900, { shine: 300, n: 2, v: '몸 닦기', d: '5분 동안 몸이 매끈해서 덜 다쳐요' }], tissue: ['🧻', '휴지', 8900, { like: 1.6, d: '집들이 선물로 최고예요' }], soap: ['🧼', '향기 세제', 1000, { like: 1.6, d: '주민에게 선물하기 좋아요' }],
  repairkit: ['🧰', '수리 상자', 9000, { kit: 1, v: '고치기', d: '타고 있거나 바로 옆에 있는 고장 난 차를 새것처럼 고쳐요' }], fuel: ['⛽', '휴대용 연료', 3500, { fuel: 60, v: '넣기', d: '1분 동안 차가 더 빨라져요' }], postcard: ['✉️', '그림엽서', 1000, { d: '우체국 앞 빨간 우체통에 넣으면 얼마 뒤 답장이 와요' }],
  robotbook: ['📘', '로봇의 여행', 13000, { book: '에너지 한도가 20 늘어요' }], cookbook: ['📗', '섬 요리책', 18000, { book: '요리할 때마다 2개씩 더 나와요' }], catbook: ['📕', '고양이 만화', 9000, { book: '동물을 쓰다듬으면 에너지가 차요' }], seabook: ['📘', '바다 백과', 22000, { book: '헤엄이 빨라지고 지치지 않아요' }], mystery: ['📓', '추리소설', 14500, { book: '알바비를 20% 더 받아요' }],
  tulip: ['💐', '튤립 한 다발', 9000, { like: 2 }], rose: ['🌹', '장미 한 송이', 3000, { like: 2 }], babybreath: ['🌼', '안개꽃', 5000, { like: 2 }], sunflower: ['🌻', '해바라기', 4000, { like: 2 }],
  toycat: ['🐱', '고양이 열쇠고리', 1000, { toy: 1 }], toydino: ['🦖', '작은 공룡', 1000, { toy: 1 }], toystar: ['🌟', '별 스티커', 1000, { toy: 1 }], toyorb: ['🔮', '반짝 구슬', 1000, { toy: 1 }],
};
for (const id in ITEMS) { const [i, n, w, o] = ITEMS[id]; ITEMS[id] = { id, i, name: n, won: w, ...o }; }
// 카운터에서 바로 주문하는 것 (진열대가 없는 가게).  값이 다르면 [물건, 값]
const MENU = { bunsik: [['gimbap', 3000], 'ramen', 'tteok', 'sundae', 'donkatsu', 'udon'], cafe: ['americano', 'latte', 'strawcake'], pizza: ['pizza', 'chicken'], gas: ['helmet', 'repairkit', 'fuel'], post: ['postcard'] };
// 가게 자리에 앉아 먹을 수 있는 것
const SEAT = { bunsik: ['ramen', 'tteok', 'udon', 'donkatsu', 'sundae', 'gimbap'], cafe: ['strawcake', 'latte', 'americano'], pizza: ['pizza', 'chicken'], bakery: ['saltbread', 'croissant', 'donut', 'baguette', 'loaf', 'anbread', 'creambread', 'walnutpie'], conv: ['hotcup', 'dosirak', 'sandwich', 'gimbap', 'cupramen'] };
const entry = e => Array.isArray(e) ? e : [e, ITEMS[e].won], TOYS = ['toycat', 'toydino', 'toystar', 'toyorb'], REPLY = ['jelly', 'choco', 'juice', 'bandage', 'donut', 'battery', 'toystar'], THANKS = ['apple', 'milk', 'coldmed', 'battery', 'strawcake'];
const ME_KEY = 'toon-island-me', ME = { v: 1, won: 20000, hp: 100, en: 100, bag: {}, read: {}, wear: {}, pal: {}, log: {}, flag: {}, jobs: [], up: {}, home: 0, cars: [], sq: {}, paint: null, mail: 0 };
const BG = { on: '', sel: null, list: null, q: null, who: null, note: '', dirty: false, saveT: 0, off: false, tired: false, out: false, fast: 0, vit: 0, shine: 0, brush: false, petC: 0, last: null, wonT: '', hpT: -1, enT: -1, lowT: 0 }, el_ = id => document.getElementById(id);
// 개조 단계(UPN = 최대).  내구도·에너지 최대치와 에너지가 닳는 빠르기가 여기서 나온다
var UPN = { hp: 5, en: 5, leg: 5, eco: 5, pad: 5, jump: 3, fix: 3 };
function upL(k) { return ME.up[k] || 0; }
function hpMax() { return 100 + 20 * upL('hp'); }
function enMax() { return 100 + 20 * upL('en') + (ME.read.robotbook ? 20 : 0); }
try {   // 저장된 값은 모양이 맞는 것만 받아들인다
  const o = JSON.parse(localStorage.getItem(ME_KEY)); if (o && o.v === 1) { const num = (k, a, b) => { if (Number.isFinite(o[k])) ME[k] = Math.min(b, Math.max(a, o[k])); }, obj = k => { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) Object.assign(ME[k], o[k]); };
    num('won', 0, 1e9); num('hp', 1, 200); num('en', 0, 220); num('home', 0, 9); num('mail', 0, 999); for (const k of ['read', 'wear', 'pal', 'log', 'flag']) obj(k); for (const k in UPN) if (Number.isInteger(o.up?.[k])) ME.up[k] = clamp(o.up[k], 0, UPN[k]); ME.hp = Math.min(ME.hp, hpMax()); ME.en = Math.min(ME.en, enMax()); if (Array.isArray(o.cars)) ME.cars = o.cars.filter(r => r && typeof r.k === 'string' && /^#[0-9a-f]{6}$/i.test(r.c)).map(r => ({ k: r.k, c: r.c, ...(Number.isFinite(r.hp) && r.hp < 1 ? { hp: clamp(r.hp, 0, 1), br: r.br ? 1 : 0 } : {}) })); if (o.sq && typeof o.sq === 'object') for (const k in o.sq) if (Array.isArray(o.sq[k]?.c)) ME.sq[k] = { c: o.sq[k].c.filter(Number.isInteger), d: o.sq[k].d ? 1 : 0 }; for (const id in o.bag) if (ITEMS[id] && o.bag[id] > 0) ME.bag[id] = Math.min(999, o.bag[id] | 0); if (/^#[0-9a-f]{6}$/i.test(o.paint)) ME.paint = o.paint;
    if (Array.isArray(o.jobs)) for (const m of o.jobs.slice(0, 40)) if (m && typeof m.t === 'string' && typeof m.i === 'string' && Number.isInteger(m.id) && Number.isFinite(m.pay) && (m.left === null || Number.isFinite(m.left)) && Array.isArray(m.steps) && m.steps[m.st] && m.steps.every(s => s && typeof s.a === 'string' && Number.isFinite(s.x) && Number.isFinite(s.z)) && !ME.jobs.some(q => q.id === m.id)) { if (m.k === 'fire' && m.state === 'on') { m.state = 'fail'; m.why = '자리를 비운 사이에 불이 꺼졌어요'; } ME.jobs.push(m); } }
} catch { }
if (!ME.flag.starter) { ME.flag.starter = 1; for (const [id, n] of [['bandage', 3], ['coldmed', 2]]) ME.bag[id] = (ME.bag[id] || 0) + n; BG.dirty = true; }   // 처음 지니는 내구도 회복 물건 (이미 하던 사람도 한 번 받는다)
function saveMe() { if (BG.off) return; posKeep(); BG.dirty = false; BG.saveT = 3; try { localStorage.setItem(ME_KEY, JSON.stringify(ME)); } catch { } }
addEventListener('pagehide', () => saveMe()); document.addEventListener('visibilitychange', () => { if (document.hidden) saveMe(); });
// ---------------------------------------------------------------- 돈과 물건
const onNote = [], note = (k, n = 1) => { ME.log[k] = (ME.log[k] || 0) + n; BG.dirty = true; for (const f of onNote) f(k, n); };
const has = id => ME.bag[id] || 0;
function addItem(id, n = 1) { ME.bag[id] = has(id) + n; note('get:' + id, n); if (ITEMS[id].toy && !ME.flag.toys && TOYS.every(has)) { ME.flag.toys = 1; say('🎉 뽑기 장난감 네 가지를 모두 모았어요!'); msgT = 4; } }
function takeItem(id, n = 1) { if (has(id) < n) return false; if (!(ME.bag[id] -= n)) delete ME.bag[id]; BG.dirty = true; return true; }
function pop(n) { const e = el_('mp'); e.textContent = (n > 0 ? '+' : '−') + won(Math.abs(n)); e.className = n > 0 ? 'up' : 'dn'; void e.offsetWidth; e.classList.add('go'); }
function earn(n, why) { ME.won += n; note('earn', n); if (why) note('earn:' + why); pop(n); for (const [i, f] of [988, 1319].entries()) beep(f, .1, 'square', .04, .1 + i * .08); }
function spend(n) { if (ME.won < n) { say(`돈이 모자라요 · ${won(n)} 필요 (지금 ${won(ME.won)})`); msgT = 2.8; beep(200, .2, 'square', .04, 0, 140); return false; } ME.won -= n; note('spend', n); pop(-n); return true; }
// ---------------------------------------------------------------- 능력치
function feed(q, k = 1) { if (BG.brush) { k *= 1.5; BG.brush = false; } if (q.en) ME.en = Math.min(enMax(), ME.en + q.en * k); if (q.hp) ME.hp = Math.min(hpMax(), ME.hp + q.hp * k); if (q.fast) BG.fast = Math.max(BG.fast, clock) + q.fast; BG.dirty = true; }
function hurtMe(d) {
  if (d < 1 || ME.hp <= 0) return; if (ME.wear.head === 'helmet') d *= .55; if (BG.shine > clock) d *= .6; d *= 1 - .08 * upL('pad'); ME.hp = Math.max(0, ME.hp - d); BG.dirty = true; const e = el_('me'); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); if (ME.hp <= 0) BG.out = true;
}
const crashMe = (S, dv) => hurtMe((dv - 7) * (S === KS ? 1.3 : S.ride ? 1.7 : .8)), fallMe = (v, wet) => { if (!wet && v > 11) hurtMe(Math.min(85, (v - 11) * 4.2)); };
// 내구도가 다 닳으면 정신을 잃고(BG.ko) 화면이 서서히 어두워진 뒤, 의원 침대에서 깨어난다
function faintGo() { if (BG.ko || ST.fd) return; BG.ko = clock || .001; closeBag(); bigMap(false); setMenu(false); say('🛡️ 내구도가 다 닳아서 정신을 잃어요…'); msgT = 2.6; [392, 330, 262, 196].forEach((f, i) => beep(f, .4, 'triangle', .07, i * .22, f * .9)); stFade(faint, { a: 2, hold: 1, z: 1.6, ko: 1 }); }
const koQ = new THREE.Quaternion();
function koPose() { const k = clamp((clock - BG.ko) / .8, 0, 1), a = k * k * 1.5; bot.quaternion.multiply(koQ.setFromAxisAngle(_ox, -a)); bot.position.y += .2 * Math.sin(a); armL.rotation.x = armR.rotation.x = -a * .3; }   // 뒤로 천천히 넘어진다
function faint() {
  BG.out = false; BG.ko = 0; closeBag(); bigMap(false); const q = shops.find(o => o.k === 'clinic'), fee = Math.min(ME.won, 5000), [x, z] = toW(q, -3, -3.4); if (!P.veh) P.kart = false; P.fly = P.k = null; go(x, z, q.a, q.y + .1); P.kart = false;
  { const D = q.d, [bx, bz] = toW(q, 4.6, 1.72 - D), [ex, ez] = toW(q, 3.55, 1.5 - D), h = V3(-q.s, 0, -q.c), u = V3(0, 1, 0), p = V3(bx, q.y + .8, bz); P.sit = { p, e: V3(ex, q.y + .1, ez), yaw: q.a, eye: .7, stand: 1, spn: () => '일어나기', label: () => '일어나기', q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3().crossVectors(h, u), h, u)) }; P.pos.copy(p); P.vis = p.y; P.speed = 0; cam.yaw = q.a - .75; cam.pitch = .5; }
  ME.hp = 60; ME.en = Math.max(ME.en, 50); if (fee) { ME.won -= fee; pop(-fee); } note('faint'); saveMe(); say('🏥 포근의원에서 깨어났어요' + (fee ? ` · 치료비 ${won(fee)}` : '')); msgT = 4.5;
}
const tire = n => { ME.en = Math.max(0, ME.en - n * (1 - .1 * upL('eco'))); BG.dirty = true; };   // 한 번 힘쓰는 일
function updMe(dt, run) {   // step 안에서 매 프레임
  if (BG.out) return faintGo(); const mv = P.speed > .6, sea = ME.read.seabook; let d = 0;
  if (P.sit) { if (ME.en < 50 && !P.sit.follow) d = .8; if (P.sit.spa && ME.hp < hpMax()) { ME.hp = Math.min(hpMax(), ME.hp + dt * 2); BG.dirty = true; } }   // 다 채우려면 먹거나 내 집에서 잔다
  else if (P.veh || P.kart) d = mv || Math.abs(P.veh?.th || 0) > .1 ? P.veh?.S.lite || P.veh?.oars ? -.11 : -.07 : 0;   // 발로 가는 탈것은 조금 더
  else if (P.swim) d = BG.tired ? .15 : mv ? sea ? -.1 : -.3 : -.03; else if (mv) d = run ? ME.wear.face === 'mask' ? -.24 : -.3 : -.05; else if (ME.en < 20) d = .4;
  if (upL('fix') && ME.hp < hpMax()) { ME.hp = Math.min(hpMax(), ME.hp + dt * .05 * upL('fix')); BG.dirty = true; }
  if (d < 0) d *= (BG.vit > clock ? .5 : 1) * (1 - .1 * upL('eco')); if (d) { ME.en = clamp(ME.en + d * dt, 0, enMax()); BG.dirty = true; }
  if (ME.en <= 0 && !BG.tired) { BG.tired = true; say('⚡ 에너지가 다 떨어졌어요 · 무언가 먹거나 내 집에서 자고 오세요'); msgT = 3.4; beep(330, .4, 'triangle', .06, 0, 160); } else if (BG.tired && ME.en > 12) BG.tired = false;
  if (ME.hp < 25 && BG.lowT < clock && msgT <= 0) { BG.lowT = clock + 90; say('🛡️ 내구도가 얼마 안 남았어요 · 약국이나 의원, 온천에 들러 보세요'); msgT = 3.4; }
  if (ME.mail > 0 && (BG.mailT = (BG.mailT ?? 200) - dt) < 0 && msgT <= 0) { BG.mailT = 200; ME.mail--; const q = ITEMS[REPLY[rint(REPLY.length)]]; addItem(q.id); say(`✉️ 육지에서 답장이 왔어요! ${q.i} ${jo(q.name, '이', '가')} 들어 있어요`); msgT = 4; }
  posTick(dt); if ((BG.saveT -= dt) < 0 && BG.dirty) saveMe(); meHud();
}
function meHud() { const w = won(ME.won), h = Math.ceil(ME.hp / hpMax() * 100), e = Math.ceil(ME.en / enMax() * 100); if (w !== BG.wonT) el_('mw').textContent = BG.wonT = w; if (h !== BG.hpT) { BG.hpT = h; const q = el_('mh'); q.style.width = h + '%'; q.classList.toggle('low', h < 25); } if (e !== BG.enT) { BG.enT = e; const q = el_('mn'); q.style.width = e + '%'; q.classList.toggle('low', e < 15); } }
// 쓰고 있는 것: 로봇 머리에 붙는다
let wearG = null;
function showWear() { wearG.helmet.visible = ME.wear.head === 'helmet'; wearG.mask.visible = ME.wear.face === 'mask'; }
function meInit() {   // 8_game.js 끝에서 한 번: 저장된 색·모자를 되살린다
  wearG = { helmet: part(() => { cb('#f2b63c', 0, .235, -.01, .5, .1, .42); cb('#f2b63c', 0, .335, -.01, .42, .06, .35); cb('#f2b63c', 0, .235, .22, .46, .035, .1); cb('#fffdf5', 0, .34, -.01, .09, .065, .37); for (const s of [-1, 1]) cb('#33364a', s * .262, -.02, 0, .02, .26, .05); }), mask: part(() => { cb('#dff3fa', 0, .01, .185, .3, .125, .05); for (const s of [-1, 1]) cb('#dff3fa', s * .222, .1, .05, .015, .02, .28); }) }; head.add(wearG.helmet, wearG.mask);
  if (ME.paint) paintBot(ME.paint); showWear(); meHud();
}
// ---------------------------------------------------------------- 물건 쓰기
const itFx = q => [q.en && `에너지 +${q.en}`, q.hp && `내구도 +${q.hp}`, q.fast && `${q.fast}초 동안 빨리 달리기`, q.cook && `주택 가스레인지에서 요리하면 ${ITEMS[q.cook[0]].name} ${q.cook[1]}개`, q.book && `읽으면 ${q.book}`, q.like === 2 && '주민이 아주 좋아하는 선물', q.toy && '편의점 뽑기 장난감 · 네 가지를 모두 모아 보세요', q.d].filter(Boolean).join(' · ');
const verb = q => q.wear ? ME.wear[q.wear] === q.id ? '벗기' : '쓰기' : q.book ? ME.read[q.id] ? '' : '읽기' : q.v || (q.dr ? '마시기' : q.en ? '먹기' : '');
function kitCar() {   // 수리할 차: 타고 있는 것, 아니면 4미터 안에서 가장 가까운 것
  const ok = o => !o.sink && !(o.flat > .1) && !o.cube && !o.held && ((o.hp ?? 1) < 1 || o.dn), kd = Math.hypot(K.x - P.pos.x, K.z - P.pos.z); if (P.veh) return ok(P.veh) ? P.veh : null; if (P.kart) return ok(K) ? K : null; let b = K.on && !K.flat && kd < 4 && ok(K) ? K : null, d = b ? kd : 4; for (const v of vehs) { const h = Math.hypot(v.pos.x - P.pos.x, v.pos.z - P.pos.z) - v.S.hl * .6; if (h < d && !v.away && Math.abs(v.pos.y - P.pos.y) < 3 && ok(v)) { d = h; b = v; } } return b;
}
function useItem(id) {   // 돌려주는 글은 창 안에 보인다
  const q = ITEMS[id]; if (!has(id)) return '';
  if (q.wear) { const on = ME.wear[q.wear] !== id; if (on) ME.wear[q.wear] = id; else delete ME.wear[q.wear]; showWear(); BG.dirty = true; beep(520, .1, 'sine', .07, 0, on ? 780 : 380); return on ? `${jo(q.name, '을', '를')} 썼어요` : `${jo(q.name, '을', '를')} 벗었어요`; }
  if (q.book) { if (ME.read[id]) return '이미 읽은 책이에요 · 주민에게 선물해 보세요'; ME.read[id] = 1; note('read:' + id); beep(660, .3, 'triangle', .07, 0, 990); return `다 읽었어요! ${q.book}`; }
  if (q.kit) { const o = kitCar(); if (!o) return '고칠 차가 없어요 · 고장 난 차 바로 옆에서 쓰세요'; if (o.tp && !canUp(o)) return '뒤집힌 큰 차는 고칠 수 없어요'; takeItem(id); repair(o); o.hp = 1; { const r = recOf(o); if (r) vhSet(r, 1); } if (smO === o) smO = null; note('use:' + id); for (let i = 0; i < 4; i++) noise(.06, 2400, .14, 'bandpass', i * .13); return `🔧 ${jo(o === K ? '카트' : o.S.n, '을', '를')} 새것처럼 고쳤어요!`; }
  if (q.vit && BG.vit > clock) return '이미 비타민 기운이 넘쳐요'; if (q.brush && BG.brush) return '이가 이미 반짝반짝해요'; if (q.shine && BG.shine > clock) return '몸이 이미 매끈해요';
  if (!q.vit && !q.brush && !q.shine && !q.fuel && !q.fast && (!q.en || ME.en >= enMax() - .5) && (!q.hp || ME.hp >= hpMax() - .5)) return q.en ? '배가 불러요' : '다친 곳이 없어요'; takeItem(id); note('use:' + id);
  if (q.vit) BG.vit = clock + q.vit; if (q.brush) BG.brush = true; if (q.shine) BG.shine = clock + q.shine; if (q.fuel) { P.boost = Math.max(P.boost || 0, clock) + q.fuel; beep(300, .5, 'sine', .07, 0, 620); return '⚡ 1분 동안 차가 더 빨라져요'; }
  const a = Math.round(ME.en), b = Math.round(ME.hp); if (q.en || q.hp || q.fast) feed(q); for (let i = 0; i < 3; i++) noise(.06, q.dr ? 700 : 1500, .09, 'bandpass', i * .14); const g = [Math.round(ME.en) - a, Math.round(ME.hp) - b]; return `${q.i} ` + ([g[0] > 0 && `에너지 +${g[0]}`, g[1] > 0 && `내구도 +${g[1]}`, q.fast && '발이 가벼워졌어요'].filter(Boolean).join(' · ') || (q.d || ''));
}
// ---------------------------------------------------------------- 선물: 호감도는 10마다 ♥ 하나 (최대 5).  하트가 늘 때마다 답례를 준다
const palKey = n => n.K ? 'pet:' + n.name : n.no + ':' + n.name, hearts = n => Math.min(5, (ME.pal[palKey(n)] || 0) / 10 | 0), PETLIKE = { 강아지: ['chicken', 'gunmandu', 'donkatsu', 'sundae'], 고양이: ['milk', 'cheese', 'yogurt'], 토끼: ['carrot', 'apple', 'grape'], 여우: ['egg', 'friedegg', 'grape', 'chicken'] };
function giftTo() { if (P.veh || P.kart || P.sit) return null; let b = null, d = 3; for (const L of [folk, pets, STARS]) for (const n of L) if (n.on && n.item.pos.y > -900) { const e = Math.hypot(n.x - P.pos.x, n.z - P.pos.z); if (e < d && Math.abs(n.y - P.pos.y) < 1.5) { d = e; b = n; } } return b; }
function giveItem(id, n) {
  const q = ITEMS[id]; if (n.K && !(q.en && !q.dr && !q.v || PETLIKE[n.K.n]?.includes(id))) return `${n.name}: (킁킁… 먹을 게 아니네요)`; if (!takeItem(id)) return ''; if (!has(id)) for (const k in ME.wear) if (ME.wear[k] === id) { delete ME.wear[k]; showWear(); }
  const h0 = hearts(n), fav = n.K && PETLIKE[n.K.n]?.includes(id), k = palKey(n); ME.pal[k] = Math.min(60, (ME.pal[k] || 0) + Math.max(1, Math.round(n.K ? fav ? 10 : 4 : q.won / (q.n || 1) / 1000 * (q.like || 1)))); note(n.K ? 'feed' : 'gift'); n.stop = 4.6; const h1 = hearts(n); beep(780, .12, 'triangle', .08, 0, 1040); beep(1040, .2, 'triangle', .07, .12, 1320);
  if (n.K) { n.joy = 4; n.hop = .5; n.K.snd(); return `${n.name}: ${fav ? '아주 좋아하는 거예요!' : '냠냠, 맛있게 먹어요'}` + (h1 > h0 ? ` ${'♥'.repeat(h1)}` : ''); } n.wave = 1.6; speak(n, q.like ? '와, 정말 고마워요! 마음에 쏙 들어요' : '어머, 저 주시는 거예요? 잘 쓸게요!');
  if (h1 > h0) { const t = ITEMS[THANKS[h1 - 1]]; addItem(t.id); return `${n.name} ${'♥'.repeat(h1)} · 답례로 ${t.i} ${jo(t.name, '을', '를')} 받았어요!`; } return `${jo(n.name, '이', '가')} 기뻐해요`;
}
const petted = () => { if (ME.read.catbook && BG.petC < clock) { BG.petC = clock + 15; feed({ en: 8 }); } note('pet'); };
// ---------------------------------------------------------------- 곳곳에서 쓰는 일
function mailCard() { if (!takeItem('postcard')) { say('부칠 엽서가 없어요 · 우체국 창구에서 팔아요'); msgT = 2.6; return; } ME.mail = Math.min(9, ME.mail + 1); note('mail'); noise(.1, 700, .2); say('툭! 엽서가 육지로 출발했어요 ✉️'); }
function hotWater() { if (!takeItem('cupramen')) return say('컵라면이 없어요 · 과자 진열대에 있어요'); addItem('hotcup'); noise(1.3, 1500, .1); say('쪼르륵… 뜨거운 컵라면이 됐어요! 앉아서 드세요'); msgT = 2.6; }
function gacha() { if (!spend(1000)) return; const id = Math.random() < .2 ? null : TOYS[rint(4)]; for (let i = 0; i < 6; i++) beep(400 + i * 90, .06, 'square', .04, i * .07); say('또로록… ' + (id ? ITEMS[id].name + ' 당첨!' : '꽝! 다음 기회에')); if (id) addItem(id); }
function doctor(free) { if (ME.hp >= hpMax() - .5) return free(); if (!spend(5000)) return; ME.hp = hpMax(); note('doctor'); noise(.5, 2400, .08); say('나사를 꽉 조였어요! 내구도가 가득 찼어요'); msgT = 2.8; }
function cookAt() { const L = Object.keys(ITEMS).filter(id => ITEMS[id].cook && has(id)); if (!L.length) { say('요리할 재료가 없어요 · 통통마트에서 쌀이나 만두를 사 오세요'); msgT = 2.8; return; } openPick('🍳 무엇을 요리할까요?', L.map(id => { const q = ITEMS[id], r = ITEMS[q.cook[0]], n = q.cook[1] + (ME.read.cookbook ? 2 : 0) + (has('oil') ? 2 : 0); return [q.i, `${q.name} → ${r.name} ${n}개`, itFx(r), 0, () => { takeItem(id); if (has('oil')) takeItem('oil'); addItem(r.id, n); note('cook'); noise(1.2, 3200, .1); say(`치이익— ${r.name} ${n}개를 만들었어요!`); msgT = 2.8; }]; })); }
// ---------------------------------------------------------------- 창: bag 가방 / shelf 진열대 / till 카운터 / pick 고르기 / offer 알바 고르기 / job 임무와 길찾기.  떠 있는 동안 섬은 잠깐 멈춘다
const cartN = () => SH.basket.length, cartW = () => SH.basket.reduce((s, q) => s + q[1], 0);
function openBag(k = 'bag') { if (BG.on) return; BG.on = k; BG.note = ''; BG.who = k === 'bag' ? giftTo() : null; for (const c in keys) keys[c] = false; drawBag(); el_('bag').style.display = 'flex'; el_('bag').querySelector('.close').focus({ preventScroll: true }); }
function closeBag() { if (!BG.on) return; BG.on = ''; el_('bag').style.display = 'none'; canvas.focus(); saveMe(); }
const openShelf = list => { BG.list = list.map(entry); openBag('shelf'); };
const openTill = q => { const L = (MENU[q.k] || []).map(entry); for (const [id, w] of SH.basket) if (!L.some(e => e[0] === id && e[1] === w)) L.push([id, w]); BG.list = L; BG.q = q; openBag('till'); };
const openPick = (t, rows) => { BG.t = t; BG.list = rows; openBag('pick'); };
const bar = (i, n, v, m, c) => `<div class="bar"><span>${i} ${n}</span><i><u class="${c}" style="width:${v / m * 100}%"></u></i><span>${Math.ceil(v)}/${m}</span></div>`;
function drawBag() {
  const k = BG.on, box = el_('bag').firstElementChild, y = box.querySelector('.list')?.scrollTop || 0; let t, h;
  if (k === 'bag') {
    const L = Object.keys(ITEMS).filter(has); if (!has(BG.sel)) BG.sel = L[0] || null; const q = ITEMS[BG.sel], n = BG.who, vb = q && verb(q), fx = [BG.fast > clock && '👟 빠른 발', BG.vit > clock && '💊 비타민', BG.shine > clock && '✨ 매끈한 몸', BG.brush && '🪥 양치', P.boost > clock && '⚡ 연료'].filter(Boolean); t = '🎒 가방';
    h = `<div class="st">${bar('🛡️', '내구도', ME.hp, hpMax(), 'h')}${bar('⚡', '에너지', ME.en, enMax(), 'n')}</div>${fx.length ? `<small class="fx">${fx.join(' · ')}</small>` : ''}` + (q ? `<div class="two"><div class="list grid">${L.map(id => `<button data-i="${id}" class="${id === BG.sel ? 'on' : ''}" aria-label="${ITEMS[id].name} ${has(id)}개">${ITEMS[id].i}<em>${has(id)}</em>${Object.values(ME.wear).includes(id) ? '<s>✓</s>' : ''}</button>`).join('')}</div><div class="det"><b>${q.i} ${q.name}</b><p>${itFx(q)}</p><div class="act">${vb ? `<button data-a="use" class="go">${vb}</button>` : ''}${n ? `<button data-a="give">${n.name}에게 주기</button>` : ''}</div>${n ? '' : '<small>주민이나 동물 가까이에서 가방을 열면 줄 수 있어요</small>'}</div></div>` : '<p class="none">가방이 비어 있어요 · 가게에서 물건을 골라 카운터에서 계산해 보세요</p>');
  } else if (k === 'pick') { t = BG.t; h = `<div class="list">${BG.list.map(([i, n, d, w, , b, x], j) => `<div class="it"><span class="ic">${i}</span><div>${n}<small>${d}</small></div><button data-p="${j}" class="go">${x || (w ? won(w) : b || '만들기')}</button></div>`).join('')}</div>`; }
  else if (k === 'offer' || k === 'job') [t, h] = jobView(k); else if (VIEW[k]) [t, h] = VIEW[k]();
  else {
    const till = k === 'till', cnt = e => SH.basket.filter(b => b[0] === e[0] && b[1] === e[1]).length; t = till ? `${BG.q.i} ${BG.q.n} 카운터` : '🧺 물건 고르기';
    h = `<div class="list">${BG.list.map((e, j) => { const q = ITEMS[e[0]], c = cnt(e); return `<div class="it"><span class="ic">${q.i}</span><div>${q.name}${q.n ? ` ${q.n}개` : ''} <b>${won(e[1])}</b><small>${itFx(q)}</small></div><span class="cnt"><button data-m="${j}" aria-label="${q.name} 빼기"${c ? '' : ' disabled'}>−</button><em>${c}</em><button data-d="${j}" aria-label="${q.name} 담기">+</button></span></div>`; }).join('')}</div><div class="sum"><span>${cartN() ? `${cartN()}개 · <b>${won(cartW())}</b>` : till ? '주문할 것을 골라 주세요' : '카운터에서 계산해요'}</span>${till ? `<button data-a="pay" class="go"${cartN() ? '' : ' disabled'}>결제하기</button>` : '<button data-a="close" class="go">다 골랐어요</button>'}</div>`;
  }
  box.innerHTML = `<div class="hd">${t}<span class="wn">💰 ${won(ME.won)}</span><button class="close" data-a="close" aria-label="닫기">✕</button></div>${h}<div class="note" role="status">${BG.note}</div>`; const l = box.querySelector('.list'); if (l) l.scrollTop = y; meHud();
}
function checkout() {
  const b = SH.basket, w = cartW(), n = b.length; if (!n) return; if (ME.won < w) { BG.note = `돈이 ${won(w - ME.won)} 모자라요 · 몇 개 빼 주세요`; beep(200, .2, 'square', .04, 0, 140); return drawBag(); }
  spend(w); for (const [id] of b) { addItem(id, ITEMS[id].n || 1); note('buy:' + id); } BG.last = b.at(-1)[0]; const eat = b.some(([id]) => SEAT[BG.q.k]?.includes(id)); b.length = 0; for (let i = 0; i < Math.min(8, n); i++) beep(1250, .07, 'square', .04, i * .16); closeBag(); say(`${n}개, ${won(w)} 계산했어요. ` + (eat ? '자리에 앉아서 드셔도 돼요!' : '가방에 넣었어요!')); msgT = 3.2;
}
// 단추를 누르는 순간 창이 뜨면, 손을 뗄 때의 클릭이 새 창에 떨어져 바로 닫히거나 물건이 눌린다.  그 창에서 누르기 시작한 클릭만 받는다 (detail 0은 키보드)
let pdT = null; addEventListener('pointerdown', e => { pdT = e.target; }, { capture: true, passive: true });
for (const id of ['bag', 'set', 'big']) el_(id).addEventListener('click', e => { if (e.detail && !el_(id).contains(pdT)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
const outTap = (e, el) => e.target === el && pdT === el;   // 바깥을 눌러 바깥에서 뗐다
el_('bag').addEventListener('click', e => {
  if (e.target === el_('bag')) { if (outTap(e, el_('bag'))) closeBag(); return; } const b = e.target.closest('button'); if (!b || !BG.on) return; const D = b.dataset; let foc = null; if (D.j) return jobClick(D.j); if (D.h) return homeClick(D.h);
  if (D.a === 'close') return closeBag(); if (D.a === 'pay') return checkout(); if (D.i) { BG.sel = D.i; BG.note = ''; foc = `[data-i="${D.i}"]`; } if (D.a === 'use') { BG.note = useItem(BG.sel); foc = '[data-a=use]'; } if (D.a === 'give' && BG.who) { BG.note = giveItem(BG.sel, BG.who); foc = '[data-a=give]'; }
  if (D.d) { const q = BG.list[D.d]; SH.basket.push([q[0], q[1]]); BG.note = ''; beep(500, .08, 'sine', .08, 0, 760); foc = `[data-d="${D.d}"]`; } if (D.m) { const q = BG.list[D.m], i = SH.basket.findIndex(o => o[0] === q[0] && o[1] === q[1]); if (i >= 0) SH.basket.splice(i, 1); BG.note = ''; beep(500, .08, 'sine', .08, 0, 340); foc = `[data-m="${D.m}"]`; }
  if (D.p) { const [, , , w, fn] = BG.list[D.p]; if (w && ME.won < w) { BG.note = `돈이 ${won(w - ME.won)} 모자라요`; return drawBag(); } closeBag(); if (w) spend(w); return fn(); }
  drawBag(); el_('bag').querySelector(foc)?.focus({ preventScroll: true });
});
el_('me').addEventListener('click', () => openBag());
{ const b = el_('reset'); let t = 0; b.addEventListener('click', () => { if (Date.now() - t > 4000) { t = Date.now(); b.textContent = '정말 지울까요?'; setTimeout(() => { b.textContent = '지우기'; }, 4000); return; } BG.off = true; try { localStorage.removeItem(ME_KEY); } catch { } location.reload(); }); }
