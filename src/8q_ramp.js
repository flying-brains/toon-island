// ================================================================ 발판을 내린 채 길가에 세워 둔 운반 트럭 한 대: 플레이어가 보는 쪽 앞길, 차가 그려지는 거리(260 m) 밖의 빈 갓길에 미리 세워 둔다.  눈에 띄고 나면 한동안 쉬어서 10분에 한 번쯤 만난다.  빠르게 타고 오르면 점프대가 된다
// RSP: [x, z, 방향] 앞뒤로 달릴 자리가 비어 있는 갓길.  쓰지 않는 동안은 v.away
const RSP = [[-146.1, -623.1, .934], [-615.2, 394.7, .93], [-332.6, -732.5, -1.693], [-480.2, -696.3, 1.898], [0, -587.7, 2.055], [225, -168, -.392], [-481.8, 506.3, -2.194], [-344.1, -50.3, 2.077], [-618.2, -622.5, 2.27], [-712.3, 196.7, 2.689], [-704.4, -56.9, 2.733], [544.8, -214.6, .492], [-267.9, 461.5, .916], [-766.7, -307.2, .04], [318.8, 155.7, 2.035], [187.5, -586, -2.076], [313.7, -493, .991], [638.4, 118.8, 1.607], [-730, -456.3, -.374], [333.8, -273.2, 2.164], [-504.6, -19.3, -1.466], [92, 296.7, -.369]], RT = { v: null, at: 30, i: -1, seen: 0 };
{ const v = RT.v = parkHaul('haul', RSP[0]?.[0] ?? 0, RSP[0]?.[1] ?? 0, RSP[0]?.[2] ?? 0); if (v.H.v) toPool(v.H.v); v.H.dn = 1; v.H.up = v.H.r = 0; rtHide(); }
function rtHide() { const v = RT.v; v.away = true; v.pos.set(9000, -999, 9000); v.g.visible = false; vsync(v); v.space.cols = []; v.item.pos.y = -999; RT.i = -1; }
function rtPut(i) { const v = RT.v, [x, z, a] = RSP[i]; Object.assign(v.home, { x, z, y: TY(x, z) + .02, yaw: a }); homeVeh(v); repair(v); v.hp = 1; v.g.rotation.x = v.pitch = Math.atan2(TY(x - Math.sin(a) * 3, z - Math.cos(a) * 3) - TY(x + Math.sin(a) * 3, z + Math.cos(a) * 3), 6); v.H.up = v.H.r = 0; v.H.r1 = -1; RT.i = i; RT.seen = 0; }
function rampStep2() {
  if (clock < RT.at) return; RT.at = clock + 1; const v = RT.v; if (v === P.veh || v.out || v.held) return;
  if (!v.away) {
    const d = Math.min(hyp(v.pos, camera.position), hyp(v.pos, P.pos)), see = inView(v.pos); if (d < 130 && see && !RT.seen) RT.seen = clock;
    if (d < 265 || see && d < 500 && !RT.seen) return; const w = RT.seen ? RT.seen + 360 + Math.random() * 180 : 0; rtHide(); RT.at = Math.max(clock + 1, w); return;
  }
  const q = RSP.map(([x, z], i) => { const a = x - camera.position.x, b = z - camera.position.z, d = Math.hypot(a, b); return { x, z, i, d, a, b }; }).filter(q => q.d > 270 && q.d < 450 && hyp(q, P.pos) > 270 && !vehs.some(o => o !== v && Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 9)); camera.getWorldDirection(_f); const n = Math.hypot(_f.x, _f.z) || 1; for (const e of q) e.c = (e.a * _f.x + e.b * _f.z) / n / e.d;
  const L = q.filter(e => e.c > .8).sort((a, b) => b.c - a.c); if (L.length) rtPut(L[0].i);
}
{ const base = updLife; updLife = dt => { base(dt); rampStep2(); }; }
// 멀리서 보는 간략 모양도 발판을 내린 모습으로 바꾼다
{ const l = LCAR.haul.g.children, up = l[l.length - 1].geometry, dn = part(() => { const GL = '#7fc4e6'; cb('#3f7fb5', 0, .45, 3.1, 1.95, 1.75, 1.6); cb(GL, 0, 1.5, 3.15, 1.98, .55, 1.5); cb('#33364a', 0, .42, -.2, 1.2, .3, 7.3); extrude('#cfd6dc', [[-6.4, 0], [-6.3, 0], [1.25, 2.2], [1.19, 2.39]], 'x', -1.06, 1.06); for (const [z, r] of [[3.1, .4], [-2.2, .42]]) cyl('#2b2e3d', 0, r, z, r, 2.02, r, 10, 'x'); }).children[0].geometry;
  for (const H of HAULS) if (H.c && H.k === 'haul') { const m = H.c.g.children[H.c.g.children.length - 1]; m.geometry = up; H.fg = [up, dn, m]; } const base = updLife; updLife = dt => { base(dt); for (const H of HAULS) if (H.fg) H.fg[2].geometry = H.fg[H.up ? 0 : 1]; }; }
