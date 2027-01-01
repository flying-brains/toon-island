// ---------------------------------------------------------------- 렌더러: 툰 셰이딩
const canvas = document.getElementById('c'), $ = id => document.getElementById(id);
const touch = matchMedia('(pointer:coarse)').matches; if (touch) document.body.classList.add('touch');
const ecoOn = () => { try { return !!JSON.parse(localStorage.getItem('toon-island-opt'))?.eco; } catch { return false; } };
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !ecoOn(), powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
shadeHook(); let wideK = 0;   // 폰·태블릿 가로 화면 정도 (0 세로 ~ 1 가로): 카메라를 당기고 시야각을 좁힌다
const camera = new THREE.PerspectiveCamera(60, 1, .09, 4200); camera.layers.enable(1);

const hemi = new THREE.HemisphereLight('#fff', '#fff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff', 1); const SUN = V3(-16, 20, 11); sun.position.copy(SUN); scene.add(sun, sun.target); sun.castShadow = true;
sun.shadow.mapSize.setScalar(touch ? 1024 : 4096); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 24, bottom: -24, near: 1, far: 95 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = touch ? .05 : .025; const sunZ = SUN.clone().normalize(), sunX = V3(0, 1, 0).cross(sunZ).normalize(), sunY = sunZ.clone().cross(sunX);
const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sd: { value: sun.position.clone().normalize() }, night: { value: 0 }, dusk: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
    varying vec3 d; uniform vec3 top,bot,sd; uniform float night,dusk;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }
    void main(){ vec3 n=normalize(d); float t=floor(clamp(n.y*1.6,0.,1.)*7.)/7.; vec3 c=mix(bot,top,t); c=mix(c,vec3(1.,.3,.12),dusk*(1.-night)*.8*floor(pow(max(dot(n,sd),0.),5.)*5.+.3)/5.);
      c=mix(c,mix(vec3(1.,.93,.55),vec3(.95,.95,.8),night),smoothstep(.9965,.997,dot(n,sd)));
      vec2 g=vec2(atan(n.x,n.z)*28.,n.y*45.); vec2 f=fract(g)-.5; float s=step(.955,h(floor(g)))*smoothstep(.13,.09,length(f)); c+=s*night*step(.08,n.y); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
})); sky.material.onBeforeCompile = s => inkTo(s, 'gN=vec4(0.);'); sky.layers.set(1); sky.renderOrder = -1; scene.add(sky);

// 설정(메뉴에서 조절, 기기에 저장): cap = 프레임 제한(0 = 없음), idle = 가만히 있을 때 프레임(0 = 끔), eco = 절전, shadow = 그림자(0이면 둥근 자국), lamp = 가까운 가로등 하나와 내 차 전조등을 진짜 조명으로, line = 외곽선
const opt = { cap: touch ? 30 : 0, idle: 30, eco: 0, shadow: 1, lamp: 1, line: touch ? 1 : 0, shake: 1, vib: 1, snd: 1 }, OPTS = { cap: [30, 60, 0], idle: [0, 30, 15], eco: [0, 1], shadow: [0, 1], lamp: [0, 1], line: [0, 1], shake: [0, 1], vib: [0, 1], snd: [0, .5, 1, 2] };
try { const o = JSON.parse(localStorage.getItem('toon-island-opt')) || {}; for (const k in OPTS) if (OPTS[k].includes(o[k])) opt[k] = o[k]; } catch { }
muted = !opt.snd; loud = LOUD[opt.snd]; const saveOpt = () => { try { localStorage.setItem('toon-island-opt', JSON.stringify(opt)); } catch { } };
let rest = false, redraw = true;   // rest: 3초 넘게 조작 없음, redraw: 화면이 가려져 있어도 한 번은 다시 그림
let quality = 1, frameNo = 0, frameMs = 16.7;   // quality: 느린 GPU에서 자동으로 내려가는 내부 해상도 배율
// 외곽선: 켜면 장면을 색 + (법선, 1/거리) 버퍼에 그린 뒤 합쳐서 선을 긋는다. 끄면 버퍼를 만들지 않고 화면에 바로 그린다
let rt = null; const post = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tN: { value: null }, haze: HAZE, px: { value: new THREE.Vector2() }, ink: { value: new THREE.Color('#1b2034') }, up: { value: new THREE.Vector3() }, ray: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tC,tN; uniform vec2 px; uniform vec3 ink,haze,up; uniform vec2 ray;
    // 한 방향의 1/z 다섯 개(3칸 밖, 옆, 가운데, 옆, 3칸 밖) → x 윤곽의 크기, y 이 픽셀이 맡을 선의 몫, z 몇 칸 옆에 다른 윤곽이 있는 정도.  평평한 면은 1/z가 선형이라 모두 0
    // 가장자리 픽셀은 앞뒤가 섞인 중간값이라 l+r-2c가 0이 된다. 그대로 두면 선 가운데가 비어 두 줄로 보이므로 g로 메운다
    vec3 edge(float L,float l,float c,float r,float R){ float s=abs(l+r-2.*c), g=max(0.,abs(l-r)-.5*abs(L-l)-.5*abs(R-r)), e=max(s,g), w=max(max(max(L,R),max(l,r)),c)-min(min(min(L,R),min(l,r)),c);
      return vec3(e,min(1.,1.25*e/max(w,1e-6)),max(abs(L-l-2.*(l-c)),abs(R-r-2.*(r-c)))); }
    void main(){ vec4 c=texture2D(tN,u), l=texture2D(tN,u-vec2(px.x,0.)), r=texture2D(tN,u+vec2(px.x,0.)), t=texture2D(tN,u+vec2(0.,px.y)), b=texture2D(tN,u-vec2(0.,px.y));
      float m=max(max(max(l.a,r.a),max(t.a,b.a)),max(c.a,1e-4));            // 가장 가까운 면의 1/z
      vec2 p=px*3.; vec4 L4=texture2D(tN,u-vec2(p.x,0.)), R4=texture2D(tN,u+vec2(p.x,0.)), T4=texture2D(tN,u+vec2(0.,p.y)), B4=texture2D(tN,u-vec2(0.,p.y)); float L=L4.a, R=R4.a, T=T4.a, B=B4.a; m=max(m,max(max(L,R),max(T,B)));
      vec3 h=edge(L,l.a,c.a,r.a,R), v=edge(T,t.a,c.a,b.a,B); float dz=max(smoothstep(.03,.09,h.x/m)*h.y,smoothstep(.03,.09,v.x/m)*v.y);
      float dn=length(l.rgb-r.rgb)+length(t.rgb-b.rgb);
      float e=max(dz,smoothstep(.45,.9,dn)*(1.-.9*smoothstep(.08,.18,max(h.z,v.z)/m)));   // 윤곽선 바로 옆의 모서리 선은 거의 지운다
      // 바닥끼리 만나는 곳(칠한 선, 낮은 턱)에는 긋지 않는다: 3칸 밖 네 곳이 모두 위를 보고, 그 면에서 잰 높이 차이가 12cm보다 작을 때.  면까지의 거리 D는 넷 중 가장 큰 값
      if(e>0.&&min(min(dot(L4.rgb,up),dot(R4.rgb,up)),min(dot(T4.rgb,up),dot(B4.rgb,up)))>.85){ vec3 q=vec3((u*2.-1.)*ray,-1.); float D=max(max(abs(dot(q,L4.rgb))/L,abs(dot(q,R4.rgb))/R),max(abs(dot(q,T4.rgb))/T,abs(dot(q,B4.rgb))/B)); e*=smoothstep(.12,.2,max(h.x,v.x)/m*D); }
      e*=mix(.13,.3,smoothstep(.0015,.006,m))+.7*smoothstep(.018,.075,m);
      vec3 k=c.a>0.?mix(ink,haze,1.-exp(-pow(1./c.a/1900.,1.3))):ink; gl_FragColor=vec4(mix(texture2D(tC,u).rgb,k,clamp(e,0.,1.)*.9),1.);
      #include <colorspace_fragment>
    }`
});
const pScene = new THREE.Scene(), pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); q.frustumCulled = false; pScene.add(q); }
function resize() {
  const w = innerWidth || 2, h = innerHeight || 2, d = Math.min(devicePixelRatio || 1, touch ? 1.4 : 2) * quality * (opt.eco ? .75 : 1); redraw = true; renderer.setPixelRatio(d); renderer.setSize(w, h, false); camera.aspect = w / h; wideK = touch ? sm(.8, 1.9, w / h) : 0; camera.updateProjectionMatrix();
  const aa = opt.eco ? 0 : touch ? 2 : 4; if (rt && (!opt.line || rt.samples !== aa)) { rt.dispose(); rt = null; } if (!opt.line) return;
  if (!rt) { rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: aa, count: 2 }); post.uniforms.tC.value = rt.textures[0]; post.uniforms.tN.value = rt.textures[1]; }
  rt.setSize(canvas.width, canvas.height); post.uniforms.px.value.set(1 / canvas.width, 1 / canvas.height).multiplyScalar(Math.max(1, d * .8));
}
addEventListener('resize', resize); resize();
const stat = { calls: 0, tris: 0, fps: 0 }; renderer.info.autoReset = false; renderer.setClearColor(0, 0);
// 그림자는 가만히 있을 때만 프레임을 걸러 갱신한다. 움직일 때 거르면 그림자가 뒤처졌다 따라붙으며 번쩍인다
const shP = V3(); let shYaw = 0;
function setShadow() { sun.castShadow = !!opt.shadow; if (!opt.shadow) { sun.shadow.map?.dispose(); sun.shadow.map = null; } shYaw = 99; redraw = true; }   // 끄면 지도 메모리도 비우고, 켜면 바로 새로 그린다
setShadow();
function render() {
  if (DL?.op && DL.o.eye) eyeCam(DL.o.eye); redraw = false; cullNear(); farStep(); if (P.veh) syncM(P.veh.g, 0, 1); syncM(bot, 0, 1); syncM(kartG, 0, 1); syncM(scene); renderer.info.reset(); renderer.info.render.frame++; const mv = Math.abs(bot.position.x - shP.x) + Math.abs(bot.position.y - shP.y) + Math.abs(bot.position.z - shP.z) + Math.abs(bot.rotation.y - shYaw) > .004; renderer.shadowMap.autoUpdate = frameNo++ % clamp(Math.round((rest ? 67 : 34) / frameMs), 1, rest ? 4 : touch ? 3 : 2) === 0 || mv || todGo !== null; if (renderer.shadowMap.autoUpdate) { shP.copy(bot.position); shYaw = bot.rotation.y; }
  if (rt) { renderer.setRenderTarget(rt); renderer.render(scene, camera); const w = camera.matrixWorldInverse.elements, q = camera.projectionMatrixInverse.elements; post.uniforms.up.value.set(w[4], w[5], w[6]); post.uniforms.ray.value.set(q[0], q[5]); renderer.setRenderTarget(null); renderer.render(pScene, pCam); } else renderer.render(scene, camera);
  stat.calls = renderer.info.render.calls; stat.tris = renderer.info.render.triangles;
}

// ---------------------------------------------------------------- 박스 로봇
const P = { kart: false, swim: false, pos: V3(-.6, 0, 10.8), vy: 0, yaw: Math.PI, ground: true, vis: 0, walk: 0, speed: 0, sit: null, r: .27, H: 1.3, reach: 0 };
const bot = new THREE.Group(); scene.add(bot); const eyeMat = glow('#7ff0ff'), OR = '#ff7a3c', DK = '#3d4560', LG = '#eef1f4';
const torso = part(() => { cb(OR, 0, .4, 0, .5, .44, .36); cb(LG, 0, .5, .175, .32, .22, .03); for (const [c, x] of [['#e8433b', -.09], ['#ffd45e', 0], ['#69b866', .09]]) cb(c, x, .6, .19, .05, .05, .03); cb(DK, 0, .53, .19, .24, .03, .02); cb(DK, 0, .36, 0, .42, .06, .3); cb(DK, 0, .84, 0, .16, .06, .14); cb(LG, 0, .5, -.2, .34, .26, .08); });
const head = part(() => { cb(OR, 0, 0, 0, .44, .33, .36); cb('#23283a', 0, .05, .18, .36, .22, .02); for (const s of [-1, 1]) cb(DK, s * .235, .1, 0, .04, .13, .13); cyl(DK, 0, .33, 0, .012, .12); }); head.position.y = .9;
const eyes = [-1, 1].map(s => mesh(new THREE.BoxGeometry(.07, .1, .01), eyeMat, s * .085, .165, .195, head)), tip = mesh(new THREE.SphereGeometry(.035, 10, 8), glow('#ffd45e'), 0, .47, 0, head);
const limb = (x, y, fn) => { const p = part(fn); p.position.set(x, y, 0); bot.add(p); return p; };
const armL = limb(-.3, .78, () => { cb(DK, 0, -.3, 0, .09, .32, .1); cb(OR, 0, -.42, 0, .13, .14, .15); }), armR = limb(.3, .78, () => { cb(DK, 0, -.3, 0, .09, .32, .1); cb(OR, 0, -.42, 0, .13, .14, .15); });
const legL = limb(-.12, .4, () => { cb(DK, 0, -.34, 0, .12, .36, .13); cb(OR, 0, -.4, .03, .17, .1, .25); }), legR = limb(.12, .4, () => { cb(DK, 0, -.34, 0, .12, .36, .13); cb(OR, 0, -.4, .03, .17, .1, .25); });
bot.add(torso, head);
// 놀이기구: 좌석 모형이 움직이고 기운 그대로 로봇을 앉히고, 손은 손잡이를 잡는다
const _rg = new THREE.Matrix4(), _rv = V3();
function rigPos(r) { const g = typeof r.g === 'function' ? r.g() : r.g; g.updateWorldMatrix(true, false); const e = _rg.multiplyMatrices(g.matrixWorld, r.m).elements, y = Math.atan2(e[8], e[10]); P.pos.set(e[12], e[13], e[14]); P.pos.face = y; if (r.turn && cam.fpv && P.yaw !== undefined) cam.yaw += wrapA(y - P.yaw); }
function rigPose(r) {
  bot.quaternion.setFromRotationMatrix(_rg); bot.position.set(0, -.335, 0).applyMatrix4(_rg); bot.updateMatrixWorld(); const to = (l, [x, y, z], k, ...o) => reach3(l, _rv.set(x * k, y + .335, z).applyMatrix4(bot.matrixWorld), .4, ...o);
  if (r.feet) { to(legL, r.feet, -1, .8, 1.35); to(legR, r.feet, 1, .8, 1.35); } else { legL.rotation.z = -(r.sp || 0); legR.rotation.z = r.sp || 0; } to(armL, r.hands[0], 1); to(armR, r.hands[1], 1);
}
// 카트, 튜브
const kartG = part(() => { const R = '#e8433b', D = '#33364a', T = '#2b2e3d', W = '#fffdf5', Y = '#ffd45e', L = '#c6d0d6';
  cb(R, 0, .2, .06, .62, .06, 1.5); for (const s of [-1, 1]) { beam(D, V3(s * .33, .2, -.9), V3(s * .33, .2, .84), .06); extrude(R, [[-.36, .14], [.3, .14], [.4, .26], [.3, .4], [-.3, .44], [-.38, .38]], 'x', s > 0 ? .33 : -.63, s > 0 ? .63 : -.33); extrude(W, [[-.3, .22], [.3, .22], [.24, .3], [-.3, .34]], 'x', s > 0 ? .625 : -.637, s > 0 ? .637 : -.625); cb(Y, s * .48, .435, -.05, .18, .02, .5); }
  // 코와 앞날개, 핸들 가리개
  extrude(R, [[.46, .22], [.98, .14], [1.04, .24], [.72, .5], [.46, .56]], 'x', -.3, .3); extrude(W, [[.5, .53], [.72, .515], [1.055, .245], [1.03, .22], [.7, .47], [.5, .5]], 'x', -.09, .09); cb(Y, 0, .12, 1, 1.18, .045, .24); for (const s of [-1, 1]) { cb(R, s * .59, .12, 1, .03, .16, .26); blob(W, s * .2, .4, .9, .075); blob('#23283a', s * .2, .4, .965, .035); } extrude(R, [[.5, .5], [.66, .5], [.56, .84], [.48, .84]], 'x', -.17, .17); extrude(W, [[.665, .53], [.675, .53], [.58, .8], [.57, .8]], 'x', -.11, .11); beam(D, V3(0, .4, .72), V3(0, .9, .47), .05); for (const s of [-1, 1]) cb(D, s * .14, .26, .66, .09, .14, .03);
  // 버킷 시트
  cb(D, 0, .3, -.04, .56, .19, .48); extrude(D, [[-.36, .44], [-.27, .44], [-.33, 1.02], [-.41, 1.02]], 'x', -.27, .27); for (const s of [-1, 1]) { extrude(R, [[-.38, .4], [.06, .4], [-.06, .58], [-.3, .74], [-.42, .92]], 'x', s > 0 ? .27 : -.32, s > 0 ? .32 : -.27); } cb(Y, 0, .82, -.31, .34, .07, .03);
  // 뒤쪽 엔진, 배기관, 뒷날개
  cb('#8d8a92', -.06, .26, -.64, .44, .28, .36); for (let i = 0; i < 4; i++) cb('#6b7488', -.06, .54 + i * .045, -.64, .38, .022, .32); cyl(Y, .26, .48, -.62, .1, .16, .1, 12, 'x'); cyl(L, .34, .32, -.8, .05, .46, .05, 10, 'z'); cyl(D, .34, .32, -1.0, .07, .12, .07, 10, 'z'); cb(D, 0, .3, -.98, .9, .08, .05); for (const s of [-1, 1]) { beam(D, V3(s * .3, .32, -.88), V3(s * .3, .8, -.92), .04); cb(Y, s * .52, .74, -.9, .03, .2, .32); } extrude(R, [[-1.04, .82], [-.76, .78], [-.76, .81], [-1.04, .87]], 'x', -.51, .51);
  beam(D, V3(-.6, .27, -.62), V3(.6, .27, -.62), .06); beam(D, V3(-.6, .27, .62), V3(.6, .27, .62), .06); for (const s of [-1, 1]) for (const [z, w] of [[-.62, .3], [.62, .23]]) { cyl(T, s * .62, .27, z, .27, w, .27, 16, 'x'); cyl(Y, s * .63, .27, z, .16, w, .16, 12, 'x'); cyl(D, s * .64, .27, z, .055, w + .02, .055, 8, 'x'); } flag0(); }); function flag0() { cb('#e9edf0', -.45, .8, -.8, .03, 1.1, .03); extrude('#ffd45e', [[-.45, 1.9], [-.45, 1.6], [-.95, 1.75]], 'z', -.81, -.79); }
const kartW = part(() => { addGeo(new THREE.TorusGeometry(.17, .024, 7, 20), null, '#33364a'); cb('#33364a', 0, -.016, 0, .32, .032, .02); cb('#33364a', 0, -.16, 0, .032, .15, .02); cyl('#ffd45e', 0, 0, -.012, .045, .03, .045, 12, 'z'); }); kartW.position.set(0, .9, .46); kartG.add(kartW);   // 카트 핸들
kartG.visible = false; scene.add(kartG); const ring = part(() => { addGeo(new THREE.TorusGeometry(.48, .16, 9, 20).rotateX(Math.PI / 2), null, '#ffd45e'); for (let i = 0; i < 4; i++) addGeo(new THREE.TorusGeometry(.48, .168, 9, 5, .5).rotateX(Math.PI / 2).rotateY(i * Math.PI / 2), null, '#ff7a3c'); cb('#ffd45e', 0, .1, .6, .2, .35, .2); cb('#ff7a3c', 0, .3, .74, .14, .08, .14); }); ring.position.y = .62; ring.visible = false; bot.add(ring);
const balls = [[52, 520], [30, 488], [-835, 205], [-846, 172], [480, -430], [520, -425]].map(([x, z], i) => { const r = .28, g = part(() => { blob(['#ff9a3c', '#fff', '#6cb4e4'][i % 3], 0, 0, 0, r); addGeo(new THREE.TorusGeometry(r, r * .1, 6, 24), null, '#e8433b'); addGeo(new THREE.TorusGeometry(r, r * .1, 6, 24), new THREE.Matrix4().makeRotationY(Math.PI / 2), '#23283a'); }); scene.add(g); g.position.set(x, TY(x, z) + r, z); return { g, p: g.position, v: V3(), r }; });

// 세워 둔 카트: 부르면 곁에 나타나고, 내리면 그 자리에 남았다가 멀어지면 사라진다
const KART_D = 60, K = { on: false, home: true, jam: 0, x: 0, y: -999, z: 0, yaw: 0, space: { x: 0, y: -999, z: 0, c: 1, s: 0, sx: 1, R: 2, cols: [{ x0: -.72, y0: 0, z0: -1, x1: .72, y1: .75, z1: 1.05, cam: false, on: true }] }, item: { pos: V3(0, -999, 0), label: () => K.tp ? '카트 바로 세우기' : '카트 타기', act: () => rideKart(), r: 2.3, id: '카트' } }; spaces.push(K.space); worldItems.push(K.item);
// ---------------------------------------------------------------- 충돌: 땅 + 회전된 공간들 + 원기둥(나무)
let QS = [], QC = [], CS = [], floorCol = null; const _l = V3();
const nearSpaces = (p, d) => { const o = []; for (const s of spaces) { if (Math.abs(s.x - p.x) > s.R + d || Math.abs(s.z - p.z) > s.R + d) continue; const [x, z] = toL(s, p.x, p.z), cs = s.cols.filter(c => c.x1 > x - d && c.x0 < x + d && c.z1 > z - d && c.z0 < z + d && (!s.h || s.h.i === cur || s.h === yardH || c === s.h.block)); if (cs.length) o.push({ s, cs }); } return o; };
const nearCirc = p => { const o = [], a = p.x >> 4, b = p.z >> 4; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = circ.get((a + i) * 1000 + b + j); if (l) o.push(...l); } return o; };
function gather(p, d = 2.5) { QS = nearSpaces(p, d); QC = nearCirc(p); }
function pushOut(p, r, y0, y1, step) {   // 돌려주는 것: 밀린 방향, sp 부딪힌 공간, top 부딪힌 것의 꼭대기 높이
  let hit = null; for (let k = 0; k < 3; k++) {
    for (const { s, cs } of QS) { let [x, z] = toL(s, p.x, p.z), mv = null, top = 0; const a0 = y0 - s.y, a1 = y1 - s.y; for (const c of cs) { if (!c.on || c.y1 <= a0 + step || c.y0 >= a1 || c.jump || c.back && a0 > c.y1 - 1.25 || c.arc && a0 > c.y0 - .3) continue; const nx = clamp(x, c.x0, c.x1), nz = clamp(z, c.z0, c.z1), dx = x - nx, dz = z - nz, d2 = dx * dx + dz * dz; if (d2 >= r * r) continue; if (d2 > 1e-9) { const d = Math.sqrt(d2), q = (r - d) / d; x += dx * q; z += dz * q; mv = [dx / d, dz / d]; } else { const a = [[x - c.x0, -1, 0], [c.x1 - x, 1, 0], [z - c.z0, 0, -1], [c.z1 - z, 0, 1]].sort((u, v) => u[0] - v[0])[0]; x += a[1] * (a[0] + r); z += a[2] * (a[0] + r); mv = [a[1], a[2]]; } top = c.y1 + s.y; } if (mv) { [p.x, p.z] = toW(s, x, z); const X = mv[0] * s.sx; hit = V3(s.c * X + s.s * mv[1], 0, -s.s * X + s.c * mv[1]); hit.sp = s; hit.top = top; } }
    for (const c of QC) { if (c.off || c.y1 <= y0 + step || c.y0 >= y1) continue; const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || .001, R = r + c.r; if (d >= R) continue; p.x = c.x + dx / d * R; p.z = c.z + dz / d * R; hit = V3(dx / d, 0, dz / d); hit.top = c.y1; }
  } return hit;
}
const ground = (x, z) => { const w = waterY(x, z), g = TY(x, z); return Math.max(g, w - .62); };
function floorAt(p, r, maxY) { let y = ground(p.x, p.z); floorCol = null; for (const { s, cs } of QS) { const [x, z] = toL(s, p.x, p.z), m = maxY - s.y; for (const c of cs) if (c.on && c.y1 <= m && x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) { const h = c.arc ? c.arc(p.x, p.z) : c.y1 + s.y; if (h > y) { y = h; floorCol = c; } } } return y; }
function rayHit(o, d, len, pad, skip) {
  let best = len; for (const { s, cs } of CS) { const [ox, oz] = toL(s, o.x, o.z), dx = (d.x * s.c - d.z * s.s) * s.sx, dz = d.x * s.s + d.z * s.c, oy = o.y - s.y; for (const c of cs) { if (!c.on || !c.cam || c === skip) continue; let a = 0, b = best; for (const [q, v, lo, hi] of [[ox, dx, c.x0 - pad, c.x1 + pad], [oy, d.y, c.y0 - pad, c.y1 + pad], [oz, dz, c.z0 - pad, c.z1 + pad]]) { if (Math.abs(v) < 1e-7) { if (q < lo || q > hi) { a = 1; b = 0; } continue; } let e = (lo - q) / v, t = (hi - q) / v; if (e > t) [e, t] = [t, e]; a = Math.max(a, e); b = Math.min(b, t); } if (a <= b && a < best && a > 0) best = a; } }
  return best;
}
// ---------------------------------------------------------------- 입력
const keys = {}, cam = { yaw: 0, pitch: .2, zoom: 4.6, d: 4.6, fpv: false, cut: false }, stick = { x: 0, y: 0 }; let target = null, msgT = 0;
const say = t => { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = 1.6; };
function interact() {
  if (P.sit) return stand(); if (P.veh || P.kart) return getOff(); if (!target) return; P.reach = 1;
  if (target.seat) { P.sit = target.seat; P.sit.start?.(); P.pos.copy(P.sit.p); P.yaw = P.sit.yaw; P.vis = P.pos.y; P.vy = 0; beep(500, .12, 'sine', .08, 0, 300); return; }
  target.act();
}
function stand() { if (P.sit.req) return P.sit.req(); P.sit.stop?.(); P.pos.copy(P.sit.e); P.vis = P.pos.y; P.vy = 0; P.ground = true; P.sit = null; }
// (x,z)에 반지름 r짜리가 설 수 있으면 그 자리를, 아니면 null (gather를 먼저 부를 것)
function clearAt(x, z, y, r, h, wet) { if (labIn(x, z) !== labIn(P.pos.x, P.pos.z)) return null; const p = V3(x, 0, z), f = floorAt(p, .16, y + .6); if (Math.abs(f - y) > .7 || !wet && f < waterY(x, z) - .3) return null; p.y = f; pushOut(p, r, f, f + h, .42); return Math.hypot(p.x - x, p.z - z) < .04 ? p : null; }
const fanYaw = (yaw, i) => yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6;
function putKart(p, yaw) { Object.assign(K, { on: true, jam: 0, x: p.x, y: p.y, z: p.z, yaw }); Object.assign(K.space, { x: p.x, y: p.y, z: p.z, c: Math.cos(yaw), s: Math.sin(yaw) }); K.item.pos.set(p.x, K.flat ? -999 : p.y + .6, p.z); }
function hideKart() { K.on = false; K.y = K.space.y = K.item.pos.y = -999; }
function kart(r = K.rec || ME.cars.find(r => r.k === 'kart')) {
  if (P.sit) return; if (P.veh || P.kart) return getOff(); if (here?.in || P.swim) return say('카트는 바깥 땅에서 부를 수 있어요');
  if (K.on && K.rec) takeHp(K.rec, K.hp ?? 1); if (r?.br) return brokeCall(r); hideKart(); if (K.flat) { K.flat = 0; kartG.scale.y = 1; K.space.cols[0].on = true; } gather(P.pos, 6); let q = null; for (const road of [0, 1]) for (const r of [2, 2.6, 3.4, 4.5]) for (let i = 0; i < 12 && !q; i++) { const a = fanYaw(P.yaw - .5, i), s = Math.sin(a), c = Math.cos(a); if (!road && roadGap(P.pos.x + s * r, P.pos.z + c * r) < 1) continue; if (clearAt(P.pos.x + s * r * .5, P.pos.z + c * r * .5, P.pos.y, .3, 1.2)) q = clearAt(P.pos.x + s * r, P.pos.z + c * r, P.pos.y, 1.15, 1.2); }
  if (!q) return say('여기는 카트를 놓을 자리가 없어요'); putKart(q, P.yaw); const same = K.rec === r; K.rec = r || null; const gone = r ? clearOut(r) : ''; K.tp = K.sk = null; K.slam = 0; if (!same || !r || !hurtR(r)) repair(K); K.hp = r ? hpR(r) : 1; if (K.hp < .6) smO = K; else if (smO === K) smO = null; [330, 440, 660].forEach((f, i) => beep(f, .1, 'triangle', .08, i * .07)); say('카트가 왔어요' + gone + (touch ? '' : ' · 다가가서 E로 타기')); msgT = 2.4;
}
const kartWet = () => waterY(K.x, K.z) - K.y > .6;
function rideKart() { if (K.tp && !kartWet()) return rightUp(K); if (K.hp === 0) return say(brokeTxt(K) || '카트가 고장 났어요 · 멀리 가면 집으로 돌아가요'); if (kartWet()) return say('카트가 물에 잠겼어요 · 멀리 가면 집으로 돌아가요'); P.dip = 0; P.kart = true; P.pos.set(K.x, K.y, K.z); P.vis = K.y; P.yaw = K.yaw; P.speed = P.vy = 0; P.ground = true; hideKart(); cam.cut = cam.fpv = false; look = 0; [220, 330, 440].forEach((f, i) => beep(f, .12, 'sawtooth', .04, i * .08)); }
function leaveKart() {
  if (P.fly || K.tp && !K.tp.r) return;
  const wet = P.swim, y = P.pos.y; gather(P.pos, 5); let q = null; for (const r of [1.15, 1.5, 2]) for (let i = 0; i < 12 && !q; i++) { const a = fanYaw(P.yaw + Math.PI / 2, i); q = clearAt(P.pos.x + Math.sin(a) * r, P.pos.z + Math.cos(a) * r, y, P.r, P.H, wet); }
  const sunk = P.dip > 0; putKart({ x: P.pos.x, y: P.pos.y - (P.dip || 0), z: P.pos.z }, P.yaw); P.dip = 0; P.kart = false; P.speed = 0; if (q) P.pos.copy(q); else P.pos.y += .76; P.vis = P.pos.y; P.vy = 0; P.ground = true; if (sunk) say('카트가 물에 잠겼어요 · 멀리 가면 집으로 돌아가요'); else if (!cartTip++) say('멀리 가면 카트는 집으로 돌아가요'); beep(200, .2, 'sawtooth', .04, 0, 90);
}
// 땅의 앞뒤·좌우 기울기 → [pitch, roll].  앞뒤는 바퀴 간격, 좌우는 바퀴 폭으로 잰다
const tilt = { p: 0, r: 0 }, slopeAt = (x, z, yaw, ground_ = ground) => { const s = Math.sin(yaw), c = Math.cos(yaw), f = .62, w = .62, p = clamp(Math.atan2(ground_(x - s * f, z - c * f) - ground_(x + s * f, z + c * f), f * 2), -.6, .6); return [p, clamp(Math.atan2((ground_(x + c * w, z - s * w) - ground_(x - c * w, z + s * w)) * Math.cos(p), w * 2), -.6, .6)]; };
function updKart(dt) {
  if (K.on && K.k) { const p = V3(K.x, K.y, K.z), y = K.yaw + slideB(K, p, K.yaw, KS, K.space, dt), j = K.jam; putKart(p, y); K.jam = j; }
  if (K.on && Math.hypot(K.x - P.pos.x, K.z - P.pos.z) > (K.jam > clock ? 15 : KART_D)) hideKart(); kartG.visible = K.on || P.kart && !P.veh; if (!K.on) return;
  if (kartWet()) { const y = TY(K.x, K.z); if (K.y > y) { K.y = Math.max(y, K.y - dt * .5); K.space.y = K.y; K.item.pos.y = K.y + .6; } kartG.visible = waterY(K.x, K.z) - K.y < 3; tilt.p = lerp(tilt.p, K.y > y ? .24 : slopeAt(K.x, K.z, K.yaw)[0], 1 - Math.exp(-dt * 2)); kartG.position.set(K.x, K.y + .04, K.z); kartG.rotation.set(tilt.p, K.yaw, tilt.r, 'YXZ'); return; }
  const [p, r] = Math.abs(ground(K.x, K.z) - K.y) < .1 ? slopeAt(K.x, K.z, K.yaw) : [0, 0]; tilt.p = p; tilt.r = r; kartG.position.set(K.x, K.y + .04, K.z); kartG.rotation.set(p, K.yaw, r, 'YXZ'); if (K.tp) { tipStep(K, KS, r, 0, dt); tipPose(kartG, K, KS); }
}
function press(k) {
  if (BG.ko) return;
  if (BG.on) { if (k === 'KeyI' || k === 'KeyE' || k === 'KeyJ' || k === 'Escape') closeBag(); return; } if (k === 'KeyJ') return big.style.display !== 'flex' && $('set').style.display !== 'flex' && openJobs(); if (k === 'KeyI') return big.style.display !== 'flex' && $('set').style.display !== 'flex' && openBag();
  if ((P.sit?.bus || P.sit?.star) && (k === 'KeyV' || k === 'KeyB' || k === 'KeyR')) return;   // 버스 안에서는 내리기만
  if (k === 'KeyE') interact(); if (k === 'KeyV') { cam.fpv = !cam.fpv; cam.cut = false; if (cam.fpv && P.kart && !P.veh) { cam.yaw = P.yaw + Math.PI; cam.pitch = Math.min(cam.pitch, .25); } say(cam.fpv ? '1인칭 시점' : '3인칭 시점'); } if (k === 'KeyB') { if (!cam.cut && !here?.in) return say('단면 보기는 건물 안에서 쓸 수 있어요'); cam.cut = !cam.cut; cam.fpv = false; say(cam.cut ? '단면 보기' : '일반 시점'); } if (k === 'KeyG' && P.veh?.S.heli) magAct(P.veh);
  if (k === 'KeyF') fullscreen(); if (k === 'KeyR' && !P.veh?.S.heli) callKey(); if (k === 'KeyM') bigMap(); if (k === 'KeyX') toggleSound?.(); if (k === 'KeyO') setMenu(); if (k === 'Escape') setMenu(false); if (k === 'KeyP') { $('stat').style.display = $('stat').style.display === 'block' ? 'none' : 'block'; showOpt(); } if (k === 'KeyH') $('drv').style.visibility = ($('keys').style.display = $('keys').style.display === 'none' ? '' : 'none') ? 'hidden' : '';
  if (k === 'Space') { if (hangKey()) return; if (P.veh) { if (!P.veh.S.air) horn(P.veh); } else if (P.sit) P.sit.fire ? P.sit.fire() : stand(); else if (P.kart && K.tp) rightUp(K); else if (P.ground) { P.vy = P.kart ? 4.6 : 4.6 * (1 + .08 * upL('jump')); if (!P.kart) tire(.4); P.ground = false; beep(300, .15, 'square', .03, 0, 620); } }
}
// 전체화면: 브라우저가 사용자의 클릭·키 입력 안에서만 허용한다
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
async function fullscreen() {
  const r = document.documentElement, on = r.requestFullscreen || r.webkitRequestFullscreen; if (!on) return say('이 브라우저는 전체화면을 지원하지 않아요');
  try { if (fsEl()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await on.call(r, { navigationUI: 'hide' }); } catch { say('여기서는 전체화면을 켤 수 없어요'); }
}
$('fs').addEventListener('click', () => { fullscreen(); canvas.focus(); });
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { $('fs').classList.toggle('on', !!fsEl()); resize(); });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); audio(); if (!e.repeat) press(e.code); keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const turn = (dx, dy, s = .005) => { cam.yaw -= dx * s; cam.pitch = clamp(cam.pitch + dy * s, cam.fpv ? -1.3 : -.35, 1.35); };
const ptr = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', e => { canvas.focus(); if (inMoveZone(e)) return audio(); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; audio(); });
canvas.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (ptr.size === 1) turn(dx, dy, touch ? .007 : .005); else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.zoom = clamp(cam.zoom * pinch / d, 1.5, 22); pinch = d; } });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { ptr.delete(e.pointerId); pinch = 0; });
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.zoom = clamp(cam.zoom * (1 + Math.sign(e.deltaY) * .1), 1.5, 22); }, { passive: false });
// 왼쪽 아래 구역(스틱 둘레)은 이동 전용: 스틱을 빗나가 눌러도 화면이 돌지 않고, 누른 자리로 스틱이 옮겨 온다
const inMoveZone = e => touch && e.pointerType !== 'mouse' && e.clientX < Math.min(innerWidth * .5, 320) && e.clientY > innerHeight - Math.max(230, innerHeight * .42);
{ const s = $('stick'), k = $('knob'); let id = null, cx = 0, cy = 0, R = 50;
  const mv = e => { if (e.pointerId !== id) return; const x = (e.clientX - cx) / (R * .7), y = (e.clientY - cy) / (R * .7), l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; k.style.transform = `translate(${stick.x * R * .56}px,${stick.y * R * .56}px)`; };
  const up = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; k.style.transform = s.style.transform = ''; };
  const down = (e, el, float) => { if (id !== null) return; id = e.pointerId; el.setPointerCapture(id); const b = s.getBoundingClientRect(); R = b.width / 2; cx = b.left + R; cy = b.top + R; if (float) { const x = Math.max(R + 4, e.clientX), y = Math.min(innerHeight - R - 4, e.clientY); s.style.transform = `translate(${x - cx}px,${y - cy}px)`; cx = e.clientX; cy = e.clientY; } mv(e); };
  s.addEventListener('pointerdown', e => down(e, s)); canvas.addEventListener('pointerdown', e => { if (inMoveZone(e)) down(e, canvas, true); });
  for (const el of [s, canvas]) { el.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, up); } }
// 스틱으로 운전할 때의 가속: 똑바로 위 100%, 45도 75%, 옆(90도) 50%로 각도에 비례해 줄고, 뚜렷이 아래로 당겨야 후진.  메카는 옆으로만 밀면 제자리에서 돈다
function stickGo(S, x, y) { if (S.air) return y; const l = Math.hypot(x, y), r = y / l; return r < (S.mech ? -.35 : .3) ? -l * (1 - Math.acos(clamp(-r, -1, 1)) / Math.PI) : S.mech || r > .5 ? y : 0; }
// 점프 버튼이 지금 하는 일
function spcName() {
  if (HNG.c) return '놓기'; if (HNG.q) return '매달리기';
  if (P.sit) return P.sit.spn ? P.sit.spn() : P.sit.follow ? '내리기' : '일어나기'; const v = P.veh; if (!v) return P.kart && K.tp?.r ? '세우기' : '점프'; if (v.S.air) return '상승'; if (v.tp?.r && canUp(v)) return '세우기';
  if (v.arm) return v.arm.s === 3 ? '던지기' : '집기'; if (v.type === 'board') return '점프'; if (v.whOn) return '윌리'; if (v.spc) return v.spc(); return v.S.siren ? '사이렌' : v.type === 'cycle' || v.type === 'kick' ? '벨' : '경적';
}
// PC: 탈것을 타고 있는 동안 화면 아래에 조작법을 작게 띄운다 (걸을 때의 도움말 자리를 대신한다)
let dvT = ''; function drvTip() {
  if (touch) return; const v = P.veh, S = v?.S; let L = null; if (v) L = v.sink ? [['E', '내리기']] : S.heli ? [['W S', '앞뒤'], ['A D', '돌기'], ['Space', '상승'], ['R', '하강'], ['G', v.mg.o ? '차 놓기' : '자석'], ['V', '1인칭'], ['E', '착륙']] : S.air ? [['W A S D', '이동'], ['Space', '상승'], ['V', '1인칭'], ['E', '착륙']] : [['W S', S.mech ? '걷기' : '앞뒤'], ['A D', S.mech ? '돌기' : '방향'], ['Space', S.whl && !v.tp ? '윌리 (달리면서 누르기)' : spcName()], ['V', '1인칭'], ['E', v.arm?.s ? '내려놓기' : '내리기']]; else if (P.kart) L = [['W S', '앞뒤'], ['A D', '방향'], ['Space', spcName()], ['V', '1인칭'], ['E', '내리기']]; else if (P.sit?.hang) L = [['Space', '놓기'], ['V', '1인칭']];
  const t = L ? L.map(([a, b]) => `<b>${a}</b>${b}`).join(' &nbsp;') : ''; if (t === dvT) return; dvT = t; $('drv').innerHTML = t; document.body.classList.toggle('drv', !!t);
}
const spB = document.querySelector('.tb[data-k=Space]'), camB = document.querySelector('.tb[data-k=KeyB]'), rB = document.querySelector('.tb[data-k=KeyR]'), mgB = document.querySelector('.tb[data-k=KeyG]');   // 건물 안에서는 단면 보기, 밖에서는 1인칭 전환
document.querySelectorAll('.tb').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); press(b === camB && !here?.in && !cam.cut ? 'KeyV' : b.dataset.k); if (b.dataset.k === 'Space' || b === rB) { keys[b.dataset.k] = true; b.setPointerCapture(e.pointerId); } }));
for (const n of ['pointerup', 'pointercancel']) for (const b of [spB, rB]) b.addEventListener(n, () => { keys[b.dataset.k] = false; });


// ---------------------------------------------------------------- 업데이트
const HNG = { q: null, c: null, run: 0 };   // 주민 차에 매달리기 (8p_hang.js)
let here = null, roomN = null, look = 0, updLife = null, updDots = null, updSound = null, toggleSound = null; const marks = [];   // updLife, marks(지도 표시): 8b_life.js 가 채운다
 const zoomLook = () => { look = look ? 0 : 1; cam.fpv = !!look; say(look ? '드래그로 둘러보기 · 다시 누르면 끝' : '망원경 끝'); };
function whereAmI() {
  if (inShip()) return { n: '🛸 우리 집 UFO', f: 0, in: 1, k: 'ufo' };
  if (cur >= 0) { const h = houses[cur], [x, z] = toL(h, P.pos.x, P.pos.z), H = h.p, y = P.pos.y - h.y, no = (myHome(h) ? '내 집 ' : h.no + '번지 '), f = clamp(Math.floor((y - H.base + .6) / H.SH), 0, H.st - 1), ins = (r, m = 0) => x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m; for (const r of h.rooms) if (r.f === f && ins([r.x0, r.x1, r.z0, r.z1])) return { n: no + (H.st > 1 && r.k !== 'hall' ? (f + 1) + '층 ' : '') + r.n, f, in: 1, k: r.k, pub: r.pub }; for (const [n, a, b, c, d, lv, inn] of h.zones) if ((lv ? y > H.Fy(1) - .5 : y < H.SH) && ins([a, b, c, d])) return { n: no + n, f: lv, in: inn, k: n }; return { n: no + (z < -4 ? '뒷마당' : '앞마당'), f: 0 }; }
  if (yardH) return { n: (myHome(yardH) ? '내 집 ' : yardH.no + '번지 ') + (toL(yardH, P.pos.x, P.pos.z)[1] < -4 ? '뒷마당' : '앞마당'), f: 0 };
  if (SH.cur) return { n: SH.cur.i + ' ' + SH.cur.n, f: 0, in: 1, k: 'shop' }; let b = null, bd = 1; for (const p of PLACES) { const d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z) / (p.r * 1.25); if (d < bd) { bd = d; b = p; } } const sh = P.pos.y < 40 && shopAt(P.pos.x, P.pos.z); if (sh && P.pos.y < sh.y + 6) return { n: sh.i + ' ' + sh.n + ' 앞', f: 0, pl: b }; if (b) return { n: b.i + ' ' + b.n, f: 0, pl: b }; if (P.swim || P.veh?.S.boat || P.veh?.ow) return { n: !waterY(P.pos.x, P.pos.z) ? '바다' : LAKE.q(P.pos.x, P.pos.z) < 1.04 ? '거울 호수' : '강', f: 0 }; return { n: roadGap(P.pos.x, P.pos.z) < 1 ? '섬 도로' : P.pos.y < 2.6 ? '바닷가' : ['숲', '솔숲', '야자 숲', '벚꽃 언덕', '단풍 숲'][(biome(P.pos.x, P.pos.z) || [])[6] || 0], f: 0 };
}
const dirv = V3(), tgt = V3(), wish = V3(), dayC = { top: new THREE.Color('#4fb4f0'), bot: new THREE.Color('#d9f3ff'), hs: new THREE.Color('#f4f8ff'), hg: new THREE.Color('#e6d6c0'), s: new THREE.Color('#fff1d2') }, nitC = { top: new THREE.Color('#141a45'), bot: new THREE.Color('#4a4f96'), hs: new THREE.Color('#7f8fe0'), hg: new THREE.Color('#5a5590'), s: new THREE.Color('#9fb2ff') };
// ---- 하루: 아침 6시쯤 해가 뜨고 저녁 7시쯤 진다. 해가 진 뒤에는 달빛이 그림자를 만든다
const duskC = { top: new THREE.Color('#9a5a94'), bot: new THREE.Color('#ff7a50'), hs: new THREE.Color('#ffc6ac'), hg: new THREE.Color('#dc957c'), s: new THREE.Color('#ff8446') }, SUNUP = 5.3, SUNDN = 19.3;
const bump = (a, b, c, h) => sm(a, b, h) * (1 - sm(b, c, h)), sunDisc = sky.material.uniforms.sd.value, shA = V3(); let clockTxt = '';
function aim(v, a, e) { return v.set(Math.cos(a) * Math.cos(e), Math.sin(e), (.25 + Math.sin(a) * .75) * Math.cos(e)).normalize(); }
function updTime(dt) {
  if (todGo !== null) { tod = Math.min(todGo, tod + dt * Math.max(1, (todGo - tod) * 1.8)); if (tod >= todGo) todGo = null; } else tod += dt / 60; if (todGo === null) tod %= 24; const h = tod % 24;
  night = h < 12 ? 1 - sm(4.8, 6.5, h) : sm(18.5, 20.2, h); dusk = h < 12 ? bump(4.7, 6.2, 8.2, h) : bump(16.6, 18.6, 20.4, h);
  // 빛의 방향: 그림자가 너무 길어지지 않게 높이는 24도 이상.  하늘의 해·달은 실제로 지평선까지 내려간다
  const day = h > SUNUP && h < SUNDN, u = day ? (h - SUNUP) / (SUNDN - SUNUP) : ((h - SUNDN + 24) % 24) / (24 - SUNDN + SUNUP), a = u * Math.PI, k = Math.sin(a); aim(sunZ, a, .42 + k * .55); aim(sunDisc, a, -.08 + k * 1.05); SUN.copy(sunZ).multiplyScalar(28); sunX.set(0, 1, 0).cross(sunZ).normalize(); sunY.copy(sunZ).cross(sunX);
  const fade = Math.min(sm(0, day ? .12 : .1, u), 1 - sm(day ? .88 : .9, 1, u)); sun.intensity = (day ? 1.75 : .5) * fade; sun.color.copy(day ? dayC.s : nitC.s); if (day) sun.color.lerp(duskC.s, dusk);
  const m = Math.floor(h * 6) / 6, H = Math.floor(m + .001), t = (H < 5 || H > 19 ? '🌙' : dusk > .35 ? '🌇' : '☀️') + ' ' + (H < 12 ? '오전' : '오후') + ' ' + (H % 12 || 12) + ':' + String(Math.round((m - H) * 60) % 60).padStart(2, '0'); if (t !== clockTxt) $('time').textContent = clockTxt = t;
}
// 출입구에 닿았는데 실내가 덜 됐으면 마저 다 짓고 들어간다 (차는 차고 문이 열릴 틈이 있게 조금 일찍)
const nearHouse = (h, m) => { const [x, z] = toL(h, P.pos.x, P.pos.z), b = h.block; return x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m; };
let swapT = 0, clock = 0, blink = 2, lastPl = null; const seen = new Set();
function step(dt) {
  if (FX.stop > 0) { FX.stop -= dt; dt *= .1; }   // 세게 부딪히면 아주 잠깐 멈칫한다
  clock += dt; for (const a of anims) a(dt); for (const w of worldAnims) if (w.far || Math.hypot(w.x - P.pos.x, w.z - P.pos.z) < 160) for (const f of w.fns) f(dt);
  const car_ = P.veh || P.kart; stream(P.pos, camera.position, touch ? 5 : 7, car_ ? Math.abs(P.speed) < 1 : !P.sit?.bus && !HNG.c); updTerrain(P.pos.x, P.pos.z); updProps(P.pos.x, P.pos.z);
  // --- 부지에 들어온 집의 실내를 켠다: 불투명 창이 서서히 투명해진다
  { const h = P.pos.y - TY(P.pos.x, P.pos.z) > 25 ? null : lotAt(P.pos.x, P.pos.z, cur >= 0 ? 1.5 : .5), near_ = h && !h.full && !h.bad && nearHouse(h, car_ ? 4 : 1.6) && ensure(h.i), want = h && h.full ? h.i : -1; yardH = h && h.root && !h.full ? h : null; if (want !== cur) { if (cur < 0) { moveIn(want); swapT = 1; } else { swapT = Math.min(1, swapT + dt * 5); if (swapT >= 1) moveIn(want); } } else swapT = Math.max(0, swapT - dt * 2.5); fadeMat.opacity = swapT; if (cur >= 0) houses[cur].fade.visible = swapT > 0; }
  CS = nearSpaces(P.pos, Math.max(10, cam.zoom + 2)); gather(P.pos); const near = [QS, QC];
  
  // --- 낮/밤
  updTime(dt); const A_ = night, D_ = dusk, U = sky.material.uniforms, mixC = (o, k) => o.lerpColors(dayC[k], duskC[k], D_).lerp(nitC[k], A_); mixC(U.top.value, 'top'); mixC(U.bot.value, 'bot'); U.night.value = A_; U.dusk.value = D_; mixC(hemi.color, 'hs'); mixC(hemi.groundColor, 'hg'); hemi.intensity = lerp(2.05, .95, A_); paneMat.color.set('#86bfda').lerp(_c.set('#ffd98a'), A_); fadeMat.color.copy(paneMat.color); bulbOn.color.set('#d8d4c0').lerp(_c.set('#fff6c8'), A_); poolMat.opacity = A_ * .3; LU.lmC.value.set('#ffd487').multiplyScalar(A_ * 3.2); lmNear(dt); HAZE.value.copy(U.bot.value); glassMat.color.set('#bfeaff').lerp(_c.set('#3a4a8c'), A_); cloudMat.color.set('#ffffff').lerp(_c.set('#ff9c80'), D_).lerp(_c.set('#6a70b0'), A_); clouds.rotation.y += dt * .0015;
  seaMat.color.set('#ffffff').lerp(_c.set('#ffb296'), D_ * .85).lerp(_c.set('#6a72b8'), A_); deepMat.color.set('#46abd6').lerp(_c.set('#24407f'), A_); waterMat.color.set('#74d4e2').lerp(_c.set('#f0a08c'), D_ * .35).lerp(_c.set('#3a5a9c'), A_);
  for (const k in lamps) { const l = lamps[k], on = k === 'porch' ? A_ > .5 : l.on; LU.lampC.value[l.L.i].set('#ffdf9e').multiplyScalar(on ? lerp(.8, 1.9, A_) : 0); l.bulb.color.set(on ? '#fff6c8' : '#a9a494'); }
  updShops(dt, A_);
  // --- 이동
  let ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stick.x, iz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.y; if (keys.ArrowLeft) cam.yaw += dt * 2; if (keys.ArrowRight) cam.yaw -= dt * 2; if (BG.ko || P.kart && !P.veh && (rolled(K) || P.off)) ix = iz = 0; const il = Math.hypot(ix, iz), mv = il > .12, run = keys.ShiftLeft || keys.ShiftRight || (touch && il > .95); const rn = run && !BG.tired; if (mv) { ix /= Math.max(1, il); iz /= Math.max(1, il); if (P.sit && !P.sit.follow) stand(); }
  const kT = P.kart && !P.veh ? trac(KS, P.rv || 1, P.dip || !P.ground, mv, dt) : null, top = P.kart && (P.dip || K.hp === 0) ? 0 : P.kart ? (P.boost > clock ? 20 : KTOP) * FAST * (BG.tired ? .7 : 1) * (kT ? kT.m : 1) : (P.swim ? ME.read.seabook ? 4.6 : BG.tired ? 2 : 3.4 : rn ? BG.fast > clock ? 7.6 : 6 : 2.9) * (1 + .06 * upL('leg')); updMe(dt, rn); const kt = P.kart && !P.veh, kf = kt && cam.fpv && !P.dip, back = kf && iz > .35; if (!kt) P.rv = 1; const flip = kt && P.rv < 0 !== back; if (flip && P.speed < .5) P.rv = back ? -1 : 1;   // rv: 카트 전진 1, 후진 -1 (1인칭에서만)
  P.speed = lerp(P.speed, mv && !P.sit && !flip ? top * Math.min(1, il) * (back ? .35 : 1) : 0, 1 - Math.exp(-dt * (flip || kT?.m === 0 ? 4 : P.kart ? 2 : 12))); if (P.off && kt) P.speed = Math.max(0, P.speed - 5 * dt); let ks = 0; const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw);
  if (kf) {   // 카트 1인칭: 좌우는 핸들, 앞뒤는 가속과 후진. 시선은 차를 따라 돈다
    ks = Math.abs(ix) > .12 ? ix : 0; const dy = -ks * Math.min(P.speed / 3, 1.7) * P.rv * dt; P.yaw += dy; cam.yaw += dy; const q = ((P.yaw + Math.PI - cam.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; if (!ptr.size && P.speed > 1) cam.yaw += q * (1 - Math.exp(-dt * 2.5));
  } else if (mv && !P.sit && !P.veh) { const wx = ix * c + iz * s, wz = -ix * s + iz * c, want = P.kart && P.dip ? P.yaw : Math.atan2(wx, wz); let d = (want - P.yaw + Math.PI) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; ks = clamp((Math.PI - d) * 1.6, -1, 1); P.yaw += (d - Math.PI) * (1 - Math.exp(-dt * (P.kart ? 4.5 : 12))); if (!P.kart) wish.set(wx, 0, wz).normalize(); if (P.kart) { let q = ((P.yaw + Math.PI - cam.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; if (!ptr.size && iz < .3) cam.yaw += q * (1 - Math.exp(-dt * 1.4)); } }
  P.st = lerp(P.st || 0, kt ? ks : 0, 1 - Math.exp(-dt * 8)); if (P.kart) wish.set(Math.sin(P.yaw) * P.rv, 0, Math.cos(P.yaw) * P.rv); if (cam.fpv && !P.sit && !P.kart) P.yaw = cam.yaw + Math.PI;
  if (HNG.run) hangRun(dt, mv);
  if (P.sit?.follow) { P.sit.follow(P.pos, dt); if (P.sit?.rig) rigPos(P.sit.rig); P.vis = P.pos.y; if (P.pos.face !== undefined) { P.yaw = P.pos.face; P.pos.face = undefined; } if (P.pos.over) { P.pos.over = false; stand(); } }
  if (P.veh) driveVeh(dt, il > .12 ? ix : 0, il > .12 ? stick.x || stick.y ? stickGo(P.veh.S, ix, iz) : iz : 0);
  else if (!P.sit) {
    if (!P.kart) P.k = null; const R = P.kart ? .7 : P.r, n = Math.max(1, Math.ceil((P.speed + (P.k ? Math.hypot(P.k.x, P.k.z) : 0)) * dt / .1)); for (let i = 0; i < n; i++) { const ox = P.pos.x, oz = P.pos.z, g0 = ground(ox, oz); P.pos.x += wish.x * P.speed * dt / n; P.pos.z += wish.z * P.speed * dt / n; if (kT) { P.pos.x += kT.sx * dt / n; P.pos.z += kT.sz * dt / n; } if (P.k) { P.pos.x += P.k.x * dt / n; P.pos.z += P.k.z * dt / n; } const ht = pushOut(P.pos, R, P.pos.y, P.pos.y + P.H, P.ground ? .42 : .12); if (P.kart && ht?.sp) crash(meBody(), bodyOf(ht.sp), ht, P.pos.x - ht.x * R, P.pos.z - ht.z * R); if (P.kart && ht && P.speed > 4 && !(ht.sp && bodyOf(ht.sp))) { const c = ht.x * wish.x + ht.z * wish.z; if (c < -.5) { bumpX(K, KS, ht, P.pos.x - ht.x * R, P.pos.z - ht.z * R, -c * P.speed); P.speed *= 1 + c * .8; } } const g1 = ground(P.pos.x, P.pos.z), dd = Math.hypot(P.pos.x - ox, P.pos.z - oz); if ((P.pos.y - g0 < .3 && g1 - g0 > dd * 1.15 + .002) || g1 > P.pos.y + .6 || Math.hypot(P.pos.x, P.pos.z) > 1230) { P.pos.x = ox; P.pos.z = oz; P.speed *= .9; } if (P.ground) { const f = floorAt(P.pos, P.r * .6, P.pos.y + .43); const up = (f - P.pos.y) / (dt / n), go = P.kart && P.lift > 1.2 && f < P.pos.y - .1; if (go) { P.ground = false; P.vy = P.jpv > clock ? Math.max(P.lift, 5.4) : P.lift; P.lift = 0; P.fly = { x: P.pos.x, z: P.pos.z, t: clock }; noise(.25, 500, .16); } else if (f >= P.pos.y || P.pos.y - f < .45) { P.pos.y = f; P.lift = floorCol?.jump ? Math.max(0, up) : 0; } else P.ground = false; } }
    if (P.kart && !P.dip) { const e = smash(KS, P.pos.x, P.pos.y, P.pos.z, P.yaw, wish.x * P.speed, wish.z * P.speed, dt); if (e) { P.speed *= 1 - Math.min(.15, e * .05); if (opt.shake) FX.a = Math.max(FX.a, .16); } skid(K, P.pos.x, P.pos.y, P.pos.z, P.yaw, KS, P.ground && !K.tp && (P.off && P.speed > 5 || P.k && Math.hypot(P.k.x, P.k.z) > 1.6)); }
    if (P.k) { P.yaw += P.k.w * dt; cam.yaw += P.k.w * dt; drag(P, dt); }
    if (P.ground && floorAt(P.pos, P.r * .6, P.pos.y + .1) > -99 && floorCol?.bounce) { P.vy = 9.6; P.ground = false; beep(220, .3, 'sine', .15, 0, 700); }
    if (!P.ground) { P.vy -= 13 * dt; let y = P.pos.y + P.vy * dt; if (P.vy > 0) for (const { s, cs } of QS) { const [x, z] = toL(s, P.pos.x, P.pos.z); for (const q of cs) if (q.on && q.y0 + s.y >= P.pos.y + P.H - .05 && q.y0 + s.y < y + P.H && x > q.x0 - .2 && x < q.x1 + .2 && z > q.z0 - .2 && z < q.z1 + .2) { P.vy = 0; y = P.pos.y; } } const f = floorAt(P.pos, P.r * .6, Math.max(P.pos.y, y) + .13); if (y <= f) { y = f; if (P.kart && P.vy < -5) { K.slam = P.vy; if (!P.fly && P.vy < -8) { boom(-P.vy / 19, P.pos.x, f + .3, P.pos.z, true, paintOf(K)); hurt(K, KS, -P.vy * .7); } } if (floorCol?.bounce) { P.vy = 9.6; beep(220, .3, 'sine', .15, 0, 700); } else { if (!P.kart) fallMe(-P.vy, waterY(P.pos.x, P.pos.z) > f + .3); P.ground = true; P.vy = 0; noise(.08, 400, .15); } if (P.fly) landed(P); } P.pos.y = y; }
  }
  if (P.off) offStep();
  { const w = waterY(P.pos.x, P.pos.z), was = P.swim; P.swim = !P.sit && !P.veh && P.ground && P.pos.y < w - .55 && TY(P.pos.x, P.pos.z) < w - .6; if (P.swim && !was) { noise(.4, 900, .2); if (P.kart && !P.dip) { P.dip = .001; P.dipT = 0; say('카트가 물에 빠졌어요!'); msgT = 2.4; } }
    // 물에 빠진 카트: 몰 수 없고 천천히 가라앉는다. 로봇이 잠길 때쯤 저절로 내린다
    if (P.dip && P.kart && !P.veh) { P.dipT += dt; P.dip = Math.min(P.dip + (.1 + Math.min(.4, P.dipT * .12)) * dt, Math.max(.001, P.pos.y - TY(P.pos.x, P.pos.z))); if (Math.random() < dt * 5) beep(180 + Math.random() * 160, .1, 'sine', .05, 0, 440 + Math.random() * 200); if (P.dip > .62 || P.dipT > 4.5) leaveKart(); } }
  P.vis = P.veh ? (P.veh.S.air || P.veh.S.boat ? P.pos.y : lerp(P.vis, P.pos.y, 1 - Math.exp(-dt * 26))) : P.ground && !P.kart ? lerp(P.vis, P.pos.y, 1 - Math.exp(-dt * 16)) : P.kart ? lerp(P.vis, P.pos.y - (P.dip || 0), 1 - Math.exp(-dt * 22)) : P.pos.y;
  // --- 공
  for (const b of balls) {
    const far = Math.hypot(b.p.x - P.pos.x, b.p.z - P.pos.z); if (far > 60) continue; gather(b.p, 1.5); const dx = b.p.x - P.pos.x, dz = b.p.z - P.pos.z, d = Math.hypot(dx, dz), rr = (P.kart ? .8 : P.r) + b.r; if (d < rr && b.p.y > P.pos.y - .1 && b.p.y < P.pos.y + 1) { const k = Math.max(1.5, P.speed * 1.5) / (d || 1); b.v.set(dx * k, 1.2 + P.speed * .25, dz * k); beep(170, .08, 'sine', .12, 0, 90); b.p.x = P.pos.x + dx / (d || 1) * (rr + .01); b.p.z = P.pos.z + dz / (d || 1) * (rr + .01); }
    const n = Math.max(1, Math.ceil(b.v.length() * dt / .08)), h = dt / n; for (let i = 0; i < n; i++) { b.v.y -= 9.8 * h; b.p.x += b.v.x * h; b.p.z += b.v.z * h; const nn = pushOut(b.p, b.r, b.p.y - b.r, b.p.y + b.r, .06); if (nn) { const q = b.v.x * nn.x + b.v.z * nn.z; if (q < 0) { b.v.x -= 1.6 * q * nn.x; b.v.z -= 1.6 * q * nn.z; } } const f = floorAt(b.p, 0, b.p.y - b.r + .15) + b.r; b.p.y += b.v.y * h; if (b.p.y < f) { b.p.y = f; b.v.y = b.v.y < -.8 ? -b.v.y * .6 : 0; } }
    const k = Math.exp(-dt * 1.1); if (b.v.y === 0) { b.v.x *= k; b.v.z *= k; } const hs = Math.hypot(b.v.x, b.v.z); if (hs > .02) b.g.rotateOnWorldAxis(dirv.set(b.v.z / hs, 0, -b.v.x / hs), hs * dt / b.r); else b.v.x = b.v.z = 0;
  } [QS, QC] = near;
  // --- 로봇 자세
  const drv = P.kart && !P.veh?.S.stand, sitPose = drv || (P.sit && !P.sit.stand), sw = P.swim && !P.kart; P.walk += P.speed * dt * 3.6; const A = P.ground && !P.sit && !P.kart ? Math.min(1, P.speed / 2.5) : 0, w = Math.sin(P.walk) * .75 * A; P.reach = Math.max(0, P.reach - dt * 2.5); const rc = Math.sin(P.reach * Math.PI), fly = !P.ground && !P.sit && !P.kart, by = sw ? Math.sin(clock * 2.6) * .05 + .02 : 0;
  bot.position.set(P.pos.x, P.vis + (P.kart ? .2 : 0) + Math.abs(Math.cos(P.walk)) * .035 * A - (P.sit && !P.sit.stand ? .34 : 0) + by, P.pos.z); bot.rotation.y = P.yaw; legL.rotation.x = sitPose ? -1.5 : fly ? -.5 : w; legR.rotation.x = sitPose ? -1.5 : fly ? .4 : -w; armL.rotation.x = drv ? -1.2 : fly ? -2.4 : sw ? -1.3 - w * .4 : -w; armR.rotation.x = (drv ? -1.2 : fly ? -2.4 : sw ? -1.3 + w * .4 : w) - rc * 1.6; armL.rotation.z = sw ? -.9 : -.06; armR.rotation.z = sw ? .9 : .06; ring.visible = sw; armL.scale.y = armR.scale.y = legL.scale.y = legR.scale.y = 1; legL.rotation.z = legR.rotation.z = head.rotation.y = 0;
  head.rotation.z = Math.sin(P.walk) * .05 * A; head.position.y = .9 + Math.sin(clock * 2.2) * .008; blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3; const ey = blink < .12 ? .12 : 1; eyes.forEach(e => e.scale.y = ey); tip.material.color.set(Math.sin(clock * 4) > 0 ? '#ffd45e' : '#ff5a4a');
  head.visible = true; kartW.rotation.set(.6, 0, (P.st || 0) * .7); updVehs(dt); updLife?.(dt); if (updLife) { updHauls(dt); updFun(dt); } updKart(dt); if (updLife) headStep(dt); updSound?.(dt); if (P.veh) { const v = P.veh; v.g.updateMatrixWorld(); bot.position.set(0, ...v.S.seat).applyMatrix4(v.g.matrixWorld); bot.quaternion.copy(v.g.quaternion); if (v.S.air && !v.S.heli) bot.rotation.set(0, P.yaw, 0); if (v.top) { v.top.updateWorldMatrix(true, false); bot.position.set(...S_DIG).applyMatrix4(v.top.matrixWorld); bot.quaternion.setFromRotationMatrix(v.top.matrixWorld); } if (v.oars) rowPose(v, dt); else if (v.S.ride) { ridePose(v, dt); hangArm(); } else if (v.S.hold) holdPose(v, dt); } else if (P.kart) { if (P.ground) { floorAt(P.pos, P.r * .6, P.pos.y + .1); const [p, r] = P.dip ? [.24 * Math.min(1, P.dipT / 2.5), Math.sin(P.dipT * 1.6) * .06] : floorCol && !floorCol.arc ? [0, 0] : slopeAt(P.pos.x, P.pos.z, P.yaw, floorCol?.arc), k = 1 - Math.exp(-dt * (P.dip ? 2 : 12)); tilt.p = lerp(tilt.p, p, k); tilt.r = lerp(tilt.r, r, k); } else if (P.fly) { tilt.p = lerp(tilt.p, -Math.atan2(P.vy, P.speed + 4) * .8, 1 - Math.exp(-dt * 5)); tilt.r *= Math.exp(-dt * 4); } kartG.position.set(P.pos.x, P.vis + .04, P.pos.z); kartG.rotation.set(tilt.p, P.yaw, tilt.r, 'YXZ'); joltStep(K, KS, P.speed, dt, P.ground && !P.dip && !K.tp ? 1.05 : 0); joltPose(kartG, K.jl); kartTip(dt); bot.quaternion.copy(kartG.quaternion); bot.position.set(0, .16, 0).applyQuaternion(kartG.quaternion).add(kartG.position); bot.updateMatrixWorld(); kartG.updateMatrixWorld(); reach3(armL, _oh.set(-.17, 0, -.02).applyMatrix4(kartW.matrixWorld), .4); reach3(armR, _oh.set(.17, 0, -.02).applyMatrix4(kartW.matrixWorld), .4); } else if (P.sit?.rig) rigPose(P.sit.rig); else if (P.sit?.q) bot.quaternion.copy(P.sit.q); else { bot.rotation.set(0, P.yaw, 0); if (BG.ko && !P.sit && !P.swim) koPose(); } updDots?.(); updLeaves(dt); updSmoke(dt); updCrash(dt); updLap(dt); updLab(dt); updRocks(dt); if (updLife) steerW(dt);   // 앞바퀴는 탈것 자세가 다 정해진 뒤에: 먼저 하면 한 프레임 전 자리에 그려진다
  // --- 해: 그림자 지도의 칸(텍셀) 단위로만 중심을 옮겨 가장자리가 떨리지 않게
  { const m = sun.shadow.mapSize.x, tx = 50 / m, ty = 48 / m; const q = _l.copy(P.pos).sub(shA), T = sun.target.position; T.copy(shA).addScaledVector(sunX, Math.round(q.dot(sunX) / tx) * tx).addScaledVector(sunY, Math.round(q.dot(sunY) / ty) * ty); if (q.lengthSq() > 400) shA.copy(T).addScaledVector(sunZ, q.dot(sunZ)); T.addScaledVector(sunZ, q.dot(sunZ)); sun.position.copy(sun.target.position).addScaledVector(SUN, 1.7); }
  // --- 카메라
  here = whereAmI(); if (here.n !== roomN) $('room').textContent = roomN = here.n; if (here.pl && here.pl !== lastPl) { lastPl = here.pl; if (!seen.has(here.pl.id)) { seen.add(here.pl.id); if (clock > 1) { say(here.pl.i + ' ' + here.pl.n + ' · ' + here.pl.d); msgT = 3.2; } } } const indoor = !!here.in, H = cur >= 0 ? houses[cur] : null; if (cam.cut && !H && !SH.cur) cam.cut = false;
  const solo = indoor && here.k !== 'hall' && swapT <= 0, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), zk = 1 - .22 * wideK, zm = zk * (P.veh ? Math.max(cam.zoom, P.veh.S.zoom) : P.kart ? Math.max(cam.zoom, 6.6) : P.sit?.follow ? Math.max(cam.zoom, P.sit.zoom || (P.sit.stand ? 9 : 6)) : cam.zoom); tgt.set(P.pos.x, P.vis + by + (P.veh ? P.veh.S.eye : P.sit ? P.sit.eye || .75 : 1.12) + (cam.fpv || cam.cut ? 0 : clamp(1.9 - cam.d, 0, 1) * .42), P.pos.z); dirv.set(Math.sin(cam.yaw) * cp, sp, Math.cos(cam.yaw) * cp);
  if (H) { const fl = clamp(Math.floor((P.pos.y - H.y - H.p.base + .6) / H.p.SH), 0, H.p.st - 1); H.G.roof.visible = !cam.cut; floorsOf(H, (k, s, f) => { s.visible = !cam.cut || k <= fl; f.visible = k === fl || (k < fl ? !solo : !cam.cut && (!solo || (here.pub && k === fl + 1))); }); }
  if (cpit) cpit.visible = false; if (camB.textContent !== (indoor || cam.cut ? '단면' : '시점')) camB.textContent = indoor || cam.cut ? '단면' : '시점'; if (touch) { const h = !!P.veh?.S.heli; if (h) { const m = magName(P.veh); if (mgB.textContent !== m) mgB.textContent = m; } if (h !== (mgB.style.display === 'block')) { mgB.style.display = h ? 'block' : 'none'; rB.textContent = h ? '하강' : '탈것'; } const t = spcName(); if (spB.textContent !== t) { spB.textContent = t; spB.style.fontSize = t.length > 3 ? '11px' : ''; } }
  if (cam.fpv && (P.veh?.S.shut || P.veh?.S.cbn)) { cabView(dt); bot.visible = false; } else if (cam.fpv && (P.veh?.S.hold || P.veh?.S.pax || P.veh?.S.hv)) holdView(); else if (cam.fpv && P.kart && !P.veh) { camera.position.set(0, 1.31, -.07).applyMatrix4(kartG.matrixWorld); camera.quaternion.copy(kartG.quaternion).multiply(_oq.setFromEuler(_ce.set(-cam.pitch, cam.yaw - P.yaw, 0))); bot.visible = true; head.visible = false; }   // 몸과 핸들 잡은 손이 보인다
  else if (cam.fpv && P.sit?.rig) { camera.position.set(0, .82, .02).applyMatrix4(_rg); camera.lookAt(_l.copy(camera.position).sub(dirv)); bot.visible = true; head.visible = false; }
  else if (cam.fpv) { camera.position.copy(tgt); if (look) camera.position.y += .5; camera.lookAt(_l.copy(camera.position).sub(dirv)); bot.visible = false; }
  else if (cam.cut) { bot.visible = true; const p = Math.max(.95, cam.pitch), q = Math.max(9, cam.zoom * 2.4) * zk; camera.position.set(tgt.x + Math.sin(cam.yaw) * Math.cos(p) * q, tgt.y + Math.sin(p) * q, tgt.z + Math.cos(cam.yaw) * Math.cos(p) * q); camera.lookAt(tgt); }
  else { const want = rayHit(tgt, dirv, indoor ? Math.min(zm, 3.6 * zk) : zm, .14); cam.d = want < cam.d ? want : lerp(cam.d, want, 1 - Math.exp(-dt * 5)); camera.position.copy(tgt).addScaledVector(dirv, cam.d); if (!indoor) { const g = Math.max(TY(camera.position.x, camera.position.z), waterY(camera.position.x, camera.position.z)) + .3; if (camera.position.y < g) camera.position.y = g; } camera.lookAt(tgt); bot.visible = cam.d > .85; }
  { const n = cam.fpv || indoor || cam.d < 2.5 ? .09 : .3; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } }
  shakeCam(dt); if (P.sit?.bus || P.veh?.S.shut) bot.visible = false;
  const fv = look ? 16 : (P.kart ? 60 + P.speed * .7 : 60) - (cam.fpv ? 0 : 8 * wideK) + RUSH.k * 7; if (Math.abs(camera.fov - fv) > .1) { camera.fov = lerp(camera.fov, fv, look ? 1 : 1 - Math.exp(-dt * 5)); camera.updateProjectionMatrix(); } if (look && P.speed > .5) zoomLook(); scopeG.visible = !look; updFar(dt); updRush(dt);
  // --- 상호작용 대상
  target = null; let bs = 9; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), all = worldItems.concat(items); if (!P.sit && !P.kart && swapT <= .3) for (const it of all) { const dx = it.pos.x - P.pos.x, dz = it.pos.z - P.pos.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue; const dy = it.pos.y - P.pos.y - .8, h = Math.hypot(dx, dz); if (h > it.r || Math.abs(dy) > (it.tall || 1)) continue; const f = h > .01 ? (dx * fx + dz * fz) / h : 1; if (f < -.1 && h > .5) continue; const sc = h * (1.7 - f) * (it.pri || 1); if (sc >= bs) continue; const o = V3(P.pos.x, P.pos.y + .9, P.pos.z), v = it.pos.clone().sub(o), l = v.length(); if (rayHit(o, v.divideScalar(l || 1), l, 0, it.own) < l - .1) continue; bs = sc; target = it; }
  drvTip(); const pr = $('prompt'); camera.updateMatrixWorld(); sky.position.copy(camera.position); if (P.sit && !P.sit.hang || target) { const v = (P.sit ? V3(P.pos.x, P.vis + (P.sit.eye || 1.3), P.pos.z) : target.pos.clone()).project(camera), x = clamp((v.x * .5 + .5) * innerWidth, 90, innerWidth - 90), y = clamp((-v.y * .5 + .5) * innerHeight, 70, innerHeight - 60), fx = P.sit && cam.fpv, t = P.sit ? P.sit.label?.() ?? (P.sit.follow ? '내리기' : '일어나기') : target.label(); if (pr.dataset.t !== t) { pr.dataset.t = t; pr.innerHTML = '<b>E</b>' + t; } pr.style.display = fx || v.z < 1 ? 'block' : 'none'; pr.style.transform = fx ? `translate(${innerWidth / 2}px,${innerHeight * .86}px) translate(-50%,-50%)` : `translate(${x}px,${y}px) translate(-50%,-50%)`; } else if (!(hangTip(pr) || (P.veh?.arm ? mechTip(pr) : P.veh?.fk ? liftTip(pr) : P.veh?.H?.k === 'tow' && towTip(pr)))) pr.style.display = 'none';
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').style.opacity = 0;
}
// ---------------------------------------------------------------- 지도
const map = $('map'), mg = map.getContext('2d'); map.width = map.height = 380;
function drawMap() { const R = 190, k = 380 / R / 2 * 1; mg.save(); mg.fillStyle = '#46abd6'; mg.fillRect(0, 0, 380, 380); mg.imageSmoothingEnabled = true; const w = 380; mg.drawImage(mapC, P.pos.x + HALF - R, P.pos.z + HALF - R, R * 2, R * 2, 0, 0, w, w); mg.translate(190, 190); for (const h of houses) { const x = (h.x - P.pos.x) * k, z = (h.z - P.pos.z) * k; if (Math.abs(x) > 205 || Math.abs(z) > 205) continue; mg.save(); mg.translate(x, z); mg.rotate(-h.a); mg.scale(h.sx * k, k); mg.fillStyle = h.pal.siding; mg.strokeStyle = '#23283a'; mg.lineWidth = 1.4; mg.fillRect(h.p.xL, h.p.ZB, h.p.gx1 - h.p.xL, h.p.d); mg.strokeRect(h.p.xL, h.p.ZB, h.p.gx1 - h.p.xL, h.p.d); mg.restore(); }
  mg.font = '20px sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; for (const q of shops) { const x = (q.x - P.pos.x) * k, z = (q.z - P.pos.z) * k; if (Math.max(Math.abs(x), Math.abs(z)) > 200) continue; mg.save(); mg.translate(x, z); mg.rotate(-q.a); mg.fillStyle = '#ff8a4c'; mg.strokeStyle = '#23283a'; mg.lineWidth = 1.4; mg.fillRect(-q.w / 2 * k, -q.d * k, q.w * k, q.d * k); mg.strokeRect(-q.w / 2 * k, -q.d * k, q.w * k, q.d * k); mg.restore(); mg.fillText(q.i, ...[0, 1].map(j => [x, z][j] - [q.s, q.c][j] * q.d / 2 * k)); }
  const fl = navMap(mg, p => [(p.x - P.pos.x) * k, (p.z - P.pos.z) * k], 6); mg.font = '26px sans-serif'; for (const p of PLACES) { let x = (p.x - P.pos.x) * k, z = (p.z - P.pos.z) * k; const m = Math.max(Math.abs(x), Math.abs(z)); if (m > 170) { if (m > 560) continue; x *= 170 / m; z *= 170 / m; } mg.fillText(p.i, x, z); } for (const v of vehs) if ((v.out || v.S.ride || v.S.work || v.S === VS.truck && !v.away) && v !== P.veh) { const x = (v.pos.x - P.pos.x) * k, z = (v.pos.z - P.pos.z) * k; if (Math.max(Math.abs(x), Math.abs(z)) < 190) mg.fillText(v.S.i, x, z); } mg.font = '20px sans-serif'; for (const m of marks) { const x = (m.x - P.pos.x) * k, z = (m.z - P.pos.z) * k; if (m.on !== false && Math.max(Math.abs(x), Math.abs(z)) < 190) mg.fillText(m.i, x, z); } if (fl) { const q = Math.max(1, Math.abs(fl[0]) / 168, Math.abs(fl[1]) / 168); mg.font = '28px sans-serif'; mg.fillText('🏁', fl[0] / q, fl[1] / q); } mg.rotate(-P.yaw); mg.fillStyle = '#ff5a1c'; mg.strokeStyle = '#fff'; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(0, 16); mg.lineTo(11, -11); mg.lineTo(-11, -11); mg.closePath(); mg.fill(); mg.stroke(); mg.restore(); }
const big = $('big'), bc = big.querySelector('canvas'); function bigMap(on = big.style.display !== 'flex') { big.style.display = on ? 'flex' : 'none'; if (on) { bc.width = bc.height = 1400; drawPlan(bc, { x: P.pos.x, z: P.pos.z, yaw: P.yaw }); ptMap(bc); const g = bc.getContext('2d'), s = 1400 / 2048; g.save(); g.resetTransform(); g.font = '19px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const m of marks) if (m.on !== false) g.fillText(m.i, (m.x + HALF) * s, (m.z + HALF) * s); homeTag(g, s); const fl = navMap(g, p => [(p.x + HALF) * s, (p.z + HALF) * s], 5); if (fl) { g.font = '30px sans-serif'; g.fillText('🏁', ...fl); } g.restore(); big.querySelector('p').textContent = jobBusy() ? '임무 중에는 빠른 이동을 할 수 없어요 · 누른 곳까지 길을 안내합니다 · 바깥을 누르면 닫기' : '가 본 곳을 누르면 바로 이동 · 🔒 흐린 곳은 길을 안내해요 · 바깥을 누르면 닫기'; } }
map.addEventListener('pointerdown', e => { e.preventDefault(); bigMap(true); });
function go(x, z, yaw = 0, y = ground(x, z)) { if (P.veh) park(P.veh); if (P.sit) { P.sit.stop?.(); P.sit = null; } P.pos.set(x, y + .02, z); P.vis = y; P.vy = 0; P.ground = true; P.speed = 0; P.yaw = yaw; cam.yaw = yaw + Math.PI; cam.pitch = .2; cam.d = 1; look = 0; cam.fpv = false; P.dip = 0; px0 = tx0 = 1e9; }
function visit(i) { const h = houses[i], [x, z] = toW(h, h.p.dx, 11); P.kart = false; go(x, z, h.a + Math.PI); ensure(i); say(myHome(h) ? '🏡 내 집' : h.no + '번지 · ' + h.p.st + '층집'); }
function visitShop(q) { P.kart = false; const [x, z] = toW(q, q.dx || 0, Math.min(q.f - .5, 4.5)); go(x, z, q.a + Math.PI); say(q.i + ' ' + q.n); }
function travel(id) { const p = PLACES.find(q => q.id === id), f = { port: [40, 503], light: [815, 652], flower: [745, 122], park: [500, -455], maze: [225, -402], mush: [-20, -478], peak: [MT.x, MT.z], fall: [-276, -291], lake: [-122, -48], beach: [-880, 195], farm: [-440, 375], pirate: [-300, 812], obs: [-746, -697], spa: [-744, -560], site: [505, 268], race: [306, 398], lab: [LAB.x, LAB.z + 20], suburb: [262, -100], heli: [-138, 484], yard: [520, 464], bowl: [-406, 580], can: [296, -460], wind: [-600, 124], sea: [75, 775] }[id]; const [ax, az] = { lake: [-129, -58], fall: [-262, -262], wind: [-662, 122], sea: [85.4, 841] }[id] || [p.x, p.z]; P.kart = false; P.fly = null; go(ax, az, Math.atan2(f[0] - ax, f[1] - az), id === 'sea' ? 3.6 : undefined); if (id === 'fall') cam.pitch = .06; lastPl = null; seen.delete(id); }
big.addEventListener('click', e => { if (e.target !== bc) return bigMap(false); const b = bc.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2048 - HALF, z = (e.clientY - b.top) / b.height * 2048 - HALF; if (homeTap(x, z, b.width / 2048)) return; const h = houses.find(h => Math.hypot(h.x - x, h.z - z) < 13), near = shops.filter(q => Math.hypot(q.x - x, q.z - z) < (h ? 13 : 28)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], p = [...PLACES].sort((a, c) => Math.hypot(((a.lx ?? a.x) - x) * .5, (a.lz ?? a.z) - z) - Math.hypot(((c.lx ?? c.x) - x) * .5, (c.lz ?? c.z) - z))[0]; const pl = Math.abs((p.lx ?? p.x) - x) < 150 && Math.abs((p.lz ?? p.z) - z) < 24; if (jobBusy()) { if (!pl && !near && !h) return; navPick(pl ? { n: p.n, x: p.x, z: p.z } : near ? shopPos(near) : housePos(h)); return bigMap(false); } if (!pl && !near && !h) return; ptGo(pl && p, near, h); bigMap(false); });
visit(0); moveIn(0); step(.001); render(); moveIn(-1); P.kart = false; $('msg').style.opacity = 0; clock = 0; seen.clear();   // 실내 재질을 로딩 중에 미리 준비
travel('port'); P.pos.set(40, 4.02, 474); drawMap(); meInit();
// ---------------------------------------------------------------- 설정 메뉴
function setMenu(on = $('set').style.display !== 'flex') { $('set').style.display = on ? 'flex' : 'none'; if (on) showOpt(); else canvas.focus(); }
function showOpt() {
  document.querySelectorAll('#set [data-o]').forEach(b => { const k = b.dataset.o, on = k === 'stat' ? ($('stat').style.display === 'block') === (b.dataset.v === '1') : opt[k] === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('set').querySelector('.cap').classList.toggle('dim', !!opt.eco);
}
$('set').addEventListener('click', e => {
  if (e.target === $('set')) { if (outTap(e, $('set'))) setMenu(false); return; } if (e.target.closest('.close')) return setMenu(false); const b = e.target.closest('[data-o]'); if (!b) return; b.blur(); const k = b.dataset.o, v = +b.dataset.v;
  if (k === 'stat') $('stat').style.display = v ? 'block' : 'none'; else { opt[k] = v; if (k === 'eco' || k === 'line') resize(); if (k === 'shadow') { setShadow(); updDots?.(); } if (k === 'snd') toggleSound?.(v); saveOpt(); } showOpt();
});
$('gear').addEventListener('click', () => setMenu());
// ---------------------------------------------------------------- 프레임 조절
let inT = 0; for (const n of ['pointerdown', 'pointerup', 'keydown', 'wheel']) addEventListener(n, () => { inT = performance.now(); }, { capture: true, passive: true });
const resting = t => t - inT > 3000 && !ptr.size && !stick.x && !stick.y && P.ground && P.speed < .05 && !P.sit?.follow && !P.veh?.S.air && todGo === null && clock > FX.busy && !Object.values(keys).some(Boolean);
const gaps = []; let period = 16.7, tick = 0, wantMs = 0;   // period: 화면 주사 간격(최근 간격의 하위 25%)
// 화면 주사율을 정수로 나눈 간격으로만 그려 움직임이 고르다 (120Hz → 60, 90Hz → 45)
function pace(t) {
  const g = t - tick; tick = t; if (g > 2 && g < 100) { gaps.push(g); if (gaps.length > 40) { period = gaps.sort((a, b) => a - b)[10]; gaps.length = 0; } }
  rest = resting(t); const caps = [TTL.on && 30, opt.cap, opt.eco && 30, opt.idle && rest && opt.idle].filter(Boolean), c = caps.length ? Math.min(...caps) : 0, w = c ? Math.max(1, Math.ceil(1000 / period / c - .3)) * period : 0;
  if (Math.abs(w - wantMs) > 3) { fN = -10; fT = 0; } wantMs = w; frameMs = Math.max(w, period); return t - last >= w - period * .5;
}
// 큰 지도나 설정 창이 떠 있으면 뒤의 3D는 마지막 장면을 그대로 둔다
const covered = () => !!BG.on || big.style.display === 'flex' || $('set').style.display === 'flex'; addEventListener('visibilitychange', () => { redraw = true; });
let fps = 60, last = performance.now(), fN = -90, fT = 0;
function loop(t) {
  requestAnimationFrame(loop); if (!pace(t)) return;
  const raw = t - last, dt = Math.min(.1, raw / 1000); last = t; fps = lerp(fps, 1000 / Math.max(1, raw), .06); if (frameNo % 12 === 0) { if (big.style.display !== 'flex') drawMap(); $('stat').textContent = `${fps.toFixed(0)} fps · 호출 ${stat.calls} · 삼각형 ${(stat.tris / 1000).toFixed(0)}k · 해상도 ${Math.round(quality * (opt.eco ? 75 : 100))}% · 지은 집 ${houses.filter(h => h.root).length}/${houses.length}`; }
  if (raw < 200 && ++fN > 0) { fT += raw; if (fN === 45) { if (fT / fN > Math.max(21, wantMs * 1.3) && quality > .55) { quality *= .85; resize(); } fN = -10; fT = 0; } }
  if (titleRest() && !redraw) return; if (BG.on) ; else if (dt > .055) { step(dt / 2); step(dt / 2); } else step(dt); titleStep(dt); if (covered() && !redraw) frameNo++; else render(); if (TTL.on && !TTL.ok && frameNo > 3 && updSound) titleReady(); } requestAnimationFrame(loop);
window.demo = { opt, get pace() { return { period, wantMs, fps, idle: resting(performance.now()) }; }, P, K, marks, vehs, shops, SH, visitShop, get CS() { return CS; }, pushOut, rayHit, floorAt, gather, cam, keys, get items() { return items; }, worldItems, spaces, houses, ensure, moveIn, visit, travel, go, stat, scene, trees, tiles, PLACES, RD, BRIDGES, TY, toW, toL, circ, waterY, ground, press, interact, drawPlan, get cur() { return cur; }, step, render, renderer, camera, get quality() { return quality; }, get target() { return target; }, get here() { return here?.n; }, setTime(h) { tod = h; todGo = null; }, get tod() { return tod; }, get audio() { return { AC, OUT, SN }; }, get night() { return night; } };
