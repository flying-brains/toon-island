// ================================================================ 사이드카 옆자리에 앉은 손님: 임무로 태운 주민을 그 모습 그대로 앉힌다.  한 번에 한 명
const PAXN = (() => { addFolk({ look: 1 }); const n = folk.pop(); n.up = 0; return n; })();
function paxOff() { const n = PAXN; if (n.id?.n === n) n.id.n = null; n.id = null; n.on = n.m.visible = false; }
function paxStep(dt) {
  const n = PAXN; let v = null, m = null; if (JB.use) for (const m of onJobs()) if (m.in && m.cl) { const u = JB.use.get(m.id)?.[0] || P.veh; if (u?.S.pax && !u.away) { v = u; break; } } m = paxOf(v); if (!m) return n.on && paxOff();
  const p = PEOPLE[m.cl.p] || PEOPLE[0]; if (n.id !== p || p.n !== n) { const u = p.n; if (u && u !== n) { if (u.on && !u.spot && u.way) offFolk(u); else if (u.on) return; } setId(n, p); n.on = true; n.m.scale.x = Math.min(n.size, .63 / (.5 * BODY[p.look][0])); } n.m.visible = v.g.visible && hyp(v.pos, camera.position) < 90; if (!n.m.visible) return;
  // 다리는 통 안으로 뻗고 손은 앞턱을 잡는다.  공중에 뜨면 두 팔을 번쩍 든다
  const [x, y, z] = v.S.pax, b = n.b, k = 1 - Math.exp(-dt * 9); n.up = lerp(n.up, v.fly || v.vy > .5 || v.vy < -2 ? 1 : 0, k); n.head = lerp(n.head, clamp((v.st || 0) * .5, -.5, .5) + Math.sin(clock * .7) * .12, k);
  v.g.updateMatrixWorld(); n.m.position.set(x, y - .4 * n.size, z).applyMatrix4(v.g.matrixWorld); n.m.quaternion.copy(v.g.quaternion); n.m.castShadow = true;
  b[0].rotation.set(0, 0, 0); b[0].position.set(0, 0, 0); b[1].rotation.set(0, n.head, 0); b[2].rotation.set(lerp(-1.3, -2.8, n.up), 0, -.06); b[3].rotation.set(lerp(-1.3, -2.8, n.up), 0, .06); b[4].rotation.set(-1.5, 0, 0); b[5].rotation.set(-1.5, 0, 0);
}
{ const base = updLife; updLife = dt => { base(dt); paxStep(dt); }; }
