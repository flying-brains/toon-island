// ================================================================ 택시: 내 택시를 몰면 길가의 주민이 손을 흔든다.  곁에 세우면 타고, 요금은 탈 때 정해진다
// 손님 태우기는 임무(ME.jobs)로 다룬다: m.tx 택시, m.pay 정해진 요금, m.par 팁을 다 받는 시간, m.tt 지난 시간, m.hit 쌓인 충격, m.bad 큰 사고가 나서 내리기 직전
var TX = { n: null, id: null, t: 3, w: 0, a: 0 };
const TXBIG = .42, TXSUM = .8, TXSH = ['clinic', 'mart', 'school', 'bank', 'cafe', 'post', 'hair', 'book', 'pizza', 'bakery'], taxiJob = () => ME.jobs.find(m => m.tx && m.state === 'on'), taxiFree = () => P.veh?.kind === 'taxi' && !P.veh.tp && !P.veh.sink && P.veh.hp !== 0 && !P.veh.held;
const txG = part(() => { cb('#fffdf5', 0, 0, 0, .5, .2, .16); cb('#23283a', 0, .045, 0, .38, .11, .18); cb('#ff9a3c', 0, -.05, 0, .56, .05, .2); addGeo(new THREE.ConeGeometry(.12, .16, 4).rotateX(Math.PI), new THREE.Matrix4().makeTranslation(0, -.14, 0), '#ff9a3c'); }); txG.visible = false; scene.add(txG);
marks.push({ i: '🙋', get on() { return !!TX.n; }, get x() { return TX.n?.x; }, get z() { return TX.n?.z; } });
function txLose(t) { if (TX.n) TX.n.stop = 0; TX.n = TX.id = null; TX.t = t; txG.visible = false; }
function txFind() {   // 앞쪽 인도에 있는 주민 가운데 차를 댈 수 있는 길가에 선 사람
  const s = Math.sin(P.yaw), c = Math.cos(P.yaw), L = folk.filter(n => { if (!n.on || n.spot || n.cross || n.req || !n.id || n.mate || n.way?.br || n.gasp > clock) return false; const x = n.x - P.pos.x, z = n.z - P.pos.z, d = Math.hypot(x, z); return d > 20 && d < 95 && (x * s + z * c) / d > .3 && Math.abs(n.y - P.pos.y) < 14 && laneNear(n, 6.5); }); if (!L.length) return false;
  TX.n = L.sort((a, b) => hyp(a, P.pos) - hyp(b, P.pos))[Math.min(L.length - 1, rint(2))]; TX.id = TX.n.id; TX.a = 0; TX.w = 0; return true;
}
function txGoal() {   // 갈 곳 [이름, 차를 댈 자리, 길을 따라 잰 거리]
  const F = navField(P.pos), D = [...PLACES.filter(p => RIDEP.includes(p.id)), ...shops.filter(q => TXSH.includes(q.k))].map(p => { const b = roadBy(p, 140); return b && [p.n, b, wayLen(F, b)]; }).filter(Boolean); if (Math.random() < .3) { const [H] = someHouses(F, 1, 260, 1300), b = H && roadBy(housePos(H[0])); if (b) return [H[0].no + '번지', b, H[1]]; }
  const L = D.filter(q => q[2] > 260 && q[2] < 1500); return L.length ? pickOne(L) : D.sort((a, b) => Math.abs(a[2] - 700) - Math.abs(b[2] - 700))[0];
}
function txBoard(n) {
  const v = P.veh, [name, b, d] = txGoal(), who = n.name, p = PEOPLE.indexOf(n.id), pal = palKey(n), m = job('taxi', '🚕', `${who} 님을 ${ro(name)} 모시기`, '빨리, 사고 없이 도착하면 팁을 줘요. 큰 사고가 나면 손님이 내려 버려요', (3000 + d * 9) * (1 + loyOf('taxi')), null, [drive(b, name, `${name} 앞에 멈추기`, { seat: 1, drop: 1 })], { cl: { x: n.x, y: n.y, z: n.z, p: Math.max(0, p), n: who }, in: 1, tx: 1, par: 14 + d / 11, tt: 0, hit: 0, q: '택시 손님', pal });
  txLose(0); offFolk(n); m.id = 1 + Math.max(0, ...ME.jobs.map(o => o.id)); ME.jobs.push(m); useCar(m, v); navTo(m); beep(200, .16, 'square', .05, 0, 90); beep(660, .12, 'triangle', .08, .15, 880); beep(880, .18, 'triangle', .08, .27, 1180); note('taxi');
  jsay(`🚕 “${ro(name)} 가 주세요!” · 요금 ${won(m.pay)} · 빨리 무사히 가면 팁!`, 4.6); saveMe(); return m;
}
const txTip = m => m.hit > .05 ? 0 : Math.round(m.pay * .4 * clamp(2 - m.tt / m.par, 0, 1) / 100) * 100, txHud = m => ` · 🙂 팁 ${won(txTip(m))}`;
// 매 프레임(jobStep): 충격 hit을 쌓고, 큰 사고면 차가 멈출 때쯤 손님이 내린다.  참이면 이번에는 도착을 따지지 않는다
function taxiRide(m, hit, dt) {
  const v = P.veh, car = JB.use.get(m.id)?.[0]; if (m.bad) {
    if (v && P.speed > 1.5 && (m.bt -= dt) > 0) return true; const c = v || car, w = m.bad; if (c) { m.in = 0; const n = putCli(m, { ...xyz(outSpot(c)), yaw: c.yaw }, 1); if (n) { n.stop = 5; n.hop = .5; speak(n, pickOne(['운전을 어떻게 하는 거예요! 그냥 걸어갈래요!', '으악! 다시는 안 타요!', '목숨이 몇 개라도 모자라겠어요. 내릴래요!']), 4.5); } } m.bad = 0; fail(m, w); TX.t = 9; return true;
  }
  m.tt += dt; if (!v || v !== car) return false;
  if (hit > .015) { const ok = m.hit <= .05; m.hit += hit; if (hit <= TXBIG && ok && m.hit > .05) jsay('😨 손님이 깜짝 놀랐어요 · 이번에는 팁을 못 받아요', 2.8); }
  if (hit > TXBIG || v.tp?.r || v.sink || v.hp === 0) m.bad = '큰 사고가 나서 손님이 내렸어요'; else if (m.hit > TXSUM) m.bad = '사고가 너무 잦아서 손님이 내렸어요'; if (m.bad) { m.bt = 2.5; return true; } return false;
}
function taxiDone(m) {
  JB.use.delete(m.id); ME.jobs.splice(ME.jobs.indexOf(m), 1); const tip = txTip(m), k = tip / m.pay; earn(m.pay + tip, 'taxi'); note('done:taxi'); if (tip) note('tip'); if (m.pal) ME.pal[m.pal] = Math.min(60, (ME.pal[m.pal] || 0) + 3);
  jsay(`🚕 요금 ${won(m.pay)}` + (tip ? ` + 팁 ${won(tip)}` : m.hit > .05 ? ' · 사고가 나서 팁은 없어요' : ' · 늦어서 팁은 없어요'), 4.2); [523, 659, 784, 1047].slice(0, tip ? 4 : 2).forEach((f, i) => beep(f, .14, 'triangle', .08, i * .08));
  const n = CLI.find(n => n.on && n.bye > 0 && n.name === m.cl.n); if (n) speak(n, pickOne(k > .3 ? ['와, 벌써 왔어요? 이건 팁이에요!', '빠르고 편했어요! 잔돈은 가지세요'] : tip ? ['덕분에 잘 왔어요. 조금이지만 받아 주세요', '고마워요! 이건 팁이에요'] : m.hit > .05 ? ['휴… 살아서 도착했네요', '다음엔 살살 부탁드려요'] : ['조금 늦었네요. 그래도 고마워요', '길이 많이 막혔나 봐요']), 4); dropNav(m); TX.t = 5 + Math.random() * 6; saveMe();
}
function taxiStep(dt) {
  const n = TX.n; if (!taxiFree() || jobBusy()) { if (n) txLose(2); return; }
  if (!ME.flag.tx) { ME.flag.tx = 1; jsay('🚕 손 흔드는 주민 곁에 차를 세우면 손님으로 타요', 5); BG.dirty = true; }
  if (!n) { if ((TX.t -= dt) <= 0) TX.t = txFind() ? 0 : 1.2; return; }
  const d = hyp(n, P.pos); TX.a += dt; if (!n.on || n.id !== TX.id || d > 125 || TX.a > 45 && d > 30) return txLose(3 + Math.random() * 4);
  n.stop = Math.max(n.stop, .4); if (n.wave < .1) n.wave = 1.3; if (d < 26 && !n.th) { n.th = 1; speak(n, pickOne(['택시! 여기예요!', '택시~!', '기사님, 여기요!']), 3); } if (d > 60) n.th = 0;
  txG.visible = !(bubN === n && bubT > 0 && d < 14); if (txG.visible) { txG.position.set(n.x, n.y + (n.top + .3) * n.size + .22 * clamp(d / 7, 1.6, 7) + Math.abs(Math.sin(clock * 3)) * .12, n.z); txG.rotation.y = clock * 1.4; txG.scale.setScalar(clamp(d / 7, 1.6, 7)); }
  if (d < P.veh.S.hw + 6 && P.speed < 1.2 && Math.abs(n.y - P.pos.y) < 3) { if ((TX.w += dt) > .35) { n.th = 0; txBoard(n); } } else TX.w = 0;
}
for (let i = ME.jobs.length - 1; i >= 0; i--) if (ME.jobs[i].tx) ME.jobs.splice(i, 1);   // 이어서 할 때 손님은 이미 내렸다
{ const base = updLife; updLife = dt => { base(dt); if (!TTL.on) taxiStep(dt); }; }
Object.assign(window.demo, { TX, txFind, txGoal, txBoard, txTip, taxiRide, taxiStep, taxiJob });
