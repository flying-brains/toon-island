// ================================================================ 주민 차 뒤에 매달리기: 걸어서는 뒷범퍼에 올라서고, 보드와 킥보드는 탄 채로 한 손으로 잡고 끌려간다
// HNG(8_game.js): q 지금 붙잡을 수 있는 차, c 붙잡은 차, foot 걸어서 매달렸다, t 잡은 뒤 흐른 시간, v 그 차의 빠르기, run·yaw 뛰어내려 달려 나가는 빠르기와 방향, h 붙잡은 자리(차 기준 x, 손 높이 y·앞뒤 zh, 뒷면 z, 발 높이 f)
const _hr = new THREE.Raycaster(), _ho = V3(), _hi = new THREE.Matrix4(), hangV = v => v && (v.type === 'board' || v.type === 'kick') && !v.sink && !v.tp && !v.vy && v.hp !== 0;
// 붙잡는 뒷면: 트레일러 트럭은 짐칸, 나머지는 차 자신
function hangBack(c) { const T = c.S.trl && TRL.find(t => t.c === c); return T ? T.on && { g: T.g, z: -TBK, w: 1.08, yaw: T.yaw } : { g: c.g, z: -c.S.hl, w: c.S.hw, yaw: c.yaw }; }
const hangBad = c => !c.on || c.loose || c.k || c.tp || c.wreck || c.bail;
function hangFind() {
  const v = P.veh; if (BG.ko || BG.on || ST.fd || P.off || P.sit || P.swim || here?.in || (v ? !hangV(v) : P.kart || !P.ground)) return null; const sp = v ? v.v : P.speed; let b = null, bd = 9;
  for (const c of traffic) { if (!c.on || c.ev || c.H || c.S.hw < .7 || Math.abs(c.x - P.pos.x) > 14 || Math.abs(c.z - P.pos.z) > 14 || Math.abs(c.y - P.pos.y) > 1.5 || hangBad(c) || !c.g.visible) continue; const A = hangBack(c); if (!A) continue;
    const p = A.g.position, s = Math.sin(A.yaw), k = Math.cos(A.yaw), dx = P.pos.x - p.x, dz = P.pos.z - p.z, x = dx * k - dz * s, d = A.z - (dx * s + dz * k); if (d < 0 || d > (v ? 2.8 : 2.3) || Math.abs(x) > A.w + .4 || c.v - sp * Math.max(0, Math.cos(P.yaw - A.yaw)) > (v ? 5 : 4)) continue; if (d < bd) { bd = d; b = c; } }
  return b;
}
// 달리는 차 바로 뒤에서는 바람을 덜 맞아 보드와 킥보드가 더 빨라진다 (그래야 따라붙을 수 있다)
function draft(v) { if (v.v < 4) return false; for (const c of traffic) { if (!c.on || c.ev || c.S.hw < .7 || c.v < 4 || Math.abs(c.y - P.pos.y) > 2) continue; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = P.pos.x - c.x, dz = P.pos.z - c.z, d = -(dx * s + dz * k) - c.S.hl; if (d > 0 && d < 28 && Math.abs(dx * k - dz * s) < 2.2 && Math.cos(P.yaw - c.yaw) > .8) return true; } return false; }
// 뒷면의 생김새를 잰다: 뒤에서 앞으로 선을 쏘아 높이마다 닿는 곳을 찾는다
function hangHold(A, x) {
  A.g.updateMatrix(); A.g.updateMatrixWorld(true); const L = [], m = A.all ? A.g.children : A.g.children.slice(0, -1), M4 = A.g.matrixWorld; _hi.copy(M4).invert(); _hr.near = 0; _hr.far = 2.2;
  for (let y = .3; y < 2.3; y += .1) { _hr.ray.origin.set(x + .22, y, A.z - 1).applyMatrix4(M4); _hr.ray.direction.set(0, 0, 1).transformDirection(M4); const h = _hr.intersectObjects(m, true)[0]; if (h) L.push([y, _ho.copy(h.point).applyMatrix4(_hi).z]); }
  if (!L.length) return { x, y: .9, zh: A.z, z: A.z, f: .36 }; const f = clamp(L[0][0], .36, 1.1), z = Math.min(...L.filter(q => q[0] < f + 1.1).map(q => q[1])), h = L.filter(q => q[1] < z + .3 && q[0] < f + 1.02).pop() || L[0]; return { x, y: h[0], zh: h[1], z, f };
}
function hangOn(c) {
  const A = hangBack(c), v = P.veh, s = Math.sin(A.yaw), k = Math.cos(A.yaw), p = A.g.position, dx = P.pos.x - p.x, dz = P.pos.z - p.z, lx = dx * k - dz * s, lz = dx * s + dz * k, h = hangHold(A, clamp(lx, .45 - A.w, A.w - .45));
  Object.assign(HNG, { c, q: null, foot: !v, t: 0, v: c.v, run: 0, h, cx: c.x, cz: c.z, x: P.pos.x, z: P.pos.z }); noise(.08, 700, .2); beep(330, .1, 'triangle', .07, 0, 440);
  if (v) { const X = p.x + k * h.x + s * h.z, Z = p.z - s * h.x + k * h.z; HNG.l = Math.hypot(P.pos.x - X, P.pos.z - Z); HNG.a = clamp(wrapA(Math.atan2(X - P.pos.x, Z - P.pos.z) - A.yaw), -.8, .8); v.k = null; return; }
  HNG.s = V3(lx, P.pos.y - p.y + .335, lz); HNG.e = V3(h.x, h.f + .335, h.z - .24); const y = h.y - h.f - .335, z = h.zh - HNG.e.z;
  P.sit = HNG.sit = { hang: 1, stand: 1, eye: .85, zoom: 6.8, e: P.pos.clone(), rig: { g: A.g, m: new THREE.Matrix4().setPosition(HNG.s), hands: [[-.24, y, z], [.24, y, z]], feet: [.12, -.335, .08], turn: 1 }, spn: () => '놓기', label: () => '놓기', follow() { this.e.set(P.pos.x, P.pos.y - .335, P.pos.z); }, req: () => hangOff(), stop() { HNG.c = null; } }; P.speed = P.vy = 0; cam.cut = false;
}
function hangOff() {   // 놓기: 달리던 빠르기를 그대로 이어받는다
  const v = P.veh, V = HNG.v; if (!HNG.c) return; HNG.c = null; noise(.08, 500, .15); if (!HNG.foot) { if (v) v.v = Math.max(v.v, V); return; } if (P.sit !== HNG.sit) return;
  const y = P.yaw; P.sit = null; P.pos.x -= Math.sin(y) * .25; P.pos.z -= Math.cos(y) * .25; P.pos.y -= .3; P.vis = P.pos.y; P.ground = false; P.vy = 1.6; HNG.run = V; HNG.yaw = y; P.speed = V;
}
// 뛰어내린 뒤에는 달리던 쪽으로 몇 걸음 달려 나가며 멈춘다
function hangRun(dt, mv) {
  const x = Math.sin(HNG.yaw), z = Math.cos(HNG.yaw); if (P.sit || P.kart || P.swim || BG.ko || mv && wish.x * x + wish.z * z < .3) { HNG.run = 0; return; } HNG.run = Math.max(0, HNG.run - 8 * dt); if (!mv) { wish.set(x, 0, z); if (!cam.fpv) P.yaw = HNG.yaw; } P.speed = Math.max(P.speed, HNG.run); if (HNG.run < 1) HNG.run = 0;
}
function hangKey() { if (HNG.c) { hangOff(); return true; } if (!HNG.q || HNG.q !== hangFind()) return false; hangOn(HNG.q); return true; }
const hangCam = (dt, k) => { if (!ptr.size) cam.yaw += wrapA(P.yaw + Math.PI - cam.yaw) * (1 - Math.exp(-dt * k)); };
// 끌려가는 보드: 줄 끝에 달린 것처럼 붙잡은 곳을 따라가고, 스틱을 옆으로 밀면 그쪽으로 비켜 난다.  자리는 차가 움직인 뒤(hangStep)에 정한다
function hangDrive(v, dt, ix) { v.th = 0; v.st = Math.abs(ix) > .12 ? ix : 0; v.v = HNG.v; P.speed = Math.abs(v.v); hangCam(dt, 2.6); }
function hangStep(dt) {
  const c = HNG.c; HNG.q = c ? null : hangFind(); if (P.veh?.S.stand && P.veh.S.ride) P.veh.slow = !c && draft(P.veh) ? P.veh.type === 'board' ? 1.55 : 1.3 : 1; if (!c) return; const v = P.veh, h = HNG.h;
  if (HNG.foot ? P.sit !== HNG.sit : !v || v.sink || v.tp) { HNG.c = null; return; } if (!HNG.foot && Math.hypot(P.pos.x - HNG.x, P.pos.z - HNG.z) > 1) { HNG.c = null; return; }   // 빠른 이동 따위로 자리를 떠났다
  const A = !hangBad(c) && !BG.ko && hangBack(c); if (!A || Math.hypot(c.x - HNG.cx, c.z - HNG.cz) > 5) return hangOff(); HNG.v = c.v; HNG.cx = c.x; HNG.cz = c.z; HNG.t += dt;
  if (HNG.foot) { const u = sm(0, .3, HNG.t), m = HNG.sit.rig.m; _ho.lerpVectors(HNG.s, HNG.e, u); _ho.y += Math.sin(u * Math.PI) * .12; m.setPosition(_ho); A.g.updateMatrix(); rigPos(HNG.sit.rig); P.yaw = P.pos.face; P.pos.face = undefined; P.vis = P.pos.y; if (!cam.fpv) hangCam(dt, 1.6); return; }
  const p = A.g.position, s = Math.sin(A.yaw), k = Math.cos(A.yaw), X = p.x + k * h.x + s * h.z, Z = p.z - s * h.x + k * h.z; let a = HNG.a; HNG.l = lerp(HNG.l, v.type === 'kick' ? .7 : .74, 1 - Math.exp(-dt * 7));
  if (HNG.X !== undefined && HNG.t > dt * 1.5) a = Math.atan2(X - P.pos.x, Z - P.pos.z) - A.yaw; HNG.X = X; a = HNG.a = clamp(wrapA(a) + v.st * dt * Math.min(1.5, c.v * .3), -.8, .8);
  const y = A.yaw + a, keep = [QS, QC]; _ho.set(X - Math.sin(y) * HNG.l, P.pos.y, Z - Math.cos(y) * HNG.l); gather(_ho, 1.5); const f = floorAt(_ho, .2, P.pos.y + .5), [pi, ro] = floorCol && !floorCol.arc ? [0, 0] : slopeAt(_ho.x, _ho.z, y, floorCol?.arc); [QS, QC] = keep; if (Math.abs(f - P.pos.y) > .8) return hangOff();
  P.pos.set(_ho.x, f, _ho.z); HNG.x = _ho.x; HNG.z = _ho.z; P.yaw = v.yaw = y; P.ground = true; const q = 1 - Math.exp(-dt * 9); P.vis = lerp(P.vis, f, 1 - Math.exp(-dt * 26)); v.pitch = lerp(v.pitch, pi, q); v.roll = lerp(v.roll, ro + v.st * v.S.lean * clamp(c.v / 8, 0, 1), q); v.pos.set(P.pos.x, P.vis, P.pos.z); pose(v);
}
{ const base = updLife; updLife = dt => { base(dt); hangStep(dt); }; }
// 보드와 킥보드: 앞쪽 손을 뻗어 차를 잡는다 (ridePose 뒤에)
function hangArm() { const A = HNG.c && !HNG.foot && hangBack(HNG.c), h = HNG.h; if (!A) return; A.g.updateMatrixWorld(); reach3(armR, _oh.set(h.x, h.y, h.zh).applyMatrix4(A.g.matrixWorld), .4, .6, 1.9); }
// 붙잡을 수 있는 차의 뒤쪽에 띄우는 표시
function hangTip(pr) {
  const c = HNG.q, A = c && hangBack(c); if (!A) return false; _ho.set(0, 1.15, A.z).applyEuler(A.g.rotation).add(A.g.position).project(camera); if (_ho.z > 1) return false; const t = touch ? '<b>매달리기</b>' : '<b>Space</b>매달리기';
  if (pr.dataset.t !== 'h' + t) { pr.dataset.t = 'h' + t; pr.innerHTML = t; } pr.style.display = 'block'; pr.style.transform = `translate(${clamp((_ho.x * .5 + .5) * innerWidth, 90, innerWidth - 90)}px,${clamp((-_ho.y * .5 + .5) * innerHeight, 70, innerHeight - 60)}px) translate(-50%,-50%)`; return true;
}
