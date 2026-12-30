// ================================================================ 멀리서는 가볍게: 명소·가게의 간략 모델, 먼 집 묶음, 가까운 집의 그림자 모형
// 조각 = addGeo 한 번으로 생긴 덩어리(정점 번호로 이어진 삼각형들).  작은 조각은 빼고, 잘게 나뉜 둥근 조각은 거칠게 줄여 색만 있는 메쉬 하나로 합친다
const texAvg = m => m.map ? imgAvg(m.map) : [1, 1, 1];
const solidM = m => m.isMesh && !m.isInstancedMesh && m.userData.t !== undefined && m.userData.t[0] !== '$' && !!m.geometry.attributes.color && !!m.geometry.index;
const _fm = new THREE.Matrix4(), _fn3 = new THREE.Matrix3(), _ffv = V3();
// L [[메쉬, 행렬]], big 이보다 작은 조각은 뺀다, thin 둘째로 긴 변이 이보다 짧으면 뺀다, low 이 높이 아래에 깔린 조각은 뺀다
// far: 먼 집 묶음.  덤불은 빼고, 가는 난간 손잡이는 멀리서도 보이게 굵힌다
function mergeFar(L, big = 0, thin = 0, low = -1e9, coarse = true, far = false, cut = false) {   // cut: 400m 밖에서 쓰는 더 간략한 모델.  아래를 보는 면을 빼고 둥근 조각을 더 거칠게 줄인다
  const P = [], N = [], C = [], I = [];
  for (const [m, M4] of L) {
    const g = m.geometry, p = g.attributes.position, c = g.attributes.color, nr = g.attributes.normal, ix = g.index.array, n = p.count, up = new Int32Array(n), k = texAvg(m.material), flip = M4.determinant() < 0; _fn3.getNormalMatrix(M4); for (let i = 0; i < n; i++) up[i] = i;
    const top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < ix.length; i += 3) { const a = top(ix[i]); up[top(ix[i + 1])] = a; up[top(ix[i + 2])] = a; }
    { const Y = p.array; for (let i = 0; i < n; i++) for (let j = Math.max(0, i - 24); j < i; j++) if (Y[i * 3] === Y[j * 3] && Y[i * 3 + 1] === Y[j * 3 + 1] && Y[i * 3 + 2] === Y[j * 3 + 2]) { up[top(i)] = top(j); break; } }   // 상자처럼 면마다 정점이 따로인 것도 한 조각으로
    const parts = new Map(); for (let i = 0; i < ix.length; i += 3) { const a = top(ix[i]); let q = parts.get(a); if (!q) parts.set(a, q = []); q.push(ix[i], ix[i + 1], ix[i + 2]); }
    const X = p.array, map = new Int32Array(n).fill(-1);
    const put = (x, y, z, nx, ny, nz, i) => { _ffv.set(x, y, z).applyMatrix4(M4); P.push(_ffv.x, _ffv.y, _ffv.z); _ffv.set(nx, ny, nz).applyMatrix3(_fn3).normalize(); N.push(_ffv.x * 127, _ffv.y * 127, _ffv.z * 127); C.push(c.getX(i) * k[0] * 65535, c.getY(i) * k[1] * 65535, c.getZ(i) * k[2] * 65535); return P.length / 3 - 1; };
    for (const T of parts.values()) {
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of T) { const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const w = x1 - x0, h = y1 - y0, d = z1 - z0, a = Math.max(w, h, d), b = w + h + d - a - Math.min(w, h, d); const fat = far && b < thin && b > .09 && a > 1 && T.length === 36 ? .22 / h : 1; if (y1 < low || a < big || b < thin && fat === 1 || far && T.length > 60 && a < 1.1) continue;
      if (coarse && T.length >= (cut ? 60 : 120) && a < 14 && !(a > 5 && h < Math.max(1, a * .13))) {   // 둥근 조각: 상자를 3×3×3칸으로 나눠 칸마다 정점 하나
        const Q = cut && a < 6 ? 2 : 3, id = i => Math.min(Q - 1, (X[i * 3] - x0) / (w || 1) * Q | 0) * 9 + Math.min(Q - 1, (X[i * 3 + 1] - y0) / (h || 1) * Q | 0) * 3 + Math.min(Q - 1, (X[i * 3 + 2] - z0) / (d || 1) * Q | 0), S = new Map(), tri = [], area = (A, B, D) => { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2]; return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
        for (const i of new Set(T)) { const q = id(i), s = S.get(q) || [0, 0, 0, 0, 0, 0, 0, i]; s[0] += X[i * 3]; s[1] += X[i * 3 + 1]; s[2] += X[i * 3 + 2]; s[3]++; s[4] += nr.getX(i); s[5] += nr.getY(i); s[6] += nr.getZ(i); S.set(q, s); } for (const s of S.values()) { s[0] /= s[3]; s[1] /= s[3]; s[2] /= s[3]; }
        let A0 = 0, A1 = 0; const seen_ = new Set(), at_ = i => [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]; for (let i = 0; i < T.length; i += 3) { A0 += area(at_(T[i]), at_(T[i + 1]), at_(T[i + 2])); const q = [id(T[i]), id(T[i + 1]), id(T[i + 2])]; if (q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) continue; const key = Math.min(...q) + '|' + (q[0] + q[1] + q[2]) + '|' + Math.max(...q); if (seen_.has(key)) continue; seen_.add(key); tri.push(q); A1 += area(S.get(q[0]), S.get(q[1]), S.get(q[2])); }
        if (A1 > A0 * .62 && tri.length * 3 < T.length * .7) { for (const s of S.values()) s.k = put(s[0], s[1], s[2], s[4], s[5], s[6], s[7]); for (const q of tri) flip ? I.push(S.get(q[0]).k, S.get(q[2]).k, S.get(q[1]).k) : I.push(S.get(q[0]).k, S.get(q[1]).k, S.get(q[2]).k); continue; }
      }
      const at_ = i => map[i] < 0 ? map[i] = put(X[i * 3], fat === 1 ? X[i * 3 + 1] : y1 + (X[i * 3 + 1] - y1) * fat, X[i * 3 + 2], nr.getX(i), nr.getY(i), nr.getZ(i), i) : map[i]; for (let i = 0; i < T.length; i += 3) if (cut && nr.getY(T[i]) < -.9) continue; else flip ? I.push(at_(T[i]), at_(T[i + 2]), at_(T[i + 1])) : I.push(at_(T[i]), at_(T[i + 1]), at_(T[i + 2]));
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Int8BufferAttribute(N, 3, true)); g.setAttribute('color', new THREE.Uint16BufferAttribute(C, 3, true)); g.setIndex(I); const m = new THREE.Mesh(g, toon('', 'w')); m.castShadow = m.receiveShadow = false; m.userData.far = 1; return m;
}
// ---- 명소와 가게: 가장자리에서 150m 넘게 떨어지면 고정된 부분을 간략 모델로 바꾸고, 점처럼 작아진 부품은 그리지 않는다.  다른 코드가 쓰는 visible 대신 레이어로 감춘다
const FAR_D = 150, FAR_2 = 400, FARL = LMS.map(g => ({ g, on: false, far: null, S: null })), hideM = (m, on) => { m.layers.mask = on ? 0 : 1; };
function farMake(o) {
  const g = o.g; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), S = [], R = [], bx = new THREE.Box3(), sp = new THREE.Sphere(), kids = [...g.children]; for (const k of ['rf', 'fr']) { const q = shops.find(q => q.g === g); if (q) { kids.splice(kids.indexOf(q[k]), 1); kids.push(...q[k].children); } }
  for (const c of kids) { if (solidM(c) && c.visible) { S.push(c); continue; } if (c.isSkinnedMesh || c.layers.mask !== 1) continue; const L = []; c.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.layers.mask === 1) L.push(m); }); if (!L.length) continue; bx.setFromObject(c, false).getBoundingSphere(sp); if (sp.radius < 12) R.push([L, sp.radius, false]); }
  if (S.length) { o.far = mergeFar(S.map(m => [m, _fm.multiplyMatrices(inv, m.matrixWorld).clone()]), .55, .07); hideM(o.far, true); g.add(o.far); } o.S = S; o.R = R; bx.setFromObject(g, false).getBoundingSphere(sp); o.r = Math.min(120, sp.radius); o.x = sp.center.x; o.z = sp.center.z;
}
// 400m 밖: 간략 모델에서 다시 큰 덩어리만 남긴다.  도는 관람차처럼 따로 움직이는 큰 부품은 그 부품에 붙여 함께 움직이게 하고, 물보라 같은 알갱이는 감춘다
const far2 = m => mergeFar([[m, new THREE.Matrix4()]], 1.2, .4, -1e9, true, false, true);
function farMake2(o) {
  o.X = []; o.I = []; if (o.far) { hideM(o.f2 = far2(o.far), true); o.g.add(o.f2); } const S = new Set(o.S), L = [];
  o.g.traverse(m => { if (!m.isMesh || S.has(m) || m === o.far || m === o.f2) return; if (m.isInstancedMesh) { if (m.geometry === puffG) o.I.push(m); return; } const r = o.R.find(r => r[0].includes(m)); if (solidM(m) && m.geometry.index.count > 900 && (m.layers.mask === 1 || r?.[2])) L.push([m, r]); });
  for (const [m, r] of L) { const f = far2(m); if (f.geometry.index.count < m.geometry.index.count * .7) { hideM(f, true); m.add(f); o.X.push([m, f, r]); } else f.geometry.dispose(); }
}
// ---- 먼 집: 128m 칸마다 한 덩어리.  칸 안의 집이 모두 150m 밖일 때만 쓴다
const HCELL = [...houses.reduce((M, h) => { const k = (h.x >> 7) * 100 + (h.z >> 7); (M.get(k) || M.set(k, []).get(k)).push(h); return M; }, new Map()).values()].map(H => { const c = { H, on: false, m: null, pn: null }; for (const h of H) h.cell = c; return c; });
function cellMake(c) {
  c.old = 0;   if (c.m2) { scene.remove(c.m2); c.m2.geometry.dispose(); c.m2 = null; } if (c.m) { scene.remove(c.m, c.pn); c.m.geometry.dispose(); c.pn.geometry.dispose(); } const A = [], B = []; for (const h of c.H) { h.lod.updateMatrixWorld(true); h.lod.traverse(m => { if (m.isMesh) (m.userData.t === '$pane' ? B : A).push([m, m.matrixWorld]); }); }
  c.m = mergeFar(A, .55, .19, -1e9, true, true); c.pn = mergeFar(B, .5, .19); c.pn.material = paneMat; c.m.visible = c.pn.visible = false; scene.add(c.m, c.pn);
}
let fmT = 0, fmB = 0; const fmC = V3(1e9);
function farStep() {
  const c = camera.position, zoom = camera.fov < 30; if (--fmT > 0 && Math.abs(c.x - fmC.x) + Math.abs(c.z - fmC.z) < 6 && !zoom) return; fmT = 5; fmC.copy(c);
  if (--fmB < 0 && !jobs.length) { fmB = 1; const q = HCELL.find(q => !q.m || q.old); if (q) cellMake(q); else { const o = FARL.find(o => !o.S); if (o) farMake(o); else { const c = HCELL.find(q => !q.m2); if (c) { c.m2 = far2(c.m); c.m2.visible = false; scene.add(c.m2); } else { const o = FARL.find(o => !o.X); if (o) farMake2(o); } } } }   // 간략 모델은 시작 화면이 떠 있을 때부터 하나씩 만든다
  for (const o of FARL) { if (!o.S) continue; const d = Math.hypot(o.x - c.x, o.z - c.z) - o.r, on = !zoom && d > FAR_D - (o.on ? 12 : 0) && !(EVT_BURN() && EVT_BURN().q?.g === o.g); const o2 = on && !!o.X && d > FAR_2 - (o.on2 ? 15 : 0), ch = o2 !== !!o.on2; if (on !== o.on || ch) { o.on = on; o.on2 = o2; if (o.far) { hideM(o.far, !on || o2); if (o.f2) hideM(o.f2, !o2); for (const m of o.S) hideM(m, on); } if (ch) for (const m of o.I) hideM(m, o2); } for (const r of o.R) { const s = on && r[1] < d * .005; if (s !== r[2]) { r[2] = s; for (const m of r[0]) hideM(m, s); } } if (o.X && (o2 || ch)) for (const [m, f, r] of o.X) { hideM(m, o2 || !!r?.[2]); hideM(f, !o2 || !!r?.[2]); } }
  for (const q of HCELL) { if (!q.m) continue; let e = 1e9; for (const h of q.H) e = Math.min(e, Math.hypot(h.x - c.x, h.z - c.z)); q.on = !zoom && e > FAR_D - (q.on ? 12 : 0) && !(EVT_BURN() && q.H.includes(EVT_BURN().h)); q.on2 = q.on && !!q.m2 && e > FAR_2 - (q.on2 ? 15 : 0); q.m.visible = q.on && !q.on2; if (q.m2) q.m2.visible = q.on2 && e < 1400; else q.m.visible &&= e < 1400; q.pn.visible = q.on && e < 800; for (const h of q.H) if (q.on) h.lod.visible = false; else if (!h.root?.visible) h.lod.visible = Math.hypot(h.x - c.x, h.z - c.z) < 1400; }
}
function EVT_BURN() { try { return BLAZE; } catch { return null; } }   // 불난 건물 (8c_events.js가 준비되기 전에는 없음)
// ---- 가까운 집의 그림자: 자세한 모형 대신 간략 모델 한 덩어리를 그림자 지도에만 그린다.  들어가 있는 집은 자세한 그대로
const SHM = new Set();
function shadeMake(h) { const A = []; h.lod.updateMatrixWorld(true); _fm.copy(h.lod.matrixWorld).invert(); const inv = _fm.clone(); h.lod.traverse(m => { if (m.isMesh && m.userData.t !== '$pane') A.push([m, inv.clone().multiply(m.matrixWorld)]); }); const s = h.sh = mergeFar(A, 0, 0, .1, false); s.castShadow = true; hideM(s, true); h.root.traverse(m => { if (m.isMesh) m.userData.cs = m.castShadow; }); h.root.add(s); SHM.add(h); shadeSet(h, h.i === cur); }
function shadeSet(h, own) { if (!h.sh) return; h.root.traverse(m => { if (m.isMesh && m !== h.sh && m.userData.cs !== undefined) m.castShadow = own && m.userData.cs; }); h.sh.castShadow = !own; }
function shadeHook() { const R = renderer.shadowMap, f = R.render; R.render = function (...a) { for (const h of SHM) hideM(h.sh, false); f.apply(this, a); for (const h of SHM) hideM(h.sh, true); }; }
