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
  P.yaw = Math.PI; cam.yaw = 0;   // 제목 화면과 같은 쪽(마을과 산)을 보고 시작한다
  audio(); [392, 523, 659, 784].forEach((f, i) => beep(f, .16, 'triangle', .08, i * .08)); const r = document.documentElement; if (touch && !fsEl() && (r.requestFullscreen || r.webkitRequestFullscreen)) fullscreen(); canvas.focus();
}
$('go').addEventListener('click', titleGo); $('tset').addEventListener('click', () => { TTL.t = Math.min(TTL.t, 5); setMenu(); }); $('thow').addEventListener('click', () => $('title').classList.toggle('how'));
// 시작하기 전에는 키가 게임으로 넘어가지 않는다 (엔터·스페이스는 초점이 있는 단추를 누른다)
addEventListener('keydown', e => { if (!TTL.on) return; e.stopImmediatePropagation(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { setMenu(false); $('title').classList.remove('how'); } else if (e.code === 'KeyF') fullscreen(); else if ((e.code === 'Enter' || e.code === 'Space') && $('set').style.display !== 'flex' && !document.activeElement?.closest?.('button,a')) { e.preventDefault(); titleGo(); } }, true);
