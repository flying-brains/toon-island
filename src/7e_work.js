// ================================================================ 일하는 차: 덤프트럭이 쏟은 바위의 움직임, 지게차로 차 들기
const _rm = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _r1 = V3(1, 1, 1), _rx = V3(), rkSet = (r, m) => { rkIM.setMatrixAt(r.i, m); rkIM.instanceMatrix.needsUpdate = true; };
const meSync = v => { if (v === P.veh) { v.pos.set(P.pos.x, P.vis, P.pos.z); pose(v); } v.g.updateMatrixWorld(); };   // 실은 것이 한 박자 늦지 않게 차의 자리를 먼저 맞춘다
// ---------------------------------------------------------------- 덤프트럭: 적재함이 기울면 바위가 미끄러져 내려온다
function dumpStep(v, dt) {
  const b0 = v.bd; v.bd = ease1(v.bd, v.up, dt, .55); const a = .85 * sm(0, 1, v.bd); v.bed.rotation.x = -a; v.gate.rotation.x = a; if (!v.rk.length) return;
  meSync(v); const M = v.bed.matrixWorld, E = M.elements, key = E[12] * 3 + E[13] * 5 + E[14] * 7 + E[0] * 11 + E[5] * 13 + E[8] * 17, tip = v.tp && Math.abs(v.tp.a) > 1; if (key === v.rkK && b0 === v.bd && a < .4) return; v.rkK = key;
  for (const r of [...v.rk]) {
    if (a > .4) r.s += dt * 8 * (Math.sin(a) - .2); else r.s = 0; if (r.s) { r.z -= r.s * dt; r.q.premultiply(_rq.setFromAxisAngle(_ox, -r.s * dt / RKR)); }
    r.p.set(r.x, r.y, r.z).applyMatrix4(M); if (r.z > -.55 && !tip) { rkSet(r, _rm.compose(_rx.set(r.x, r.y, r.z), r.q, _r1).premultiply(M)); continue; }
    v.rk.splice(v.rk.indexOf(r), 1); r.q.premultiply(_rq.setFromRotationMatrix(M)); const s = Math.sin(v.yaw), c = Math.cos(v.yaw), f = (v === P.veh ? v.v : 0) - r.s - 1.2, w = r.x * .5 + (Math.random() - .5) * .5; r.k = { x: s * f + c * w, y: -r.s * Math.sin(a), z: c * f - s * w }; r.free = true; r.t = 0; spaces.push(r.sp); rkPut(r); if (!v.rk.length && v === P.veh) { say('바위를 모두 쏟았어요 · 이 바위는 다시 채워지지 않아요'); msgT = 3.4; }
  }
}
function rkPut(r) { const p = r.p, s = r.sp; s.x = p.x; s.y = p.y - RKR; s.z = p.z; rkSet(r, _rm.compose(p, r.q, _r1)); }
let rkT = 0; function updRocks(dt) {
  const C = camera.position, near = p => Math.abs(p.x - C.x) < 230 && Math.abs(p.z - C.z) < 230; rkIM.visible = ROCKS.some(r => near(r.free ? r.p : r.src.g.position)); if (!rkIM.visible) return;
  const keep = [QS, QC]; for (const r of ROCKS) if (r.free && r.k && hyp(r.p, P.pos) < 170) rollRock(r, dt); [QS, QC] = keep;
}
function rollRock(r, dt) {
  const k = r.k, p = r.p, col = r.sp.cols[0]; r.t += dt; col.on = r.t > 1.2 || hyp(p, r.src === P.veh ? P.pos : r.src.pos) > r.src.S.hl + 1.1; gather(p, 1.8); QS = QS.filter(t => !t.s.rk && (col.on || t.s !== r.src.space));
  const n = Math.max(1, Math.ceil(Math.hypot(k.x, k.y, k.z) * dt / .2)), h = dt / n; let gnd = false, sl = 0;
  for (let i = 0; i < n; i++) {
    const ox = p.x, oz = p.z; p.x += k.x * h; p.z += k.z * h; const q = pushOut(p, RKR, p.y - RKR, p.y + RKR, .25);
    if (q) { const b = q.sp && bodyOf(q.sp), cx = p.x - q.x * RKR, cz = p.z - q.z * RKR; if (b) crash({ o: r, S: RKS, x: p.x, z: p.z, yaw: 0, v: 0 }, b, q, cx, cz); else { const a = k.x * q.x + k.z * q.z; if (a < 0) { k.x -= 1.35 * a * q.x; k.z -= 1.35 * a * q.z; if (a < -2) noise(.2, 220, .25 * clamp(1 - hyp(p, P.pos) / 50, 0, 1)); } } }
    let f = floorAt(p, .1, p.y - RKR + .35); const G = !floorCol; if (G) f = TY(p.x, p.z); f += RKR; if (f > p.y + .5) { p.x = ox; p.z = oz; k.x *= -.3; k.z *= -.3; continue; }
    if (p.y > f + .03) { k.y -= 13 * h; p.y = Math.max(f, p.y + k.y * h); gnd = false; } else { p.y = f; gnd = true; } if (p.y === f) { if (k.y < -2) { const e = clamp(1 - hyp(p, P.pos) / 45, 0, 1); noise(.35, 170, .35 * e); beep(70, .2, 'square', .05 * e, 0, 40); if (opt.shake) FX.a = Math.max(FX.a, .16 * e * e); } k.y = k.y < -2 ? -k.y * .22 : 0; }
    // 비탈을 따라 구르고, 평지에서는 천천히 멈춘다
    if (gnd) { const wet = G && waterY(p.x, p.z) > p.y, gx = G ? (TY(p.x + .7, p.z) - TY(p.x - .7, p.z)) / 1.4 : 0, gz = G ? (TY(p.x, p.z + .7) - TY(p.x, p.z - .7)) / 1.4 : 0; sl = Math.hypot(gx, gz); k.x -= gx * 7 * h; k.z -= gz * 7 * h; const v = Math.hypot(k.x, k.z), m = Math.max(0, v - (wet ? 6 : v < .7 ? 2 : .75) * h) / (v || 1); k.x *= m; k.z *= m; }
    const v = Math.hypot(k.x, k.z); if (v > .01) r.q.premultiply(_rq.setFromAxisAngle(_rx.set(k.z / v, 0, -k.x / v), v * h / RKR));
  }
  for (const o of ROCKS) if (o !== r && o.free) { const x = p.x - o.p.x, y = p.y - o.p.y, z = p.z - o.p.z, d = Math.hypot(x, y, z), g = 2 * RKR - d, l = Math.hypot(x, z); if (g <= 0 || l < .01) continue; const nx = x / l, nz = z / l; p.x += nx * g * .5; p.z += nz * g * .5; o.p.x -= nx * g * .5; o.p.z -= nz * g * .5; const a = (k.x - (o.k?.x || 0)) * nx + (k.z - (o.k?.z || 0)) * nz; if (a < 0) { const j = -.65 * a; k.x += j * nx; k.z += j * nz; if (o.k || j > .3) { o.k ??= { x: 0, y: 0, z: 0 }; o.k.x -= j * nx; o.k.z -= j * nz; } if (a < -1.5) noise(.1, 420, .2 * clamp(1 - hyp(p, P.pos) / 40, 0, 1)); } rkPut(o); }
  const v = Math.hypot(k.x, k.z), e = clamp(1 - hyp(p, P.pos) / 60, 0, 1); if (v > 2.5) smash(RKS, p.x, p.y - RKR, p.z, 0, k.x, k.z, dt); if (gnd && v > 1 && e && clock > rkT) { rkT = clock + .12; noise(.2, 130, Math.min(.2, v * .03) * e, 'lowpass'); } if (e) FX.busy = Math.max(FX.busy, clock + 1);
  if (gnd && v < .08 && sl < .3 && col.on && !k.y) r.k = null; rkPut(r);
}
// ---------------------------------------------------------------- 지게차: 집게(앞으로 1.03~2.53m)를 차 밑에 넣고 올린다.  차의 한가운데가 집게 위에 있어야 하고, 비끼면 뒤집힌다
const FORK = 2.53, LIFT_MAX = 6;   // LIFT_MAX: 들 수 있는 무게 (세단 3.5, 미니밴 4.9, 배달 트럭 8.4)
function liftTarget(v) {
  const s = Math.sin(v.yaw), c = Math.cos(v.yaw); let b = null, bn = 3; const see = (S, W, x, y, z, yaw, q) => {
    const X = x - v.pos.x, Z = z - v.pos.z; if (Math.abs(X) + Math.abs(Z) > 11 || Math.abs(y - v.pos.y) > .7) return; const cx = X * c - Z * s, cz = X * s + Z * c, a = wrapA(yaw - v.yaw), ca = Math.cos(a), sa = Math.sin(a); let n = 0;
    for (const u of [-.26, .26]) for (let t = 1.23; t < FORK; t += .26) { const p = u - cx, r = t - cz; if (Math.abs(p * ca - r * sa) < W && Math.abs(p * sa + r * ca) < S.hl) n++; } if (n <= bn) return; bn = n;
    b = { ...q, S, cx, cz, a, lx: -cx * ca - (1.2 - cz) * sa, heavy: massB(S) > LIFT_MAX || S.work || S.mech, ok: Math.abs(cx) < clamp(S.hl * .35, .4, .75) && cz < FORK - .05 }; };
  for (const o of vehs) if (o !== v && !o.away && !o.held && !o.sink && !(o.flat > .45) && !o.S.boat && !o.S.air && !(o.house && !o.out && cur !== o.house.i)) see(o.S, wide(o), o.pos.x, o.pos.y, o.pos.z, o.yaw, { o }); for (const o of LOOSE) if (!o.held && !o.sink && !(o.flat > .45)) see(o.S, wide(o), o.pos.x, o.pos.y, o.pos.z, o.yaw, { o }); for (const o of traffic) if (o.on && o.y > -900 && !o.rider) see(o.S, o.S.hw, o.x, o.y, o.z, o.yaw, { c: o }); return b;
}
function liftAct(v) {
  if (v.sink || v.hp === 0) return; if (!v.up) { const q = v.bd < .12 && liftTarget(v); if (q && q.heavy) { v.str = .7; v.sh = { t: clock, p: .07, r: 0 }; beep(110, .5, 'sawtooth', .05, 0, 70); say(jo((q.o || ncar(q.c.S)).S.n, '은', '는') + ' 너무 무거워서 들 수 없어요'); msgT = 2.6; return; } v.lq = !!q; if (q && q.c && q.c.v < 3) toLoose(q.c); }   // 집게에 걸린 주행 차는 그 자리에 선다
  v.up = 1 - v.up; beep(200, .6, 'sawtooth', .03, 0, v.up ? 320 : 130); if (!v.lq || !v.up) say(v.up ? '집게를 올려요' : v.lf ? '차를 내려요' : '집게를 내려요');
}
function liftStep(v, dt) {
  v.bd = ease1(v.bd, v.up, dt, v.lf ? .5 : .7); const y = 1.5 * sm(0, 1, v.bd); v.str = Math.max(0, (v.str || 0) - dt); v.fk.position.y = y + (v.str ? .08 * Math.sin(v.str / .7 * Math.PI) : 0); if (!v.lf && !v.lq) return; meSync(v);
  if (v.lq && y > .16) { v.lq = false; const q = liftTarget(v); if (q && !q.heavy) { const o = q.o || toLoose(q.c), S = o.S; o.out = true; FX.busy = clock + 4;
    if (q.ok) { v.lf = { o, x: q.cx, z: q.cz, a: q.a, dy: o.pos.y - v.pos.y, y }; o.held = true; o.k = o.sh = o.lie = o.thr = null; o.v = 0; o.fell = o.fa = 0; o.space.cols = []; o.item.pos.y = -999; if (!o.npc) for (const m of o.g.children) m.visible = true; noise(.12, 700, .2, 'bandpass'); say(jo(S.n, '을', '를') + ' 들었어요 · ' + (touch ? '내리기 버튼' : 'Space') + '으로 내려놓기'); msgT = 3; }
    else { const e = Math.abs(q.lx) > .25 ? Math.sign(q.lx) : Math.random() < .5 ? 1 : -1; o.k = { x: Math.sin(v.yaw) * 1.6, z: Math.cos(v.yaw) * 1.6, w: (Math.random() - .5) * .8 }; tipPush(o, S, e * 3.5); noise(.3, 400, .25); say('중심이 안 맞아서 뒤집혔어요!'); msgT = 2.6; } } }
  const L = v.lf; if (!L) return; const o = L.o, s = Math.sin(v.yaw), c = Math.cos(v.yaw), ca = Math.cos(L.a), sa = Math.sin(L.a), p = v.pitch, r = v.roll; o.yaw = v.yaw + L.a; o.pitch = p * ca - r * sa; o.roll = p * sa + r * ca;
  o.pos.set(v.pos.x + c * L.x + s * L.z, v.pos.y + L.dy + Math.max(0, y - L.y) - L.z * Math.sin(p) + L.x * Math.sin(r), v.pos.z - s * L.x + c * L.z); let f = -1e9; if (!v.up) { const keep = [QS, QC]; gather(o.pos, 3); QS = QS.filter(t => t.s !== v.space); f = floorAt(o.pos, .3, o.pos.y + .35); [QS, QC] = keep; } if (o.pos.y < f) o.pos.y = f;
  pose(o); o.g.visible = v.g.visible; if (o.npc) { lodL(o, 0); syncL(o); } o.space.x = o.pos.x; o.space.y = o.pos.y; o.space.z = o.pos.z;
  if (v.sink || v.tp && Math.abs(v.tp.a) > .5) return liftFree(v); if (!v.up && (o.pos.y <= f + .01 || y <= L.y)) { liftFree(v); noise(.12, 300, .2); }
}
function liftFree(v) { const o = v.lf.o; v.lf = null; o.held = false; o.space.cols = o.cols; o.out = true; o.k = { x: 0, z: 0, w: 0, y: 0 }; o.thr = null; o.air = true; vsync(o); }
// 집게 앞의 차 위에 들 수 있는지 띄운다
let ltT = 0, ltQ = null; function liftTip(pr) {
  const v = P.veh; if (v.up || v.lf || v.sink || v.hp === 0 || v.tp) { ltQ = null; return false; } if (clock > ltT || clock < ltT - 1) { ltT = clock + .15; ltQ = liftTarget(v); } const q = ltQ; if (!q) return false; const p = q.o?.pos || q.c, n = q.o ? q.o.S.n : ncar(q.c.S).S.n; _rx.set(p.x, p.y + q.S.h + .5, p.z).project(camera); if (_rx.z > 1) return false;
  const t = q.heavy ? '&nbsp;너무 무거워요' : `<b>${touch ? '올리기' : 'Space'}</b>${n}${q.ok ? touch ? '' : ' 들기' : ' · 중심이 안 맞아요'}`; if (pr.dataset.t !== 'l' + t) { pr.dataset.t = 'l' + t; pr.innerHTML = t; } pr.style.display = 'block'; pr.style.transform = `translate(${clamp((_rx.x * .5 + .5) * innerWidth, 90, innerWidth - 90)}px,${clamp((-_rx.y * .5 + .5) * innerHeight, 70, innerHeight - 60)}px) translate(-50%,-50%)`; return true;
}
