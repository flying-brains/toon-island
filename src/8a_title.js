// ================================================================ 시작 화면: 섬 풍경 위의 제목. 시작을 누르면 카메라가 로봇에게 내려온다
const TTL = { on: true, ok: false, t: 0, sw: 0 }, TT_REST = 25, _ttp = V3(), _ttl = V3(), _ttq = new THREE.Quaternion(), _ttm = new THREE.Matrix4();
const titleReady = () => { TTL.ok = true; $('title').classList.add('ready'); $('go').focus({ preventScroll: true }); };
function titleCam() {   // 광장·시계탑·설산이 보이는 자리에서 천천히 흔들린다. 가로 화면은 왼쪽을 제목 자리로 비운다
  const a = Math.sin(TTL.t * .16) * .1, w = sm(.8, 1.7, camera.aspect); _ttp.set(60 + Math.sin(a) * 90, 32 + Math.sin(TTL.t * .11) * 1.2, 474 + Math.cos(a) * 92); _ttl.set(lerp(22, -48, w), lerp(2, 5, w), 414); _ttq.setFromRotationMatrix(_ttm.lookAt(_ttp, _ttl, camera.up));
}
// step 뒤에 부른다: 평소 카메라를 제목 화면 자리로 바꾸거나, 시작한 뒤 둘 사이를 잇는다
function titleStep(dt) {
  if (!TTL.on && TTL.sw <= 0) return; if (TTL.on) { TTL.t += dt; tod = 9; } else TTL.sw = Math.max(0, TTL.sw - dt / 1.7);
  titleCam(); const k = TTL.on ? 1 : sm(0, 1, TTL.sw); camera.position.lerp(_ttp, k); camera.quaternion.slerp(_ttq, k); camera.updateMatrixWorld(); sky.position.copy(camera.position);
}
const titleRest = () => TTL.on && TTL.t > TT_REST;   // 오래 두면 마지막 그림에서 멈춘다 (발열)
function titleGo() {
  if (!TTL.on || !TTL.ok) return; TTL.on = false; TTL.sw = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1; document.body.classList.remove('tt'); const e = $('title'); e.classList.add('bye'); setTimeout(() => e.remove(), 450);
  if (!posBack()) { P.yaw = Math.PI; cam.yaw = 0; }   // 처음이면 제목 화면과 같은 쪽(마을과 산)을 보고 시작한다
  audio(); [392, 523, 659, 784].forEach((f, i) => beep(f, .16, 'triangle', .08, i * .08)); const r = document.documentElement; if (touch && !fsEl() && (r.requestFullscreen || r.webkitRequestFullscreen)) fullscreen(); canvas.focus();
}
$('go').addEventListener('click', titleGo); $('tset').addEventListener('click', () => { TTL.t = Math.min(TTL.t, 5); setMenu(); }); $('thow').addEventListener('click', () => $('title').classList.toggle('how'));
// 시작하기 전에는 키가 게임으로 넘어가지 않는다 (엔터·스페이스는 초점이 있는 단추를 누른다)
addEventListener('keydown', e => { if (!TTL.on) return; e.stopImmediatePropagation(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { setMenu(false); $('title').classList.remove('how'); } else if (e.code === 'KeyF') fullscreen(); else if ((e.code === 'Enter' || e.code === 'Space') && $('set').style.display !== 'flex' && !document.activeElement?.closest?.('button,a')) { e.preventDefault(); titleGo(); } }, true);

// ---------------------------------------------------------------- 이어 하기: 게임 시각과 있던 자리를 ME.flag.at = { t 시각, p [x, y, z, 방향, 1 = 탈것에 타고 있었다] }에 적는다
// 화면이 가려지거나 닫힐 때(saveMe) 적고, 그럴 틈 없이 꺼질 때를 위해 10초마다도 적는다.  물 위·하늘·놀이기구·UFO 안에서는 마지막으로 땅을 디딘 자리를 쓴다
var PS = { on: false, p: null, t: 0, s: 10 };
function posOk() {
  if (BG.ko || ST.fd || inShip() || P.sit?.follow || P.fly || P.swim || P.dip) return false; const S = P.veh?.S; if (S && (S.air || S.boat)) return false;
  return (P.sit || P.ground) && (P.sit ? P.sit.e : P.pos).y > waterY(P.pos.x, P.pos.z) - .55;
}
function posKeep() {
  if (!PS?.on) return; if (posOk()) { const q = P.sit ? P.sit.e : P.pos; PS.p = [q.x, q.y, q.z, P.yaw, P.veh || P.kart ? 1 : 0].map(v => +v.toFixed(2)); }
  ME.flag.at = { t: +((todGo ?? tod) % 24).toFixed(3), p: PS.p }; ME.flag.vo = outSave();   // 집 밖에 나와 있는 내 차도 그 자리에 다시 둔다
}
function posTick(dt) { if (!PS?.on || (PS.t -= dt) > 0) return; PS.t = .5; posKeep(); if ((PS.s -= .5) <= 0) { PS.s = 10; BG.dirty = true; } }
// 시작을 누르면 되돌린다.  자리까지 되돌렸으면 true
function posBack() {
  PS.on = true; const o = ME.flag.at; if (!o || typeof o !== 'object') return false; if (Number.isFinite(o.t)) { tod = ((o.t % 24) + 24) % 24; todGo = null; }
  const q = o.p; if (!Array.isArray(q) || q.length < 5 || !q.every(Number.isFinite) || Math.max(Math.abs(q[0]), Math.abs(q[2])) > HALF) return false;
  const [x, y, z, yaw, car] = q; P.kart = false; P.fly = P.k = null; go(x, z, yaw, y); const h = y - TY(x, z) > 25 ? null : lotAt(x, z, .5); if (h) { ensure(h.i); if (cur !== h.i) moveIn(h.i); }   // 집 안의 바닥과 벽부터 있어야 그 자리에 설 수 있다
  outBack(ME.flag.vo); gather(P.pos, 7); let b = null; for (const road of car ? [0, 1] : [1]) for (const r of [0, .7, 1.4, 2.2, 3.2, 4.5, 6]) for (let i = 0; i < (r ? 12 : 1) && !b; i++) { const a = fanYaw(yaw + Math.PI / 2, i), X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!road && roadGap(X, Z) < 1) continue; b = clearAt(X, Z, r ? P.pos.y : floorAt(P.pos, .16, y + .6), P.r, P.H); if (!r && b) P.pos.y = b.y; }
  if (b) P.pos.copy(b); else P.pos.y = floorAt(P.pos, .16, y + .6); P.vis = P.pos.y; PS.p = [P.pos.x, P.pos.y, P.pos.z, yaw, 0]; if (Math.hypot(x - 60, z - 474) > 150) TTL.sw = 0; return true;   // 먼 곳이면 제목 카메라에서 날아가지 않고 바로 바뀐다
}
Object.assign(window.demo, { PS, posOk, posKeep, posBack, titleGo });
