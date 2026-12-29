// ================================================================ 내 탈것의 내구도: 부르면 하나만 나와 있고, 돌아가 있는 동안 서서히 고쳐진다
// 기록 r(ME.cars의 { k, c }, BIKE, SPR)에 hp 남은 내구도(없으면 1), br 완전히 망가져서 다 고쳐질 때까지 못 탄다.  BIKE와 SPR의 것은 ME.flag.vh에 저장한다
var GR = { t: 0, s: 0 };
function hpR(r) { return r.hp ?? 1; }
function hurtR(r) { return !!r.br || hpR(r) < .995; }
function healT(r) { return r === BIKE ? 90 : 360; }   // 0에서 다 고쳐질 때까지 (초)
function recOf(v) { if (!v) return null; if (v === K) return K.rec || null; if (v.rec) return v.rec; if (!VG?.on || !v.S) return null; const r = SPR[v.kind || v.type]; return r && GATE[r.k].own() && spVeh(r) === v ? r : null; }
const vehR = r => r.k === 'kart' ? K : r.sp ? spVeh(r) : HS.v.find(v => v.rec === r), outR = r => { if (r.k === 'kart') return K.rec === r && (K.on || P.kart && !P.veh); const v = vehR(r); return !!v && (v.out || v === P.veh); };
const mendW = (r, sh) => Math.max(500, R500((CPRI[r.k] || (r === BIKE ? 8000 : 300000)) * .06 * (1 - hpR(r)) * (sh ? .8 : 1))), pctR = r => Math.max(1, Math.min(99, Math.round(hpR(r) * 100))), leftT = r => { const s = (1 - hpR(r)) * healT(r); return s < 60 ? '1분 안에' : `약 ${Math.ceil(s / 60)}분 뒤에`; };
const hpTxt = r => r.br ? `🔧 고장 · ${outR(r) ? '돌려보내면 고쳐지기 시작해요' : leftT(r) + ' 다시 탈 수 있어요'}` : hurtR(r) ? `🛡️ 내구도 ${pctR(r)}%` + (outR(r) ? '' : ' · 고쳐지는 중') : '';
function takeHp(r, h) { if (h <= 0) { if (!r.br) { r.br = 1; BG.dirty = true; } r.hp = 0; } else if (!r.br) r.hp = Math.min(1, h); }
function saveHp(v) { const r = recOf(v); if (r && (v.out || v === P.veh)) takeHp(r, v.hp ?? 1); }   // 돌아가기 직전의 내구도를 적는다
function fixHome(v) { const r = recOf(v); if (!r) { repair(v); v.hp = 1; return; } if (!hurtR(r) || v.flat !== undefined || v.cube) repair(v); v.hp = r.br ? 0 : hpR(r); if (smO === v) smO = null; }
function vhSet(r, h) { r.hp = h; r.br = 0; const v = vehR(r); if (v && (v !== K || K.rec === r)) { repair(v); v.hp = h; if (smO === v) smO = null; } }
// 나와 있는 탈것을 돌려보낸다.  타고 있거나 임무에 쓰는 것, UFO나 자석에 들린 것은 그대로 둔다
function putAway(r) {
  if (r.k === 'kart') { if (!K.on || K.rec !== r) return false; takeHp(r, K.hp ?? 1); hideKart(); if (smO === K) smO = null; return true; }
  const v = vehR(r); if (!v || !v.out || v === P.veh || jobCar(v)) return false; if (v.hk) hkOff(v.hk); if (v.held) return false; if (v.arm) mechFree(v); if (v.mg) magFree(v); if (r.sp && !homeFree(v)) return false; homeVeh(v); return true;
}
function clearOut(r) { const L = callL().filter(o => o !== r && isP(o) === isP(r) && putAway(o)).map(o => catN(o.k)); return L.length ? ` · ${jo(L.join(', '), '은', '는')} 돌아갔어요` : ''; }
function mendDone(r) { const was = r.br; vhSet(r, 1); note('mend'); for (let i = 0; i < 4; i++) noise(.06, 2400, .14, 'bandpass', i * .13); saveMe(); return was; }
const mendRow = r => [r.br ? catI(r.k) : '🔧', catN(r.k) + (r.br ? ' <b>고장</b>' : ' 수리'), r.br ? hpTxt(r) + ' · 수리비를 내면 바로 부를 수 있어요' : `내구도 ${pctR(r)}% → 100% · 그냥 두면 돌아가 있는 동안 저절로 회복돼요`, mendW(r), () => { if (mendDone(r) && canHere(r)) return callVeh(r); jsay(`🔧 ${jo(catN(r.k), '을', '를')} 새것처럼 고쳤어요!`, 3); }, '', `수리 ${won(mendW(r))}`];
const callRows = L => [...L.map(r => r.br ? mendRow(r) : [catI(r.k), catN(r.k), (outR(r) ? '📍 나와 있음 · ' : '') + (hurtR(r) ? hpTxt(r) + ' · ' : '') + catD(r.k), 0, () => isP(r) && outR(r) ? foldUp(r) : callVeh(r), isP(r) ? outR(r) ? '접기' : '꺼내기' : atH(r) ? '고르기' : '부르기']), ...L.filter(r => !r.br && hurtR(r)).map(mendRow)];
function brokeCall(r) { putAway(r); openPick(`🔧 ${jo(catN(r.k), '이', '가')} 고장 났어요`, callRows([r, ...callL().filter(o => o !== r && canHere(o))])); }
function brokeTxt(o) { const r = recOf(o); return r ? `🔧 ${jo(catN(r.k), '이', '가')} 완전히 망가졌어요 · 수리비를 내거나 ${Math.round(healT(r) / 60) || 1}분쯤 기다려야 다시 탈 수 있어요` : ''; }
// 카센터 접수대: 20% 싸게 고친다
VIEW.mend = () => { const L = callL(); return ['🔧 뚝딱 카센터', `<small class="fx">다른 곳에서 고칠 때보다 20% 싸요</small><div class="list">${L.map((r, j) => rowH(catI(r.k), catN(r.k) + (r === BIKE || r.sp ? '' : ' ' + sw(r.c)), hpTxt(r) || '🛡️ 멀쩡해요', hurtR(r) ? hb('fixs:' + j, `수리 ${won(mendW(r, 1))}`, 'go', ME.won < mendW(r, 1)) : '<span class="nw">100%</span>')).join('')}</div>`]; };
function openMend() { openBag('mend'); }
const garBtn = (r, j, out) => (hurtR(r) ? hb('mend:' + j, `수리 ${won(mendW(r))}`, 'go', ME.won < mendW(r)) : '') + (outR(r) ? hb('away:' + j, isP(r) ? '접기' : '보내기') : r.br ? '' : canHere(r) ? hb('call:' + j, isP(r) ? '꺼내기' : '부르기', '', !out) : `<span class="nw">${ME.home ? '차고에서' : '집 앞에서'}</span>`);
function garClick(a, b) {
  const r = callL()[+b]; if (!r) return; if (a === 'away') { BG.note = putAway(r) ? `${jo(catN(r.k), '을', '를')} 돌려보냈어요` : '지금은 돌려보낼 수 없어요'; return; }
  const w = mendW(r, a === 'fixs'); if (!hurtR(r) || !spend(w)) return; mendDone(r); BG.note = `🔧 ${jo(catN(r.k), '을', '를')} 새것처럼 고쳤어요!`;
}
function garStep(dt) {
  if ((GR.t += dt) < .25) return; const d = GR.t; GR.t = 0; let ch = false;
  for (const r of callL()) { const v = vehR(r); if (outR(r)) { if (v && !(v.held && !v.hk)) { const h = hpR(r); takeHp(r, v.hp ?? 1); ch ||= h !== hpR(r); } continue; } if (!hurtR(r)) continue; ch = true; r.hp = Math.min(1, hpR(r) + d / healT(r)); const full = r.hp >= .995, was = r.br; if (full) { r.hp = 1; r.br = 0; } if (v && v !== K) { if (full) repair(v); v.hp = r.br ? 0 : r.hp; } if (full && was && msgT <= 0) jsay(`🔧 ${jo(catN(r.k), '이', '가')} 다 고쳐졌어요 · 이제 부를 수 있어요`, 3.4); }
  if (ch && (GR.s -= d) < 0) { GR.s = 8; vhKeep(); BG.dirty = true; }
}
function vhKeep() { const F = ME.flag.vh = {}; for (const r of [BIKE, ...Object.values(SPR)]) if (hurtR(r)) F[r.k] = [hpR(r), r.br ? 1 : 0]; }
{ const F = ME.flag.vh; if (F && typeof F === 'object') for (const r of [BIKE, ...Object.values(SPR)]) { const e = F[r.k]; if (Array.isArray(e) && Number.isFinite(e[0])) { r.hp = clamp(e[0], 0, 1); r.br = e[1] ? 1 : 0; } } for (const r of callL()) { const v = vehR(r); if (v && v !== K && hurtR(r)) v.hp = r.br ? 0 : hpR(r); } }
dock(); addEventListener('pagehide', () => { vhKeep(); saveMe(); });   // 차고에 넣어 둔 특수 차량까지 제자리에
{ const base = updLife; updLife = dt => { base(dt); if (!TTL.on) garStep(dt); }; }
Object.assign(window.demo, { GR, hpR, recOf, vehR, outR, mendW, hurtR, putAway, clearOut, callRows, brokeCall, brokeTxt, openMend, garClick, vhSet, takeHp, healT, vhKeep });
