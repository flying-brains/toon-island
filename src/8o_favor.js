// ================================================================ 길에서 만난 주민의 부탁: 잃어버린 동물 찾기, 집에서 물건 가져오기, 켜 두고 나온 것 끄기
// 단계는 8e_jobs의 hand에 몇 가지를 더 적는다.  hm 집 번호(houses 순서), w 그 집 가구의 id, off 1이면 가구를 꺼야 끝난다, pt 동물, ax·ay·az 동물이 있을 만한 곳의 가운데
// 끌 것은 플레이어가 그 집 부지에 들어올 때 켜 둔다.  부탁받은 집은 식구가 모두 나가 있다 (dayOf가 fvBusy를 본다)
var FV = { li: -1, t: 0, on: null, last: -1, p: null, in: 0, end: 0, cry: 0 };
const FVF = {
  냉장고: ['', [['🍱', '도시락'], ['🍰', '생일 케이크'], ['🥬', '김치통'], ['🥛', '우유 한 병'], ['🍉', '수박 반 통'], ['🧃', '얼린 주스'], ['🥗', '샐러드 통']], ['깜빡하고 두고 나왔지 뭐예요', '냉장고에 넣어 두고 그냥 나왔어요', '챙긴 줄 알았는데 가방이 비어 있어요!']],
  그릴: ['집 뒤 테라스 ', [['🌽', '구운 옥수수'], ['🍖', '바비큐 갈비'], ['🌭', '구운 소시지'], ['🍢', '고기 꼬치'], ['🍠', '군고구마']], ['그릴에서 다 익었을 텐데 자리를 비울 수가 없어요', '소풍 도시락인데 그릴 안에 두고 왔어요']] };
const FVO = {   // 그림, 할 일, 사정, 기본 보수, m마다, 여유 시간(0이면 제한 없음), 끝났을 때
  TV: ['📺', 'TV 끄기', 'TV를 켜 둔 채로 나온 것 같아요', 4000, 11, 0, '껐어요? 휴, 전기 요금 걱정을 덜었네요!'], 가스레인지: ['🔥', '가스불 끄기', '냄비를 불에 올려 두고 나왔어요! 냄비가 타기 전에 서둘러 주세요', 7000, 15, 95, '껐다고요? 십년감수했네! 정말 고마워요!'], 수도: ['🚰', '수도 잠그기', '부엌 수도를 틀어 놓고 나왔어요. 물이 넘치기 전에 잠가 주세요', 5000, 13, 130, '다행이다! 부엌이 수영장이 될 뻔했어요'],
  욕조: ['🛁', '욕조 물 빼기', '욕조에 물을 받아 놓고 깜빡했어요. 물을 빼 주세요', 5000, 12, 160, '고마워요! 목욕은 저녁에 다시 해야겠네요'], 컴퓨터: ['🖥️', '컴퓨터 끄기', '컴퓨터를 켜 놓고 나왔어요. 일기가 그대로 떠 있을 텐데… 보지 말고 꺼 주세요', 4500, 11, 0, '설마 일기를 읽은 건 아니죠? 아무튼 고마워요!'] };
const fvIt = (h, w) => h?.items?.find(t => t.id === w), fvBusy = h => h.i === FV.last || ME.jobs.some(m => m.state === 'on' && stepOf(m)?.hm === h.i);
function fvHome(n, F) {   // 부탁한 주민의 집.  너무 멀거나 가까우면 아는 사람 집
  const ok = h => h && lived(h) && !fvBusy(h) && h.stepZ, h0 = houses.find(h => h.no === n.no), d0 = ok(h0) ? wayLen(F, housePos(h0)) : 0; if (d0 > 45 && d0 < 650) return [h0, d0, '우리 집']; const L = someHouses(F, 12, 60, 460).filter(q => ok(q[0])); return L.length ? [...L[0], pickOne(['이모 댁', '할머니 댁', '친구 집', '동생네 집'])] : null;
}
function fvSpot(F) {   // 길에서 조금 떨어진 풀밭 [길가의 점, 거리, 동물 자리]
  const W = walkers().map(w => [w, wayLen(F, w)]).filter(w => w[1] > 110 && w[1] < 460).slice(0, 10), keep = [QS, QC]; let o = null;
  for (const [w, d] of W) for (let k = 0; k < 10 && !o; k++) { const a = Math.random() * 6.28, r = 5 + Math.random() * 7, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r, y = TY(x, z); if (roadGap(x, z) < 2.6 || raceGap(x, z) < 12 || lotAt(x, z, 1) || shopAt(x, z, 1) || y < waterY(x, z) + .5 || Math.abs(y - w.y) > 2 || Math.abs(TY(x + .8, z) - TY(x - .8, z)) + Math.abs(TY(x, z + .8) - TY(x, z - .8)) > .7) continue; gather(V3(x, y, z), 2); if (clearAt(x, z, y, .45, 1.2, false)) o = [w, d, { x, y, z }]; }
  [QS, QC] = keep; return o;
}
function favors(n, at_, F, cl) {
  const bring = w => () => {
    const q = fvHome(n, F); if (!q) return null; const [h, d, who] = q, [pre, L, Y] = FVF[w], [i, what] = pickOne(L), no = h.no + '번지';
    return job('bring', i, `${who}에서 ${what} 가져오기`, `${pickOne(Y)}. ${who}(${no}) ${pre}${jo(w, '을', '를')} 열어서 ${jo(what, '을', '를')} 꺼내다 주세요. 지금은 아무도 없어요`, 5000 + d * 15, 140 + d * 2 / 5, [hand({ ...housePos(h), n: no }, `${what} 꺼내기`, `${no} ${pre}${w}에서 ${what} 꺼내기`, { hm: h.i, w, say: `${i} ${jo(what, '을', '를')} 꺼냈어요 · ${n.name} 님에게 가져다주세요` }), hand(at_, `${what} 건네기`, `${n.name} 님에게 ${what} 주기`, { c: 1, box: 1, say: pickOne(['바로 이거예요! 정말 고마워요', '우아, 벌써요? 덕분에 살았어요!', '같이 한 입 하실래요? 고마워요!']) })], { cl: cl('현관문은 열려 있어요. 부탁드려요!') });
  }, off = w => () => {
    const q = fvHome(n, F); if (!q) return null; const [h, d, who] = q, [i, t, y, a, b, s, say] = FVO[w], no = h.no + '번지'; if (w === '컴퓨터' && !fvIt(ensure(h.i), w)) return null;
    return job('off', i, `${who} ${t}`, `${y}. ${who}(${no})에는 지금 아무도 없어요. 끝나면 돌아오지 않아도 돼요`, a + d * b, s ? s + d / 4.5 : null, [hand({ ...housePos(h), n: no }, t, `${no}에서 ${t}`, { hm: h.i, w, off: 1, say })]);
  }, pet = () => {
    if (ME.jobs.some(m => m.pet)) return null; const s = fvSpot(F); if (!s) return null; const [c, d, p] = s, k = rint(PET.length), nm = petName(k, rint(16)), K = PET[k].K.n, near = PLACES.filter(p => !p.hid).map(p => [hyp(p, c), p.n]).sort((a, b) => a[0] - b[0])[0], h = houses.map(h => [hyp(h, c), h.no]).sort((a, b) => a[0] - b[0])[0], at = near[0] < 110 ? near[1] + ' 근처' : h[0] < 110 ? h[1] + '번지 근처' : `${where8(c.x, c.z)}쪽 길가`;
    return job('pet', K === '고양이' ? '🐈' : K === '토끼' ? '🐇' : K === '여우' ? '🦊' : '🐕', `잃어버린 ${K} ${nm} 찾기`, `산책하다가 ${K} ${jo(nm, '이', '가')} 사라졌어요. ${at}에서 봤다는 사람이 있어요. 가까이 가면 우는 소리가 들릴 거예요`, 6000 + d * 16, 190 + d * 2 / 4, [hand({ ...p, n: at }, `${nm} 부르기`, `${at}에서 ${K} ${nm} 찾기`, { pt: 1, ax: c.x, ay: c.y, az: c.z, say: `${jo(nm, '을', '를')} 찾았어요! 이제 뒤따라올 거예요` }), hand(at_, `${nm} 데려다주기`, `${n.name} 님에게 ${nm} 데려다주기`, { c: 1, pt: 1, say: `${nm}! 어디 갔었어! 정말 고마워요` })], { pet: { k, nm }, cl: cl(`${jo(nm, '을', '를')} 못 보셨어요? 여기서 기다릴게요…`) });
  }; return [pet, pet, ...Object.keys(FVF).map(bring), ...Object.keys(FVO).map(off)];
}
// ---------------------------------------------------------------- 8e_jobs가 묻는 것: 단추가 뜰 자리와 안내할 곳
function fvAt(s) { if (s.hm !== undefined) { const t = !s.off && cur === s.hm && fvIt(houses[cur], s.w); return t ? t.pos : null; } return s.pt ? FV.p.on ? FV.p : null : s; }
function fvGoal(m, s) {
  if (s.pt && !s.c) { const n = FV.p; return n.on && hyp(n, P.pos) < 11 ? { x: n.x, y: n.y + .4, z: n.z, n: s.n } : { x: s.ax, y: s.ay, z: s.az, n: s.n, r: 13 }; }
  if (s.hm === undefined || cur !== s.hm || !here?.in && s.w !== '그릴') return null; const t = fvIt(houses[cur], s.w); return t ? { ...xyz(t.pos), n: s.n, in: 1, t: t.pos.y - P.pos.y > 2.2 ? s.go + ' (위층)' : undefined } : null;
}
function fvDo(m, s) {   // 건네거나 꺼낼 때
  if (s.w) { const t = fvIt(houses[s.hm], s.w); if (t?.open && !t.open()) { t.act(); setTimeout(() => t.open() && t.act(), 1900); } } if (s.pt && !s.c) { const n = FV.p; n.joy = 3; n.hop = .5; n.K.snd(); speak(n, n.K.cry[0], 2.4); } if (s.pt && s.c) { FV.end = 40; FV.p.joy = 8; FV.p.hop = .5; FV.p.K.snd(); FV.h = xyz(m.cl); if (!FV.p.on) fvPut(m.cl); }
}
// ---------------------------------------------------------------- 동물 한 마리
{ addPet({ owner: { on: false, y: -999 } }); const n = FV.p = pets.pop(); n.item.pri = 1.6; }
function fvPut(o) {   // o 곁의 빈자리에 내려놓는다
  const n = FV.p; for (let k = 0; k < 14; k++) { const a = P.yaw + Math.PI + (k % 2 ? 1 : -1) * k * .22, r = 1.2 + (k % 3) * .4, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; gather(V3(x, o.y, z), 1.5); const q = clearAt(x, z, o.y, .3, 1, false); if (q) { Object.assign(n, { x, y: q.y, z, on: true, v: 0, stuck: 0, stop: 0, yaw: P.yaw }); return true; } } return false;
}
function fvGo(n, x, z, sp, dt) {   // 한 걸음
  const X = x - n.x, Z = z - n.z, l = Math.hypot(X, Z) || 1, m = Math.min(sp * dt, l), ox = n.x, oz = n.z, p = _f.set(n.x + X / l * m, 0, n.z + Z / l * m); n.want = Math.atan2(X, Z); gather(p, 1.2); pushOut(p, .2, n.y, n.y + .9, .4); const f = floorAt(p, .12, n.y + .5); if (Math.abs(f - n.y) > .7 || f < waterY(p.x, p.z) - .05) n.stuck += dt; else { n.x = p.x; n.z = p.z; n.y = f; n.stuck = Math.hypot(p.x - ox, p.z - oz) < m * .35 ? n.stuck + dt : 0; } n.v = lerp(n.v, sp, 1 - Math.exp(-dt * 9));
}
function fvPet(dt) {
  const n = FV.p, m = ME.jobs.find(m => m.pet && m.state === 'on'), s = m && stepOf(m); if (!s && !n.on) return; const d = hyp(n, P.pos); n.stop = Math.max(0, n.stop - dt);
  if (s) { FV.end = 0; if (FV.id !== m.id) { FV.id = m.id; hidePet(n); } if (n.k !== m.pet.k || n.name !== m.pet.nm) setPet(n, m.pet.k, m.pet.nm); } else if (FV.id) { FV.id = 0; if (!FV.end) FV.end = .01; }
  if (s && !s.c) {   // 숨어서 기다린다
    const e = hyp(s, P.pos); if (e > 110) { if (n.on) hidePet(n); return; } if (!n.on) Object.assign(n, { x: s.x, y: s.y, z: s.z, on: true, v: 0, stop: 0, stuck: 0, want: undefined }); n.v = 0; FV.cry -= dt; if (e < 24 && FV.cry < 0 && !P.veh) { FV.cry = 3.5 + Math.random() * 3; n.hop = .5; n.K.snd(); speak(n, n.K.cry[rint(2)], 2); }
  } else if (s) {   // 뒤따른다.  탈것이나 물에서는 품에 안는다
    if (P.veh || P.kart || P.swim || P.sit) { if (n.on) { hidePet(n); if (!P.swim && !FV.in) jsay(`${n.K === CAT ? '🐈' : '🐾'} ${n.name}도 함께 탔어요`, 2.2); } FV.in = 1; return; } FV.in = 0;
    if (!n.on || d > 15 || Math.abs(n.y - P.pos.y) > 3 || n.stuck > 1.2) { if (!fvPut(P.pos)) { n.stuck = 0; if (!n.on) return; } } else if (n.stop <= 0 && d > (n.v > .3 ? 1.4 : 2.1)) fvGo(n, P.pos.x, P.pos.z, Math.min(d * 1.7, P.speed + 2.5), dt); else { n.v = lerp(n.v, 0, 1 - Math.exp(-dt * 9)); n.stuck = 0; }
  } else {   // 주인 곁에 있다가 멀어지면 사라진다
    FV.end = Math.max(.01, FV.end - dt); if (d > 60 || FV.end <= .01 && !inView(n)) { hidePet(n); FV.h = null; return; } if (FV.h && hyp(n, FV.h) > 1.3 && n.stuck < 1) fvGo(n, FV.h.x, FV.h.z, 2, dt); else n.v = lerp(n.v, 0, 1 - Math.exp(-dt * 9));
  } posePet(n, dt);
}
// ---------------------------------------------------------------- 켜 두고 나온 것
function fvStep(dt) {
  const keep = [QS, QC]; fvPet(dt); [QS, QC] = keep; if ((FV.t -= dt) > 0) return; FV.t = .12; if (FV.last >= 0 && cur !== FV.last) FV.last = -1;
  if (FV.on && !ME.jobs.some(m => m.id === FV.on.fv && m.state === 'on')) { FV.on.set(0); FV.on.fv = 0; FV.on = null; }   // 포기하거나 늦었다
  for (const m of onJobs()) { const s = stepOf(m); if (s?.hm === undefined || cur !== s.hm || !houses[cur].items) continue; FV.last = cur; const t = fvIt(houses[cur], s.w); if (!t) { next(m); continue; } if (!s.off) continue; if (t.fv !== m.id) { t.set(1); t.fv = m.id; FV.on = t; } else if (!t.on()) { t.fv = 0; if (FV.on === t) FV.on = null; next(m); } }
}
{ const base = updLife; updLife = dt => { base(dt); if (!TTL.on) fvStep(dt); }; }
Object.assign(window.demo, { FV, favors, fvBusy, fvIt, fvStep, fvSpot, fvHome });
