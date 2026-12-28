// ================================================================ 드문 사건: 건물 화재와 소방차, 도망가는 범죄자와 경찰차, 급히 달리는 구급차
// 사건 차량(EV)은 주행 차량 목록에 함께 있어서 다른 차의 장애물이 되고 부딪히기도 한다.  움직임만 따로 정한다
const EVT = { fire: null, chase: null, amb: null, at: { fire: 280 + Math.random() * 440, chase: 440 + Math.random() * 520, amb: 180 + Math.random() * 360, ufo: 240 + Math.random() * 480 }, tick: 0, any: false };
const again = (k, a, b) => { EVT[k] = null; EVT.at[k] = clock + 4 * (a + Math.random() * (b - a)); };
const evBox = c => c.space.cols[0];
// ---------------------------------------------------------------- 길 찾기
const laneNear = (p, R) => { let b = null, d = R; for (const e of LP) { const h = hyp(e[2], p); if (h < d) { d = h; b = e; } } return b; };
function chainTo(l, s, want) {   // (l, s)까지 want 미터를 달려오는 길: 거꾸로 거슬러 올라간다
  const r = [l]; let d = s; while (d < want) { const a = PREV.get(r[0]).filter(q => !r.includes(q)); if (!a.length) return null; r.unshift(a[rint(a.length)]); d += r[0].L; } return { r, s: d - want };
}
function routeTo(from, goal) {   // 차선 그래프의 가장 짧은 길 (from 다음부터 goal까지)
  const D = new Map([[from, 0]]), B = new Map(), Q = [from], done = new Set(); while (Q.length) { let k = 0; for (let i = 1; i < Q.length; i++) if (D.get(Q[i]) < D.get(Q[k])) k = i; const l = Q.splice(k, 1)[0]; if (l === goal) { const r = [l]; while (B.has(r[0]) && r[0] !== from) r.unshift(B.get(r[0])); return r.slice(1); } if (done.has(l)) continue; done.add(l); for (const n of l.next) { const e = D.get(l) + n.L; if (e < (D.get(n) ?? 1e9)) { D.set(n, e); B.set(n, l); Q.push(n); } } } return null;
}
// 플레이어 곁을 지나갈 길: 눈에 띄지 않는 먼 곳에서 출발한다
function approach(p, near, want) { for (let k = 0; k < 14; k++) { const N = near || laneNear({ x: p.x + (Math.random() - .5) * 50, z: p.z + (Math.random() - .5) * 50 }, 60); if (!N) return null; const l = N[0], s = l.c[N[1]], c = chainTo(l, s, want * (.85 + Math.random() * .4)); if (!c || c.r[0].conn) continue; const q = samp(c.r[0], c.s, {}), d = hyp(q, P.pos); if (d < 95 || d < 155 && inView(q)) continue; return { ...c, l, at: s }; } return null; }
function evPut(c, r, s, v) {
  if (c.loose) endLoose(c.loose); offCar(c); for (const o of traffic) if (o !== c && !o.ev && o.on && !o.call) { const q = samp(r[0], s, _p); if (hyp(o, q) < 16) offCar(o); }
  Object.assign(c, { on: true, r: [...r], s, prev: null, v, wait: 0, honk: 0, lat: 0, latT: 0, latV: 0, plan: null, goal: null, halt: false, siren: true, wail: 0, rel: false, fast: 0, left: 999 }); evBox(c).on = true; ahead(c, 0, _p); c.x = _p.x; c.y = _p.y; c.z = _p.z; c.yaw = _p.yaw;
}
const LATS = [0, 1.9, 3.7, -1], _ev = Array.from({ length: 28 }, () => ({}));
function evDrive(c, dt) {
  if (c.man) return; const S = c.S, e0 = c === EV.crook, fast = c.siren || e0 || c.fast; if (c.wreck) c.bail ||= clock + .8;
  if (c.bail) { c.siren = false; if (c.hit) c.hit.st = Math.max(c.hit.st, .3); if (c.bail < clock && !c.k && c.v < .3 && !(c.tp && !c.tp.r)) { c.bail = 0; if (!e0) { const p = c.g.rotation.x, L = toLoose(c); L.pitch = L.tp ? 0 : p; return driverOut(L); } c.stopT = 9; } }
  let left = -c.s; for (const l of c.r) left += l.L;
  while (left < 75) { const l = c.r[c.r.length - 1]; let n = null; if (c.plan) { n = c.plan.shift(); if (!n) c.plan = null; } if (!n && c.tail) { const i = c.tail.lastIndexOf(l); n = i >= 0 ? c.tail[i + 1] : null; } n ||= l.next[rint(l.next.length)]; if (c.path) c.path.push(n); c.r.push(n); left += n.L; }
  // 앞을 내다보며 비어 있는 쪽으로 비켜 달린다 (0 제 차선, 양수는 왼쪽)
  let lim = fast ? c.vmax : Math.min(c.vmax, 11); const K1 = fast && !c.tmp ? 1.5 : 1; for (let i = 0; i < 28; i++) { const d = i * 1.7, p = ahead(c, d, _ev[i]); lim = Math.min(lim, Math.sqrt(p.v * p.v * K1 * K1 + 8 * d)); }
  const near = OB.filter(o => o.o !== c && o.o !== c.vic && Math.abs(o.x - c.x) < 52 && Math.abs(o.z - c.z) < 52 && Math.abs(o.y - c.y) < 1.9 && !(e0 && o.o === 'me' && !P.veh && !P.kart) && !(e0 && o.o.spd !== undefined));
  const free = L => { for (let i = Math.ceil(S.hl / 1.7); i < 28; i++) { const q = _ev[i], d = i * 1.7, t = d / Math.max(c.v, 7), cy = Math.cos(q.yaw), sy = Math.sin(q.yaw), k = L + (c.lat - L) * Math.max(0, 1 - d / 9), x = q.x + cy * k, z = q.z - sy * k; for (const o of near) if (Math.hypot(o.x + Math.sin(o.yaw) * o.v * t - x, o.z + Math.cos(o.yaw) * o.v * t - z) < o.r + S.hw + (c.tmp ? -.12 : .15)) return d; } return 48; };
  let f = free(c.latT); const need = Math.min(46, c.v * 1.7 + 9); if (f < need || c.latT !== 0) { let b = c.latT, bf = f; for (const L of fast && !c.tmp ? LATS : [0]) { const q = L === c.latT ? f : free(L); if (q >= need && (bf < need || L === 0)) { b = L; bf = q; break; } if (q > bf + 4) { b = L; bf = q; } } c.latT = b; f = bf; } if (c.ram) c.latT = c.ram.lat;   // 앞차 바로 뒤로 붙는다
  if (f < 46) lim = Math.min(lim, Math.sqrt(9 * Math.max(0, f - S.hl - 1.6)));
  if (c.goal) { let D = -c.s, ok = false; for (const l of c.r) { if (l === c.goal.l) { D += c.goal.s; ok = true; break; } D += l.L; } if (ok) { c.left = D; lim = Math.min(lim, Math.sqrt(6 * Math.max(0, D - .3))); if (D < 14) c.latT = c.pull ?? c.latT; } else c.left = 999; }
  // 갈림길은 먼저 맡아 두고 그냥 지나간다: 다른 차가 기다린다
  { let D = -c.s; for (const l of c.r) { if (D > 30) break; if (l.hold && !c.res.has(l) && D + l.L > 0) { l.hold.add(c); c.res.add(l); } D += l.L; } }
  if (c.halt || c.bail || c.hit?.st > 0) lim = 0; if (lim < .25) lim = 0; c.v += clamp(lim - c.v, -11 * dt, (fast ? 5.5 : 2.6) * dt); if (c.v < .02) c.v = 0; c.s += c.v * dt; while (c.s > c.r[0].L && c.r.length > 1) { c.s -= c.r[0].L; c.prev = c.r.shift(); }
  for (const l of c.res) if (!c.r.includes(l) && (l !== c.prev || c.s > S.hl + .6)) { l.hold.delete(c); c.res.delete(l); }
  const want = clamp((c.latT - c.lat) * 1.6, -3.4, 3.4) * Math.min(1, c.v / 5); c.latV = lerp(c.latV, want, 1 - Math.exp(-dt * 6)); c.lat += c.latV * dt; c.stopT = c.v < .4 ? (c.stopT || 0) + dt : 0;
  poseCar(c, dt); if (c.rel && (hyp(c, P.pos) > 60 && !inView(c) || hyp(c, P.pos) > 190)) offCar(c);
}
// 사이렌: 플레이어와 가까울수록 크게.  불빛은 7b_shops.js의 updShops가 깜빡인다
function wail(c) {
  if (!c.on || !c.siren) return; const d = hyp(c, P.pos); if (d < 170) sirT = clock + .5; if (c.wail > clock || d > 190 || !audio()) return; const v = .075 * near01(d, 200) + .002, p = panOf(c.x, c.z), k = c.ev;
  if (k === 'cop') { c.wail = clock + .9; tone(620, .45, 'sawtooth', v * .45, 0, 1250, p); tone(1250, .45, 'sawtooth', v * .45, .45, 620, p); } else if (k === 'amb') { c.wail = clock + .96; tone(960, .46, 'triangle', v * 1.3, 0, 960, p); tone(720, .46, 'triangle', v * 1.3, .48, 720, p); } else { c.wail = clock + 1.9; tone(420, .95, 'sawtooth', v * .5, 0, 760, p); tone(760, .95, 'sawtooth', v * .5, .95, 420, p); }
}
// 앞뒤로 사이렌 차가 다가오면 오른쪽으로 비켜 서행한다 (updCar)
function yieldTo(c) { for (const k in EV) { const e = EV[k]; if (!e.on || e.v < 4 || !e.siren && k !== 'crook') continue; const x = c.x - e.x, z = c.z - e.z, d = Math.hypot(x, z); if (d < 46 && x * Math.sin(e.yaw) + z * Math.cos(e.yaw) > -6) return true; } return false; }
// ---------------------------------------------------------------- 도둑과 경찰관
const ACT = ['crook', 'cop'].map((k, i) => { addFolk({ look: 0 }); const n = folk.pop(); n.on = false; n.id = { met: false }; n.no = 1; n.name = i ? '경찰관' : '도둑'; n.size = i ? 1.06 : 1; n.b.forEach(b => b.scale.setScalar(1)); n.m.scale.setScalar(n.size);
  const g = n.m.geometry = i ? lookGeo(['#2f4d8a', '#23283a', 'police', '#23366b', 'badge'], 0) : lookGeo(['#3a3f52', '#2b2e3d', 'beanie', '#23283a', 'loot'], 1), { J, top } = g.userData; n.top = top; for (let j = 1; j < 6; j++) { n.b[j].position.set(...J[j]); n.m.skeleton.boneInverses[j].makeTranslation(-J[j][0], -J[j][1], -J[j][2]); } n.item.label = () => n.name + (i ? '과' : '과') + ' 이야기하기'; return n; }), [CROOK, COP] = ACT;
const offAct = n => { n.on = n.m.visible = false; n.y = n.item.pos.y = -999; };
const putAct = (n, q, yaw, say_) => Object.assign(n, { on: true, x: q.x, y: q.y, z: q.z, yaw, want: yaw, v: 0, stuck: 0, hop: .4, wave: 0, gasp: 0, met: true, talk: 0, stop: 0, say_ });
const outSpot = c => { const x = c.pos ? c.pos.x : c.x, y = c.pos ? c.pos.y : c.y, z = c.pos ? c.pos.z : c.z, S = c.S, keep = [QS, QC], p = V3(x, y, z); gather(p, S.hl + 4); let q = null; for (const r of [.55, 1.1, 1.8]) for (const a of [1, -1]) for (const f of [.15, .6, -.4, -.9]) if (!q) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), lx = a * (S.hw + r), lz = f * S.hl; q = clearAt(x + k * lx + s * lz, z - s * lx + k * lz, y, .3, 1.2, false); } [QS, QC] = keep; return q || p.setY(y + .1); };
// ---------------------------------------------------------------- 범죄자 추격
function crookAs(k) {   // 도둑이 탈 차를 고른다 (CRK)
  const c = EV.crook, S = LCAR[k]; c.vmax = CRK[k][1]; c.ck = k; if (c.S === S) return; c.g.visible = false; c.g = c.gs[k]; c.S = S; c.space.R = S.R; Object.assign(evBox(c), { x0: -S.hw, z0: -S.hl, x1: S.hw, y1: S.h, z1: S.hl });
}
// 경찰이 스스로 잡는다: 바짝 따라붙어 뒤 모서리를 밀어 세운다
function chasePit(E, dt) {
  const c = EV.crook, p = EV.cop, d = hyp(c, P.pos), drop = n => { E.pit = n; p.vic = p.ram = null; c.vmax = CRK[c.ck][1]; }; if (E.pG > clock) p.bail = 0; if (!E.pit) { if (E.seen && d < 95 && p.v > 4 && (E.sT = (E.sT || 0) + dt) > E.solo) { E.pit = 1; E.pT = 0; p.vic = p.ram = c; } return; }
  if (E.pit !== 1) return; E.pT += dt; p.vmax = 24; c.vmax = CRK[c.ck][1] * .8; const q = touchB(bodyOf(p.space), bodyOf(c.space)); if (!q) { if (E.pT > 12) { drop(0); E.sT = E.solo - 5; } return; }
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw), a = Math.random() < .5 ? 1 : -1; drop(2); E.pG = clock + 4; p.v *= .5; kick(bodyOf(c.space), s * 1.6 + k * a * 3.6, k * 1.6 - s * a * 3.6, q.x, q.z, true); c.bail ||= clock + .9; boom(.5, q.x, c.y + .6, q.z, false, paintOf(c), -s, -k); if (d < 75) { say('🚔 경찰차가 도둑을 따라잡아 세웠어요!'); msgT = 2.8; }
}
function chaseStart() {
  const a = approach(P.pos, null, 165); if (!a || EV.crook.loose || EV.cop.loose) return false; const b = chainTo(a.r[0], a.s, 24); if (!b) return false;
  const rc = [...b.r, ...a.r.slice(1)], K = Object.keys(CRK).filter(k => k !== EV.crook.ck); crookAs(K[rint(K.length)]); evPut(EV.crook, a.r, a.s, Math.min(14, EV.crook.vmax)); evPut(EV.cop, rc, b.s, 14); const c = EV.crook, p = EV.cop; c.siren = false; c.path = [...rc]; c.tail = null; p.tail = c.path; p.path = null; EVT.chase = { t: 0, ph: 'run', L: null, seen: false, solo: Math.random() < .45 ? 4 + Math.random() * 8 : 0 };   // solo: 이만큼 지나면 경찰이 스스로 잡는다 (0이면 도움이 필요하다)
  c.stopT = 0; return true;
}
function chaseEnd() { for (const c of [EV.crook, EV.cop]) { if (c.on) { c.rel = true; c.siren = false; c.halt = false; if (c === EV.crook) offCar(c); } c.tail = c.vic = c.ram = null; } offAct(CROOK); offAct(COP); again('chase', 170, 340); }
function chaseStep(E, dt) {
  const c = EV.crook, p = EV.cop, d = E.L ? hyp(E.L.pos, P.pos) : hyp(c, P.pos); E.t += dt; const copOn = p.on && !p.wreck && !p.bail;
  if (E.ph === 'run') {
    if (copOn && !c.loose) { const g = hyp(c, p); p.vmax = clamp(c.v + (g - 14) * .5, 5, 23.5); if (E.solo && c.on) chasePit(E, dt); }
    if (!E.seen && d < 85 && c.on) { E.seen = true; say(`🚨 경찰차가 ${jo(ncar(c.S).S.n, '을', '를')} 쫓고 있어요!`); msgT = 3; }
    // 걸어 다니는 플레이어는 막아서도 치고 지나간다
    if (c.on && !P.veh && !P.sit && !P.kart && c.v > 3 && Math.abs(P.pos.y - c.y) < 1.6 && !(E.hitT > clock)) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = P.pos.x - c.x, z = P.pos.z - c.z, lx = x * k - z * s, lz = x * s + z * k; if (Math.abs(lx) < c.S.hw + .4 && Math.abs(lz) < c.S.hl + .9) { const q = lx < 0 ? -1 : 1; E.hitT = clock + 1.1; E.kx = k * q * 7.5 + s * 5; E.kz = -s * q * 7.5 + k * 5; P.vy = 4.6; P.ground = false; evBox(c).on = false; noise(.25, 260, .35); beep(520, .3, 'square', .05, 0, 160); hurtMe(18); say('으악! 도망가는 차에 부딪혔어요'); msgT = 2.4; if (opt.shake) FX.a = Math.max(FX.a, .5); } }
    if (E.hitT > clock + .6) { P.pos.x += E.kx * dt; P.pos.z += E.kz * dt; } else if (E.kx && !(E.hitT > clock)) { E.kx = 0; evBox(c).on = true; }
    if (c.loose) { const L = c.loose; L.drv = 0; if (!L.held && L !== P.veh && !L.k && !(L.tp && !L.tp.r)) E.w = (E.w || 0) + dt; if (E.w > .5) return crookOut(E, L); } else if (!c.on) return chaseEnd();
    else if (E.t > 2.5 && c.stopT > .7 && !c.k && !(c.tp && !c.tp.r)) { const q = c.g.rotation.x, L = toLoose(c); L.pitch = L.tp ? 0 : q; L.drv = 0; return crookOut(E, L); }
    if (E.t > 9 && d > 215 || E.t > 150) chaseEnd(); return;
  }
  // 차에서 내린 뒤
  const L = E.L, near = copOn && hyp(p, L.pos) < 75; if (d > 175 || E.t > 140) return chaseEnd();
  if (E.ph === 'foot') {
    if (near && !COP.on && !E.gone) { const D = hyp(p, L.pos); if (D < 17 || p.stopT > .8 || Math.abs(D) < 26 && p.v < 7) p.halt = true; if (p.halt && p.v < .2 && !p.tp) { putAct(COP, outSpot(p), p.yaw, ['시민 여러분, 물러나 주세요!', '이제 안심하세요. 순찰은 저희가 할게요']); near1(COP, '거기 서!', 2.4); } }
    const f = COP.on ? COP : near ? p : P.pos, a = Math.atan2(CROOK.x - f.x, CROOK.z - f.z); E.dir = E.dir === undefined ? a : E.dir + wrapA(a - E.dir) * Math.min(1, dt * 1.5); if (CROOK.stuck > .5) { CROOK.stuck = 0; E.dir += 1.1 + Math.random(); }
    footStep(CROOK, [CROOK.x + Math.sin(E.dir) * 4, CROOK.z + Math.cos(E.dir) * 4], 3.1, dt);
    if (COP.on) { footStep(COP, [CROOK.x, CROOK.z], 4.3, dt); if (hyp(COP, CROOK) < 1.05) { E.ph = 'got'; E.w = 0; CROOK.hop = .5; near1(COP, '꼼짝 마! 체포합니다!', 3); noise(.15, 1200, .12); if (!crookPaid() && d < 60) { say(E.pit === 2 ? '👮 경찰이 스스로 도둑을 잡았어요!' : '👮 경찰이 범인을 잡았어요!'); msgT = 3; } } }
    else if (!near && (hyp(CROOK, P.pos) > 45 && !inView(CROOK) || hyp(CROOK, P.pos) > 80)) { offAct(CROOK); chaseEnd(); } return;
  }
  if (E.ph === 'got') { E.w += dt; COP.want = Math.atan2(CROOK.x - COP.x, CROOK.z - COP.z); CROOK.want = COP.want + Math.PI; for (const n of ACT) { n.v = 0; poseFolk(n, dt, hyp(n, P.pos)); } if (E.w > 2.4) { E.ph = 'back'; E.w = 0; near1(CROOK, '쳇, 거의 다 도망쳤는데…', 2.6); } return; }
  if (E.ph === 'back') {   // 경찰차로 데려간다
    E.w += dt; const to = p.on ? [p.x, p.z] : p.loose ? [p.loose.pos.x, p.loose.pos.z] : null, D = to ? Math.hypot(COP.x - to[0], COP.z - to[1]) : 99; footStep(COP, to, 1.9, dt); const s = Math.sin(COP.yaw), k = Math.cos(COP.yaw); footStep(CROOK, hyp(CROOK, COP) > .85 ? [COP.x - s * .7, COP.z - k * .7] : null, 2.1, dt); if (D < 2.7 || COP.stuck > 2.5 || E.w > 40) { if (hyp(COP, P.pos) < 40) beep(180, .16, 'square', .04, 0, 90); chaseEnd(); } }
}
function crookOut(E, L) { EV.cop.tail = null; looseItem(L); L.dw = -99; E.L = L; E.ph = 'foot'; E.t = 0; E.kx = 0; evBox(EV.crook).on = true; putAct(CROOK, outSpot(L), L.yaw, ['비, 비켜요! 나 바빠요!', '난 아무 짓도 안 했다고요!']); CROOK.met = true; near1(CROOK, ['젠장, 뛰어야겠다!', '에잇, 차 버리고 튀자!'][rint(2)], 2.4); if (hyp(L.pos, P.pos) < 60) { say('🏃 범인이 차에서 내려 도망가요!'); msgT = 2.8; } }
// ---------------------------------------------------------------- 구급차: 플레이어 곁을 지나 병원까지
const HOSP = (() => { const q = shops.find(q => q.k === 'clinic'), [x, z] = toW(q, 0, 6), e = laneNear({ x, z }, 80); return { q, l: e[0], s: e[0].c[e[1]] }; })();
function ambStart() { const c = EV.amb; if (c.loose) return false; for (let k = 0; k < 6; k++) { const a = approach(P.pos, null, 160); if (!a) return false; const l = a.r[a.r.length - 1], w = l === HOSP.l && a.at < HOSP.s ? [] : routeTo(l, HOSP.l); if (!w) continue; evPut(c, a.r, a.s, 13); c.plan = [...w]; c.goal = { l: HOSP.l, s: HOSP.s }; c.pull = -1; EVT.amb = { t: 0, w: 0 }; return true; } return false; }
function ambStep(E, dt) {
  const c = EV.amb; E.t += dt; if (!c.on) { if (!c.loose || E.t > 200) again('amb', 100, 230); return; } const d = hyp(c, P.pos); if (!E.seen && d < 70) { E.seen = true; say('🚑 구급차가 지나가요! 병원으로 가는 중이에요'); msgT = 2.8; }
  if (c.left < 1.5 && c.v < .3) { E.w += dt; c.siren = false; if (E.w > 9) { c.goal = c.plan = null; c.left = 999; c.latT = 0; c.rel = true; return again('amb', 100, 230); } } else if (d > 235 && E.t > 6) { offCar(c); again('amb', 100, 230); }
}
// ---------------------------------------------------------------- 건물 화재
const FLN = 34, flameM = [basic({ color: '#ff6a1a', transparent: true, opacity: .7, depthWrite: false }, false), basic({ color: '#ffd23c' }, false)], sootM = basic({ color: '#4a4650', transparent: true, opacity: .55, depthWrite: false }, false), flG = new THREE.LatheGeometry([[0, 0], [.3, .1], [.42, .34], [.27, .68], [0, 1.15]].map(p => new THREE.Vector2(...p)), 7), flIM = flameM.map(m => fxPool(flG, m, FLN)), soIM = fxPool(new THREE.IcosahedronGeometry(1, 1), sootM, 24);
const BURN = new Map(), burnC = new THREE.Color(1, 1, 1), SOOT = new THREE.Color('#5a514b'), burnPane = basic({ color: '#1f1e26' });
function charOf(m) {   // 재질의 그을린 짝.  셰이더가 같아서 새로 컴파일하지 않는다
  if (m === paneMat) return burnPane; let q = BURN.get(m); if (!q) { const k = Object.keys(matCache).find(k => matCache[k] === m); if (!k || k[0] === '#') return null; q = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: m.gradientMap, map: m.map }); if (m.defines) q.defines = { ...m.defines }; patch(q); matCache['#' + k] = q; shared.add(q); BURN.set(m, q); } return q;
}
const burnRoots = F => F.h ? [F.h.lod, F.h.root].filter(Boolean) : [F.q.g];
const flat_ = m => { const g = m.geometry; g.boundingBox || g.computeBoundingBox(); return g.boundingBox.max.y < .3; };   // 마당과 진입로는 그대로 둔다
function burnOn(F) { for (const r of burnRoots(F)) r.traverse(m => { if (!m.isMesh || m.userData.m0 || flat_(m)) return; const q = charOf(m.material); if (q) { m.userData.m0 = m.material; m.material = q; } }); }
function burnOff(F) { for (const r of burnRoots(F)) r.traverse(m => { if (m.userData.m0) { m.material = m.userData.m0; m.userData.m0 = null; } }); }
function topOf(g) { let y = 0; g.traverse(m => { if (m.isMesh && m.geometry.attributes.position) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); y = Math.max(y, m.geometry.boundingBox.max.y + m.position.y); } }); return Math.min(y, 9); }
function fireStart(job) {
  if (EV.fire.loose) return false; const ready = !job && Math.random() < .45, L = []; for (const h of houses) if (h.i !== cur) L.push([h, h.block.x0, h.block.x1, h.block.z0, h.block.z1]); for (const q of shops) if (q !== SH.cur && !['fire', 'police', 'clinic', 'hut'].includes(q.k)) L.push([q, -q.w / 2, q.w / 2, -q.d, 0]);
  const C = []; for (const [b, x0, x1, z0, z1] of L) { const [x, z] = toW(b, (x0 + x1) / 2, (z0 + z1) / 2), p = { x, z }, d = hyp(p, P.pos); if (d < 48 || d > 175 || ready && d < 150 && inView(p)) continue; const N = laneNear(p, 27); if (N) C.push({ b, x0, x1, z0, z1, x, z, N }); } if (!C.length) return false;
  const o = C[rint(C.length)], b = o.b, F = { ...o, h: b.lod ? b : null, q: b.lod ? null : b, y: b.y, t: 0, hp: 1, grow: ready ? .8 : 0, ph: 'burn', ready, come: 9 + Math.random() * 10, pts: [], burn: 0, wt: 0 }; F.H = b.lod ? topOf(b.lod) : topOf(b.g);
  const X = o.x1 - o.x0, Z = o.z1 - o.z0, H = Math.min(F.H * .62, 3.4); for (let i = 0; i < FLN; i++) { const r = hash(i, F.x), e = hash(i, F.z + 3), side = i % 5; let x, y, z; if (side > 2) { x = o.x0 + X * (.2 + r * .6); z = o.z0 + Z * (.25 + e * .5); y = F.H * (.7 + .18 * hash(i, 5)); } else if (side === 0) { x = o.x0 + X * (.1 + r * .8); z = o.z1 + .1; y = .5 + e * H; } else { x = side === 1 ? o.x0 - .1 : o.x1 + .1; z = o.z0 + Z * (.1 + r * .8); y = .5 + e * H; } const [wx, wz] = toW(b, x, z); F.pts.push({ x: wx, y: b.y + y, z: wz, s: 1.15 + r * 1.15, p: r * 6 }); }
  F.r = Math.max(X, Z) / 2; F.hit = (x, y, z) => { if (F.ph !== 'burn' || y < F.y || y > F.y + F.H + 1.5) return false; const [lx, lz] = toL(b, x, z); if (lx < o.x0 - .4 || lx > o.x1 + .4 || lz < o.z0 - .4 || lz > o.z1 + .4) return false; F.hp -= .0012; F.wet = clock + .5; return true; };
  if (ready) { const l = o.N[0]; evPut(EV.fire, [l], l.c[o.N[1]], 0); fireGoal(F); EV.fire.lat = EV.fire.latT = -1.1; EV.fire.left = 0; F.truck = 1; } BLAZE = F; EVT.fire = F; say(`🔥 ${where8(F.x, F.z)}쪽 건물에서 연기가 나요!`); msgT = 3.4; return true;
}
const fireGoal = F => { EV.fire.goal = { l: F.N[0], s: F.N[0].c[F.N[1]] }; EV.fire.pull = -1.1; };
function fireCome(F) { for (let k = 0; k < 5; k++) { const a = approach(F, F.N, 150 + k * 12); if (a && !EV.fire.loose) { evPut(EV.fire, a.r, a.s, 11); fireGoal(F); EV.fire.plan = null; F.truck = 1; return; } } F.come = F.t + 5; }
function fireEnd(F) { burnOff(F); BLAZE = null; const c = EV.fire; if (c.on) { c.goal = null; c.latT = 0; c.siren = false; c.rel = true; } for (const m of [...flIM, soIM]) m.visible = false; again('fire', 150, 330); }
const _fvv = V3(), _fpp = V3();
function fireStep(F, dt) {
  const c = EV.fire, d = hyp(F, P.pos), E = hyp(F, camera.position); F.t += dt; if (d > 290) return fireEnd(F); let from = null;
  if (F.ph === 'burn') {
    F.grow = Math.min(1, F.grow + dt / 7); if (!F.truck && F.t > F.come && F.hp > .15) fireCome(F); if (F.truck && !c.on && !c.loose) { F.truck = 0; F.come = F.t + 14; }
    if (F.truck && c.on && !c.rel && c.left < 2 && c.v < .3 && !c.bail) { c.siren = true; const i = (clock * .35 | 0) % F.pts.length, q = F.pts[i]; F.aim ??= V3(q.x, q.y, q.z); F.aim.lerp(_fvv.set(q.x, q.y, q.z), 1 - Math.exp(-dt * 1.5)); _fpp.set(c.x, c.y + 2.6, c.z); const T = clamp(Math.hypot(F.aim.x - c.x, F.aim.z - c.z) / 15, .7, 1.7); _fvv.copy(F.aim).sub(_fpp).divideScalar(T); _fvv.y += 4.9 * T; from = aimMon(c.g, _fvv); if (E < 70 && (F.wt -= dt) < 0) { F.wt = .32; noise(.45, 1700, .045 * near01(E, 75), 'bandpass', 0, panOf(c.x, c.z)); } F.hp -= dt * .004; }
    if (F.t > 95 && !F.job) F.hp -= dt * .06; F.burn = Math.min(1, F.burn + dt / 14); if (F.hp <= 0) { F.ph = 'burnt'; F.t = 0; if (d < 110) { const me = P.veh?.wa; say(me ? '🚒 직접 불을 껐어요!' : '불이 꺼졌어요! 휴, 다행이에요'); msgT = 2.8; if (me) note('fireout'); } if (c.on) { c.goal = null; c.latT = 0; c.siren = false; c.rel = true; } }
    if (d < 80 && Math.random() < dt * 5) noise(.12, 500 + Math.random() * 900, .05 * near01(d, 85), 'bandpass', 0, panOf(F.x, F.z));
  } else { F.burn = F.ph === 'burnt' ? 1 : F.burn - dt / 4; if (F.ph === 'burnt' && F.t > 55) F.ph = 'heal'; if (F.burn <= 0) { jet(JETS[1], dt, null); return fireEnd(F); } }
  jet(JETS[1], dt, from, _fvv); if (F.burn > .02 && (F.bt = (F.bt || 0) - dt) < 0) { F.bt = .4; burnOn(F); } burnC.setRGB(1, 1, 1).lerp(SOOT, F.burn); for (const q of BURN.values()) q.color.copy(burnC); burnPane.color.copy(paneMat.color).multiplyScalar(1 - F.burn * .82);
  // 불꽃과 연기
  const a = F.ph === 'burn' ? F.grow * (.35 + .65 * Math.max(0, F.hp)) : 0, vis = E < 420; flIM.forEach((m, k) => { m.visible = vis && a > 0; if (!m.visible) return; F.pts.forEach((p, i) => { const w = i / FLN < Math.max(.15, F.hp) * F.grow * 1.05 ? 1 : 0, u = clock * (7 + i % 3) + p.p + k * 2, s = p.s * a * w * (k ? .55 : 1); _fo.position.set(p.x + Math.sin(u * .4) * .08, p.y - .15, p.z); _fo.rotation.set(Math.sin(u * .5) * .12, u * .2, Math.cos(u * .37) * .12); _fo.scale.set(s * (1.05 + .15 * Math.sin(u)), s * (1.7 + .5 * Math.sin(u * 1.3)), s * (1.05 + .15 * Math.cos(u))); _fo.updateMatrix(); m.setMatrixAt(i, _fo.matrix); }); m.instanceMatrix.needsUpdate = true; });
  const sm_ = F.ph === 'burn' ? .5 + a * .5 : F.ph === 'burnt' ? .45 * clamp(1 - F.t / 30, 0, 1) : 0; soIM.visible = sm_ > .02 && E < 900; if (soIM.visible) { for (let i = 0; i < 24; i++) { const p = (clock * .085 + i / 24) % 1, q = F.pts[(i * 3 + 3) % FLN], s = (1.1 + p * 4) * sm_ * Math.min(1, p * 6) * Math.min(1, (1 - p) * 3); _fo.position.set(q.x + Math.sin(i * 2.4) * p * 2.4 + p * p * 5, F.y + F.H * .8 + p * 21, q.z + Math.cos(i * 1.7) * p * 2.4); _fo.rotation.set(i, i * 2, 0); _fo.scale.setScalar(s); _fo.updateMatrix(); soIM.setMatrixAt(i, _fo.matrix); } soIM.instanceMatrix.needsUpdate = true; } _fo.rotation.set(0, 0, 0); _fo.scale.setScalar(1);
}
// ---------------------------------------------------------------- 매 프레임
{ const base = updLife; updLife = dt => {
  base(dt); if (EVT.chase) chaseStep(EVT.chase, dt); if (EVT.amb) ambStep(EVT.amb, dt); if (EVT.ufo) ufoStep(EVT.ufo, dt); if (EVT.fire) fireStep(EVT.fire, dt); else if (JETS[1].live > 0) jet(JETS[1], dt, null); for (const k in EV) wail(EV[k]);
  if ((EVT.tick -= dt) > 0) return; EVT.tick = 1.5; const here_ = P.pos.y - TY(P.pos.x, P.pos.z) < 12; if (!here_) return;
  for (const [k, go_] of [['fire', fireStart], ['chase', chaseStart], ['amb', ambStart], ['ufo', ufoStart]]) if (!EVT[k] && clock > EVT.at[k]) { if (k !== 'fire' && (EVT.chase || EVT.amb)) continue; if (!go_()) EVT.at[k] = clock + 12; break; }
}; }
Object.assign(window.demo, { EV, EVT, ACT, HOSP, laneNear, burnC, chaseStart, ambStart, fireStart, get BLAZE() { return BLAZE; }, RUSH, JETS, TUNE });
