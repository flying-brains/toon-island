// ================================================================ 충돌 연출: 흔들림, 소리, 불꽃과 파편, 찌그러짐, 부서지는 소품, 타이어 자국, 비상등, 전복
// 모두 정해진 개수를 돌려 쓰고, 보일 것이 없으면 그리지도 계산하지도 않는다
const FX = { a: 0, stop: 0, t: 0, busy: 0, skT: 0, sm: 0 };   // a 화면 흔들림, stop 멈칫하는 남은 시간, t 다음 충돌음, busy 이때까지는 절전 프레임으로 내려가지 않는다
const fxMat = () => basic({ color: '#ffffff' }, false), fxPool = (geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.visible = false; for (let i = 0; i < n; i++) { im.setMatrixAt(i, _zero); im.setColorAt(i, white); } scene.add(im); return im; }, _zero = new THREE.Matrix4().makeScale(0, 0, 0);
const _fo = new THREE.Object3D(), _fv = V3(), _fw = V3(); _fo.rotation.order = 'YXZ';
// 세기 f(0~1)에 따라 "툭"부터 "쾅, 와장창"까지
function crashSnd(f, q) {
  if (f < .18) { noise(.07, 480, .12 * q); beep(140, .07, 'sine', .07 * q, 0, 80); return; }
  noise(.12 + f * .28, 520 - f * 260, (.14 + f * .26) * q); noise(.08 + f * .14, 2400, (.03 + f * .1) * q, 'bandpass'); beep(135 - f * 50, .22, 'square', (.03 + f * .05) * q, 0, 42); beep(300 + Math.random() * 120, .3, 'triangle', .035 * f * q, .02, 180);
  if (f > .45) { noise(.4, 5200, .11 * f * q, 'highpass', .03); for (let i = 0; i < 6; i++) beep(2200 + Math.random() * 2600, .09, 'sine', .028 * q, .04 + i * .04 + Math.random() * .03); }
}
// 부딪힌 자리.  me: 플레이어가 겪은 충돌, col: 파편 색
function boom(f, x, y, z, me, col, nx = 0, nz = 0) {
  const d = Math.hypot(x - P.pos.x, z - P.pos.z), q = me ? 1 : clamp(1 - d / 45, 0, 1); if (q <= 0 || clock < FX.t) return; FX.t = clock + .13; FX.busy = clock + 3; f = clamp(f, 0, 1); crashSnd(f, q);
  if (opt.shake) { FX.a = Math.max(FX.a, me ? .12 + f * .88 : f * .5 * clamp(1 - d / 16, 0, 1)); if (me && f > .3) FX.stop = .025 + f * .05; }
  if (me && opt.vib && f > .1) try { navigator.vibrate?.(f > .45 ? [70, 30, 110] : 20 + f * 120 | 0); } catch { }
  if (d < 60 && f > .14) sparks(4 + f * 14 | 0, x, y, z, nx, nz); if (d < 60 && f > .28) shards(3 + f * 11 | 0, x, y, z, col, nx, nz); if (f > .3) gasp(x, z, f);
}
// ---------------------------------------------------------------- 불꽃과 파편 (상자 44개)
const DB_N = 44, DB = [...Array(DB_N)].map(() => ({ t: 0 })), dbIM = fxPool(new THREE.BoxGeometry(1, 1, 1), fxMat(), DB_N); let dbI = 0, dbOn = false;
const debris = o => { const i = dbI++ % DB_N; Object.assign(DB[i], o); dbIM.setColorAt(i, _c); dbIM.instanceColor.needsUpdate = true; dbOn = true; };
function sparks(n, x, y, z, nx, nz) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = 2 + Math.random() * 5; _c.set(['#fff3b0', '#ffd45e', '#ff9a3c'][i % 3]); debris({ sp: 1, x, y: y + Math.random() * .3, z, vx: Math.cos(a) * s + nx * 3, vy: 1.5 + Math.random() * 4, vz: Math.sin(a) * s + nz * 3, t: .22 + Math.random() * .3, T: .5 }); } }
function shards(n, x, y, z, col, nx, nz) { const g = Math.abs(y - TY(x, z)) < 1.6 ? null : y - .6; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = 1 + Math.random() * 3.2; if (i % 3 === 2) _c.set('#bfeaff'); else if (i % 3 === 1 || !col) _c.set('#4a4f5e'); else _c.copy(col); _c.multiplyScalar(lerp(1, .45, night)); debris({ sp: 0, g, x, y: y + Math.random() * .4, z, vx: Math.cos(a) * s + nx * 2, vy: 2 + Math.random() * 3, vz: Math.sin(a) * s + nz * 2, a, w: 6 + Math.random() * 10, s: .05 + Math.random() * .09, t: 2.6 + Math.random(), T: 3 }); } }
function updDebris(dt) {
  if (!dbOn) return; dbOn = false;
  for (let i = 0; i < DB_N; i++) { const p = DB[i]; if (p.t <= 0) { if (p.on) { p.on = 0; dbIM.setMatrixAt(i, _zero); } continue; } p.t -= dt; p.on = 1; dbOn = true; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.sp) { _fo.position.set(p.x, p.y, p.z); _fo.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz); _fo.scale.set(.028, .028, .26 * clamp(p.t * 5, .1, 1)); }
    else { const g = (p.g ?? TY(p.x, p.z) + .08) + p.s * .4; if (p.y < g) { p.y = g; p.vy = p.vy < -1 ? -p.vy * .4 : 0; p.vx *= .55; p.vz *= .55; p.w *= .5; } p.a += p.w * dt; _fo.position.set(p.x, p.y, p.z); _fo.rotation.set(p.a, p.a * .7, 0); _fo.scale.set(p.s * 1.5, p.s * .45, p.s).multiplyScalar(clamp(p.t * 3, .01, 1)); }
    _fo.updateMatrix(); dbIM.setMatrixAt(i, _fo.matrix); }
  dbIM.instanceMatrix.needsUpdate = true; dbIM.visible = dbOn;
}
// ---------------------------------------------------------------- 타이어 자국 (납작한 네모 128개): 8초 뒤부터 가늘어지며 사라진다
const SK_N = 128, SK = [...Array(SK_N)].map(() => ({ t: 0 })), skIM = fxPool(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), basic({ color: '#23283a', transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, false), SK_N); let skI = 0, skN = 0;
const skPut = i => { const p = SK[i]; _fo.position.set(p.x, p.y, p.z); _fo.quaternion.copy(p.q); _fo.scale.set(p.w * clamp(p.t / 2.5, 0, 1), 1, p.l); _fo.updateMatrix(); skIM.setMatrixAt(i, _fo.matrix); };
function skid(o, x, y, z, yaw, S, on) {   // on: 지금 바퀴가 미끄러지는가
  if (!on || waterY(x, z) > TY(x, z) + .05 && y < waterY(x, z) + .1) { o.sk = null; return; } const s = Math.sin(yaw), c = Math.cos(yaw), a = S.hl * .62, two = S.hw < .5, b = two ? 0 : S.hw * .84, W = []; for (const q of [-1, 1]) for (const r of two ? [0] : [-1, 1]) W.push(x + c * b * r + s * a * q, z - s * b * r + c * a * q);
  const w0 = o.sk; if (!w0) { o.sk = W; return; } if (Math.hypot(W[0] - w0[0], W[1] - w0[1]) < .4 && Math.hypot(W[W.length - 2] - w0[W.length - 2], W[W.length - 1] - w0[W.length - 1]) < .4) return;
  for (let i = 0; i < W.length; i += 2) { const dx = W[i] - w0[i], dz = W[i + 1] - w0[i + 1], l = Math.hypot(dx, dz); if (l < .1 || l > 4) continue; const mx = W[i] - dx / 2, mz = W[i + 1] - dz / 2, g = TY(mx, mz), flat = y - g > .25, k = skI++ % SK_N; Object.assign(SK[k], { x: mx, y: flat ? y + .03 : Math.max(y + .03, g + (roadGap(mx, mz) < .5 ? .14 : .05)), z: mz, q: dotQ(mx, flat ? y : g, mz, Math.atan2(dx, dz)).clone(), l: l + .06, w: two ? .09 : .2, t: 10 }); skPut(k); }
  skIM.instanceMatrix.needsUpdate = true; skIM.visible = true; o.sk = W; if (clock > FX.skT && Math.hypot(x - P.pos.x, z - P.pos.z) < 40) { FX.skT = clock + .11; noise(.16, 1500 + Math.random() * 500, .055, 'bandpass'); }
}
function updSkid(dt) { if (!skIM.visible || (skN += dt) < .1) return; let any = false, mv = false; for (let i = 0; i < SK_N; i++) { const p = SK[i]; if (p.t <= 0) continue; p.t -= skN; if (p.t < 2.5) { skPut(i); mv = true; } if (p.t > 0) any = true; } skN = 0; if (mv) skIM.instanceMatrix.needsUpdate = true; skIM.visible = any; }
// ---------------------------------------------------------------- 비상등: 받힌 차의 네 귀퉁이가 깜빡인다
const HZ = new Set(), hzIM = fxPool(new THREE.BoxGeometry(.2, .13, .13), basic({ color: '#ffa31f' }, false), 32);
function hazard(o, S) { if (S.ride || S.hw < .6 || o === K) return; if (!(o.haz > clock) && !o.S.R && Math.hypot(o.pos.x - P.pos.x, o.pos.z - P.pos.z) < 40) for (let i = 0; i < 6; i++) beep(i % 2 ? 660 : 880, .2, 'square', .022, .5 + i * .26); o.haz = clock + 7; HZ.add(o); }   // 세워 둔 차는 도난 경보도 울린다
function updHaz() {
  if (!HZ.size) return; let n = 0; const on = clock * 1.7 % 1 < .5; for (const o of HZ) { if (o.haz < clock || o.on === false && o.S.R || o.away) { HZ.delete(o); continue; } if (!on || !o.g.visible || n > 28) continue; const S = o.S; o.g.updateMatrixWorld(); for (const a of [-1, 1]) for (const b of [-1, 1]) { _fo.position.set(a * S.hw * .86, .66, b * (S.hl + .01)); _fo.rotation.set(0, 0, 0); _fo.scale.setScalar(1); _fo.updateMatrix(); hzIM.setMatrixAt(n++, _fo.matrix.premultiply(o.g.matrixWorld)); } }
  hzIM.count = n; hzIM.visible = n > 0; hzIM.instanceMatrix.needsUpdate = true;
}
// ---------------------------------------------------------------- 주민: 가까이에서 큰 소리가 나면 멈춰 서서 그쪽을 본다
function gasp(x, z, f) {
  let b = null, bd = 13; for (const n of folk) { if (!n.on || !n.m.visible) continue; const d = Math.hypot(n.x - x, n.z - z); if (d > 12 + f * 10) continue; n.gasp = clock + 2.4 + Math.random(); n.gx = x; n.gz = z; n.stop = Math.max(n.stop, 2.2 + Math.random()); if (n.hop <= 0) n.hop = .5; if (d < bd) { bd = d; b = n; } }
  if (b && bubT <= 0) speak(b, ['쿵! 무슨 소리예요?', '괜찮으세요?!', '어머, 사고 났어요!', '우당탕! 깜짝이야!', '운전 조심하세요~!'][rint(5)], 2.4);
}
// ---------------------------------------------------------------- 찌그러짐: 처음 부딪힐 때 꼭짓점 위치만 복사해 안쪽으로 민다 (색·법선은 원래 것과 함께 쓴다)
const near3 = (a, i, c) => Math.abs(a[i] - c.r * 65535) < 3 && Math.abs(a[i + 1] - c.g * 65535) < 3 && Math.abs(a[i + 2] - c.b * 65535) < 3, TYRE = new THREE.Color('#2b2e3d'), CHROME = new THREE.Color('#dfe5ea'), whl = new WeakMap(), carG = o => o === K ? kartG : o.g;
function wheelsOf(geo) {   // 바퀴는 찌그러지지 않게 자리를 찾아 둔다
  let l = whl.get(geo); if (l) return l; whl.set(geo, l = []); const p = geo.attributes.position, c = geo.attributes.color.array; for (let i = 0; i < p.count; i++) { if (!near3(c, i * 3, TYRE)) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let w = l.find(w => w.s === Math.sign(x) && z > w.z0 - .4 && z < w.z1 + .4); if (!w) l.push(w = { s: Math.sign(x), x0: x, x1: x, y0: y, y1: y, z0: z, z1: z }); w.x0 = Math.min(w.x0, x); w.x1 = Math.max(w.x1, x); w.y0 = Math.min(w.y0, y); w.y1 = Math.max(w.y1, y); w.z0 = Math.min(w.z0, z); w.z1 = Math.max(w.z1, z); } return l;
}
// 유리·줄무늬·등처럼 차체에 붙은 것의 꼭짓점마다 가장 가까운 껍데기 삼각형을 한 번만 찾아 둔다: [꼭짓점, 삼각형 꼭짓점 셋, 무게 셋] …
const bnd = new WeakMap(), _hb0 = V3(), _hb1 = V3(), _hb2 = V3();
function bindOf(geo) {
  let B = bnd.get(geo); if (B !== undefined) return B; const hu = geo.userData.hu; if (!hu) { bnd.set(geo, null); return null; } const P = geo.attributes.position, I = geo.index.array, T = [], W = wheelsOf(geo), ix = [], wt = [], inH = i => hu.some(h => i >= h[0] && i < h[1]);
  for (let i = 0; i < I.length; i += 3) if (inH(I[i])) T.push([I[i], I[i + 1], I[i + 2], new THREE.Triangle(...[0, 1, 2].map(k => V3().fromBufferAttribute(P, I[i + k])))]); for (const t of T) t.push(new THREE.Box3().setFromPoints([t[3].a, t[3].b, t[3].c]));
  const near = (i, T) => { let d = .09, b = null; for (const t of T) { if (t[4].distanceToPoint(_hb0) ** 2 >= d) continue; t[3].closestPointToPoint(_hb0, _hb1); const e = _hb1.distanceToSquared(_hb0); if (e < d) { d = e; b = t; } } return b; };
  for (let i = 0; i < P.count; i++) { if (inH(i)) continue; _hb0.fromBufferAttribute(P, i); const { x, y, z } = _hb0; if (W.some(q => x > q.x0 - .05 && x < q.x1 + .05 && y < q.y1 + .02 && z > q.z0 - .02 && z < q.z1 + .02)) continue; const t = near(i, T); if (!t) continue; t[3].closestPointToPoint(_hb0, _hb1); t[3].getBarycoord(_hb1, _hb2); ix.push(i, t[0], t[1], t[2]); wt.push(_hb2.x, _hb2.y, _hb2.z); }
  bnd.set(geo, B = { ix, wt }); return B;
}
const bodyC = new WeakMap(); function paintOf(o) { const g = carG(o), m = g?.children.find(m => m.isMesh && m.geometry.attributes.color); if (!m) return null; let c = bodyC.get(m.geometry); if (!c) { const a = m.geometry.attributes.color.array; bodyC.set(m.geometry, c = new THREE.Color(a[0] / 65535, a[1] / 65535, a[2] / 65535)); } return c; }
function thaw(m) { if (m.fO) { m.geometry = m.fO; m.fO = null; } if (m.stO) { m.geometry = m.stO; m.stO = null; } if (m.g0) { if (m.geometry === m.g0) m.geometry = m.g1; return; } const g = m.g0 = m.geometry, n = m.g1 = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, k === 'position' ? g.attributes[k].clone() : g.attributes[k]); n.setIndex(g.index); n.boundingSphere = (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).clone(); m.dead = new Set(); m.geometry = n; }
const jit = (x, y, z) => { const s = Math.sin(x * 12.99 + y * 78.23 + z * 37.72) * 43758.5; return s - Math.floor(s); };
// (lx, lz) 닿은 곳, (dx, dz) 미는 방향 (차 기준).  roof: 지붕이 눌린다
function dent(o, S, lx, lz, dx, dz, depth, roof) {
  if (S.ride || S.boat || S.air || S.mech || S.hw < .5 || depth < .02 || o.flat > .1) return; const g = carG(o), R = Math.min(1.35, S.hl * .75), top = S.h * .72; o.dn = 1; o.dmg ??= [0, 0];
  g.children.forEach((m, i) => { if (!m.isMesh || o.S?.R && i === g.children.length - 1 || m.bump) return;
    if (!m.geometry.attributes.color) { if (roof || m.position.lengthSq() < .01) return; m.p0 ??= m.position.clone(); const w = 1 - Math.hypot(m.position.x - lx, m.position.z - lz) / R; if (w > 0 && m.p0.distanceTo(m.position) < .3) { m.position.x += dx * depth * w; m.position.z += dz * depth * w; } return; }
    thaw(m); const W = wheelsOf(m.g0), p0 = m.g0.attributes.position.array, A = m.geometry.attributes.position, p = A.array;
    for (let k = 0, j = 0; k < p.length; k += 3, j++) { const x = p0[k], y = p0[k + 1], z = p0[k + 2]; if (y < .14 || m.dead.has(j)) continue; let w = roof ? clamp((y - top) / (S.h * .2), 0, 1) : 1 - Math.hypot(x - lx, z - lz) / R; if (w <= 0 || W.some(q => x > q.x0 - .05 && x < q.x1 + .05 && y < q.y1 + .02 && z > q.z0 - .02 && z < q.z1 + .02)) continue; const h = jit(x, y, z);
      if (roof) { p[k + 1] = Math.max(y - .3, p[k + 1] - depth * w * (.5 + h)); p[k] += (h - .5) * depth * .5; continue; } w *= clamp((y - .1) / .3, .2, 1) * (y > S.h * .8 ? .45 : 1); const ax = p[k] + dx * depth * w * (.6 + .8 * h) - x, az = p[k + 2] + dz * depth * w * (.6 + .8 * h) - z, l = Math.hypot(ax, az), f = l > .5 ? .5 / l : 1; p[k] = x + ax * f; p[k + 2] = z + az * f; p[k + 1] = clamp(p[k + 1] + (h - .5) * depth * w * .35, y - .1, y + .1); }
    const B = bindOf(m.g0); if (B) for (let i = 0, k = 0; i < B.ix.length; i += 4, k += 3) { const j = B.ix[i]; if (m.dead.has(j)) continue; for (let a = 0; a < 3; a++) { let s = 0; for (let q = 0; q < 3; q++) { const h = B.ix[i + 1 + q] * 3 + a; s += B.wt[k + q] * (p[h] - p0[h]); } p[j * 3 + a] = p0[j * 3 + a] + s; } }
    A.needsUpdate = true; });
  if (!roof && Math.abs(lz) > S.hl * .7) { const e = lz > 0 ? 1 : 0; if ((o.dmg[e] += depth) > .24) loosen(o, S, e ? 1 : -1); }
}
// 범퍼가 한쪽만 떨어져 덜렁거린다: 원래 범퍼 상자(은색, 꼭짓점 24개)를 접어 숨기고 따로 만든 것을 단다
const BMP = new Set();
function loosen(o, S, s) {
  o.bmp ??= {}; if (o.bmp[s]) return; o.bmp[s] = 1; const g = carG(o), m = g.children.find(m => m.isMesh && m.g0); if (!m) return; const p0 = m.g0.attributes.position.array, c = m.g0.attributes.color.array, ix = []; let y0 = 9, y1 = -9, x1 = 0, z = 0;
  for (let j = 0; j < p0.length / 3; j++) if (near3(c, j * 3, CHROME) && p0[j * 3 + 2] * s > S.hl * .88 && Math.abs(p0[j * 3]) > S.hw * .9 && p0[j * 3 + 1] < .75) { ix.push(j); y0 = Math.min(y0, p0[j * 3 + 1]); y1 = Math.max(y1, p0[j * 3 + 1]); x1 = Math.max(x1, Math.abs(p0[j * 3])); z = p0[j * 3 + 2]; } if (ix.length !== 24 || y1 - y0 > .3) return;
  const p = m.geometry.attributes.position; for (const j of ix) { m.dead.add(j); p.setXYZ(j, 0, .5, 0); } p.needsUpdate = true; const k = Math.random() < .5 ? 1 : -1, m0 = matSet; matSet = 'w'; const b = part(() => cb('#dfe5ea', -k * x1, -(y1 - y0) / 2, 0, x1 * 2, y1 - y0, .1)).children[0]; matSet = m0; b.position.set(k * x1, (y0 + y1) / 2, z - s * .12); b.bump = { k, a: Math.min(.2, (y0 - .03) / (x1 * 2)) }; g.add(b); if (o.S?.R) g.children.splice(g.children.length - 2, 0, g.children.pop()); o.bmp[s] = b; BMP.add(o); noise(.1, 1800, .12, 'bandpass', .05);
}
function updBump() { for (const o of BMP) { const g = carG(o); if (!g.visible) continue; const v = o === K ? P.kart && !P.veh ? P.speed : 0 : Math.abs(o.v || 0); for (const s of [-1, 1]) { const b = o.bmp?.[s]; if (b?.bump) b.rotation.z = b.bump.k * (b.bump.a + Math.sin(clock * 17 + s) * .05 * Math.min(1, v / 5)); } } }
function repair(o) { if (!o.dn) return; o.dn = 0; if (o !== K) unflat(o); o.dmg = null; const g = carG(o); if (o.bmp) for (const b of Object.values(o.bmp)) if (b.bump) { g.remove(b); b.geometry.dispose(); } o.bmp = null; BMP.delete(o); for (const m of g.children) { m.stO = m.fO = null; if (m.g0) { m.geometry = m.g0; m.g1.attributes.position.copy(m.g0.attributes.position); m.g1.attributes.position.needsUpdate = true; m.dead.clear(); } if (m.p0) m.position.copy(m.p0); } }
// ---------------------------------------------------------------- 전복: 차를 옆으로 구르는 상자로 본다.  tp = { a 구른 각, w 도는 속도, r 멈춤, t 멈춘 시간, up 세우는 중 }
// +a는 왼쪽(-x)으로 넘어가는 쪽.  받침 모서리 너머로 무게중심이 가면 넘어가고, 면이 땅에 닿을 때마다 힘을 잃는다
// 넘어가기 쉬운 정도: g 비탈과 급회전, hit 차끼리 충돌, wall 벽이나 사물을 받았을 때(hit에 곱한다), slam 비탈에 떨어질 때, low 아주 낮은 턱에 걸렸을 때 (1보다 작을수록 잘 버틴다)
const TK = { g: .77, hit: 1, wall: .65, slam: .77, low: .3 }, lowK = h => clamp(h / 1.3, TK.low, 1);
const HPI = Math.PI / 2, tipB = S => S.tb ??= S.hw < .5 ? { w: .5, h: .6, g: 1.1 * TK.g } : S.ride ? { w: S.hw, h: .55, g: TK.g } : { w: S.hw, h: S.h * .5, g: (S.R ? 1 : 1.15) * TK.g };
const canUp = o => o === K || !!o.S?.ride;   // 사람 힘으로 세울 수 있는 것: 카트와 작은 탈것(바이크, 사륜 바이크 등).  더 큰 차는 뒤집히면 끝이다
const rolled = o => !!o.tp && (o.tp.up !== undefined || Math.cos(o.tp.a) < .93), tipable = S => !S.boat && !S.air && !S.mech && !S.hover && !S.trl;   // 메카는 네 발로 버틴다
function tipPush(o, S, w) { if (!tipable(S) || o.sink) return; const T = o.tp ??= { a: 0, w: 0, t: 0 }; if (T.up !== undefined) return; T.r = 0; T.t = 0; T.w = clamp(T.w + w, -7, 7); FX.busy = clock + 3; }
function tipHit(o, S, side) {   // side: 옆으로 받은 속도 변화 (+x 쪽).  잇따라 부딪히거나 비비는 동안은 가장 센 것 하나만 친다
  if (o.rmC > clock) return; const b = tipB(S), w = -side * TK.hit * b.h * (o === K ? .85 : o === P.veh ? 1 : .78) / ((b.w * b.w + b.h * b.h) * 1.33); if (Math.abs(w) <= .55) return;
  const u = o.thT > clock && o.thW * w > 0 ? o.thW : 0; o.thT = clock + .5; if (Math.abs(w) <= Math.abs(u)) return; o.thW = w; tipPush(o, S, w - u);
}
function tipStep(o, S, phi, ax, dt, me, air) {
  if (S.mech || S.hover) return; let T = o.tp; const b = tipB(S), gs = Math.sin(phi) * 9.8 + ax, gc = Math.cos(phi) * 9.8;
  if (!T) { if (S.hw < .5 || air || o.tpOk > clock || Math.abs(gs) * b.h * b.g < gc * b.w) return; T = o.tp = { a: 0, w: Math.sign(gs) * .4, t: 0 }; }
  if (T.up !== undefined) { T.up += dt / .7; const u = Math.min(1, T.up); T.a = lerp(T.a0, T.a1, u * u * (3 - 2 * u)); T.y = Math.sin(u * Math.PI) * .7; if (u >= 1) { o.tp = null; o.tpOk = clock + 2; boom(.16, ...posO(o), me); } return; }
  const I = (b.w * b.w + b.h * b.h) * 1.33, n = Math.ceil(dt / .008), h = dt / n, two = S.hw < .5;   // two: 이륜차는 옆으로 눕기까지만 한다
  if (T.r) { const k = Math.round(T.a / HPI), base = k % 2 ? b.h : b.w, H = k % 2 ? b.w : b.h; T.t += dt; if (two || T.n > 5 || Math.abs(gs) * H < gc * base * .98) return; T.r = 0; T.w = Math.sign(gs) * .4; }
  for (let i = 0; i < n; i++) {
    const e = T.a + (T.w < 0 ? -1e-4 : 1e-4), s = Math.sin(e), c = Math.cos(e), H = b.w * Math.abs(s) + b.h * Math.abs(c), dH = b.w * Math.sign(s) * c - b.h * Math.sign(c) * s; if (!air) T.w += (gs * H * b.g - gc * dH) / I * h; const a1 = T.a + T.w * h, at0 = Math.abs(T.a / HPI - Math.round(T.a / HPI)) < 1e-6, k0 = Math.floor(T.a / HPI), k1 = Math.floor(a1 / HPI);
    if (two && Math.abs(a1) >= HPI && a1 * T.w >= 0) { const sp = Math.abs(T.w); T.a = Math.sign(a1) * HPI; T.w = 0; if (air) continue; T.r = 1; T.t = 0; if (sp > 1) { const [x, y, z] = posO(o); FX.t = 0; boom(clamp(sp * .1, .12, .5), x, y + .2, z, me, paintOf(o)); if (me) hurt(o, S, 1.6 + sp); } if (!canUp(o)) lostCar(o); if (me) tipMsg(o); return; }
    if (air || at0 && Math.abs(a1 / HPI - Math.round(T.a / HPI)) < .5 || k0 === k1) { T.a = a1; continue; }
    const k = T.w > 0 ? k1 : k0, sp = Math.abs(T.w), foot = k % 4 === 0; T.a = k * HPI; T.n = (T.n || 0) + 1; T.w *= foot ? (T.n > 2 ? .45 : .3) : T.n > 5 ? .2 : .5;   // 한 면이 땅에 닿았다.  한 바퀴 넘게 구르면 힘이 빠진다
    if (sp > 1) { const [x, y, z] = posO(o); FX.t = 0; boom(clamp(sp * .13, .12, .75), x, y + .3, z, me, paintOf(o)); if (me) hurt(o, S, 1.6 + sp); if (!foot && k % 2 === 0) dent(o, S, 0, 0, 0, 0, Math.min(.2, sp * .05), true); }
    if (Math.abs(T.w) < (foot ? .7 : 1)) { if (foot) { o.tp = null; return; } T.w = 0; T.r = 1; T.t = 0; const up = canUp(o); if (!up) lostCar(o); if (me) tipMsg(o); return; }
  }
}
function tipMsg(o) { const up = canUp(o); if (up && o.hp === 0) return; say(up ? jo(o.S?.n || '카트', '이', '가') + ' 넘어졌어요' + (touch ? '' : ' · Space로 바로 세우기') : '차가 뒤집혀서 더는 못 몰아요 · 내려서 다른 차를 타세요'); msgT = 4; }
const posO = o => o === K && P.kart && !P.veh || o === P.veh ? [P.pos.x, P.pos.y + .5, P.pos.z] : o.pos ? [o.pos.x, o.pos.y + .5, o.pos.z] : [o.x, o.y + .5, o.z];
// 뒤집힌 큰 차: 플레이어 차는 고장(멀리 가면 원래 자리로), 주민 차는 그 자리에 버려진다(안 보는 사이 치운다)
function lostCar(o) { if (!o.S.R || o.npc) { o.hp = 0; if (!NOENG.has(o.type)) smO = o; } else if (!o.wreck) { o.wreck = 1; o.call = null; freeRes(o); } }
function rightUp(o) { const T = o.tp; if (!T || T.up !== undefined || !T.r) return; if (!canUp(o)) { say('너무 무거워서 세울 수 없어요' + (o.npc ? '' : ' · 멀리 가면 원래 자리로 돌아가요')); msgT = 3; return; } T.up = 0; T.a0 = T.a; T.a1 = Math.round(T.a / (Math.PI * 2) + (T.a > 0 ? -1e-3 : 1e-3)) * Math.PI * 2; noise(.3, 400, .15); beep(180, .3, 'triangle', .07, 0, 420); }
// 구른 만큼 모형을 돌리고, 모서리로 선 만큼 들어 올린다
function tipPose(g, o, S) { const T = o.tp; if (!T) return; const b = tipB(S), H = b.w * Math.abs(Math.sin(T.a)) + b.h * Math.abs(Math.cos(T.a)); _fv.set(0, H, 0).applyQuaternion(g.quaternion); g.rotateZ(T.a); g.position.add(_fv).sub(_fw.set(0, b.h, 0).applyQuaternion(g.quaternion)); g.position.y += T.y || 0; }
const sideOf = (x, y, z, yaw, w) => { if (Math.abs(TY(x, z) - y) > .35) return 0; const s = Math.sin(yaw) * w, c = Math.cos(yaw) * w; return Math.atan2(TY(x + c, z - s) - TY(x - c, z + s), w * 2); };   // 옆 기울기: + 오른쪽(+x)이 높다
function kartTip(dt) { const w = dt > 0 ? wrapA(P.yaw - (K.y0 ?? P.yaw)) / dt : 0; K.y0 = P.yaw; const sl = K.slam || 0, ph = floorCol && !floorCol.arc || P.dip ? 0 : sideOf(P.pos.x, P.pos.y, P.pos.z, P.yaw, .62); if (sl) { K.slam = 0; if (Math.abs(ph) > .28) tipPush(K, KS, Math.sign(ph) * Math.min(4, -sl * Math.abs(ph) * .55 * TK.slam)); } if (!P.dip) tipStep(K, KS, ph, clamp(P.speed * (P.rv || 1) * w * .28, -6, 6), dt, true, !P.ground); tipPose(kartG, K, KS); }
// 충돌 하나를 차 하나에 적용한다.  (nx, nz) 밀리는 방향, dv 잃은 속도
function bumpX(o, S, n, cx, cz, dv, me = true) {
  if (me && (o !== K || dv > 4.5)) hurt(o, S, dv); if (dv < 2.2) return; const [x, y, z] = posO(o), yaw = me ? P.yaw : o.yaw, s = Math.sin(yaw), c = Math.cos(yaw), X = cx - x, Z = cz - z; boom(dv / 19, cx, y + .1, cz, me, paintOf(o), n.x, n.z);
  dent(o, S, X * c - Z * s, X * s + Z * c, n.x * c - n.z * s, n.x * s + n.z * c, clamp((dv - 2) * .036, 0, .4) / Math.sqrt(S.tough || 1)); tipHit(o, S, (n.x * c - n.z * s) * dv * TK.wall * (n.top === undefined ? 1 : lowK(n.top - y + .5)));
}
function jolted(b, o, S, dx, dz, cx, cz, dv, side) {   // 차끼리 부딪혔을 때 (kick에서)
  if (b.me) hurt(o, S, dv); if (dv > 2.2) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw), X = cx - b.x, Z = cz - b.z; dent(o, S, X * c - Z * s, X * s + Z * c, side / dv, (dx * s + dz * c) / dv, clamp((dv - 1.5) * .045, 0, .42) / Math.sqrt(S.tough || 1)); if (!b.me && dv > 1.5) hazard(o, S); } if (b.me || b.tc || !S.lean) tipHit(o, S, side);
}
// ---------------------------------------------------------------- 부서지는 소품: 울타리, 우체통, 쓰레기통, 고깔 (나머지 종류와 자리는 8bb_break.js).  부딪히면 날아가 누워 있다가 95m 넘게 멀어지면 제자리에 선다
// 종류의 값: need 필요한 탈것의 급, light 걸어서도 찬다, cost 느려지는 정도, tall 밑동이 꺾여 넘어간다(땅에 닿을 점들), burst 산산조각 색, own 서 있는 모습은 다른 곳에서 그린다
const BRK = [], MAIL = [], FEN = [], BRF = new Set(); let brX = 1e9, brZ = 1e9, brOld = true, brN = [];
function brKind(hc, r, n, w, light, ...f) { const m0 = matSet; matSet = 'w'; const D = { hc, r, w, light, n0: n, im: f.map(q => { const m = part(() => at(0, -hc, 0, 0, q)).children[0], im = new THREE.InstancedMesh(m.geometry, m.material, n); im.frustumCulled = false; im.count = 0; im.visible = false; im.castShadow = im.receiveShadow = true; scene.add(im); return im; }) }; matSet = m0; return D; }
const BK3 = (() => { const D = brKind;
  const o = { fence: D(.4, .05, 340, .64, 0, () => { for (const y of [.25, .65]) cb(WHITE, 0, y, -.02, 1.28, .08, .04); for (let i = 0; i < 4; i++) cb(WHITE, -.48 + i * .32, -.3, .02, .14, 1.22, .04); }),
    mail: D(.7, .14, 40, .15, 0, () => { cb('#a5653a', 0, 0, 0, .1, 1, .1); cb('#e8433b', 0, 1.34, -.04, .02, .02, .22); }, () => { cb('#ffffff', 0, 1, 0, .26, .22, .5); cyl('#ffffff', 0, 1.22, 0, .13, .5, .13, 14, 'z'); cb('#a0a0a0', 0, 1.01, .25, .24, .3, .02); }),
    can: D(.42, .28, 40, .3, 1, () => { cyl('#5f7f8c', 0, 0, 0, .24, .72, .28, 12); cyl('#2b2e3d', 0, .7, 0, .25, .025, .25, 12); cyl('#7d9ba7', 0, .4, 0, .272, .05, .275, 12); }, () => { cyl('#48626d', 0, .728, 0, .3, .065, .3, 12); cb('#48626d', 0, .793, 0, .18, .05, .05); }),
    cone: D(.3, .17, 60, .2, 1, () => { cb('#e0592a', 0, 0, 0, .42, .05, .42); cyl('#ff7a3c', 0, .05, 0, .16, .6, .04, 10); cyl('#fffdf5', 0, .28, 0, .117, .13, .09, 10); }) }; o.fence.seg = 1.28; o.fence.need = 1; o.fence.wood = 1; o.can.lid = .34; o.can.sp = 1;
  o.can.fx = (q, vx, vz, foot) => leaves(foot ? 6 : 14, q.x, q.y + .7, q.z, .2, .3, 5, vx * .35, vz * .35); return o; })();
// 탈것의 급: 1 자전거·보드(0)보다 큰 스쿠터  2 오토바이, 카트  3 승용차  4 버스, 중장비, 메카
const brLv = S => S.lv ??= S.lite ? 0 : S.mech || S.work && S !== VS.tractor || massB(S) > 9.5 ? 4 : S.hw >= .8 ? 3 : S.ride && S.hw < .5 && S.top < 15 * FAST ? 1 : 2;
function chips(n, x, y, z, C, s, vx, vz) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, k = 1 + Math.random() * 2.5; _c.set(C[i % C.length]).multiplyScalar(lerp(1, .45, night)); debris({ sp: 0, g: null, x: x + Math.cos(a) * .2, y: y + Math.random() * .4, z: z + Math.sin(a) * .2, vx: Math.cos(a) * k + vx, vy: 2 + Math.random() * 3, vz: Math.sin(a) * k + vz, a, w: 5 + Math.random() * 9, s: s * (.7 + Math.random() * .7), t: 3 + Math.random() * 1.5, T: 3 }); } }
const addBr = (k, x, y, z, a, o = {}) => { const q = { k, x, y, z, a, sx: 1, st: 0, s: -1, ...o }; BRK.push(q); return q; };
houses.forEach((h, i) => { const p = h.p, pt = (k, x, z, o) => { const [X, Z] = toW(h, x, z); return addBr(k, X, TY(X, Z), Z, h.a, o); }; MAIL[i] = pt('mail', p.dx + 1.9, 12.2, { c: h.pal.door }); FEN[i] = [];
  if (h.fence) for (const [a, b] of [[h.e0, p.dx - 1.05], [p.dx + 1.05, h.drive[0] - .1], [h.drive[1] + .1, h.e1]]) { if (b - a < 1.3) continue; const n = Math.max(1, Math.round((b - a) / 1.28)), L = (b - a) / n; for (let j = 0; j < n; j++) { const x = a + (j + .5) * L; FEN[i].push(Object.assign(pt('fence', x, 12.44, { sx: L / 1.28 }), { lx: x, L })); } }
  if (i % 2 === 0) pt('can', h.drive[1] + .62, 11.8); });
for (const j of JUMPS) for (const s of [-1, 1]) { const u = -2.6, v = s * (j.w / 2 + .5), x = j.x + j.s * u + j.c * v, z = j.z + j.c * u - j.s * v; addBr('cone', x, TY(x, z), z, 0); }
const _bq = new THREE.Quaternion(), _bq2 = new THREE.Quaternion(), _bv = V3(), _bm = new THREE.Matrix4(), _bn = new THREE.Matrix4();
// 뚜껑: 본체와 떨어져 접시처럼 돌며 날아가 납작하게 눕는다.  up 땅보다 높은 바닥(인도)의 높이
const lidMat = (l, h) => _bm.makeRotationFromEuler(_be.set(l.rx, l.ry, 0, 'YXZ')).setPosition(l.x, l.y, l.z).multiply(_bn.makeTranslation(0, -h, 0)), _be = new THREE.Euler();
function lidStep(l, dt) {   // 멈추면 true
  l.vy -= 13 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt; l.rx += l.wx * dt; l.ry += l.wy * dt; const t = Math.round(l.rx / Math.PI) * Math.PI, g = TY(l.x, l.z) + l.up + .05 + .24 * Math.abs(Math.sin(l.rx)) + (Math.cos(l.rx) < 0 ? .05 : 0); if (l.y > g) return false;
  l.y = g; const f = Math.exp(-dt * 5); if (l.vy < -1.6) { l.vy *= -.32; l.wx *= .5; } else { l.vy = 0; l.wx = 0; l.rx = lerp(l.rx, t, 1 - Math.exp(-dt * 9)); } l.vx *= f; l.vz *= f; l.wy *= f; if (l.vy || Math.hypot(l.vx, l.vz) > .15 || Math.abs(l.rx - t) > .02) return false; l.rx = t; l.y = TY(l.x, l.z) + l.up + (Math.cos(t) < 0 ? .1 : .05); return true;
}
function brPut(q) {
  const D = BK3[q.k], tl = q.st && D.tall; if (tl) _bq.setFromAxisAngle(_bv.set(q.dz, 0, -q.dx), q.th).multiply(_bq2.setFromAxisAngle(_oy, q.a));
  if (q.obj) { const g = q.obj; if (tl) { g.position.set(q.px, q.py, q.pz); g.quaternion.copy(_bq); } else { g.position.set(q.x, q.y, q.z); g.rotation.set(0, q.a, 0); } return; }
  if (q.s < 0) return; if (q.hide || q.st && D.burst) _fo.scale.setScalar(0); else _fo.scale.set(q.sx, 1, 1); if (q.st) { _fo.position.set(q.px, q.py, q.pz); _fo.rotation.set(q.rx, q.ry, 0); } else { _fo.position.set(q.x, q.y + D.hc, q.z); _fo.rotation.set(0, q.a, 0); } if (tl) _fo.quaternion.copy(_bq); _fo.updateMatrix(); D.im.forEach((im, i) => { im.setMatrixAt(q.s, i && q.st && q.ld ? lidMat(q.ld, D.lid) : _fo.matrix); if (i && q.c) im.setColorAt(q.s, _c.set(q.c)); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
}
function stand0(q) { q.st = 0; BRF.delete(q); if (q.col) q.col.on = true; if (q.cir) q.cir.off = false; q.own?.(true); brPut(q); }
// 키 큰 것: 밑동이 꺾여 (dx, dz) 쪽으로 넘어간다.  끝이 땅에 닿으면 한 번 튀고 눕는다
function topple(q, D, dt) {
  const f = Math.exp(-dt * 3.2), low = () => { _bq.setFromAxisAngle(_bv.set(q.dz, 0, -q.dx), q.th).multiply(_bq2.setFromAxisAngle(_oy, q.a)); let m = 9; for (const t of D.tall) { _fv.set(...t).applyQuaternion(_bq); const x = q.px + _fv.x, z = q.pz + _fv.z; m = Math.min(m, q.py + _fv.y - Math.max(TY(x, z), roadGap(x, z) < 1.6 ? q.y : -99) - .05); } return m; };
  q.px += q.vx * dt; q.pz += q.vz * dt; q.vx *= f; q.vz *= f; q.gy = lerp(q.gy ?? q.py, TY(q.px, q.pz) + .06, 1 - Math.exp(-dt * 8)); q.py = q.gy + (q.up || 0) * Math.sin(Math.min(q.th, 1.57)); q.w += (Math.sin(q.th) * 1.5 * 9.8 / D.tall[0][1]) * dt; q.th += q.w * dt; if (q.w <= 0 || low() > 0 && q.th < 2) return;
  let i = 0; while (low() < 0 && i++ < 40) q.th -= .02; const d = clamp(1 - Math.hypot(q.x - P.pos.x, q.z - P.pos.z) / 45, 0, 1); if (q.n++ < 1) { noise(.16, D.wood ? 700 : 1500, .16 * d, 'bandpass'); beep(D.wood ? 170 : 420, .16, 'triangle', .08 * d, 0, 90); if (D.glass) for (let j = 0; j < 4; j++) beep(2200 + Math.random() * 2600, .09, 'sine', .025 * d, j * .04); q.w *= -.22; } else { q.w = 0; q.st = 2; BRF.delete(q); }
}
function updBreaks(dt) {
  if (brOld || Math.hypot(P.pos.x - brX, P.pos.z - brZ) > 6) { brOld = false; brX = P.pos.x; brZ = P.pos.z; brN = []; for (const k in BK3) BK3[k].n = 0; for (const q of BRK) { const d = Math.hypot(q.x - brX, q.z - brZ), D = BK3[q.k]; if (q.st && d > 95 && (!D.far || d > D.far || !inView(q))) stand0(q); q.s = -1; if (d > (q.st && D.far || 78)) continue; if (D.own && !q.st || q.obj) { brN.push(q); continue; } if (D.n >= D.n0) continue; q.s = D.n++; brN.push(q); brPut(q); } for (const k in BK3) for (const im of BK3[k].im) { im.count = BK3[k].n; im.visible = im.count > 0; } }
  for (const q of BRF) { const D = BK3[q.k]; if (D.tall) { topple(q, D, dt); brPut(q); continue; } if (D.lid) { q.ld.ok ||= lidStep(q.ld, dt); if (q.bk) { if (q.ld.ok) { q.st = 2; BRF.delete(q); } brPut(q); continue; } if (q.vy && Math.random() < dt * 9) leaves(1, q.px, q.py, q.pz, .1, .2, 5, q.vx * .3, q.vz * .3); } q.vy -= 13 * dt; q.px += q.vx * dt; q.py += q.vy * dt; q.pz += q.vz * dt; q.rx += q.wx * dt; q.ry += q.wy * dt; const g = Math.max(TY(q.px, q.pz), q.y - .6) + D.r + .05;
    if (q.py < g) { q.py = g; const f = Math.exp(-dt * 7), t = (Math.round(q.rx / Math.PI - .5) + .5) * Math.PI; if (q.vy < -2) { q.vy *= -.35; q.wx *= .6; } else { q.vy = 0; q.wx *= Math.exp(-dt * 12); q.rx = lerp(q.rx, t, 1 - Math.exp(-dt * 12)); } q.vx *= f; q.vz *= f; q.wy *= f; if (Math.hypot(q.vx, q.vz) < .15 && Math.abs(q.rx - t) < .02 && !q.vy) { q.rx = t; if (q.ld && !q.ld.ok) q.bk = 1; else { q.st = 2; BRF.delete(q); } } } brPut(q); }
}
let brT = 0;
function smash(S, x, y, z, yaw, vx, vz, dt, foot) {   // 급이 모자라면 그냥 두어 부딪히게 한다.   // 지나갈 자리에 선 소품을 날린다.  foot: 걸어서 찬다 (가벼운 것만).  날린 수를 돌려준다
  const sp = Math.hypot(vx, vz); if (sp < (foot ? 1 : 2.5)) return 0; const s = Math.sin(yaw), c = Math.cos(yaw), m = sp * dt, lv = foot ? 9 : brLv(S), me = !foot && (P.veh ? P.veh.S === S : P.kart && S === KS), HW = Math.max(S.hw, S.r || (S === KS ? .72 : 0)), HL = Math.max(S.hl, (S.off || 0) + (S.r || 0)); let n = 0;
  for (const q of brN) { if (q.st || S.lite && y > q.y + .5 || q.hide || Math.abs(q.x - x) > 7 || Math.abs(q.z - z) > 7 || Math.abs(q.y - y) > 1.1) continue; const D = BK3[q.k]; if (foot && !D.light || lv < (D.need || 0)) continue; let hit = null; for (const t of D.seg ? [-.5, 0, .5] : [0]) { const X = q.x + Math.cos(q.a) * t * q.sx * (D.seg || 0) - x, Z = q.z - Math.sin(q.a) * t * q.sx * (D.seg || 0) - z, u = X * c - Z * s, v = X * s + Z * c, r = D.seg ? .1 : D.w; if (Math.abs(u) < (q.cir ? HW : S.hw) + r && Math.abs(v) < (q.cir ? HL + .05 : S.hl) + r + m) hit = u; } if (hit === null) continue;
    const k = foot ? 1.5 : .75 + Math.random() * .35, sd = clamp(hit / S.hw, -1, 1) * sp * .28; n += D.cost || 1; Object.assign(q, { st: 1, px: q.x, py: q.y + D.hc + .05, pz: q.z, rx: 0, ry: q.a, vx: vx * k + c * sd, vz: vz * k - s * sd, vy: foot ? 1.6 : 2 + Math.min(4.5, sp * .28) * (.6 + Math.random() * .6), wx: (Math.random() < .5 ? -1 : 1) * (2 + sp * .5), wy: (Math.random() - .5) * sp * .7 }); if (q.col) q.col.on = false; if (q.cir) q.cir.off = true; if (D.lid) { const a = Math.random() * 6.3, e = foot ? .9 : 1.6; q.bk = 0; q.ld = { x: q.x, y: q.y + D.hc + D.lid, z: q.z, up: clamp(q.y - TY(q.x, q.z), 0, .3), vx: q.vx * .6 + Math.sin(a) * e, vz: q.vz * .6 + Math.cos(a) * e, vy: q.vy + (foot ? 1 : 2.2), rx: 0, ry: q.a, wx: (Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 5), wy: 6 + Math.random() * 8 }; } if (me) note('break:' + q.k); D.fx?.(q, vx, vz, foot);
    if (D.tall) { const e = Math.hypot(q.vx, q.vz) || 1; Object.assign(q, { dx: q.vx / e, dz: q.vz / e, th: .05, w: 1 + Math.min(2.2, sp * .12), n: 0, gy: q.y + .02, py: q.y + .02, vx: q.vx * 1.15, vz: q.vz * 1.15 }); if (D.up) { const a = q.a + Math.round((Math.atan2(q.dx, q.dz) - q.a) / HPI) * HPI; q.dx = Math.sin(a); q.dz = Math.cos(a); q.up = D.up[Math.round((a - q.a) / HPI) & 1]; } } if (q.own) { q.own(false); brOld = true; } if (!foot && D.cost >= 2) { if (Math.hypot(q.x - P.pos.x, q.z - P.pos.z) < 45) { crashSnd(.4, .8); gasp(q.x, q.z, .4); } if (me && opt.shake) FX.a = Math.max(FX.a, .4); }
    if (D.sp && !foot) sparks(5, q.x, q.y + .4, q.z, vx * .1, vz * .1); if (D.glass) shards(7, q.x, q.y + 1, q.z, _bw.set(D.col), vx * .3, vz * .3); if (D.burst) { q.st = 2; brPut(q); chips(8, q.x, q.y + .3, q.z, D.burst, D.big, vx * .45, vz * .45); continue; } BRF.add(q); if (!foot && Math.random() < .6) shards(2, q.x, q.y + .5, q.z, _bw.set(q.c || D.col || (q.k === 'cone' ? '#ff7a3c' : q.k === 'can' ? '#5f7f8c' : WHITE)), vx * .2, vz * .2); }
  if (n && clock > brT) { brT = clock + .07; FX.busy = clock + 3; const d = clamp(1 - Math.hypot(x - P.pos.x, z - P.pos.z) / 40, 0, 1); noise(.1, 1100, (foot ? .08 : .2) * d, 'bandpass'); beep(foot ? 300 : 210, .08, 'triangle', .07 * d, 0, 110); } return n;
}
const _bw = new THREE.Color();
// 자전거·킥보드·보드는 울타리에 막힌다.  보드는 뛰어오르면(hop) 넘어간다
let fenN = [], fenT = 0; function fenceHop(v, end) {   // 타는 동안 가까운 울타리는 fenceHit이 막는다.  end: 내렸다
  for (const q of fenN) if (q.col) q.col.on = !q.st; fenN = end ? [] : brN.filter(q => q.k === 'fence' && Math.abs(q.x - P.pos.x) < 4 && Math.abs(q.z - P.pos.z) < 4 && Math.abs(q.y - P.pos.y) < 2.2);
  for (const q of fenN) { q.hop = !!v.vy && P.pos.y > q.y + (q.hop ? .1 : .5); if (q.col) q.col.on = false; }
}
function fenceHit(v, S, fx, fz) {
  for (const q of fenN) if (!q.st && !q.hop) for (const o of [S.off, -S.off]) {
    const ux = Math.cos(q.a), uz = -Math.sin(q.a), L = q.sx * .64, x = P.pos.x + fx * o - q.x, z = P.pos.z + fz * o - q.z, t = clamp(x * ux + z * uz, -L, L), ex = x - ux * t, ez = z - uz * t, d = Math.hypot(ex, ez) || 1e-4, R = S.r + .07; if (d >= R) continue;
    const nx = ex / d, nz = ez / d, c = (nx * fx + nz * fz) * Math.sign(v.v), a = Math.abs(v.v * c); P.pos.x += nx * (R - d); P.pos.z += nz * (R - d); if (c > -.35) continue; if (a > 2 && clock > fenT) { fenT = clock + 6; say(v.type === 'board' ? '울타리는 점프로 넘을 수 있어요' : jo(S.n, '은', '는') + ' 가벼워서 울타리를 부술 수 없어요'); msgT = 2.6; } bumpX(v, S, { x: nx, z: nz }, q.x + ux * t, q.z + uz * t, a); v.v *= 1 + c * .8; }
}
// ---------------------------------------------------------------- 매 프레임
function updCrash(dt) { updDebris(dt); updSkid(dt); updHaz(); updBump(); updBreaks(dt); if (!P.veh && !P.kart && !P.sit && P.speed > 1) smash(FOOT, P.pos.x, P.pos.y, P.pos.z, P.yaw, Math.sin(P.yaw) * P.speed, Math.cos(P.yaw) * P.speed, dt, true); }
const FOOT = { hw: .25, hl: .25 };
function shakeCam(dt) { if (FX.a < .01) return; const a = FX.a * (cam.fpv ? .5 : 1), t = clock; camera.position.x += Math.sin(t * 73) * a * .2; camera.position.y += Math.sin(t * 91 + 1) * a * .17; camera.position.z += Math.sin(t * 67 + 2) * a * .2; camera.rotateZ(Math.sin(t * 59) * a * .045); FX.a *= Math.exp(-dt * 6.5); }
