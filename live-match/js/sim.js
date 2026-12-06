// 경기 시뮬레이션 엔진
// 실시간 피드에서 받은 "이벤트"(골·슈팅·코너킥·카드…)를 지시(directive)로 바꾸고,
// 그 이벤트가 화면에서 일어나도록 22명의 움직임을 만들어 낸다.
// 이벤트가 없는 동안에는 슈팅 없이 공을 돌리는 "중립" 플레이를 한다.
import { mulberry32 } from './rng.js';

export const L = 105, W = 68, GH = 3.66, GZ = 2.44; // 경기장 길이·너비, 골대 반폭·높이 (m)
const G = 9.81, FRIC = 0.6, BALL_R = 0.11;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hyp = Math.hypot;
const SKINS = ['#f1c9a5', '#e0ac85', '#c68863', '#8d5a3b', '#5c3a26', '#f5d6b8'];
const HAIRS = ['#1b1410', '#3a2618', '#6b4423', '#c99a5b', '#111', '#2b2b2b'];

// "4-3-3" 같은 포메이션 문자열 → 11자리 (f: 자기 골대에서의 깊이 0~1, w: 폭 0~1)
export function formation(str = '4-3-3') {
  const parts = String(str).split('-').map(n => parseInt(n, 10)).filter(n => n > 0);
  if (parts.reduce((a, b) => a + b, 0) !== 10 || parts.length < 2) return formation('4-3-3');
  const SPAN = { 1: 0, 2: 0.5, 3: 0.85, 4: 1, 5: 1.05, 6: 1.05 };
  const slots = [{ f: 0.045, w: 0.5, line: 'G' }];
  const R = parts.length;
  parts.forEach((n, ri) => {
    const f = 0.2 + (ri / (R - 1)) * 0.38;
    const line = ri === 0 ? 'D' : ri === R - 1 ? 'F' : 'M';
    for (let c = 0; c < n; c++) slots.push({ f, w: 0.5 + ((c + 0.5) / n - 0.5) * (SPAN[n] ?? 1), line });
  });
  return slots;
}

function makeTeam(side) {
  return {
    side, name: side ? 'AWAY' : 'HOME', short: side ? 'AWY' : 'HOM',
    shirt: side ? '#2563eb' : '#dc2626', shorts: side ? '#ffffff' : '#111111', num: '#ffffff',
    gk: side ? '#16a34a' : '#eab308', dir: side ? -1 : 1, score: 0, form: formation('4-3-3'), players: [],
  };
}

function makePlayer(team, i, slot, info) {
  const k = i * 7 + team.side * 3;
  return {
    team: team.side, idx: i, line: slot.line, num: info?.num ?? (i === 0 ? 1 : i + 1), name: info?.name ?? '',
    x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, kx: 0, ky: 0, face: team.dir > 0 ? 0 : Math.PI,
    phase: i * 1.3, sprint: false, walk: false, boost: 1, decide: 0, kickCool: 0, kickT: 0,
    fallen: 0, dive: 0, diveT: 0, celebrate: false, off: false, leaving: false, jump: 0, card: null, cardT: 0,
    skin: SKINS[k % SKINS.length], hair: HAIRS[(k * 3 + 1) % HAIRS.length], speedMul: 0.94 + ((i * 13 + team.side * 5) % 10) / 100,
  };
}

const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');

export class Match {
  constructor(seed = 1) {
    this.rand = mulberry32(seed);
    this.teams = [makeTeam(0), makeTeam(1)];
    this.teams.forEach(t => (t.players = t.form.map((s, i) => makePlayer(t, i, s))));
    this.ball = { x: 52.5, y: 34, z: BALL_R, vx: 0, vy: 0, vz: 0, spin: 0, owner: null, last: null, pass: null, shot: null, cross: null };
    this.phase = 'pregame'; this.phaseT = 0; this.time = 0; this.acc = 0;
    this.queue = []; this.active = null; this.restart = null; this.inNet = false;
    this.half = 1; this.firstKick = 0; this.celebrator = null; this.focus = null;
    this.possTarget = [50, 50];
    this.listeners = [];
    this.placeKickoff(0, 'pregame');
  }

  // ───────── 바깥과의 연결 ─────────
  on(fn) { this.listeners.push(fn); }
  emit(type, data = {}) { for (const fn of this.listeners) fn({ type, ...data }); }

  setTeams(meta) {
    [meta.home, meta.away].forEach((m, s) => {
      if (!m) return;
      const t = this.teams[s];
      Object.assign(t, {
        name: m.name || t.name, short: m.short || (m.name || t.short).slice(0, 3).toUpperCase(),
        shirt: m.shirt || t.shirt, shorts: m.shorts || t.shorts, num: m.num || t.num, gk: m.gk || t.gk,
      });
      t.form = formation(m.formation || '4-3-3');
      t.players = t.form.map((slot, i) => makePlayer(t, i, slot, m.players?.[i]));
    });
    this.placeKickoff(0, 'pregame');
  }

  setNames(lists) {
    lists.forEach((list, s) => list?.forEach((info, i) => {
      const p = this.teams[s].players[i];
      if (p && info) { p.name = info.name || p.name; p.num = info.num ?? p.num; }
    }));
  }

  // 경기 도중부터 보기 시작할 때: 지금 점수와 진행 상태에서 바로 시작
  setLive({ score, status, half }) {
    if (score) score.forEach((g, s) => (this.teams[s].score = g || 0));
    if (half === 2 && this.half === 1) this.swapHalves();
    if (status === 'play') { this.placeKickoff(this.half === 2 ? 1 - this.firstKick : this.firstKick, 'kickoff'); this.phaseT = 0.6; }
    else if (status === 'halftime') { this.phase = 'halftime'; }
    else if (status === 'fulltime') { this.phase = 'fulltime'; }
  }

  push(ev) { this.queue.push(ev); }
  pending() { return this.queue.filter(e => e.kind !== 'sub').length + (this.active ? 1 : 0); }

  // ───────── 도우미 ─────────
  all() { return this.teams[0].players.concat(this.teams[1].players).filter(p => !p.off); }
  mates(p) { return this.teams[p.team].players.filter(q => !q.off && q !== p); }
  opps(side) { return this.teams[1 - side].players.filter(q => !q.off); }
  gk(side) { return this.teams[side].players[0]; }
  toWorld(dir, f, w) { return dir > 0 ? [f * L, w * W] : [L - f * L, W - w * W]; }
  prog(dir, x) { return dir > 0 ? x / L : 1 - x / L; }
  goalX(dir) { return dir > 0 ? L : 0; } // 공격하는 골대의 x
  ownGoalX(dir) { return dir > 0 ? 0 : L; }
  inOwnBox(p) { const t = this.teams[p.team]; return Math.abs(p.x - this.ownGoalX(t.dir)) < 16.5 && Math.abs(p.y - 34) < 20.16; }
  possTeam() {
    if (this.phase === 'setpiece' && this.restart) return this.restart.team;
    const b = this.ball;
    if (b.owner) return b.owner.team;
    return b.last ? b.last.team : null;
  }
  nearest(list, x, y, filter = () => true) {
    let best = null, bd = 1e9;
    for (const p of list) { if (p.off || !filter(p)) continue; const d = hyp(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  bias(side) { // 점유율이 높은 팀일수록 공을 덜 뺏긴다
    const share = clamp((this.possTarget[side] || 50) / 100, 0.25, 0.75);
    return clamp((1 - share) / 0.5, 0.5, 1.6);
  }
  findPlayer(side, name) {
    const n = norm(name); if (!n) return null;
    const list = this.teams[side].players.filter(p => !p.off && p.name);
    const last = norm(String(name).trim().split(/\s+/).pop());
    return list.find(p => norm(p.name) === n) || list.find(p => n.includes(norm(p.name)) || norm(p.name).includes(n))
      || (last.length > 2 ? list.find(p => norm(p.name).includes(last)) : null) || null;
  }
  // 바뀐 보호 규칙: 지시가 진행 중이면 그 팀의 공을 상대가 함부로 뺏지 못하게
  protectedTeam() {
    const a = this.active; if (!a) return null;
    if (a.stage === 'build' || a.stage === 'penfoul') return a.team;
    if (a.stage === 'foul') return a.needTeam;
    return null;
  }

  // ───────── 진행 ─────────
  update(dt) {
    const step = 1 / 60;
    this.acc += Math.min(dt, 0.1);
    while (this.acc >= step) { this.acc -= step; this.tick(step); }
  }

  tick(dt) {
    this.time += dt;
    this.processQueue();
    if (this.active) { this.active.t += dt; this.active.stageT += dt; }
    this.phaseT -= dt;
    for (const p of this.all()) { p.sprint = false; p.walk = false; p.boost = 1; p.celebrate = false; }
    switch (this.phase) {
      case 'pregame': case 'kickoff':
        this.holdTargets();
        if (this.phase === 'kickoff' && this.phaseT <= 0) this.doKickoff();
        break;
      case 'play': this.playLogic(dt); break;
      case 'setpiece': this.setpieceLogic(dt); break;
      case 'celebrate': this.celebrateTargets(); if (this.phaseT <= 0) this.afterGoal(); break;
      case 'halftime': case 'fulltime': this.tunnelTargets(); break;
    }
    this.movePlayers(dt);
    this.moveBall(dt);
  }

  processQueue() {
    while (this.queue.length && !this.active) {
      const ev = this.queue[0];
      if (ev.kind === 'sub') { this.queue.shift(); this.instant(ev); continue; }
      if (ev.kind === 'kickoff') {
        if (this.phase === 'pregame' || this.phase === 'halftime') { this.queue.shift(); this.startPeriod(ev); }
        else if (this.phase === 'play' || this.phase === 'kickoff') this.queue.shift(); // 이미 진행 중
        return;
      }
      if (this.phase !== 'play') return;
      this.queue.shift();
      if (ev.kind === 'var') { this.instant(ev); continue; }
      if (ev.kind === 'halftime' || ev.kind === 'fulltime') {
        this.phase = ev.kind; this.ball.owner = null; this.ball.pass = null;
        this.emit('whistle', { n: ev.kind === 'fulltime' ? 3 : 2 }); this.emit(ev.kind, { score: this.score() });
        return;
      }
      this.startDirective(ev);
    }
  }

  score() { return [this.teams[0].score, this.teams[1].score]; }

  instant(ev) {
    if (ev.kind === 'sub') {
      const t = this.teams[ev.team];
      const a = this.findPlayer(ev.team, ev.player), b = this.findPlayer(ev.team, ev.assist);
      const onPitch = a || b;
      if (onPitch) onPitch.name = onPitch === a ? (ev.assist || onPitch.name) : (ev.player || onPitch.name);
      this.emit('sub', { team: ev.team, player: ev.player, assist: ev.assist, short: t.short });
    } else if (ev.kind === 'var') {
      const cancel = /cancel|disallow|취소/i.test(ev.detail || '');
      if (cancel && this.teams[ev.team].score > 0) this.teams[ev.team].score--;
      this.emit('var', { team: ev.team, detail: ev.detail, cancel, score: this.score() });
    }
  }

  swapHalves() { this.half = 2; for (const t of this.teams) t.dir = -t.dir; }

  startPeriod(ev) {
    if (this.phase === 'halftime' || ev.period === '2H') {
      if (this.half === 1) this.swapHalves();
      this.emit('reset');
      this.placeKickoff(1 - this.firstKick, 'kickoff');
    } else this.placeKickoff(this.firstKick, 'kickoff');
    this.phaseT = 1.6;
  }

  placeKickoff(kt, phase) {
    const b = this.ball;
    for (const t of this.teams) {
      t.players.forEach((p, i) => {
        if (p.off) return;
        const s = t.form[i];
        let f = Math.min(s.f * 0.82, t.side === kt ? 0.47 : 0.4);
        const [x, y] = this.toWorld(t.dir, f, s.w);
        Object.assign(p, { x, y, kx: x, ky: y, vx: 0, vy: 0, fallen: 0, dive: 0, diveT: 0, leaving: false, face: t.dir > 0 ? 0 : Math.PI });
      });
    }
    const t = this.teams[kt];
    const fwd = t.players.filter(p => p.line === 'F' && !p.off).sort((a, b2) => Math.abs(a.y - 34) - Math.abs(b2.y - 34));
    const kicker = fwd[0] || t.players[t.players.length - 1];
    const mids = t.players.filter(p => p.line === 'M' && !p.off && p !== kicker).sort((a, b2) => Math.abs(a.y - 34) - Math.abs(b2.y - 34));
    const recv = mids[0] || t.players[1];
    kicker.x = kicker.kx = 52.5 - t.dir * 0.5; kicker.y = kicker.ky = 34;
    recv.x = recv.kx = 52.5 - t.dir * 9; recv.y = recv.ky = 31;
    this.kick = { kicker, recv, team: kt };
    Object.assign(b, { x: 52.5, y: 34, z: BALL_R, vx: 0, vy: 0, vz: 0, owner: null, last: null, pass: null, shot: null, cross: null });
    this.inNet = false; this.restart = null; this.celebrator = null;
    this.phase = phase; this.phaseT = 1.6;
  }

  doKickoff() {
    const { kicker, recv } = this.kick;
    this.phase = 'play';
    this.emit('whistle', { n: 1 });
    this.pass(kicker, recv, false, { noIntercept: true });
  }

  holdTargets() { for (const p of this.all()) { p.tx = p.kx; p.ty = p.ky; } }

  tunnelTargets() {
    for (const p of this.all()) {
      p.tx = 52.5 + (p.idx - 5) * 0.9 + (p.team ? 4 : -4); p.ty = -1.5 - (p.idx % 3) * 0.8; p.walk = true;
    }
  }

  // ───────── 지시(이벤트를 화면의 장면으로) ─────────
  startDirective(ev) {
    const a = { kind: ev.kind, team: ev.team, player: ev.player, detail: ev.detail, ev, t: 0, stageT: 0, stage: 'win', side: this.rand() < 0.5 ? -1 : 1 };
    a.needTeam = ev.kind === 'card' ? 1 - ev.team : ev.team;
    a.scorer = this.findPlayer(ev.team, ev.player);
    if (ev.kind === 'goal') { a.outcome = 'goal'; a.penalty = ev.detail === 'penalty'; if (ev.detail === 'own') a.scorer = null; }
    else if (ev.kind === 'penmiss') { a.outcome = this.rand() < 0.65 ? 'saved' : 'wide'; a.penalty = true; }
    else if (ev.kind === 'shot') a.outcome = ev.detail === 'on' ? 'saved' : ev.detail === 'blocked' ? 'blocked' : 'wide';
    else if (ev.kind === 'corner') a.outcome = 'blocked';
    else if (ev.kind !== 'card') return; // 모르는 이벤트는 건너뜀
    // 득점자로 지목된 선수가 없으면 공격수 중 하나에게 맡긴다
    if (!a.scorer && ev.kind !== 'card') {
      const f = this.teams[ev.team].players.filter(p => !p.off && (p.line === 'F' || p.line === 'M'));
      a.scorer = f.length ? f[Math.floor(this.rand() * Math.min(f.length, 4)) % f.length] : null;
      if (ev.kind === 'goal' && ev.detail !== 'own') a.scorer = this.teams[ev.team].players.filter(p => !p.off && p.line === 'F')[0] || a.scorer;
    }
    this.active = a;
  }

  setStage(a, s) { a.stage = s; a.stageT = 0; }

  directiveLogic(a) {
    const b = this.ball;
    if (a.stage === 'win') {
      if (b.owner && b.owner.team === a.needTeam) this.setStage(a, a.kind === 'card' ? 'foul' : 'build');
      else if (a.stageT > (this.pending() > 4 ? 4 : 12) && b.owner) { // 마지막 수단: 가장 가까운 선수가 바로 가로챈다
        const p = this.nearest(this.teams[a.needTeam].players, b.x, b.y, q => q.idx !== 0);
        if (p && hyp(p.x - b.x, p.y - b.y) < 6) this.steal(p);
      }
    } else if ((a.stage === 'build' || a.stage === 'foul' || a.stage === 'penfoul') && b.owner && b.owner.team !== a.needTeam) {
      this.setStage(a, 'win'); // 아웃 등으로 공을 놓쳤다
    }
    if (a.stage === 'build' && b.owner && b.owner.team === a.team && a.t > 32) {
      if (a.penalty) this.penaltyFoul(this.nearest(this.opps(a.team), b.x, b.y) || b.owner, b.owner, a);
      else this.shoot(b.owner, a.outcome);
    }
    if (a.stage === 'deflect' && a.stageT > 4) this.active = null;
    if (a.t > 60 && a.kind !== 'goal' && (a.stage === 'win' || a.stage === 'build' || a.stage === 'foul')) this.active = null;
    if (a.t > 50 && a.kind === 'goal' && (a.stage === 'win' || a.stage === 'build')) { // 득점은 반드시 보여 준다
      const t = this.teams[a.team];
      const p = a.scorer && !a.scorer.off ? a.scorer : t.players.find(q => !q.off && q.idx);
      p.x = this.goalX(t.dir) - t.dir * 17; p.y = 34 + a.side * 4; this.steal(p); this.shoot(p, 'goal');
    }
  }

  // ───────── 플레이 중 ─────────
  playLogic(dt) {
    if (this.active) this.directiveLogic(this.active);
    this.computeTargets();
    const o = this.ball.owner;
    if (o) this.carrierLogic(o, dt);
    this.tackles(dt);
  }

  computeTargets() {
    const b = this.ball, pt = this.possTeam(), a = this.active;
    for (const t of this.teams) {
      const inPoss = pt === t.side;
      const pb = this.prog(t.dir, b.x);
      const by = t.dir > 0 ? b.y / W : 1 - b.y / W;
      t.players.forEach((p, i) => {
        if (p.off) return;
        if (i === 0) {
          const og = this.ownGoalX(t.dir), bd = Math.abs(b.x - og);
          p.tx = og + t.dir * clamp(1 + (bd - 22) * 0.12, 1, 10);
          p.ty = clamp(34 + (b.y - 34) * 0.2, 34 - 4, 34 + 4);
          return;
        }
        const s = t.form[i];
        let ff = s.f + (pb - 0.5) * 0.62 + (inPoss ? 0.07 : -0.03);
        if (s.line === 'D') ff = Math.min(ff, inPoss ? 0.62 : 0.52);
        ff += Math.sin(this.time * 0.23 + i + t.side) * 0.012;
        let ww = 0.5 + (s.w - 0.5) * (inPoss ? 1.1 : 0.78) + (by - 0.5) * (inPoss ? 0.18 : 0.32);
        ww += Math.sin(this.time * 0.31 + i * 1.7 + t.side * 2) * 0.02;
        [p.tx, p.ty] = this.toWorld(t.dir, clamp(ff, 0.08, 0.9), clamp(ww, 0.04, 0.96));
      });
    }
    // 패스 받는 선수
    if (b.pass && !b.owner) {
      const r = b.pass.to; r.tx = b.pass.tx; r.ty = b.pass.ty; r.sprint = true;
      const ic = b.pass.intercept;
      if (ic) { ic.tx = b.pass.ix; ic.ty = b.pass.iy; ic.sprint = true; ic.boost = 1.15; }
    }
    // 아무도 갖지 않은 공 쫓기
    if (!b.owner && !b.shot && !b.cross && (!b.pass || b.pass.t > b.pass.T + 0.3)) {
      for (const t of this.teams) {
        const gkIn = this.inOwnBox({ team: t.side, x: b.x, y: b.y });
        const p = this.nearest(t.players, b.x, b.y, q => gkIn || q.idx !== 0);
        if (p) { p.tx = b.x + b.vx * 0.35; p.ty = b.y + b.vy * 0.35; p.sprint = true; }
      }
    }
    // 압박
    if (b.owner) {
      const def = 1 - b.owner.team, o = b.owner;
      const outfield = q => q.idx !== 0 && q.fallen <= 0;
      let presser = this.nearest(this.teams[def].players, o.x, o.y, outfield);
      if (a && a.stage === 'foul' && a.team === def && a.scorer && !a.scorer.off && a.stageT < 9) presser = a.scorer;
      if (presser) {
        const d = hyp(presser.x - o.x, presser.y - o.y);
        presser.tx = o.x + o.vx * 0.25; presser.ty = o.y + o.vy * 0.25;
        presser.sprint = d < 20;
        if (a && ((a.stage === 'win' && a.needTeam === def) || (a.stage === 'foul' && a.team === def) || a.stage === 'penfoul')) { presser.sprint = true; presser.boost = 1.25; }
        const og = this.ownGoalX(this.teams[def].dir);
        const cover = this.nearest(this.teams[def].players, o.x, o.y, q => outfield(q) && q !== presser);
        if (cover) { const k = 6 / Math.max(6, hyp(og - o.x, 34 - o.y)); cover.tx = o.x + (og - o.x) * k; cover.ty = o.y + (34 - o.y) * k; }
      }
      // 득점자로 지목된 선수는 박스로 침투
      if (a && a.stage === 'build' && a.scorer && !a.scorer.off && o.team === a.team && o !== a.scorer) {
        const t = this.teams[a.team];
        if (this.prog(t.dir, b.x) > 0.48) { a.scorer.tx = this.goalX(t.dir) - t.dir * 12; a.scorer.ty = 34 + a.side * 5; a.scorer.sprint = true; }
      }
    }
    this.shotKeeper();
  }

  shotKeeper() {
    const s = this.ball.shot; if (!s || s.deflected) return;
    const k = s.gk; if (!k || k.off) return;
    k.tx = s.gx - s.dir * 0.6;
    k.ty = s.outcome === 'goal' ? 34 - Math.sign(s.ay - 34 || 1) * 1.8 : clamp(s.ay, 34 - 4, 34 + 4);
    k.sprint = true; k.boost = 1.5;
    if (s.t > s.T - 0.45 && !k.diveT) { k.dive = Math.sign(k.ty - k.y) || 1; k.diveT = 1.3; }
  }

  carrierLogic(p, dt) {
    const t = this.teams[p.team], dir = t.dir, gx = this.goalX(dir), a = this.active;
    const attacking = a && a.stage === 'build' && a.team === p.team;
    const pr = this.prog(dir, p.x);
    if (p.idx === 0) { // 골키퍼가 공을 가지면 빨리 내준다
      p.tx = p.x; p.ty = p.y; p.decide -= dt;
      if (p.decide <= 0) { const q = this.choosePass(p, false); if (q) this.pass(p, q, false); }
      return;
    }
    // 파울 장면을 기다리는 중: 패스하지 않고 드리블해서 수비가 따라붙게 한다
    if (a && (a.stage === 'foul' || a.stage === 'penfoul') && a.needTeam === p.team) {
      const gy = a.stage === 'penfoul' ? 34 + a.side * 4 : p.y;
      p.tx = clamp(p.x + dir * (a.stage === 'penfoul' ? 4 : 2), 2, L - 2); p.ty = clamp(p.y + (gy - p.y) * 0.3, 2.5, W - 2.5);
      p.sprint = false; p.walk = a.stage === 'foul';
      if (a.stageT > 7) { // 끝내 못 따라오면 가장 가까운 수비가 바로 뒤에서 넘어뜨린다
        const d = this.nearest(this.opps(p.team), p.x, p.y, q => q.idx !== 0 && q.fallen <= 0 && !q.leaving
          && (a.stage === 'penfoul' || !a.scorer || q === a.scorer || a.stageT > 12));
        if (d && hyp(d.x - p.x, d.y - p.y) < 12) {
          d.x = p.x - Math.cos(p.face) * 0.9; d.y = p.y - Math.sin(p.face) * 0.9;
          a.stage === 'foul' ? this.foul(d, p, a) : this.penaltyFoul(d, p, a);
        }
      }
      return;
    }
    let tx = p.x + dir * 7, ty = p.y + (34 - p.y) * 0.15 + Math.sin(this.time * 0.7 + p.idx) * 3;
    if (!attacking && pr > 0.68) tx = p.x - dir * 1.5; // 중립일 땐 골문 앞까지 가지 않는다
    if (attacking && pr > 0.7) ty = p.y + (34 + a.side * 3 - p.y) * 0.4;
    p.tx = clamp(tx, 2, L - 2); p.ty = clamp(ty, 2.5, W - 2.5);
    p.sprint = attacking || pr < 0.55;
    p.decide -= dt;
    if (p.decide > 0) return;
    p.decide = (0.6 + this.rand() * 1.0) * (attacking ? 0.85 : 1);
    if (attacking) {
      const dg = hyp(p.x - gx, p.y - 34);
      const hurry = this.pending() > 2;
      const isScorer = !a.scorer || a.scorer === p;
      if (a.penalty) {
        if (dg < 26 && (isScorer || a.t > 8)) { this.setStage(a, 'penfoul'); return; }
      } else if ((dg < 21 && (isScorer || a.t > 9)) || (dg < 30 && (a.t > 15 || (hurry && a.t > 4)))
        || (this.pending() > 4 && a.kind !== 'goal' && a.stageT > 1.2 && dg < 45)) { // 많이 밀리면 바로 슈팅
        this.shoot(p, a.outcome); return;
      }
    }
    if (this.rand() < (attacking ? 0.62 : 0.7)) {
      const q = this.choosePass(p, attacking);
      if (q) this.pass(p, q, attacking);
    }
  }

  choosePass(p, attacking) {
    const t = this.teams[p.team], dir = t.dir, a = this.active;
    let best = null, bs = -1e9;
    for (const q of this.mates(p)) {
      if (q.fallen > 0 || q.leaving) continue;
      const d = hyp(q.x - p.x, q.y - p.y);
      if (d < 6 || d > 45) continue;
      const qp = this.prog(dir, q.x);
      const gain = (qp - this.prog(dir, p.x)) * L;
      let s = attacking ? gain * 1.2 : gain * 0.3;
      if (!attacking && qp > 0.7) s -= 30;
      s -= Math.abs(d - 17) * 0.4;
      const opp = this.nearest(this.opps(p.team), q.x, q.y);
      s += Math.min(opp ? hyp(opp.x - q.x, opp.y - q.y) : 10, 8) * 1.2;
      if (attacking && a.scorer === q && qp > 0.58) s += 25;
      if (q.idx === 0) s -= attacking ? 99 : 15;
      s += this.rand() * 8;
      if (s > bs) { bs = s; best = q; }
    }
    return best;
  }

  // 공 차기: 땅볼은 마찰을 넣어 T초 뒤 목표에 닿게, 띄운 공은 포물선
  kickBall(p, tx, ty, opts = {}) {
    const b = this.ball, d = hyp(tx - b.x, ty - b.y) || 0.01;
    b.owner = null; b.last = p; if (p) { p.kickCool = 0.35; p.kickT = 0.25; }
    let T;
    if (opts.loft) {
      T = opts.T ?? 0.6 + d / 19;
      b.vx = (tx - b.x) / T; b.vy = (ty - b.y) / T;
      b.vz = ((opts.toZ ?? BALL_R) - b.z + 0.5 * G * T * T) / T;
    } else {
      T = opts.T ?? 0.35 + d / 16;
      const v0 = (d * FRIC) / (1 - Math.exp(-FRIC * T));
      b.vx = ((tx - b.x) / d) * v0; b.vy = ((ty - b.y) / d) * v0; b.vz = 0;
    }
    this.emit('kick', { power: Math.min(1, d / 40) });
    return T;
  }

  pass(p, q, attacking, opts = {}) {
    const b = this.ball;
    const d0 = hyp(q.x - b.x, q.y - b.y);
    const T0 = 0.4 + d0 / 16;
    const tx = clamp(q.x + q.vx * T0 * 0.6, 1.5, L - 1.5), ty = clamp(q.y + q.vy * T0 * 0.6, 1.5, W - 1.5);
    const loft = opts.loft ?? (d0 > 30 && this.rand() < 0.65);
    const T = this.kickBall(p, tx, ty, { loft, toZ: opts.toZ });
    b.pass = { to: q, tx, ty, T, t: 0, intercept: null };
    // 중립 플레이에서는 점유율에 맞춰 가끔 패스가 끊긴다
    const a = this.active;
    let rate = 0;
    if (!opts.noIntercept && !attacking) {
      if (a && a.stage === 'win' && a.needTeam !== p.team) rate = 0.7;
      else if (!a || a.stage === 'win' || a.stage === 'deflect') rate = 0.17 * this.bias(p.team);
      if (this.protectedTeam() === p.team) rate = 0;
    }
    if (rate && this.rand() < rate) {
      const mx = b.x + (tx - b.x) * 0.6, my = b.y + (ty - b.y) * 0.6;
      const ic = this.nearest(this.opps(p.team), mx, my, o => o.idx !== 0);
      if (ic && hyp(ic.x - mx, ic.y - my) < 14) {
        // 공이 지나가는 선 위에서 이 선수에게 가장 가까운 점
        const dx = tx - b.x, dy = ty - b.y, len2 = dx * dx + dy * dy || 1;
        const u = clamp(((ic.x - b.x) * dx + (ic.y - b.y) * dy) / len2, 0.25, 0.85);
        b.pass.intercept = ic; b.pass.ix = b.x + dx * u; b.pass.iy = b.y + dy * u;
      }
    }
  }

  steal(p) {
    const b = this.ball, o = b.owner;
    if (o) { o.kickCool = 0.6; if (this.rand() < 0.2) o.fallen = 1.1; }
    b.owner = p; b.last = p; b.pass = null; p.decide = 0.4 + this.rand() * 0.5;
  }

  tackles(dt) {
    const o = this.ball.owner; if (!o) return;
    const a = this.active, prot = this.protectedTeam();
    for (const p of this.opps(o.team)) {
      if (p.idx === 0 || p.fallen > 0 || hyp(p.x - o.x, p.y - o.y) > 1.05) continue;
      if (a && a.stage === 'foul' && p.team === a.team && (!a.scorer || a.scorer === p || a.stageT > 9)) { this.foul(p, o, a); return; }
      if (a && a.stage === 'penfoul' && p.team !== a.team) { this.penaltyFoul(p, o, a); return; }
      let rate = 0.55 * this.bias(o.team);
      if (a && a.stage === 'win') rate = p.team === a.needTeam ? 3 : 0;
      if (prot === o.team) rate = 0;
      if (o.idx === 0) rate = 0;
      if (this.rand() < rate * dt) { this.steal(p); return; }
    }
  }

  foul(p, o, a) {
    o.fallen = 2.0;
    const red = /red|퇴장|second/i.test(a.detail || '');
    p.card = red ? 'red' : 'yellow'; p.cardT = 3;
    this.emit('whistle', { n: 1 });
    this.emit('card', { team: a.team, player: a.player || p.name, red, short: this.teams[a.team].short });
    this.setRestart('freekick', o.team, o.x, o.y);
    if (red) p.leaving = true;
    this.active = null;
  }

  penaltyFoul(p, o, a) {
    o.fallen = 2.2;
    this.emit('whistle', { n: 1 });
    this.emit('penalty', { team: a.team, short: this.teams[a.team].short });
    const t = this.teams[a.team];
    const shooter = a.scorer && !a.scorer.off ? a.scorer : o;
    this.setStage(a, 'pen');
    this.setRestart('penalty', a.team, this.goalX(t.dir) - t.dir * 11, 34, { shooter, outcome: a.outcome });
  }

  shoot(p, outcome) {
    const b = this.ball, t = this.teams[p.team], dir = t.dir, gx = this.goalX(dir), r = this.rand;
    let ay, az;
    const side = r() < 0.5 ? -1 : 1;
    if (outcome === 'goal') { ay = 34 + side * (1.4 + r() * 1.8); az = 0.25 + r() * 1.6; }
    else if (outcome === 'saved') { ay = 34 + (r() - 0.5) * 3; az = 0.3 + r() * 1.3; }
    else if (outcome === 'wide') {
      if (r() < 0.3) { ay = 34 + (r() - 0.5) * 4; az = 3.0 + r() * 1.2; }
      else { ay = 34 + side * (4.6 + r() * 3); az = 0.3 + r() * 1.5; }
    } else { ay = 34 + (r() - 0.5) * 4; az = 0.6; }
    const d = hyp(gx - b.x, ay - b.y);
    const speed = 24 + r() * 6, T = d / speed;
    b.owner = null; b.last = p; b.pass = null; p.kickCool = 0.5; p.kickT = 0.3;
    b.vx = (gx - b.x) / T; b.vy = (ay - b.y) / T; b.vz = (az - b.z + 0.5 * G * T * T) / T;
    b.shot = { by: p, team: p.team, outcome, gx, ay, az, T, t: 0, dir, gk: this.gk(1 - p.team), deflected: false };
    const a = this.active; if (a) this.setStage(a, 'shot');
    this.emit('shot', { power: 1 });
  }

  // ───────── 세트피스 ─────────
  setRestart(type, team, x, y, extra = {}) {
    const DUR = { throw: 1.6, goalkick: 2.2, corner: 3.2, freekick: 2.6, gkhold: 1.6, penalty: 5 };
    const b = this.ball, t = this.teams[team];
    this.phase = 'setpiece';
    this.restart = { type, team, x, y, timer: DUR[type] ?? 2, ...extra };
    Object.assign(b, { owner: null, pass: null, shot: null, cross: null, x, y, z: BALL_R, vx: 0, vy: 0, vz: 0 });
    let taker;
    if (type === 'goalkick' || type === 'gkhold') taker = this.gk(team);
    else if (type === 'penalty') taker = extra.shooter;
    else if (type === 'corner') taker = this.nearest(t.players, x, y, p => p.idx !== 0 && p.line !== 'D');
    else taker = this.nearest(t.players, x, y, p => p.idx !== 0 && p.fallen <= 0);
    this.restart.taker = taker;
    if (type === 'gkhold') b.owner = taker;
  }

  setpieceLogic(dt) {
    const r = this.restart; if (!r) { this.phase = 'play'; return; }
    r.timer -= dt;
    this.computeTargets();
    const t = this.teams[r.team], dir = t.dir, gx = this.goalX(dir);
    const tk = r.taker;
    if (r.type === 'corner' || r.type === 'penalty') {
      const att = t.players.filter(p => !p.off && p.idx !== 0 && p !== tk);
      const def = this.teams[1 - r.team].players.filter(p => !p.off && p.idx !== 0);
      if (r.type === 'corner') {
        att.forEach((p, i) => {
          if (i < 6) { p.tx = gx - dir * (6 + (i % 3) * 3.5); p.ty = 34 + ((i % 2 ? 1 : -1) * (2 + Math.floor(i / 2) * 3)); }
          else { p.tx = gx - dir * (30 + i * 3); p.ty = 20 + i * 4; }
        });
        def.forEach((p, i) => {
          if (i < 7) { p.tx = gx - dir * (4.5 + (i % 3) * 3.2); p.ty = 34 + ((i % 2 ? -1 : 1) * (1.2 + Math.floor(i / 2) * 3)); }
          else { p.tx = gx - dir * 24; p.ty = 30 + i; }
        });
        const k = this.gk(1 - r.team); k.tx = gx - dir * 0.8; k.ty = 34 + (r.y < 34 ? -1 : 1);
      } else {
        att.concat(def).forEach((p, i) => { p.tx = gx - dir * (20 + (i % 3) * 1.6); p.ty = 18 + (i / 19) * 32; });
        const k = this.gk(1 - r.team); k.tx = gx - dir * 0.3; k.ty = 34; k.walk = false;
      }
    }
    // 공 앞으로 가는 키커
    if (tk && r.type !== 'gkhold') {
      if (r.type === 'throw') { tk.tx = r.x; tk.ty = r.y < 34 ? -0.4 : W + 0.4; }
      else if (r.type === 'penalty' && r.timer < 0.8) { tk.tx = r.x; tk.ty = r.y; }
      else { tk.tx = r.x - dir * (r.type === 'penalty' ? 2.5 : 0.7); tk.ty = r.y; }
      tk.sprint = r.type !== 'penalty';
    }
    if (tk && r.type === 'gkhold') { tk.tx = tk.x; tk.ty = tk.y; }
    const near = !tk || hyp(tk.x - r.x, tk.y - r.y) < (r.type === 'throw' ? 1.2 : r.type === 'penalty' ? 0.9 : 1.4);
    if (r.timer <= 0 && (near || r.timer < -3)) this.executeRestart(r);
  }

  executeRestart(r) {
    const b = this.ball, t = this.teams[r.team], dir = t.dir, tk = r.taker;
    this.restart = null; this.phase = 'play';
    b.x = r.x; b.y = r.y; b.z = BALL_R;
    if (r.type === 'penalty') { this.emit('whistle', { n: 1 }); this.shoot(tk, r.outcome); return; }
    if (r.type === 'corner') {
      const aim = { x: this.goalX(dir) - dir * (7 + this.rand() * 5), y: 34 + (this.rand() - 0.5) * 8 };
      const T = this.kickBall(tk, aim.x, aim.y, { loft: true, T: 1.4, toZ: 2.2 });
      const runner = this.nearest(t.players, aim.x, aim.y, p => p !== tk && p.idx !== 0);
      if (runner) { runner.tx = aim.x; runner.ty = aim.y; }
      b.cross = { T, t: 0, aim, team: r.team, runner };
      return;
    }
    if (r.type === 'throw') {
      b.z = 2.0;
      const q = this.nearest(t.players, r.x, r.y, p => p !== tk && p.idx !== 0) || this.choosePass(tk, false);
      if (q) this.pass(tk, q, false, { loft: true, noIntercept: true });
      return;
    }
    if (r.type === 'goalkick' || r.type === 'gkhold') {
      const cands = t.players.filter(p => !p.off && p.idx !== 0 && (r.type === 'gkhold' ? p.line !== 'F' : p.line !== 'D'));
      const q = cands[Math.floor(this.rand() * cands.length)] || t.players[1];
      if (r.type === 'gkhold') b.z = 1.0;
      this.pass(tk, q, false, { loft: r.type === 'goalkick' || hyp(q.x - b.x, q.y - b.y) > 25 });
      return;
    }
    const q = this.choosePass(tk, false) || this.nearest(t.players, r.x, r.y, p => p !== tk);
    if (q) this.pass(tk, q, false, { noIntercept: true });
  }

  // ───────── 골 ─────────
  goalScored(side) {
    const a = this.active, b = this.ball;
    if (!(a && a.kind === 'goal' && a.team === side)) { // 피드에 없는 골은 만들지 않는다 → 골킥
      this.setRestart('goalkick', 1 - side, this.ownGoalX(this.teams[1 - side].dir) + this.teams[1 - side].dir * 5.5, 34 + 9);
      return;
    }
    this.teams[side].score++;
    this.inNet = true;
    const scorer = b.shot?.by || b.last;
    this.celebrator = scorer && scorer.team === side ? scorer : this.teams[side].players.find(p => p.line === 'F' && !p.off);
    b.shot = null; b.pass = null; this.active = null;
    this.phase = 'celebrate'; this.phaseT = this.pending() > 2 ? 3.2 : 5.5;
    this.lastGoalSide = side;
    this.emit('goal', { team: side, player: a.player, detail: a.detail, score: this.score(), short: this.teams[side].short });
  }

  celebrateTargets() {
    const c = this.celebrator, side = this.lastGoalSide, t = this.teams[side];
    const fx = this.goalX(t.dir) - t.dir * 3, fy = c && c.y < 34 ? 3 : W - 3;
    for (const p of this.all()) {
      if (p === c) { p.tx = fx; p.ty = fy; p.sprint = true; p.celebrate = true; }
      else if (p.team === side && p.idx !== 0) { p.tx = (c?.x ?? fx) - t.dir * (1 + (p.idx % 4)); p.ty = (c?.y ?? fy) + ((p.idx % 3) - 1) * 1.4; p.sprint = true; p.celebrate = p.idx % 2 === 0; }
      else if (p.idx === 0 && p.team !== side) { p.tx = this.ownGoalX(this.teams[p.team].dir) + this.teams[p.team].dir * 2; p.ty = 34; p.walk = true; }
      else { p.tx = p.x; p.ty = p.y; p.walk = true; }
    }
  }

  afterGoal() {
    this.emit('reset');
    this.placeKickoff(1 - this.lastGoalSide, 'kickoff');
  }

  // ───────── 움직임 ─────────
  movePlayers(dt) {
    const list = this.all();
    const ball = this.ball;
    for (const p of list) {
      p.kickCool -= dt; p.kickT = Math.max(0, p.kickT - dt); p.jump = Math.max(0, p.jump - dt); p.cardT = Math.max(0, p.cardT - dt);
      if (p.diveT > 0) { p.diveT = Math.max(0, p.diveT - dt); if (!p.diveT) p.dive = 0; }
      if (p.leaving) { p.tx = p.x; p.ty = -3; p.walk = true; if (p.y < -2.5) { p.off = true; continue; } }
      if (p.fallen > 0) { p.fallen -= dt; p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * dt; p.y += p.vy * dt; continue; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = hyp(dx, dy);
      let max = p.walk ? 2.2 : p.sprint ? 7.4 : d > 10 ? 5.4 : d > 3 ? 4 : 2.4;
      if (p.diveT > 0) max = 9;
      max *= p.speedMul * p.boost;
      const want = Math.min(max, d * 1.6);
      const dvx = (d > 0.05 ? (dx / d) * want : 0) - p.vx, dvy = (d > 0.05 ? (dy / d) * want : 0) - p.vy;
      const A = (p.sprint ? 9 : 6) * dt, dv = hyp(dvx, dvy);
      const k = dv > A ? A / dv : 1;
      p.vx += dvx * k; p.vy += dvy * k;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const sp = hyp(p.vx, p.vy);
      const tf = sp > 0.5 ? Math.atan2(p.vy, p.vx) : Math.atan2(ball.y - p.y, ball.x - p.x);
      let da = tf - p.face; da = Math.atan2(Math.sin(da), Math.cos(da));
      p.face += da * Math.min(1, dt * (sp > 0.5 ? 10 : 3));
      p.phase += sp * dt * 2.1;
    }
    // 서로 겹치지 않게
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy);
      if (d < 0.85 && d > 1e-4) { const push = (0.85 - d) * 0.5; a.x -= (dx / d) * push; a.y -= (dy / d) * push; b.x += (dx / d) * push; b.y += (dy / d) * push; }
    }
  }

  moveBall(dt) {
    const b = this.ball;
    if (b.owner) {
      const o = b.owner;
      if (o.idx === 0 && (this.restart?.type === 'gkhold' || this.phase !== 'play')) { b.x = o.x + Math.cos(o.face) * 0.3; b.y = o.y + Math.sin(o.face) * 0.3; b.z = 1.0; }
      else { b.x = o.x + Math.cos(o.face) * 0.55; b.y = o.y + Math.sin(o.face) * 0.55; b.z = BALL_R; }
      b.vx = o.vx; b.vy = o.vy; b.vz = 0; b.spin += hyp(o.vx, o.vy) * dt * 3;
      return;
    }
    if (this.phase === 'setpiece' && this.restart) { b.vx = b.vy = b.vz = 0; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.vz -= G * dt; b.z += b.vz * dt;
    if (b.z < BALL_R) { b.z = BALL_R; b.vz = b.vz < -1.5 ? -b.vz * 0.45 : 0; }
    if (b.z <= BALL_R + 0.01) { const k = Math.exp(-FRIC * dt); b.vx *= k; b.vy *= k; }
    b.spin += hyp(b.vx, b.vy) * dt * 3;
    if (b.pass) b.pass.t += dt;
    if (b.shot) b.shot.t += dt;
    if (this.inNet) { // 그물 안
      const gl = b.x < L / 2 ? 0 : L, depth = Math.abs(b.x - gl);
      if (depth > 1.8) { b.x = gl + Math.sign(b.x - gl) * 1.8; b.vx = 0; b.vy *= 0.5; }
      if (b.z > 2.2) { b.z = 2.2; b.vz = Math.min(0, b.vz); }
      b.y = clamp(b.y, 34 - GH + 0.2, 34 + GH - 0.2);
      return;
    }
    if (this.phase !== 'play') return;
    if (b.cross) this.crossLogic(dt);
    if (b.shot) this.shotLogic();
    if (this.phase === 'play') this.outOfPlay();
    if (this.phase === 'play') this.pickups();
  }

  crossLogic(dt) {
    const b = this.ball, c = b.cross;
    c.t += dt;
    if (c.t < c.T - 0.05) return;
    // 수비가 머리로 걷어낸다
    const dir = this.teams[c.team].dir;
    const def = this.nearest(this.opps(c.team), b.x, b.y, p => p.idx !== 0) ;
    if (def) { def.jump = 0.5; def.x += (b.x - def.x) * 0.5; def.y += (b.y - def.y) * 0.5; b.last = def; }
    if (c.runner) c.runner.jump = 0.5;
    b.vx = -dir * (10 + this.rand() * 7); b.vy = (this.rand() - 0.5) * 12; b.vz = 5 + this.rand() * 3;
    b.cross = null;
    const a = this.active; if (a && (a.kind === 'corner' || a.stage === 'corner')) this.active = null;
    this.emit('header');
  }

  shotLogic() {
    const b = this.ball, s = b.shot, a = this.active;
    if (s.outcome === 'blocked' && !s.deflected) {
      const blocker = this.nearest(this.opps(s.team), b.x, b.y, p => p.idx !== 0);
      const close = blocker && hyp(blocker.x - b.x, blocker.y - b.y) < 1.3 && b.z < 2;
      if (close || s.t > Math.min(0.42, s.T * 0.5)) {
        s.deflected = true; b.shot = null;
        if (blocker) { b.last = blocker; blocker.jump = 0.3; blocker.kickCool = 0.8; }
        if (a && a.kind === 'corner') { // 코너킥이 되도록 골대 옆 골라인 밖으로 띄운다
          const T = 1.1, ty = 34 + (b.y < 34 ? -1 : 1) * (GH + 3 + this.rand() * 8), tx = s.gx + s.dir * 1.5;
          b.vx = (tx - b.x) / T; b.vy = (ty - b.y) / T; b.vz = (0.5 * G * T * T + BALL_R - b.z) / T;
          this.setStage(a, 'deflect');
        } else {
          b.vx = -s.dir * (5 + this.rand() * 6); b.vy = (this.rand() - 0.5) * 14; b.vz = 2 + this.rand() * 3;
          if (a) this.active = null;
        }
        this.emit('block');
      }
      return;
    }
    const k = s.gk;
    if (s.outcome === 'saved' && k && !k.off) {
      const near = hyp(k.x - b.x, k.y - b.y) < 1.8 && b.z < 2.7;
      const onLine = Math.abs(b.x - s.gx) < 1.2;
      if (near || onLine) {
        if (onLine && !near) { k.x = s.gx - s.dir * 0.7; k.y = clamp(b.y, 34 - GH, 34 + GH); }
        b.shot = null; this.active = null;
        this.emit('save', { team: k.team });
        this.setRestart('gkhold', k.team, k.x, k.y);
      }
    }
  }

  outOfPlay() {
    const b = this.ball, a = this.active;
    if (b.y < -0.2 || b.y > W + 0.2) {
      const team = b.last ? 1 - b.last.team : 0;
      this.setRestart('throw', team, clamp(b.x, 1, L - 1), b.y < 0 ? 0 : W);
      return;
    }
    if (b.x < -0.15 || b.x > L + 0.15) {
      const end = b.x < 0 ? 0 : L;
      const defSide = this.teams.find(t => this.ownGoalX(t.dir) === end).side;
      if (Math.abs(b.y - 34) < GH && b.z < GZ) { this.goalScored(1 - defSide); return; }
      const wasShot = !!b.shot;
      b.shot = null;
      if (b.last && b.last.team === defSide) {
        this.setRestart('corner', 1 - defSide, end === 0 ? 0.6 : L - 0.6, b.y < 34 ? 0.6 : W - 0.6);
        if (a && a.kind === 'corner') this.setStage(a, 'corner');
        this.emit('corner', { team: 1 - defSide, short: this.teams[1 - defSide].short });
      } else {
        const t = this.teams[defSide];
        this.setRestart('goalkick', defSide, this.ownGoalX(t.dir) + t.dir * 5.5, b.y < 34 ? 34 - 9 : 34 + 9);
        if (wasShot) { this.emit('miss', { team: 1 - defSide }); if (a && a.stage === 'shot') this.active = null; }
      }
    }
  }

  pickups() {
    const b = this.ball;
    if (b.owner || b.shot || b.cross) return;
    const a = this.active, prot = this.protectedTeam();
    const sp = hyp(b.vx, b.vy);
    let best = null, bd = 1e9;
    for (const p of this.all()) {
      if (p.fallen > 0 || p.kickCool > 0 || p.leaving) continue;
      const gkBox = p.idx === 0 && this.inOwnBox(p);
      const d = hyp(p.x - b.x, p.y - b.y);
      const reach = gkBox ? 1.5 : b.pass && b.pass.to === p ? 1.2 : 0.95;
      if (d > reach || b.z > (gkBox ? 2.5 : 1.8)) continue;
      if (b.pass && p.team !== b.pass.to.team && p !== b.pass.intercept && sp > 6) continue;
      if (prot !== null && b.last && b.last.team === prot && p.team !== prot && sp > 1.5) continue;
      if (d < bd) { bd = d; best = p; }
    }
    if (!best) return;
    if (best.idx === 0 && this.inOwnBox(best) && b.last && b.last.team !== best.team) {
      this.setRestart('gkhold', best.team, best.x, best.y);
      if (a && a.needTeam !== best.team && a.stage !== 'win') this.setStage(a, 'win');
      return;
    }
    b.owner = best; b.last = best; b.pass = null; b.vz = 0; b.z = BALL_R;
    best.decide = 0.25 + this.rand() * 0.5;
  }
}
