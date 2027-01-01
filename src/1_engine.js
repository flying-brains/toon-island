import * as THREE from 'three';
// ---------------------------------------------------------------- 카툰 재질
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;

// 빛을 3단계로 끊어 주는 그라디언트 맵 (뒷면은 0)
const gradientMap = (() => {
  const d = new Uint8Array(16 * 4);
  for (let i = 0; i < 16; i++) { const v = i < 8 ? 0 : i < 10 ? 105 : i < 12 ? 185 : 255; d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, 16, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

// 색표 슬롯: 색 이름 '@siding' 또는 '@siding*.8' 은 집마다 다른 색으로 치환된다 (형상은 공유)
const SLOTS = ['', 'siding', 'roof', 'door', 'shut'];   // 인스턴싱용 저해상도 집에서만 쓰는 색 슬롯
let curPal = {};                                        // 지금 짓는 집의 색표
// 방 조명: 픽셀이 속한 방의 전등 하나만 계산한다 (실내가 있는 집 하나만 대상)
const MAXL = 18, vecs = () => ({ value: Array.from({ length: MAXL }, () => V3(1e4)) });
const LU = { roomLo: vecs(), roomHi: vecs(), lampP: vecs(), lampC: { value: Array.from({ length: MAXL }, () => new THREE.Color(0)) }, hLo: { value: V3(1e4, 1e4, 1e4) }, hHi: { value: V3(1e4, 1e4, 1e4) }, hInv: { value: new THREE.Matrix4() }, grassT: { value: null }, lmT: { value: null }, lmC: { value: new THREE.Color(0) }, lmP: { value: V3(0, 0, 0) }, lmA: { value: 0 }, hdP: { value: V3(0, 0, 0) }, hdD: { value: V3(0, 0, 1) }, hdA: { value: 0 }, hdR: { value: 30 } };   // hd*: 내 차 전조등(자리, 방향, 켜진 정도, 벽까지 거리)
//   // lmP·lmA: 가까운 가로등 하나는 진짜 스포트라이트(전구 자리, 켜진 정도), lmT: 가로등 빛 지도(R 세기, G 가로등 밑 땅 높이), lmC: 지금의 빛 색(낮에는 0)
const roomLight = `#include <lights_fragment_begin>
  vec3 hp=(hInv*vec4(vWP,1.)).xyz;
  if (all(greaterThan(hp,hLo)) && all(lessThan(hp,hHi))) {
    vec3 lc=vec3(0.), lp=vec3(0.);
    for (int k=0;k<${MAXL};k++) if (all(greaterThanEqual(hp,roomLo[k])) && all(lessThanEqual(hp,roomHi[k]))) { lc=lampC[k]; lp=lampP[k];
      #ifndef USE_SHADOWMAP
        reflectedLight.directDiffuse=vec3(0.); // 그림자를 끄면 햇빛이 지붕을 뚫으므로 방 안에서는 뺀다
      #endif
      break; }
    if (lc.r>0.) { directLight.direction=normalize((viewMatrix*vec4(lp,1.)).xyz-geometryPosition); directLight.color=lc; directLight.visible=true;
      RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
  }
  if (hdA>0.) {   // 내 차 전조등: 가까운 벽이 하얗게 날아가지 않도록 세기를 묶는다. 벽에 막힌 곳부터는 비추지 않는다
    vec3 hv=hdP-vWP; float hl=length(hv);
    if (hl<30.) { hv/=hl; float hc=smoothstep(.877,.965,-dot(hv,hdD));
      if (hc>0.) { float hn=dot(normal, (viewMatrix*vec4(hv,0.)).xyz); reflectedLight.directDiffuse+=vec3(1.,.87,.55)*(hdA*hc*smoothstep(0.,.05,hn)*(.42+.12*hn)*min(6.4,24.*pow(hl,-.6))*(1.-smoothstep(16.,30.,hl))*(1.-smoothstep(hdR+1.,hdR+2.5,hl)))*BRDF_Lambert(material.diffuseColor); } }
  }
  if (lmC.r>0.) {   // 가로등: 미리 구워 둔 빛 지도를 한 번 읽는다. 면이 향한 쪽으로 조금 옮겨 읽어 가로등을 보는 면이 더 밝다
    vec3 ln=inverseTransformDirection(normal, viewMatrix); vec2 lm=texture2D(lmT, (vWP.xz+ln.xz*.9)/2048.+.5).rg;
    float lk=1.;
    if (lmA>0.) { vec3 lv=lmP-vWP; lk=1.-lmA*(1.-smoothstep(6.5,7.5,length(lv.xz)));   // 그 둘레는 지도 대신 실제로 계산한다
      if (lk<1. && lm.r>0.) { float ld=length(lv); lv/=ld; float lc=smoothstep(.6,.8,lv.y)*smoothstep(0.,.06,lm.r);
        if (lc>0.) { directLight.direction=normalize((viewMatrix*vec4(lv,0.)).xyz); directLight.color=lmC*(2.64*lmA*lc*pow(max(ld,.5),-.7)); directLight.visible=true;
          RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); } } }
    reflectedLight.directDiffuse+=lmC*lk*lm.r*(ln.y>.5?1.:ln.y>-.4?.42:0.)*(1.-smoothstep(3.3,4.2,vWP.y-lm.g*100.+5.))*BRDF_Lambert(material.diffuseColor);
  }`;
// 먼 곳일수록 하늘빛으로 흐려지는 안개. 색은 8_game.js가 시간에 맞춰 바꾼다 (gl_FragCoord.w = 1/거리)
const HAZE = { value: new THREE.Color() }, hazeTo = f => 'uniform vec3 haze;\n' + f.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,1.-exp(-pow(1./gl_FragCoord.w/1900.,1.3)));\n#include <tonemapping_fragment>');
// 외곽선을 켰을 때만(= 버퍼에 그릴 때만) 법선·1/거리를 두 번째 출력 gN에 쓴다. 화면에 바로 그리는 셰이더에는 아예 들어가지 않는다
const inkTo = (s, v) => { if (s.outputColorSpace !== THREE.SRGBColorSpace) s.fragmentShader = 'layout(location=1) out highp vec4 gN;\n' + s.fragmentShader.replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n' + v); };
function patch(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LU, { haze: HAZE });
    s.vertexShader = `varying vec3 vWP; attribute float slot;
#ifdef LODI
attribute vec3 aC1, aC2, aC3, aC4;
#endif
` + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
  int si=int(slot+.5);
  #ifdef LODI
    if (si==1) vColor*=aC1; else if (si==2) vColor*=aC2; else if (si==3) vColor*=aC3; else if (si==4) vColor*=aC4;
  #endif`).replace('#include <project_vertex>', `#include <project_vertex>
  vec4 wp4=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    wp4=instanceMatrix*wp4;
  #endif
  vWP=(modelMatrix*wp4).xyz;`);
    s.fragmentShader = `varying vec3 vWP; uniform vec3 roomLo[${MAXL}], roomHi[${MAXL}], lampP[${MAXL}], lampC[${MAXL}], hLo, hHi; uniform mat4 hInv; uniform sampler2D grassT, lmT; uniform vec3 lmC, lmP; uniform float lmA, hdA, hdR; uniform vec3 hdP, hdD;
` + hazeTo(s.fragmentShader).replace('#include <lights_fragment_begin>', roomLight).replace('#include <map_fragment>', `#include <map_fragment>
  #ifdef TERR
    if (diffuseColor.g>diffuseColor.r*1.12 && diffuseColor.g>diffuseColor.b*1.2) diffuseColor.rgb*=texture2D(grassT, vWP.xz/7.).rgb;
  #endif`);
    inkTo(s, 'gN=vec4(normal, gl_FragCoord.w);');
  };
  return m;
}
function basic(o, far = true, wet) {   // far: 멀면 안개에 묻히고 외곽선이 생긴다 (유리·빛·구름은 끈다), wet: 수면. 위를 보는 면으로 기록해 완만한 물가에는 선이 없다
  const m = new THREE.MeshBasicMaterial(o); if (far) m.defines = wet ? { FAR: 1, WET: 1 } : { FAR: 1 };
  m.onBeforeCompile = s => { if (m.defines?.FAR) { s.uniforms.haze = HAZE; s.fragmentShader = hazeTo(s.fragmentShader); } inkTo(s, m.defines?.WET ? 'gN=vec4((viewMatrix*vec4(0.,1.,0.,0.)).xyz,gl_FragCoord.w);' : m.defines?.FAR ? 'gN=vec4(0.,0.,0.,gl_FragCoord.w);' : 'gN=vec4(0.);'); }; return m;
}
// 무늬 텍스처: 전부 캔버스로 그린다 (정점 색과 곱해짐)
const TEX = {};
function tex(name, size, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  TEX[name] = { t, size };
}
// 무늬의 평균색 [r, g, b] (선형).  한 점으로 줄여 그리면 줄눈만 집히기도 해서 고르게 뽑아 더한다
const imgAvg = t => t.avg_ ??= (() => { const c = document.createElement('canvas'), n = c.width = c.height = 64, g = c.getContext('2d'), k = new THREE.Color(), s = [0, 0, 0]; g.imageSmoothingQuality = 'high'; g.drawImage(t.image, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; for (let i = 0; i < d.length; i += 4) { k.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace); s[0] += k.r; s[1] += k.g; s[2] += k.b; } return s.map(v => v / n / n); })();
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
tex('siding', .8, 64, 256, (g, w) => { for (let i = 0; i < 4; i++) { g.fillStyle = '#d3d9e2'; g.fillRect(0, i * 64 + 54, w, 6); g.fillStyle = '#8b93a5'; g.fillRect(0, i * 64 + 60, w, 4); } });
tex('wood', 1.6, 512, 512, (g, w) => {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ['#fff', '#eee3d6', '#f8efe4', '#e6d9c9'][(i * 3) % 4]; g.fillRect(0, i * 64, w, 64); line(g, '#9a7e66', 4, 0, i * 64, w, i * 64);
    const x = (i * 197) % 512; line(g, '#9a7e66', 4, x, i * 64, x, i * 64 + 64);
    for (let k = 0; k < 2; k++) { const a = rnd() * 400, y = i * 64 + 16 + rnd() * 34; line(g, '#d2bfab', 3, a, y, a + 90, y); }
  }
});
tex('tile', .8, 256, 256, (g, w, h) => { g.fillStyle = '#d9e4ea'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); for (const k of [0, 128]) { line(g, '#9fb0bb', 5, 0, k, w, k); line(g, '#9fb0bb', 5, k, 0, k, h); } });
tex('shingle', 1.2, 256, 256, g => { for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) { const x = c * 64 + (r % 2) * 32; g.fillStyle = rnd() < .3 ? '#d8dbe4' : '#fff'; g.fillRect(x, r * 64, 64, 64); line(g, '#7b8090', 5, x, r * 64, x, r * 64 + 64, x + 64, r * 64 + 64); } });
tex('brick', .8, 256, 256, g => { for (let r = 0; r < 4; r++) for (let c = -1; c < 2; c++) { const x = c * 128 + (r % 2) * 64; g.fillStyle = rnd() < .4 ? '#e3cfc6' : '#fff'; g.fillRect(x, r * 64, 128, 64); line(g, '#f3dcc8', 7, x, r * 64, x, r * 64 + 64, x + 128, r * 64 + 64); line(g, '#a58a80', 3, x + 5, r * 64 + 58, x + 122, r * 64 + 58); } });
tex('grass', 7, 512, 512, g => { for (let i = 0; i < 34; i++) { const x = 20 + rnd() * 460, y = 20 + rnd() * 460; line(g, '#c0dcb0', 5, x - 7, y - 9, x, y, x + 1, y - 13); line(g, '#c0dcb0', 5, x, y, x + 9, y - 8); } });
tex('stripe', .5, 128, 16, g => { g.fillStyle = '#dfe6ee'; g.fillRect(0, 0, 64, 16); });

const matCache = {};
function toon(t = '', who = 'w') {
  return matCache[who + t] ??= (() => { const T = [], make = () => { const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap, map: t ? TEX[t].t : null }); if (who === 'lod') m.defines = { ...m.defines, LODI: 1 }; return patch(m); }, m = make(); m.twin = c => T[c] ??= Object.assign(make(), { of: m }); return m; })();
}
// 재질 하나를 보통 물체, 여러 개를 한꺼번에 그리는 물체, 뼈대로 움직이는 물체가 같이 쓰면 그릴 때마다 셰이더를 다시 고르느라 계산이 든다.  뒤의 둘은 똑같이 생긴 짝 재질을 쓴다 (0 여러 개, 1 여러 개에 색 따로, 2 뼈대)
for (const C of [THREE.InstancedMesh, THREE.SkinnedMesh]) Object.defineProperty(C.prototype, 'material', { configurable: true, get() { const m = this._mat; return m?.twin ? m.twin(this.isSkinnedMesh ? 2 : this.instanceColor ? 1 : 0) : m; }, set(m) { this._mat = m; } });
const glassMat = basic({ color: '#bfeaff', transparent: true, opacity: .26, depthWrite: false }, false);
const paneMat = basic({ color: '#86bfda' }), fadeMat = basic({ color: '#86bfda', transparent: true, opacity: 0, depthWrite: false }, false);
const glow = color => basic({ color });

// ---------------------------------------------------------------- 지오메트리 빌더 (재질별로 병합)
const scene = new THREE.Scene();
// three는 매 프레임 모든 물체의 행렬을 새로 곱한다.  대신 지난번과 달라진 것과 그 자식만 고친다.  숨은 것은 건너뛰고, 그사이 부모가 움직였으면 _mf를 남겨 다시 보일 때 고친다
scene.matrixWorldAutoUpdate = false;
{ const T = THREE.Object3D.prototype, add = T.add, um = T.updateMatrix; T.add = function (...a) { for (const o of a) if (o) o._mf = 1; return add.apply(this, a); }; T.updateMatrix = function () { um.call(this); this._md = 1; }; }   // _md: 다른 코드가 직접 행렬을 만졌다
function syncM(o, f, all) {
  if (!o.visible && !all) { if (f) o._mf = 1; return; } if (o._mf) { f = true; o._mf = 0; }
  const p = o.position, q = o.quaternion, s = o.scale, c = o._mc ??= new Float64Array(10);
  if (o._md || c[0] !== p.x || c[1] !== p.y || c[2] !== p.z || c[3] !== q._x || c[4] !== q._y || c[5] !== q._z || c[6] !== q._w || c[7] !== s.x || c[8] !== s.y || c[9] !== s.z) { c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; if (o.matrixAutoUpdate) o.updateMatrix(); o._md = 0; f = true; }
  if (f || o.matrixWorldNeedsUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; if (o.isSkinnedMesh) o.bindMatrixInverse.copy(o.matrixWorld).invert(); f = true; }
  const k = o.children; for (let i = 0; i < k.length; i++) syncM(k[i], f, all);
}
// 집마다 s0.. = 층별 외관 / f0.. = 층별 실내 / roof / idle = 비활성일 때의 닫힌 문·불투명 창
let groups = { base: new THREE.Group() };
let matSet = 'w';
let cols = [];                       // 충돌 상자
let G = groups.base, M = new THREE.Matrix4(), inPart = false; let buckets = new Map();
const use = n => { G = groups[n]; };
const _c = new THREE.Color(), _v = V3(), _n = V3(), _nm = new THREE.Matrix3();
function addGeo(geo, m, color, t = '') {
  let gm = buckets.get(G); if (!gm) buckets.set(G, gm = {}); let sl = 0;
  if (color[0] === '@') { const [n, q = 1] = color.slice(1).split('*'); if (matSet === 'lod') sl = SLOTS.indexOf(n); if (sl > 0) _c.setRGB(+q, +q, +q); else { sl = 0; if (!curPal[n]) throw new Error(color); _c.set(curPal[n]).multiplyScalar(+q); } } else _c.set(color);
  const b = gm[t] ??= { p: [], n: [], c: [], u: [], s: [], i: [] }, P = geo.attributes.position, N = geo.attributes.normal, base = b.p.length / 3;
  const mm = m ? M.clone().multiply(m) : M; _nm.getNormalMatrix(mm); const s = t && t[0] !== '$' ? TEX[t].size : 1;
  for (let i = 0; i < P.count; i++) {
    _v.fromBufferAttribute(P, i).applyMatrix4(mm); _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize();
    b.p.push(_v.x, _v.y, _v.z); b.n.push(_n.x * 127, _n.y * 127, _n.z * 127); b.c.push(_c.r * 65535, _c.g * 65535, _c.b * 65535); b.s.push(sl);
    const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z);
    if (ay > ax && ay > az) b.u.push(_v.x / s, _v.z / s); else if (ax > az) b.u.push(_v.z / s, _v.y / s); else b.u.push(_v.x / s, _v.y / s);
  }
  if (geo.index) for (const k of geo.index.array) b.i.push(base + k); else for (let i = 0; i < P.count; i++) b.i.push(base + i);
}
let geoBytes = 0;
function flush() {
  for (const [g, gm] of buckets) for (const t in gm) {
    const b = gm[t], geo = new THREE.BufferGeometry(), sp = t[0] === '$';
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new THREE.Int8BufferAttribute(b.n, 3, true)); geo.setAttribute('color', new THREE.Uint16BufferAttribute(b.c, 3, true));
    if (matSet === 'lod') geo.setAttribute('slot', new THREE.Uint8BufferAttribute(b.s, 1)); if (t && !sp) geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); geo.setIndex(b.i);
    for (const k in geo.attributes) geoBytes += geo.attributes[k].array.byteLength; geoBytes += geo.index.array.byteLength;
    const me = new THREE.Mesh(geo, t === '$glass' ? glassMat : t === '$pane' ? paneMat : toon(t, matSet)); me.userData.t = t; me.castShadow = me.receiveShadow = !sp; g.add(me);
  }
  buckets.clear();
}
function* flushSteps(ok = () => true) { for (const [g, gm] of [...buckets]) { if (!ok(g)) continue; for (const t in gm) { const all = buckets; buckets = new Map([[g, { [t]: gm[t] }]]); flush(); buckets = all; yield; } buckets.delete(g); } }
// 움직이는 부품: 원점 기준으로 만든 뒤 Group으로 돌려준다
let huTag = []; const vertN = () => (buckets.get(G)?.['']?.p.length || 0) / 3;   // 차체 껍데기의 꼭짓점 범위 [처음, 끝): 찌그러질 때 유리와 장식이 그 면을 따라간다 (6c_crash.js bindOf)
let whTag = [];   // 이 부품에 든 바퀴 [x, z, 반지름, 폭]: 앞바퀴 꺾임(8b_life.js steerW)이 쓴다
function part(fn) {
  const s = [G, M, inPart, new Map(buckets), whTag, huTag]; buckets.clear(); whTag = []; huTag = [];
  const g = G = new THREE.Group(); M = new THREE.Matrix4(); inPart = true; fn(g); G = g; flush();
  if (whTag.length) g.userData.wh = whTag; whTag = s[4]; if (huTag.length) g.children.find(m => m.isMesh && m.userData.t === '').geometry.userData.hu = huTag; huTag = s[5]; [G, M, inPart] = s; for (const [k, v] of s[3]) buckets.set(k, v); return g;
}
// 지역 좌표계 (k: 90도 단위 회전, 정면은 +z)
function at(x, y, z, k, fn) { const s = M; M = M.clone().multiply(new THREE.Matrix4().makeRotationY(k * Math.PI / 2).setPosition(x, y, z)); fn(); M = s; }
const wpos = (x, y, z) => V3(x, y, z).applyMatrix4(M);
function col(x0, y0, z0, x1, y1, z1, cam = false) {
  if (inPart) return null; const a = wpos(x0, y0, z0), b = wpos(x1, y1, z1);
  const c = { x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), z0: Math.min(a.z, b.z), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y), z1: Math.max(a.z, b.z), cam, on: true };
  cols.push(c); return c;
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);
// c: 0 장식 / 1 충돌 / 2 충돌 + 카메라 차단
function box(color, x0, y0, z0, x1, y1, z1, c = 0, t = '') {
  addGeo(unitBox, new THREE.Matrix4().makeScale(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), color, t);
  if (c) col(x0, y0, z0, x1, y1, z1, c === 2);
}
// 중심 x·z, 바닥 y, 크기로 지정하는 상자
const cb = (color, cx, y, cz, w, h, d, c = 0, t = '') => box(color, cx - w / 2, y, cz - d / 2, cx + w / 2, y + h, cz + d / 2, c, t);
// 축이 y면 y는 바닥, x/z축이면 중심
function cyl(color, cx, y, cz, r, h, r2 = r, seg = 18, axis = 'y') {
  if (inPart && axis === 'x' && r > .18 && Math.abs(cx) > .3 && Math.abs(y - r) < .012 && M.elements[0] === 1) whTag.push([cx, cz, r, h]);
  const m = new THREE.Matrix4(); if (axis === 'x') m.makeRotationZ(Math.PI / 2); if (axis === 'z') m.makeRotationX(Math.PI / 2);
  addGeo(new THREE.CylinderGeometry(r2, r, h, seg), m.setPosition(cx, axis === 'y' ? y + h / 2 : y, cz), color);
}
let ballMax = 14; const ballG = {}, ball = r => { const n = Math.min(ballMax, r > .4 ? 18 : r > .1 ? 12 : 8); return ballG[n] ??= new THREE.SphereGeometry(1, n, Math.round(n * .7)); };
const blob = (color, x, y, z, sx, sy = sx, sz = sx) => addGeo(ball(Math.max(sx, sy, sz)), new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z), color);
// 볼록 다각형을 축 방향으로 밀어내기.  axis 'x': 점=(z,y) / 'z': 점=(x,y)
function extrude(color, poly, axis, a0, a1, t = '') {
  const P = ([u, v], a) => axis === 'x' ? V3(a, v, u) : V3(u, v, a), tris = [], n = poly.length, cen = V3();
  for (const p of poly) cen.add(P(p, (a0 + a1) / 2)); cen.divideScalar(n);
  for (let i = 1; i < n - 1; i++) for (const a of [a0, a1]) tris.push([P(poly[0], a), P(poly[i], a), P(poly[i + 1], a)]);
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; tris.push([P(p, a0), P(q, a0), P(q, a1)], [P(p, a0), P(q, a1), P(p, a1)]); }
  const ps = [], ns = [];
  for (let [a, b, c] of tris) {
    const nn = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (nn.dot(a.clone().add(b).add(c).divideScalar(3).sub(cen)) < 0) { [b, c] = [c, b]; nn.negate(); }
    for (const v of [a, b, c]) { ps.push(v.x, v.y, v.z); ns.push(nn.x, nn.y, nn.z); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); addGeo(g, null, color, t);
}
// 재질을 따로 주는 단독 메쉬 (유리, 발광체)
function mesh(geo, mat, x, y, z, parent = G) {
  const m = new THREE.Mesh(geo, mat); m.position.copy(wpos(x, y, z)); m.quaternion.setFromRotationMatrix(M);
  parent.add(m); return m;
}
const place = (g, x, y, z, parent = G) => { g.position.copy(wpos(x, y, z)); g.quaternion.setFromRotationMatrix(M); parent.add(g); return g; };
// 놓인 방향을 유지한 채 자기 축으로 돌린다 (rotation.y = … 로 쓰면 벽 방향이 지워진다)
const _tq = new THREE.Quaternion(), AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) };
const swing = (g, ax, a) => { const q = g.userData.q0 ??= g.quaternion.clone(); g.quaternion.copy(q).multiply(_tq.setFromAxisAngle(AX[ax], a)); };

// ---------------------------------------------------------------- 상호작용 / 애니메이션 / 소리
let items = [], anims = [], onMove = [];
const S = o => o;
// 부드러운 0↔1 전환
function tween(fn, speed = 3) { const a = S({ v: 0, to: 0 }); a.apply = () => fn(a.v * a.v * (3 - 2 * a.v)); fn(0); anims.push(dt => { if (a.v !== a.to) { a.v += clamp(a.to - a.v, -dt * speed, dt * speed); fn(a.v * a.v * (3 - 2 * a.v)); } }); return a; }
const item = (pos, label, act, o = {}) => { const it = { pos, label, act, r: 1.7, ...o }; items.push(it); return it; };
const VOL = 2.4, LOUD = { 0: 0, .5: .04, 1: .3, 2: .8 }; let AC, OUT, MAS, NZ, muted = false, loud = LOUD[1];   // OUT 소리가 모이는 곳, MAS 전체 음량(압축기가 작은 소리를 키우므로 그 뒤에서 줄인다), NZ 2초짜리 잡음(돌려 쓴다)
const audio = () => { if (muted) return; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const c = AC.createDynamicsCompressor(); OUT = AC.createGain(); OUT.gain.value = VOL; MAS = AC.createGain(); MAS.gain.value = loud; OUT.connect(c).connect(MAS).connect(AC.destination); NZ = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const x = NZ.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); } catch { } return AC; };
function beep(f, d = .1, type = 'square', vol = .05, when = 0, f2 = f) {
  const a = audio(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(OUT); o.start(t); o.stop(t + d);
}
function noise(d = .3, f = 800, vol = .12, type = 'lowpass', when = 0, pan = 0, dst = OUT) {
  const a = audio(); if (!a) return; dst ??= OUT; const t = a.currentTime + when, s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner(); s.buffer = NZ; s.loop = true; q.type = type; q.frequency.value = f; p.pan.value = pan; g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + d); s.connect(q).connect(g).connect(p).connect(dst); s.start(t, Math.random() * 1.5); s.stop(t + d);
}
