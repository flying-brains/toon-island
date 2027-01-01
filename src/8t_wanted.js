// ================================================================ 현상수배와 긴급 알바
// 현상수배: 파출소 앞 포스터의 인상착의를 보고 찾아가 말을 걸면 차로 달아난다.  들이받아 세우면 절뚝이며 걸어서 달아나고, 다시 붙잡으면 포상금을 받는다.  놓치면 나중에 다른 곳에서 나타난다
// 임무 m = { k: 'wanted', wt: WTL의 번호, pl: 목격된 곳의 번호 }.  시간제한이 없고 알바 개수에도 들지 않는다.  차는 도둑 추격의 EV.crook을 함께 쓴다
// [이름, 죄목, 생김새(LOOK), 체형(BODY), 키, 차(CRK), 포상금, 인상착의, 들켰을 때, 달아나며, 차에서 내려, 잡혔을 때]
const WTL = [
  ['꿀꺽이', '통통마트 시식 코너를 혼자서 다 먹어 치움', ['#f08fa8', '#6b4f45', 'straw', '', 'scarfS', '#3f6fb5'], 20, 1, 'ckVan', 60000, ['분홍색 달걀 몸매', '밀짚모자', '파란 목도리'], '히익! 시식은 원래 공짜잖아요!', '만두 한 접시만 더 먹고 자수할게요!', '아이고… 배불러서 못 뛰겠다…', '잡혔네… 유치장 밥은 맛있나요?'],
  ['까치발', '온 동네 단추와 숟가락을 몰래 주워 감', ['#4a4f5e', '#fffdf5', 'beret', '#d8433b', 'bagS'], 13, 1, 'ckMini', 65000, ['키가 크고 홀쭉한 진회색 원통 몸', '빨간 베레모', '옆으로 멘 파란 가방'], '반짝이는 건 다 내 거… 아니, 사람 잘못 보셨어요!', '숟가락은 못 돌려줘요! 반짝인다고요!', '으으… 단추가 다 쏟아졌네…', '알았어요, 숟가락 이백 개 다 돌려줄게요'],
  ['미끄덩', '길바닥에 바나나 껍질을 줄 맞춰 깔아 놓음', ['#ffd23c', '#8a5a3a', 'top', '', 'tieS'], 18, .98, 'crook', 80000, ['노란색 깡통 몸', '까만 중절모', '빨간 넥타이'], '어이쿠, 들켰다! 미끄덩하고 사라져 볼까!', '바나나 껍질이나 밟으시지!', '이럴 수가… 내가 미끄러지다니…', '졌다! 바나나 하나 먹고 갈래요?'],
  ['쿵짝이', '한밤중에 주택가에서 색소폰을 여덟 시간 연주함', ['#7c5ac9', '#33364a', 'phone', '#ffd45e', 'skirt'], 2, 1.05, 'ckPick', 70000, ['옆으로 넓은 보라색 몸', '노란 헤드폰', '노란 치마'], '쳇, 또 앙코르 요청인 줄 알았네!', '제 연주는 멈출 수 없어요! 뿌우~!', '아야야… 박자가… 안 맞아…', '그럼 유치장에서 독주회를 열게요'],
  ['외상왕', '섬에 있는 모든 가게에 외상을 달고 다님', ['#5aa35c', '#23283a', 'bun', '#e9edf0', 'tie'], 14, 1.02, 'ckSuv', 90000, ['뚱뚱한 초록색 원통 몸', '흰 올림머리', '빨간 넥타이'], '돈은 내일! 꼭 내일 갚는다니까요!', '기름값도 외상으로 달아 놨지롱!', '헉헉… 숨도… 외상으로… 쉬면 안 되나…', '알았어요. 이번 벌금은… 외상 되나요?'],
  ['낙서꾼', '표지판마다 콧수염을 그려 넣음', ['#e8703a', '#4d86c4', 'beanie', '#5aa37c', 'apron'], 5, 1, 'crook', 85000, ['키다리 주황색 몸', '초록 털모자와 복면', '하얀 앞치마'], '앗! 예술을 이해 못 하는 사람이다!', '당신 차에도 콧수염을 그려 줄까요?', '내 붓… 내 붓 어디 갔지…', '좋아요. 대신 수배 전단에 콧수염은 그리게 해 줘요'],
];
const WTP = [...['port', 'light', 'flower', 'park', 'beach', 'farm', 'obs', 'spa', 'suburb', 'lake'].map(id => PLACES.find(p => p.id === id)).filter(Boolean).map(p => ({ n: p.n, x: p.x, z: p.z })), ...['school', 'mart', 'bank', 'clinic', 'gas'].map(k => shops.find(q => q.k === k)).filter(Boolean).map(q => ({ n: q.n, x: q.x, z: q.z }))].map(p => { let b = null, d = 1e9; for (const [l, , q] of LP) if (!l.e?.br) { const e = hyp(q, p); if (e < d) { d = e; b = q; } } return d < 30 ? p : d < 230 ? { n: p.n, x: b.x, z: b.z } : null; }).filter(Boolean);   // 찻길에서 먼 명소는 가장 가까운 길가로
// ph: '' 안 나타났다 / 'idle' 서 있다 / 'dash' 차로 뛰어간다 / 'run' 차로 달아난다 / 'limp' 걸어서 달아난다 / 'got' 붙잡혔다.  next 다음 목격 시각
const WT = { ph: '', t: 0, tk: 0, try: 0, i: -1, next: 0, pub: 0, L: null, g: [], img: [], hint: 0 };
const WN = (() => { addFolk({ look: 0 }); const n = folk.pop(); n.on = false; n.id = { met: false }; n.no = 0; n.name = ''; n.y = -999; n.item.pri = 1.5; n.item.r = 2.3; n.item.act = () => wtAct(); n.item.label = () => WT.ph === 'limp' ? `${jo(WTL[WT.i][0], '을', '를')} 붙잡기` : '낯선 주민과 이야기하기'; ACT.push(n); return n; })();
const wtJob = () => ME.jobs.find(m => m.k === 'wanted' && m.state === 'on'), wtBusy = () => !!WT.ph && WT.ph !== 'got';
const wtGeo = i => { if (!WT.g[i]) { const m0 = matSet; matSet = 'w'; WT.g[i] = lookGeo(WTL[i][2], WTL[i][3]); matSet = m0; } return WT.g[i]; };
function wtLook(i) { const n = WN, g = wtGeo(i), { J, top } = g.userData; WT.i = i; n.m.geometry = g; n.top = top; n.size = WTL[i][4]; n.m.scale.setScalar(n.size); for (let j = 1; j < 6; j++) { n.b[j].position.set(...J[j]); n.m.skeleton.boneInverses[j].makeTranslation(-J[j][0], -J[j][1], -J[j][2]); } }
// 포스터에 넣을 사진: 모형을 한 번 찍어 그림으로 남긴다
function wtShot(i) {
  if (WT.img[i]) return WT.img[i]; const W = 220, H = 260, g = wtGeo(i), sc = new THREE.Scene(), top = g.userData.top, cam_ = new THREE.PerspectiveCamera(24, W / H, .1, 20), t = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), px = new Uint8Array(W * H * 4), a0 = renderer.getRenderTarget(), n0 = renderer.shadowMap.needsUpdate, c0 = renderer.getClearColor(new THREE.Color()), o0 = renderer.getClearAlpha();
  const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); o.frustumCulled = false; o.rotation.y = -.35; sc.add(o, new THREE.HemisphereLight('#ffffff', '#c9b79a', 2.6)); const l = new THREE.DirectionalLight('#ffffff', 1.8); l.position.set(-2, 3, 4); sc.add(l); cam_.position.set(0, top * .62, 3.75 * Math.max(1, top / 1.45)); cam_.lookAt(0, top * .5, 0);
  renderer.setRenderTarget(t); renderer.setClearColor('#e8d5ac', 1); renderer.clear(); renderer.render(sc, cam_); renderer.readRenderTargetPixels(t, 0, 0, W, H, px); renderer.setRenderTarget(a0); renderer.setClearColor(c0, o0); renderer.shadowMap.needsUpdate = n0; t.dispose(); o.material.dispose();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), d = x.createImageData(W, H); for (let y = 0; y < H; y++) for (let u = 0; u < W; u++) { const s = ((H - 1 - y) * W + u) * 4, e = (y * W + u) * 4; for (let k = 0; k < 3; k++) { const v = px[s + k] / 255; d.data[e + k] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); } d.data[e + 3] = 255; } x.putImageData(d, 0, 0); return WT.img[i] = c;
}
const wtCur = () => { const m = wtJob(); return m ? m.wt : (ME.flag.wtn | 0) % WTL.length; }, wtOpen = () => !wtJob() && clock >= WT.pub;   // 지금 붙어 있는 사람
// ---------------------------------------------------------------- 포스터 게시판: 파출소 앞.  피켓처럼 문길과 차를 피해 빈자리를 고른다
const WTB = (() => {
  const q = shops.find(q => q.k === 'police'), keep = [QS, QC]; if (!q) return null; let o = null; const C = []; for (let z = .9; z < q.f - .8; z += .3) for (let u = 2.6; u < q.w / 2 + 2; u += .3) for (const v of [1, -1]) C.push([u + z * .8, q.dx + u * v, z]); C.sort((a, b) => a[0] - b[0]);
  for (const [, u, w] of C) { const [x, z] = toW(q, u, w), [X, Z] = toW(q, u, w + 1.2), y = q.y; if (worldItems.some(t => t.id !== '주민' && t.id !== '동물' && hyp(t.pos, { x, z }) < 2.5 && Math.abs(t.pos.y - y) < 4) || vehs.some(v => hyp(v.pos, { x, z }) < v.S.hl + 1) || BRK.some(b => hyp(b, { x, z }) < 1.8)) continue; gather(V3(x, y, z), 4); const a = clearAt(x, z, y, .95, 2.2, false), b = clearAt(X, Z, y, .45, 1.4, false); if (a && b && Math.abs(a.y - b.y) < .25) { o = { x, z, y: a.y, u, w }; break; } }
  [QS, QC] = keep; if (!o) { console.warn('수배 게시판 자리 없음'); return null; }
  let mt = null; const g = part(() => { for (const s of [-1, 1]) cb('#33506e', s * .78, 0, 0, .1, 2.2, .1); cb('#33506e', 0, 2.1, 0, 1.8, .1, .16); cb('#c98d5a', 0, .72, 0, 1.46, 1.38, .06); mt = board(1.3, 1.26, () => { }, 220); mesh(new THREE.PlaneGeometry(1.3, 1.26), mt, 0, 1.41, .036); }); g.traverse(m => { m.castShadow = false; }); g.position.set(o.u, o.y - q.y, o.w); q.nr.add(g);
  spaces.push({ sx: 1, x: o.x, y: o.y, z: o.z, c: q.c, s: q.s, R: 1.2, cols: [{ x0: -.84, y0: 0, z0: -.08, x1: .84, y1: 2.2, z1: .08, cam: false, on: true }] });
  worldItems.push({ pos: V3(o.x + q.s * .15, o.y + 1.2, o.z + q.c * .15), label: () => '현상수배 포스터 보기', act: () => openBag('wanted'), r: 2.1, id: '현상수배' }); marks.push({ i: '📜', x: o.x, z: o.z }); return { ...o, q, g, mt, key: '' };
})();
function wtDraw() {   // 붙은 사람이 바뀌면 다시 그린다
  const B = WTB; if (!B) return; const i = wtCur(), m = wtJob(), on = !!m || wtOpen(), key = on ? i + '' : '-'; if (B.key === key) return; B.key = key; const c = B.mt.map.image, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#c98d5a'; g.fillRect(0, 0, w, h);
  if (on) { const D = WTL[i], p = wtShot(i), x = w * .17, W = w * .66; g.fillStyle = '#fff3d6'; g.fillRect(x, h * .02, W, h * .96); g.fillStyle = '#b8291f'; g.font = `900 ${h * .13}px ${FONT}`; g.fillText('현상수배', w / 2, h * .105); const ph = h * .53, pw = ph * p.width / p.height; g.drawImage(p, w / 2 - pw / 2, h * .185, pw, ph); g.strokeStyle = '#23283a'; g.lineWidth = 3; g.strokeRect(w / 2 - pw / 2, h * .185, pw, ph); g.fillStyle = '#23283a'; g.font = `800 ${h * .095}px ${FONT}`; g.fillText(D[0], w / 2, h * .785); g.fillStyle = '#b8291f'; g.font = `800 ${h * .075}px ${FONT}`; g.fillText('포상금 ' + won(D[6]), w / 2, h * .895); }
  else { g.fillStyle = '#fff3d6'; g.fillRect(w * .1, h * .3, w * .8, h * .36); g.fillStyle = '#33506e'; g.font = `800 ${h * .1}px ${FONT}`; g.fillText('오늘도 평화로운 섬', w / 2, h * .48); } B.mt.map.needsUpdate = true;
}
VIEW.wanted = () => {
  const m = wtJob(), i = wtCur(), D = WTL[i]; if (!m && !wtOpen()) return ['📜 현상수배', '<p class="none">지금은 수배 중인 사람이 없어요 · 조금 뒤에 새 포스터가 붙어요</p>']; WT.url ??= []; WT.url[i] ??= wtShot(i).toDataURL();
  return ['📜 현상수배', `<div class="two"><img src="${WT.url[i]}" alt="${D[0]}의 사진" style="height:min(200px,46vh);border:3px solid #23283a;border-radius:9px;flex:none"><div class="det"><b>${D[0]}</b> · 포상금 <b>${won(D[6])}</b><p>${D[1]}</p><p>🔍 ${D[7].join('<br>🔍 ')}</p><small>${m ? wtText(m) : '시간제한은 없어요 · 가까이에 탈것을 세워 두고 말을 거세요. 달아나면 들이받아 세운 다음 내려서 붙잡으세요'}</small><div class="act" style="margin-top:8px">${m ? btn('wtgo', '안내', 'go') : btn('wttake', '잡으러 가기', 'go')}</div></div></div>`];
};
{ const base = jobClick; jobClick = j => { if (j === 'wttake') return wtTake(); if (j === 'wtgo') { const m = wtJob(); if (m) { JB.free = 0; navTo(m); } return closeBag(); } base(j); }; }
const wtText = m => { const D = WTL[m.wt]; return WT.ph === 'run' || WT.ph === 'dash' ? `${D[0]}의 차를 들이받아 세우기` : WT.ph === 'limp' ? `내려서 ${D[0]} 붙잡기` : clock < WT.next ? '새 목격 제보를 기다리는 중' : `${WTP[m.pl].n} 근처에서 ${D[0]} 찾기`; };
function wtPlace(m) {   // 200~900m 떨어진, 방금과 다른 곳
  const L = WTP.map((p, i) => [i, hyp(p, P.pos)]).filter(([i, d]) => i !== m.pl && d > 200), N = L.filter(q => q[1] < 900), a = pickOne(N.length ? N : L.sort((a, b) => a[1] - b[1]).slice(0, 3)); m.pl = a[0]; const p = WTP[m.pl]; Object.assign(m.steps[0], { x: p.x, y: TY(p.x, p.z), z: p.z, n: p.n }); WT.try = 0;
}
function wtTake() {
  if (!wtOpen()) return; const i = wtCur(), D = WTL[i], m = job('wanted', '📜', `현상수배 「${D[0]}」 잡기`, D[7].join(', '), D[6], null, [{ a: 'win', e: 'wanted', x: 0, y: 0, z: 0, n: '', go: '' }], { q: '섬 파출소', wt: i, pl: -1 }); m.id = 1 + Math.max(0, ...ME.jobs.map(o => o.id)); WT.next = 0; wtPlace(m); ME.jobs.push(m); navTo(m); note('job'); closeBag(); jsay(`📜 ${WTP[m.pl].n} 근처에서 ${jo(D[0], '을', '를')} 봤대요 · ${D[7].join(', ')}`, 5); beep(660, .12, 'triangle', .08, 0, 880); beep(880, .18, 'triangle', .08, .12, 1180); saveMe();
}
function wtGoal(m) {
  if (m.k !== 'wanted') return null; const t = wtText(m), c = WT.L ? WT.L.pos : EV.crook; if (WT.ph === 'run') return { x: c.x, y: c.y + 2.2, z: c.z, n: WTL[m.wt][0], t, in: 1 }; if (WT.ph === 'limp' || WT.ph === 'dash') return { x: WN.x, y: WN.y + .5, z: WN.z, n: WTL[m.wt][0], t, in: 1 };
  if (clock < WT.next && WTB) return { x: WTB.x, y: WTB.y + .5, z: WTB.z, n: '섬 파출소', t, in: 1, hid: 1 }; const p = WTP[m.pl]; return { x: p.x, y: TY(p.x, p.z), z: p.z, n: p.n, t, in: 1, hid: hyp(p, P.pos) < 90 };   // 가까이 가면 표시를 거두고 직접 찾게 한다
}
// ---------------------------------------------------------------- 나타나기: 길가에 세운 차 곁에 서 있다
function wtSpawn(m) {
  const c = EV.crook, p = WTP[m.pl], D = WTL[m.wt]; if (EVT.chase || c.on || c.loose) return false; const S = LCAR[D[5]], L = LP.filter(([l, , q]) => !l.conn && !l.e?.br && hyp(q, p) < 75 && hyp(q, P.pos) > 48), keep = [QS, QC]; let ok = null;
  for (let k = 0; k < 26 && !ok && L.length; k++) { const [l, i, q] = L.splice(rint(L.length), 1)[0], s = l.c[i]; if (s < 8 || l.L - s < 14 || hyp(q, P.pos) < 95 && inView(q)) continue; const a = samp(l, s, {}); for (const off of [3.1, 3.7, 4.4]) { const x = a.x - Math.cos(a.yaw) * off, z = a.z + Math.sin(a.yaw) * off; gather(V3(x, a.y, z), 5); let good = true; for (const u of [-.75, 0, .75]) { const X = x + Math.sin(a.yaw) * S.hl * u, Z = z + Math.cos(a.yaw) * S.hl * u, r = clearAt(X, Z, a.y, S.hw + .15, 1.5, false); if (!r || Math.abs(r.y - a.y) > .3 || roadGap(X, Z) < .2 && off < 3) { good = false; break; } } if (!good || vehs.some(v => !v.away && hyp(v.pos, { x, z }) < 5) || worldItems.some(t => t.id !== '주민' && t.id !== '동물' && Math.abs(t.pos.y - a.y) < 3 && hyp(t.pos, { x, z }) < 2.4)) continue; ok = { l, s, off, x, z }; break; } }
  [QS, QC] = keep; if (!ok) return false; wtLook(m.wt); crookAs(D[5]); evPut(c, [ok.l], ok.s, 0); Object.assign(c, { siren: false, halt: true, lat: -ok.off, latT: -ok.off, latV: 0, stopT: 0, path: null, tail: null }); poseCar(c, 0); const n = WN; { let q = null; gather(V3(c.x, c.y, c.z), S.hl + 4); for (const r of [.6, .9]) for (const f of [.1, .5, -.4, -.8]) if (!q) { const a = Math.sin(c.yaw), b = Math.cos(c.yaw), u = -(S.hw + r), w = f * S.hl; q = clearAt(c.x + b * u + a * w, c.z - a * u + b * w, c.y, .3, 1.2, false); } [QS, QC] = keep; putAct(n, q || outSpot(c), c.yaw + Math.PI, ['']); } Object.assign(n, { name: '낯선 주민', met: true, hop: 0, tn: 0, au: clock + 3 }); n.id.met = true; WT.ph = 'idle'; WT.t = 0; WT.L = null; WT.hit = 0; return true;
}
function wtClear() { const c = EV.crook, L = WT.L; if (WT.ph && WT.ph !== 'got' && !L && c.on) offCar(c); c.halt = false; offAct(WN); WT.ph = ''; WT.L = null; }
function wtDrop() { if (wtBusy()) { wtClear(); WT.next = clock + 40; } }   // 이야기에서 그 차를 써야 할 때 비켜 준다
function wtLose(m) { const D = WTL[m.wt]; wtClear(); wtPlace(m); WT.next = clock + 60 + Math.random() * 60; jsay(`💨 ${jo(D[0], '을', '를')} 놓쳤어요 · 다른 곳에서 목격되면 알려 드릴게요`, 4); beep(330, .2, 'triangle', .06, 0, 240); saveMe(); }
function wtAct() {
  const m = wtJob(), n = WN, D = WTL[WT.i]; if (!m) return; if (WT.ph === 'idle') { n.name = D[0]; n.hop = .5; n.wave = 0; WT.ph = 'dash'; WT.t = 0; n.stuck = 0; speak(n, D[8], 3); beep(620, .1, 'square', .05, 0, 1100); JB.free = 0; navTo(m); return; }
  if (WT.ph !== 'limp') return; WT.ph = 'got'; WT.t = 0; n.hop = .5; n.stop = 0; P.reach = 1; speak(n, D[11], 5); noise(.15, 1200, .12); const w = m.pay; ME.jobs.splice(ME.jobs.indexOf(m), 1); ME.flag.wtn = (ME.flag.wtn | 0) + 1; WT.pub = clock + 240; earn(w, 'wanted'); note('done:wanted'); jsay(`✅ ${jo(D[0], '을', '를')} 붙잡았어요! 포상금 +${won(w)}`, 4.5); [523, 659, 784, 1047].forEach((f, i) => beep(f, .14, 'triangle', .08, i * .08)); if (NAV?.job === m.id) NAV = null; WT.L = null; saveMe();
}
function wtHit(A, B) {   // 충돌(crash): 내 차가 달아나는 차를 받았다
  const m = A.me || A.o === P ? B : B.me || B.o === P ? A : null, c = EV.crook; if (WT.ph !== 'run' || !m || m.o !== c && m.o !== c.loose) return false; WT.hit = 1; c.bail ||= clock + .7; return true;
}
function wtStep(dt) {
  const m = wtJob(), n = WN, c = EV.crook, d = n.on ? hyp(n, P.pos) : 0; WT.t += dt; if (WTB && hyp(WTB, P.pos) < 60) wtDraw();
  if (WT.ph === 'got') { footStep(n, WT.t > 5 && WT.t < 40 ? [n.x + Math.sin(n.gy) * 3, n.z + Math.cos(n.gy) * 3] : null, 1.2, dt); if (WT.t <= 5) { n.want = Math.atan2(P.pos.x - n.x, P.pos.z - n.z); n.gy = n.want + Math.PI; n.b[2].rotation.set(0, 0, -2.7); n.b[3].rotation.set(0, 0, 2.7); } else if (n.stuck > .6) { n.stuck = 0; n.gy += 1.3; } if (WT.t > 7 && (d > 22 && !inView(n) || d > 70)) { offAct(n); WT.ph = ''; } return; }
  if (!m) { if (WT.ph) wtClear(); return; } if (WT.ph && WT.i !== m.wt) wtClear();
  if (!WT.ph) {
    if (WT.next) { if (clock < WT.next) return; WT.next = 0; const p = WTP[m.pl]; jsay(`📮 새 목격 제보! ${p.n} 근처에서 ${jo(WTL[m.wt][0], '을', '를')} 봤대요`, 4.5); beep(880, .12, 'triangle', .07); beep(1180, .16, 'triangle', .07, .13); return; }
    if ((WT.tk = (WT.tk || 0) - dt) > 0 || hyp(WTP[m.pl], P.pos) > 170 || P.pos.y - TY(P.pos.x, P.pos.z) > 25) return; WT.tk = 1; if (!wtSpawn(m) && !EVT.chase && !c.on && !c.loose && ++WT.try > 25) { wtPlace(m); JB.nT = 0; } return;
  }
  if (WT.ph === 'idle') { if (!c.on) return wtClear(); if (hyp(c, P.pos) > 250) return wtClear(); if (clock > n.tn) { n.tn = clock + 2 + Math.random() * 3; n.want = Math.random() * 6.28; } if (d < 4 && !P.veh && !P.kart) n.want = Math.atan2(P.pos.x - n.x, P.pos.z - n.z); footStep(n, null, 0, dt); if (d < 9 && bubT <= 0 && clock > n.au) { n.au = clock + 9; speak(n, ['흠흠… 날씨 참 좋네. 나는 아주 평범한 주민이지', '쉿, 못 본 척해 주세요', '여기라면 아무도 못 알아보겠지…'][rint(3)], 2.8); } return; }
  if (WT.ph === 'dash') { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), sd = (n.x - c.x) * k - (n.z - c.z) * s > 0 ? 1 : -1, x = c.x + k * sd * (c.S.hw + .3), z = c.z - s * sd * (c.S.hw + .3); footStep(n, WT.t < .7 ? null : [x, z], 5, dt); if (WT.t < .85 || Math.hypot(n.x - x, n.z - z) > .5 && WT.t < 2.4) return; offAct(n); beep(180, .14, 'square', .05, 0, 90); noise(.6, 700, .1 * near01(hyp(c, P.pos), 40), 'bandpass'); Object.assign(c, { halt: false, latT: 0, stopT: 0 }); evBox(c).on = true; WT.ph = 'run'; WT.t = 0; WT.d0 = 0; WT.far = 0; WT.hint = 1; return; }
  if (WT.ph === 'run') {
    const o = c.loose ? c.loose.pos : c, e = hyp(o, P.pos); if (!c.loose) {
      if (!c.on) return wtLose(m); const ride = P.veh || P.kart, top = P.veh ? Math.max(6, P.veh.S.top * .8) : 12; if (ride && e < 60) WT.hot = 1;   // 뒤처지면 늦추고, 따라붙으면 내 탈것보다 조금 느리게 달아난다
      c.vmax = !ride ? (WT.t < 25 ? 6 : 12) : Math.min(CRK[c.ck][1] * .85, top, e > 110 ? 7 : e > 60 ? 10 : 15); if (WT.t % 12 < dt && WT.t > 3 && e < 32) { n.x = c.x; n.y = c.y + .4; n.z = c.z; n.on = true; n.m.visible = false; n.ear = 34; speak(n, WTL[m.wt][9], 3); WT.sp = 1; }
      if (WT.sp) { n.x = c.x; n.y = c.y + .4; n.z = c.z; if (bubT <= 0 || bubN !== n) { offAct(n); WT.sp = 0; } } crookRam(WT, c, dt);
      if (WT.t > 2.5 && c.stopT > (WT.hit || c.wreck ? .3 : 4) && !c.k && !(c.tp && !c.tp.r)) { const q = c.g.rotation.x, L = toLoose(c); L.pitch = L.tp ? 0 : q; L.drv = 0; return wtOut(L); } if (WT.t > 8 && e > 230 || WT.t > 260) return wtLose(m); return;
    }
    const L = c.loose; L.drv = 0; if (!L.held && L !== P.veh && !L.k && !(L.tp && !L.tp.r)) WT.w = (WT.w || 0) + dt; if (WT.w > .5) { WT.w = 0; return wtOut(L); } if (e > 230) return wtLose(m); return;
  }
  // 절뚝이며 걸어서 달아난다: 조금 가다가 멈춰 숨을 고른다
  if (d > 140 || WT.t > 200) return wtLose(m); const a = Math.atan2(n.x - P.pos.x, n.z - P.pos.z), rest = WT.t < 1.3 || WT.t % 6.5 > 5; WT.dir = WT.dir === undefined ? a : WT.dir + wrapA(a - WT.dir) * Math.min(1, dt * .8); if (n.stuck > .5) { n.stuck = 0; WT.dir += 1.1 + Math.random(); }
  footStep(n, rest ? null : [n.x + Math.sin(WT.dir) * 4, n.z + Math.cos(WT.dir) * 4], 1.05 * (.45 + .75 * Math.abs(Math.sin(WT.t * 3.4))), dt); const b = n.b, u = Math.sin(WT.t * 6.8); if (n.hop <= 0) { b[1].rotation.x = rest ? .5 : .3; b[2].rotation.set(rest ? -.9 : -.5, 0, .45); b[3].rotation.set(rest ? -.9 : -.2 + u * .25, 0, rest ? -.35 : .5); if (!rest) { b[4].rotation.set(Math.max(0, u) * .6, 0, 0); b[5].rotation.set(-.12, 0, .14); n.m.rotation.z = u * .09; } else n.m.rotation.z = 0; }
  if (bubT <= 0 && d < 14 && clock > n.au) { n.au = clock + 7; speak(n, ['아이고 허리야… 저리 가요…', '헉… 헉… 조금만 쉬었다가 쫓아오시죠', '다리에 쥐가…! 타임! 타임!'][rint(3)], 2.8); }
}
function wtOut(L) { const n = WN, D = WTL[WT.i]; looseItem(L); L.used = 1; WT.L = L; WT.ph = 'limp'; WT.t = 0; WT.dir = undefined; WT.kx = 0; WT.sp = 0; evBox(EV.crook).on = true; putAct(n, outSpot(L), L.yaw, ['']); Object.assign(n, { name: D[0], ear: 14, au: clock + 6 }); near1(n, D[10], 3.4); }
// ================================================================ 보수: 단골 보너스, 빠른 완료 팁, 긴급 알바
// ---------------------------------------------------------------- 단골: 같은 종류를 끝낼 때마다 5%, 최대 50%
function loyOf(k) { return Math.min(.5, .05 * (ME.log['done:' + k] || 0)); }
function payOf(m) { return FREEK[m.k] || m.sq ? m.pay : Math.round(m.pay * (ME.read.mystery ? 1.2 : 1) * (1 + (m.tx ? 0 : loyOf(m.k))) / 100) * 100; }
// ---------------------------------------------------------------- 팁: 제한시간이 45% 넘게 남으면 보수의 절반까지.  이름은 일에 맞게
const TIPK = { deliver: '배달 팁', ride: '손님 팁', carry: '사례금', errand: '사례금', lost: '사례금', bring: '사례금', off: '사례금', pet: '사례금', fuel: '사례금', amb: '신속 이송 수당', patrol: '모범 순찰 수당', tow: '신속 출동 수당', fixcar: '신속 출동 수당', truck: '조기 납품 보너스', cargo: '조기 납품 보너스', haul: '조기 납품 보너스', valet: '조기 납품 보너스', fetch: '빠른 심부름 수당', collect: '빠른 수거 수당', trash: '빠른 수거 수당', sweep: '깔끔 작업 수당', litter: '깔끔 작업 수당', farm: '풍년 보너스', sea: '순풍 보너스', boat: '순풍 보너스' }, tipN = m => TIPK[m.k] || '빠른 완료 보너스';
function tipOf(m) { return m.ur || m.tx || m.sq || m.left === null || !m.l0 ? 0 : Math.round(payOf(m) * .5 * clamp(m.left / m.l0 / .45, 0, 1) * (m.fr ?? 1) / 100) * 100; }
// ---------------------------------------------------------------- 긴급 알바: 이따금 가까운 가게에 뜬다.  시간은 60%, 보수는 2.5배, 팁은 없다
const URG = { at: clock + 150 + Math.random() * 120, q: null, m: null, end: 0, t: 0 }, URK = { deliver: '손님이 기다리다 지쳤대요', fetch: '재료가 똑 떨어졌어요', collect: '오늘 안에 꼭 거둬야 해요', ride: '손님이 약속에 늦겠대요', amb: '한시가 급한 환자예요', fuel: '손님이 길에서 발을 동동 구르고 있어요', carry: '이사 시간이 코앞이에요', errand: '배에서 꼬르륵 소리가 멈추지 않는대요', lost: '곧 가게 문이 닫힌대요', valet: '손님이 벌써 와서 기다려요' };
function urgent(m) { if (!m || m.left === null || !URK[m.k]) return null; m.ur = 1; m.left = Math.round(m.left * .6 / 5) * 5; m.pay = R500(m.pay * 2.5); m.t = '⚡긴급! ' + m.t; m.d = `${URK[m.k]} · ${m.d}`; return m; }
const urOff = () => { const { q, m } = URG; if (q?.jo && m) { const i = q.jo.indexOf(m); if (i >= 0) q.jo.splice(i, 1); } URG.q = URG.m = null; URG.at = clock + 300 + Math.random() * 180; };
{ const base = offersFor; offersFor = b => { const L = base(b); if (URG.q === b && URG.m && !L.includes(URG.m)) L.unshift(URG.m); return L; }; }
{ const base = folkOffer; folkOffer = n => { const m = base(n); return m && Math.random() < .12 && urgent(m) || m; }; }
marks.push({ i: '⚡', get on() { return !!URG.m; }, get x() { return URG.q?.pk?.x ?? 0; }, get z() { return URG.q?.pk?.z ?? 0; } }, { i: '🚨', get on() { return !!EVT.chase && EV.crook.on; }, get x() { return EV.crook.x; }, get z() { return EV.crook.z; } });
function urMake() {
  const L = shops.filter(q => q.pk && SJ[q.k] && hyp(q.pk, P.pos) > 25 && hyp(q.pk, P.pos) < 330); while (L.length) { const q = L.splice(rint(L.length), 1)[0], p = shopPos(q), G = SJ[q.k](navField(p), p, q); for (let k = 0; k < 6; k++) { const m = pickOne(G)(); if (!m || !URK[m.k] || m.steps.some(s => s.veh && !vehReady(s.veh)) || ME.jobs.some(e => e.t === m.t) || !urgent(m)) continue; m.q = q.n; Object.assign(URG, { q, m, end: clock + 130 }); jsay(`⚡ 긴급 알바! ${where8(q.pk.x, q.pk.z)}쪽 ${Math.round(hyp(q.pk, P.pos) / 10) * 10}m ${q.n} · ${won(payOf(m))}`, 5); beep(988, .09, 'square', .045); beep(988, .09, 'square', .045, .14); beep(1319, .16, 'square', .045, .28); return true; } if (L.length > 3) L.length = 3; } return false;
}
function urStep(dt) {
  if ((URG.t -= dt) > 0) return; URG.t = 1; if (URG.m) { if (ME.jobs.includes(URG.m) || clock > URG.end && BG.on !== 'offer') urOff(); return; }
  if (clock < URG.at || onJobs().some(m => m.left !== null || m.tx) || partJobs().length >= JMAX || wtBusy() && WT.ph !== 'idle' || EVT.chase || arBusy() || LAP.on || BG.ko || inShip() || P.sit || here?.in || P.pos.y - TY(P.pos.x, P.pos.z) > 12) return; if (!urMake()) URG.at = clock + 20;
}
LINES.push(() => { const m = wtJob(); return m && clock >= WT.next ? `${WTP[m.pl].n} 근처에서 수상한 사람을 봤어요. ${WTL[m.wt][7][1]}였나?` : '파출소 앞 현상수배 포스터 보셨어요? 포상금이 꽤 크던데요'; });
{ const base = updLife; updLife = dt => { base(dt); if (TTL.on) return; const keep = [QS, QC]; wtStep(dt); [QS, QC] = keep; urStep(dt); }; }
Object.assign(window.demo, { WT, WTL, WTP, WN, WTB, URG });
