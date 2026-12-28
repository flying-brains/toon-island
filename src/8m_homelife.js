// ================================================================ 집에 사는 주민
// 섬의 모든 집에서 누가 무엇을 하는지는 dayOf(집, 식구, 시각)로 그때그때 계산만 한다.  몸은 플레이어가 부지에 들어온 집 한 채에서만 HL.n 셋을 빌려 쓴다
// n.a 하는 일, n.at 자리 { x, y, z, yaw, k, f }, n.rm 돌아다니는 방, n.f 층.  HL.n[3]은 배달 받으러 나오는 주민(HL.D)이 쓴다
var HL = { h: null, t: 0, hi: 0, D: null, sk: false, S: [], n: [0, 1, 2, 3].map(i => { addFolk({ look: i * 5 + 2 }); const n = folk.pop(); n.on = false; n.a = null; n.item.pri = .8; n.item.r = 1.9; n.item.label = () => n.a === 'sleep' ? `자고 있는 ${n.name}에게 말 걸기` : jo(n.name, '과', '와') + ' 이야기하기'; n.item.act = () => hlTalk(n); return n; }) };
// 이불, 책, 받아 든 상자.  이불과 책은 주민 몸에 붙는다
{ const q = part(() => { cb('#8fbbea', 0, -.02, 0, .81, .76, .44); cb('#fffdf5', 0, .66, 0, .82, .1, .46); cb('#7aa9dc', 0, .3, 0, .82, .06, .45); }), b = part(() => { for (const s of [-1, 1]) rotAt(s * .085, 0, 0, 0, () => cb(s > 0 ? '#e8705a' : '#d85f4a', 0, 0, 0, .165, .22, .02)); cb('#fffdf5', 0, .01, -.016, .3, .2, .014); }); for (const n of HL.n) { n.qu = q.clone(); n.bk = b.clone(); n.bk.position.set(0, .62, .4); n.bk.rotation.x = -.5; n.m.add(n.qu, n.bk); n.qu.visible = n.bk.visible = false; } }
const hlBox = part(() => { cb('#d9ae78', 0, 0, 0, .42, .32, .34); cb('#fff3d6', 0, 0, 0, .09, .325, .346); }); hlBox.visible = false; scene.add(hlBox);
const hl01 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, famOf = h => h.fam ??= PEOPLE.filter(p => p.no === h.no).slice(0, 3), forSale = h => HM.some((m, j) => j && j !== ME.home && houses[m.i] === h), lived = h => !myHome(h) && !forSale(h);
function dayOf(h, k, T = tod) {   // k번째 식구가 T시에 하는 일.  'out'이면 집에 없다
  if (fvBusy(h)) return 'out'; const p = famOf(h)[k], r = hl01(h.i + 1, k + 1), kid = p.size < .8, stay = !kid && r < (k ? .3 : .72), t = (T + 24 - (hl01(k + 5, h.i) - .5)) % 24, any = (L, s) => L[hl01(h.i * 3 + k, s) * L.length | 0];
  if (t < 6.4 || t >= (kid ? 21 : 22.8)) return 'sleep'; if (t < 7.1) return k ? 'wash' : 'cook'; if (t < 8.2) return 'eat';
  if (t < 18) { if (kid) return t < 15 ? 'out' : 'play'; if (!stay) return 'out'; return t < 10 ? 'tidy' : t < 12 ? any(['read', 'desk', 'tidy'], 1) : t < 13 ? 'eat' : t < 15 ? any(['tv', 'read', 'desk'], 2) : t < 16.4 ? 'out' : any(['read', 'tidy', 'desk'], 3); }
  if (t < 18.9) return k ? kid ? 'play' : any(['tv', 'read', 'tidy'], 4) : 'cook'; if (t < 19.9) return 'eat'; return kid ? 'play' : any(['tv', 'read', 'desk', 'tv'], 5 + k);
}
// ---------------------------------------------------------------- 자리 찾기: 가구를 만들 때 층 그룹에 적어 둔 앉고 눕고 서는 곳(hlAt)
const HLW = { sleep: ['bed', 'sofa'], eat: ['eat', 'sofa'], tv: ['sofa'], read: ['sofa', 'desk'], desk: ['desk', 'sofa'], cook: ['cook'], wash: ['brush', 'sink'] }, HLR = { tidy: ['living', 'dining', 'family', 'master', 'guest', 'hall'], play: ['play', 'kids', 'family', 'living', 'hall'] };
const hlRoom = (h, x, z, f) => h.rooms.find(r => r.f === f && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
function hlSpots(h) { const o = []; for (let f = 0; f < h.p.st; f++) for (const [k, a, b] of h.G['f' + f].hl || []) { const [x, z] = toW(h, a.x, a.z), [u, w] = toW(h, b.x, b.z); o.push({ k, f, x, y: a.y + h.y, z, yaw: Math.atan2(u - x, w - z), rm: hlRoom(h, a.x, a.z, f), n: null }); } return o; }
function hlFree(h, rm) { const y = h.y + h.p.Fy(rm.f); for (let k = 0; k < 30; k++) { const [x, z] = toW(h, lerp(rm.x0 + .6, rm.x1 - .6, Math.random()), lerp(rm.z0 + .6, rm.z1 - .6, Math.random())), c = V3(x, y, z); gather(c, 1.5); const q = clearAt(x, z, y, .32, 1.2, false); if (q && Math.abs(q.y - y) < .2) return q; } return null; }
function hlSpot(h, k, a) {
  const kid = famOf(h)[k].size < .8, fit = a === 'sleep' ? s => s.k === 'sofa' ? 9 : s.rm?.k === 'kids' ? kid ? 0 : 5 : s.rm?.k === 'master' ? kid ? 3 : k * .1 : 2 : a === 'tv' ? s => { const t = h.items.find(i => i.id === 'TV' && Math.abs(i.pos.y - s.y) < 1.6 && hyp(i.pos, s) < 5 && Math.cos(Math.atan2(i.pos.x - s.x, i.pos.z - s.z) - s.yaw) > .75); return t ? hyp(t.pos, s) : 99; } : s => hl01(s.x, s.z);
  for (const w of HLW[a]) { const L = HL.S.filter(s => s.k === w && !s.n).map(s => [fit(s), s]).filter(s => s[0] < 90).sort((x, y) => x[0] - y[0]); if (L.length) return L[0][1]; } return null;
}
// ---------------------------------------------------------------- 들이고 내보내기
function hlOff(n) { if (n.id?.n === n) n.id.n = null; n.id = null; if (n.at) n.at.n = null; if (n.dk) n.dk.on = true; n.at = n.rm = n.a = n.goal = n.dk = null; n.on = n.m.visible = n.qu.visible = n.bk.visible = false; n.y = n.item.pos.y = -999; if (bubN === n) bubT = 0; }
function hlPut(h, k, a) {
  const p = famOf(h)[k], n = HL.n.slice(0, 3).find(n => !n.on); if (!n || p.n) return null; let s = null, rm = null, q = null; if (HLW[a]) s = hlSpot(h, k, a); if (!s) { if (HLW[a]) a = a === 'tv' || a === 'eat' ? 'read' : 'tidy'; if (HLW[a]) s = hlSpot(h, k, a); if (!s) { if (!HLR[a]) a = 'tidy'; for (const w of HLR[a]) for (const r of h.rooms) if (!q && r.k === w && (q = hlFree(h, r))) rm = r; if (!q) return null; } }
  n.id = null; setId(n, p); const o = s || q; if (s) { s.n = n; if (a === 'desk' && s.k === 'sofa') a = 'read'; } Object.assign(n, { on: true, a, k, at: s, rm, f: (s || rm).f, x: o.x, y: s && s.k !== 'cook' && s.k !== 'brush' && s.k !== 'sink' ? o.y : h.y + h.p.Fy((s || rm).f), z: o.z, yaw: s ? s.yaw : Math.random() * 6, want: s?.yaw, v: 0, stop: 0, wave: 0, hop: 0, stuck: 0, talk: 0, gasp: 0, sk: 0, met: true, goal: null, w: 1 + Math.random() * 3, zz: 0 }); n.m.rotation.set(0, n.yaw, 0); n.qu.visible = a === 'sleep' && s?.k === 'bed'; n.bk.visible = a === 'read' && !!s;
  if (a === 'sleep' && s?.rm) { const l = h.lamps['r' + h.rooms.indexOf(s.rm)]; if (l?.on) { l.on = false; n.dk = l; } }
  if (a === 'tv') { const t = h.items.find(i => i.id === 'TV' && Math.abs(i.pos.y - n.y) < 1.6 && hyp(i.pos, n) < 5); if (t?.label() === 'TV 켜기') t.act(); } if (a === 'desk') { const t = h.items.find(i => i.id === '컴퓨터' && Math.abs(i.pos.y - n.y) < 1.6 && hyp(i.pos, n) < 1.6); if (t?.label() === '컴퓨터 켜기') t.act(); } hlLive(n, .001); return n;
}
function hlSeen(n) {   // 플레이어가 보고 있는 주민은 자리를 바꾸지 않는다
  if (hyp(n, P.pos) < 3 || cam.cut) return true; if (!inView(n)) return false; const o = camera.position, d = V3(n.x - o.x, n.y + .7 - o.y, n.z - o.z), l = d.length(); gather(P.pos, 14); return rayHit(o, d.divideScalar(l), l, 0) > l - .3;
}
function hlTurn(h, all) {   // 시간표가 바뀐 식구를 안 보이는 사이에 옮긴다.  all: 처음 들어왔거나 시간을 건너뛰었다
  famOf(h).forEach((p, k) => {
    const n = HL.n.find(n => n.on && n.id === p), a = dayOf(h, k); if (n) { if (n.a0 === a || HL.D?.n === n || !all && hlSeen(n)) return; hlOff(n); } if (a === 'out' || p.n) return; const m = hlPut(h, k, a); if (m) { m.a0 = a; if (!all && hlSeen(m)) hlOff(m); }
  });
}
function hlClear() { for (const n of HL.n) if (n.on && n !== HL.D?.n) hlOff(n); if (!HL.D) hlBox.visible = false; HL.S = []; }
// ---------------------------------------------------------------- 동작
const _hm = new THREE.Matrix4(), _hx = V3(), _hy = V3(), _hz = V3(0, 1, 0);
function hlRest(n, dt, d) {   // 앉거나 누운 몸
  const s = n.at, b = n.b, see = d < 5 && Math.abs(n.y - P.pos.y) < 2, a = n.a, t = clock + n.k * 1.7; n.wave = Math.max(0, n.wave - dt); n.m.visible = hyp(n, camera.position) < 60; n.m.castShadow = false;
  if (s.k === 'bed') {   // 머리는 머리판 쪽, 등은 매트리스 위
    const T = n.top * n.size; _hy.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw)); _hx.crossVectors(_hy, _hz); n.m.quaternion.setFromRotationMatrix(_hm.makeBasis(_hx, _hy, _hz)); n.m.position.set(s.x - _hy.x * T, s.y + Math.sin(t * 1.5) * .012, s.z - _hy.z * T); b[1].rotation.set(0, Math.sin(t * .13) * .5, 0); b[2].rotation.set(0, 0, .1); b[3].rotation.set(0, 0, -.1); b[4].rotation.x = b[5].rotation.x = 0; n.qu.scale.setScalar(1); n.item.pos.set(s.x - _hy.x * .5, s.y + .35, s.z - _hy.z * .5); n.y = s.y - .62; return;
  }
  const y = s.y - .4 * n.size + .03; n.m.position.set(s.x, y, s.z); n.y = y; n.yaw = s.yaw; n.m.rotation.set(0, s.yaw, 0); b[4].rotation.x = b[5].rotation.x = -1.5; const tp = clamp(wrapA(Math.atan2(P.pos.x - s.x, P.pos.z - s.z) - s.yaw), -1.1, 1.1); n.head = lerp(n.head, see && !P.veh ? tp : a === 'tv' || a === 'desk' ? 0 : Math.sin(t * .4) * .2, 1 - Math.exp(-dt * 4)); const up = Math.max(0, Math.sin(t * 1.6));
  b[1].rotation.set(a === 'read' && !see ? .3 : a === 'eat' ? up * .22 : 0, n.head, 0); if (a === 'sleep') { b[1].rotation.set(.35, 0, .25); b[2].rotation.set(-.4, 0, -.05); b[3].rotation.set(-.4, 0, .05); } else if (a === 'desk') { b[2].rotation.set(-1.15 + Math.sin(t * 13) * .05, 0, .12); b[3].rotation.set(-1.15 + Math.sin(t * 11 + 1) * .05, 0, -.12); } else if (a === 'read') { b[2].rotation.set(-1.05, 0, .28); b[3].rotation.set(-1.05, 0, -.28); } else if (a === 'eat') { b[2].rotation.set(-.8, 0, .05); b[3].rotation.set(-.9 - up * .95, 0, -.2 * up); } else { b[2].rotation.set(-.55, 0, 0); b[3].rotation.set(-.55, 0, 0); }
  if (n.wave > 0) { const q = Math.min(1, n.wave * 4); b[3].rotation.set(lerp(-.5, 0, q), 0, lerp(.07, 2.6 + Math.sin(clock * 14) * .3, q)); } n.item.pos.set(s.x + Math.sin(s.yaw) * .15, s.y + .4, s.z + Math.cos(s.yaw) * .15);
}
function hlLive(n, dt) {
  const h = HL.h, d = hyp(n, P.pos), s = n.at, b = n.b; if (n.id?.n !== n) return hlOff(n); n.stop = Math.max(0, n.stop - dt);
  if (s && P.sit && P.sit.seat !== 0 && s.k !== 'bed' && hyp(P.pos, s) < .8 && Math.abs(P.pos.y - s.y) < .9) { speak(n, '아, 앉으세요! 저는 일어날게요', 2.6); s.n = null; n.at = null; n.a = 'tidy'; n.bk.visible = false; n.rm = s.rm; n.x += Math.sin(s.yaw) * .75; n.z += Math.cos(s.yaw) * .75; n.y = h.y + h.p.Fy(n.f); }
  const st = n.at; if (st && (st.k === 'bed' || st.k === 'sofa' || st.k === 'eat' || st.k === 'desk')) hlRest(n, dt, d);
  else if (st) {   // 가스레인지·세면대 앞에 서서
    n.m.rotation.set(0, n.yaw, 0); const far = Math.hypot(st.x - n.x, st.z - n.z) > .25; if (n.stop <= 0) n.want = st.yaw; footStep(n, far && d > 1 ? [st.x, st.z] : null, .9, dt); n.m.castShadow = false; if (!far && n.stop <= 0 && n.wave <= 0) { const t = clock * 5; if (n.a === 'cook') { b[2].rotation.set(-.85, 0, .1); b[3].rotation.set(-1.15 + Math.sin(t) * .16, 0, Math.cos(t) * .22); } else b[3].rotation.set(-2 + Math.sin(t * 2.4) * .12, 0, -.35); }
  } else {   // 방 안을 오가며 치우거나 논다
    let to = null; if (n.stop <= 0) { if (n.goal) { if (Math.hypot(n.goal.x - n.x, n.goal.z - n.z) < .2 || n.stuck > .6) { n.goal = null; n.stuck = 0; n.w = 2 + Math.random() * 4; } else to = [n.goal.x, n.goal.z]; } else if ((n.w -= dt) < 0 && n.rm) { n.goal = hlFree(h, n.rm); n.w = 1; } }
    footStep(n, to, n.a === 'play' ? 1.7 : .85, dt); n.m.castShadow = false; if (!to && n.stop <= 0 && n.wave <= 0 && d > 2.5) { const t = clock * 4 + n.k; if (n.a === 'play') { n.m.position.y += Math.abs(Math.sin(t)) * .12; b[2].rotation.set(-2.2, 0, -.4); b[3].rotation.set(-2.2, 0, .4); } else b[3].rotation.set(-1.3 + Math.sin(t) * .25, 0, Math.cos(t) * .3); }
  }
  if (!h || !h.G) return; if (!h.G['f' + n.f].visible) n.m.visible = false;
  if (here?.in && d < 5 && bubT <= 0 && !n.zz && Math.abs(n.y - P.pos.y) < 2 && n.m.visible && !P.sit) { if (n.a === 'sleep') { n.zz = 1; speak(n, pickOne(['쿨쿨…', '음냐… 삐빅…', '드르렁…']), 2.4); } else if (!HL.hi) { HL.hi = n.zz = 1; n.wave = 1.6; if (!st || st.k === 'cook') n.stop = 2.6; const t = tod % 24; speak(n, t < 5 || t > 22 ? pickOne(['이 밤중에 무슨 일이세요?', '깜짝이야! 늦은 시간에 오셨네요']) : pickOne(['어서 와요! 편하게 둘러보세요', '어? 손님이네요. 반가워요!', '문이 열려 있었나 봐요. 들어오세요!']), 3.6); } }
}
// ---------------------------------------------------------------- 대화
const HLT = {
  sleep: ['음냐… 지금 몇 시예요?', '5분만 더 잘게요…', '으음… 꿈에서 하늘을 날고 있었는데…'], eat: ['밥은 먹고 다니세요?', '집밥이 최고예요. 배터리도 든든해져요', '조금 짜게 됐나? 그래도 맛있어요'], cook: ['지금 불 앞이라 잠깐만요!', '오늘은 카레예요. 냄새 좋죠?', '간을 봐 드릴까요? 아, 제가 봐야 하는구나'],
  tv: ['쉿, 지금 제일 재미있는 장면이에요', '이 만화 주인공, 꼭 당신을 닮았어요', '리모컨이 또 어디 갔지…'], read: ['범인이 누군지 알 것 같아요. 말하지 마세요!', '조용히 책 읽는 시간이 제일 좋아요', '서점에서 새로 산 책이에요'], desk: ['메일만 쓰고 쉬려고요', '재택근무예요. 출근길이 열 걸음이죠', '이 컴퓨터, 가끔 저보다 느려요'],
  tidy: ['치워도 치워도 먼지가 나와요', '손님 오실 줄 알았으면 미리 치울걸!', '화분에 물 줘야 하는데 깜빡했네요'], play: ['숨바꼭질할래요? 제가 숨을게요!', '숙제는 이따가 할 거예요!', '블록으로 등대를 만들 거예요'], wash: ['치카치카… 잠깐만요!', '아침마다 거울 보면 놀라요', '세수하면 센서가 맑아져요'],
};
function hlTalk(n) {
  note('talk'); const k = n.talk++, sl = n.a === 'sleep'; if (!sl) { n.stop = 4; n.wave = 1.1; } n.zz = 1; HL.hi = 1; for (const [f, w, g] of sl ? [[300, 0, 240]] : [[620, 0, 760], [780, .1, 640], [700, .21, 880]]) beep(f, .1, 'triangle', .07, w, g);
  const L = HLT[n.a] || HLT.tidy; speak(n, k === 0 && !sl && !n.id.met ? `안녕하세요! 여기 ${n.no}번지에 사는 ${n.nm}.` : L[(k + n.no) % L.length], 4); if (!sl) n.id.met = true;
}
// ---------------------------------------------------------------- 배달: 주민이 현관에서 나와 인사하고 물건을 들고 들어간다
// HL.D = { h, n, ph 0 문 열기 → 1 나오기 → 2 인사 → 3 들고 들어가기 → 4 문 닫기, z 집 기준 앞뒤 자리, t, say, b 상자 자리, op 우리가 연 문 }
const DVT = ['와, 기다리고 있었어요. 고마워요!', '벌써 왔네요! 정말 고맙습니다', '여기까지 가져다주셔서 고마워요!'];
function dvDoor(D, on) { if (cur !== D.h.i || !D.h.items) return; const t = D.h.items.find(i => i.id === '현관문'); if (t && t.label().endsWith('열기') === on) t.act(); }
function dvEnd() { const D = HL.D; if (!D) return; if (D.op) dvDoor(D, false); hlOff(D.n); HL.D = null; hlBox.visible = false; }
function dvGo(m, s) {   // 건넨 물건 s가 번지로 가는 배달이면 주민을 부른다
  const q = s.box && !s.c && /^(\d+)번지$/.exec(s.n || ''), h = q && houses.find(h => h.no === +q[1]); if (!h || myHome(h) || !h.stepZ || hyp(housePos(h), s) > 3) return false; if (HL.D) dvEnd();
  const F = famOf(h), n = HL.n[3], p = F.find(p => p.n && HL.n.includes(p.n) && p.n.a !== 'sleep') || F.find(p => !p.n && p.size > .8) || F.find(p => !p.n || HL.n.includes(p.n)) || PEOPLE.find(p => !p.n); if (!p) return false; if (p.n) hlOff(p.n); if (n.on) hlOff(n); n.id = null; setId(n, p);
  const [lx, lz] = toL(h, P.pos.x, P.pos.z), sd = lx > h.p.dx ? -1 : 1, [x, z] = toW(h, h.p.dx + sd * .62, h.stepZ + .45); const D = HL.D = { h, n, s, ph: 0, z: cur === h.i ? ZF - .8 : ZF + .3, t: .35, w: 0, op: 0, b: { x, y: TY(x, z) + .05, z }, say: m.fr < .6 ? '상자가 좀 찌그러졌지만… 그래도 고마워요!' : s.say || pickOne(DVT) };
  Object.assign(n, { on: true, a: 'dlv', at: null, rm: null, f: 0, k: 0, yaw: h.a, want: undefined, v: 0, stop: 0, wave: 0, hop: 0, stuck: 0, talk: 0, gasp: 0, sk: 0, met: true, goal: null, zz: 1 }); n.m.rotation.set(0, n.yaw, 0); dvPos(D); hlBox.position.set(x, D.b.y, z); hlBox.rotation.set(0, h.a, 0); hlBox.visible = true; return true;
}
function dvPos(D) {   // 현관 마루 → 계단 → 마당 길의 높이
  const { h, n } = D, p = h.p, zp = ZF + .1 + p.pd, [x, z] = toW(h, p.dx, D.z); n.x = x; n.z = z; n.y = D.z < zp - .18 ? h.y + p.base : Math.max(TY(x, z) + .02, h.y + Math.max(.04, p.base - (D.z - zp + .18) / 1.8));   // 디딤판은 깊이 .36, 높이 .2
}
function dvStep(dt) {
  const D = HL.D, { h, n } = D, d = hyp(n, P.pos), end = h.stepZ + .3, away = Math.PI, in_ = cur === h.i; if (n.id?.n !== n || d > 70) return dvEnd(); let v = 0; n.stop = Math.max(0, n.stop - dt); D.t -= dt;
  const [px, pz] = toL(h, P.pos.x, P.pos.z), go_ = s => { const q = (pz - D.z) * s; if (!P.veh && Math.abs(px - h.p.dx) < .5 && q > 0 && q < .85 && Math.abs(P.pos.y - n.y) < 1.2 && D.w < 2.5) { D.w += dt; return; } v = 1.7; D.z += s * v * dt; n.want = h.a + (s < 0 ? away : 0); if (D.z < ZF + 1.1 && in_) { dvDoor(D, true); D.op = 1; } };
  if (D.ph === 0) { if (in_ && !D.op) { dvDoor(D, true); D.op = 1; } if (D.t < 0) { D.ph = 1; if (!in_) noise(.12, 500, .3); } }
  else if (D.ph === 1) { go_(1); if (D.z >= end) { D.z = end; D.ph = 2; D.t = 2.6; D.w = 0; n.wave = 1.2; n.stop = 1.7; speak(n, D.say, 4); beep(620, .09, 'triangle', .08, 0, 760); beep(780, .1, 'triangle', .07, .1, 880); } }
  else if (D.ph === 2) { if (D.t < .9) n.want = Math.atan2(D.b.x - n.x, D.b.z - n.z); if (D.t < 0) { D.ph = 3; D.got = 1; noise(.1, 700, .2); } }
  else if (D.ph === 3) { go_(-1); if (D.z < (in_ ? ZF - 1.3 : ZF + .15)) { D.ph = 4; D.t = 3; if (!in_) { beep(180, .22, 'sawtooth', .025, 0, 320); return dvEnd(); } } }
  else if (Math.hypot(px - h.p.dx, pz - ZF) > 1.15 || !in_ || D.t < 0) {   // 문을 닫고, 플레이어가 따라 들어왔으면 상자를 내려놓고 집안일을 한다
    if (D.op) dvDoor(D, false); D.op = 0; const rm = in_ && here?.in && h.rooms.find(r => r.k === 'hall' && !r.f); HL.D = null; if (!rm || HL.h !== h || !lived(h)) { hlOff(n); hlBox.visible = false; HL.t = .1; return; } Object.assign(n, { a: 'tidy', a0: dayOf(h, Math.max(0, famOf(h).indexOf(n.id))), rm, w: 1, y: h.y + h.p.Fy(0) }); hlBox.position.set(n.x + Math.cos(h.a) * .45, n.y, n.z - Math.sin(h.a) * .45); HL.hi = 1; return;
  }
  dvPos(D); n.v = lerp(n.v, v, 1 - Math.exp(-dt * 9)); poseFolk(n, dt, d); if (!in_ && D.z < ZF + .1) n.m.visible = false;
  if (D.got) { n.b[2].rotation.set(-1.15, 0, .12); n.b[3].rotation.set(-1.15, 0, -.12); hlBox.position.set(n.x + Math.sin(n.yaw) * .4, n.m.position.y + .5 * n.size, n.z + Math.cos(n.yaw) * .4); hlBox.rotation.y = n.yaw; hlBox.visible = n.m.visible; }
}
// ---------------------------------------------------------------- 매 프레임: 부지 밖에서는 견주어 보는 것뿐이다
function hlStep(dt) {
  const h = cur >= 0 ? houses[cur] : null; if (!h && !HL.h && !HL.D) return; const keep = [QS, QC]; if (HL.D) dvStep(dt);
  if (HL.h !== h) { hlClear(); HL.h = h; HL.hi = 0; HL.t = 1.5; if (h && lived(h)) { HL.S = hlSpots(h); hlTurn(h, true); } }
  if (h) { for (const n of HL.n) if (n.on && n !== HL.D?.n) hlLive(n, dt); const sk = todGo !== null, F = HL.sk && !sk; HL.sk = sk; if (((HL.t -= dt) < 0 || F) && lived(h)) { HL.t = 1.5; hlTurn(h, F); } } [QS, QC] = keep;
}
{ const base = updLife; updLife = dt => { base(dt); if (!TTL.on) hlStep(dt); }; }
Object.assign(window.demo, { HL, dayOf, famOf, lived, hlSpots, hlTurn, hlClear, hlTalk, hlSeen, dvGo, dvEnd, hlBox });
