// 실시간 피드 → 표준 메시지
//  { type:'meta', home, away }                      팀 이름·색·포메이션·선발 명단
//  { type:'names', lists:[[{name,num}],…] }         명단이 늦게 왔을 때
//  { type:'baseline', score, status, half }         중간부터 볼 때의 현재 상태
//  { type:'clock', period, minute, running }        경기 시계 (분, 소수 포함)
//  { type:'event', kind, team, player, assist, detail, period, minute }
//      kind: kickoff · goal(detail normal/penalty/own) · penmiss · shot(on/off/blocked)
//            corner · card(yellow/red) · sub · var · halftime · fulltime
//  { type:'stats', possession:[h,a], shots:[h,a], onTarget:[h,a], corners:[h,a] }
//  { type:'status', text, level }
import { mulberry32 } from './rng.js';

// ───────────────────────── 데모 피드 ─────────────────────────
// 실제 리그·선수와 무관한 가상의 팀으로, 실시간 이벤트 피드를 흉내 낸다.
const CLUBS = [
  { name: '한강 FC', short: 'HAN', shirt: '#d62839', shorts: '#1d1d1f', num: '#ffffff', gk: '#f2c14e' },
  { name: '남산 유나이티드', short: 'NAM', shirt: '#4ea8de', shorts: '#ffffff', num: '#0b2540', gk: '#2a9d4b' },
  { name: '서해 시티', short: 'SEO', shirt: '#f4a259', shorts: '#2b2d42', num: '#2b2d42', gk: '#8d99ae' },
  { name: '백두 레인저스', short: 'BAK', shirt: '#2a9d8f', shorts: '#ffffff', num: '#ffffff', gk: '#e76f51' },
  { name: '동해 웨이브', short: 'DON', shirt: '#ffffff', shorts: '#1d3557', num: '#1d3557', gk: '#ffb703' },
  { name: '제주 오름', short: 'JEJ', shirt: '#7b2cbf', shorts: '#f8f9fa', num: '#ffffff', gk: '#80ed99' },
];
const SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const GIV = ['도윤', '서준', '하준', '시우', '지호', '준우', '건우', '현우', '유찬', '지환', '승민', '민재', '태오', '윤호', '우진', '선우', '은찬', '이안', '로운', '한결', '지성', '재윤', '동하', '범준'];
const FORMS = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '4-1-4-1'];

function poisson(r, lambda) { let k = 0, p = Math.exp(-lambda), s = p; const u = r(); while (u > s && k < 8) { k++; p *= lambda / k; s += p; } return k; }

export class DemoFeed {
  constructor({ seed = (Date.now() % 1e6) | 0, secPerMin = 8 } = {}) {
    this.seed = seed; this.secPerMin = secPerMin; this.rand = mulberry32(seed);
    this.build();
  }

  build() {
    const r = this.rand, pick = a => a[Math.floor(r() * a.length)];
    const i1 = Math.floor(r() * CLUBS.length); let i2 = Math.floor(r() * (CLUBS.length - 1)); if (i2 >= i1) i2++;
    const used = new Set();
    const name = () => { for (let k = 0; k < 50; k++) { const n = pick(SUR) + pick(GIV); if (!used.has(n)) { used.add(n); return n; } } return pick(SUR) + pick(GIV); };
    const mkTeam = c => {
      const form = pick(FORMS);
      const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 17, 19, 20, 22, 23];
      const players = Array.from({ length: 11 }, (_, i) => ({ name: name(), num: i === 0 ? 1 : nums[i] }));
      const parts = form.split('-').map(Number);
      players.forEach((p, i) => { p.line = i === 0 ? 'G' : i <= parts[0] ? 'D' : i > 10 - parts[parts.length - 1] ? 'F' : 'M'; });
      const bench = Array.from({ length: 5 }, (_, i) => ({ name: name(), num: [12, 15, 18, 21, 27][i] }));
      return { ...c, formation: form, players, bench };
    };
    this.home = mkTeam(CLUBS[i1]); this.away = mkTeam(CLUBS[i2]);
    this.added = [1 + Math.floor(r() * 3), 2 + Math.floor(r() * 4)];
    const ev = [];
    // 경기 시간 → (전반/후반, 분)
    const at = m => (m <= 45 ? { period: '1H', minute: m } : { period: '2H', minute: m });
    const rMin = (a = 1, b = 90) => a + r() * (b - a);
    const scorerOf = (side) => {
      const ps = (side ? this.away : this.home).players;
      const w = ps.map(p => (p.line === 'F' ? 4 : p.line === 'M' ? 2 : p.line === 'D' ? 0.5 : 0));
      let u = r() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ps.length; i++) { u -= w[i]; if (u <= 0) return ps[i].name; }
      return ps[9].name;
    };
    const goals = [Math.min(5, poisson(r, 1.45)), Math.min(5, poisson(r, 1.1))];
    for (let s = 0; s < 2; s++) {
      for (let g = 0; g < goals[s]; g++) {
        const u = r();
        const detail = u < 0.1 ? 'penalty' : u < 0.14 ? 'own' : 'normal';
        const player = detail === 'own' ? scorerOf(1 - s) : scorerOf(s);
        const m = rMin(3, 89);
        ev.push({ kind: 'goal', team: s, player, detail, ...at(m) });
        if (r() < 0.22) ev.push({ kind: 'var', team: s, detail: '골 확인', ...at(m + 0.8) });
      }
      const nShots = 8 + Math.floor(r() * 8);
      for (let k = 0; k < nShots; k++) {
        const u = r();
        ev.push({ kind: 'shot', team: s, player: scorerOf(s), detail: u < 0.34 ? 'on' : u < 0.58 ? 'blocked' : 'off', ...at(rMin(2, 90)) });
      }
      const nCorners = 3 + Math.floor(r() * 5);
      for (let k = 0; k < nCorners; k++) ev.push({ kind: 'corner', team: s, ...at(rMin(2, 90)) });
      // 교체 3번
      const team = s ? this.away : this.home;
      const outs = team.players.slice(1).sort(() => r() - 0.5).slice(0, 3);
      outs.forEach((o, k) => ev.push({ kind: 'sub', team: s, player: o.name, assist: team.bench[k].name, ...at(rMin(56, 86)) }));
    }
    const nCards = 1 + Math.floor(r() * 4);
    for (let k = 0; k < nCards; k++) {
      const s = r() < 0.5 ? 0 : 1, ps = (s ? this.away : this.home).players.filter(p => p.line !== 'G');
      ev.push({ kind: 'card', team: s, player: pick(ps).name, detail: r() < 0.08 ? 'red' : 'yellow', ...at(rMin(8, 90)) });
    }
    if (r() < 0.1) { const s = r() < 0.5 ? 0 : 1; ev.push({ kind: 'penmiss', team: s, player: scorerOf(s), ...at(rMin(10, 88)) }); }

    // 시간순 정렬 + 너무 붙은 이벤트는 조금씩 밀기 (같은 반 안에서)
    const key = e => (e.period === '2H' ? 1000 : 0) + e.minute;
    ev.sort((a, b) => key(a) - key(b));
    for (let i = 1; i < ev.length; i++) {
      const p = ev[i - 1], e = ev[i];
      if (p.period === e.period && e.minute - p.minute < 0.9 && e.kind !== 'var') e.minute = p.minute + 0.9 + r() * 0.4;
    }
    // 전반 추가시간을 넘긴 이벤트는 후반으로
    for (const e of ev) if (e.period === '1H' && e.minute > 45 + this.added[0] - 0.3) { e.period = '2H'; e.minute = 46 + r(); }
    ev.sort((a, b) => key(a) - key(b));
    this.timeline = [
      { kind: 'kickoff', period: '1H', minute: 0 },
      ...ev.filter(e => e.period === '1H'),
      { kind: 'halftime', period: '1H', minute: 45 + this.added[0] },
      { kind: 'kickoff', period: '2H', minute: 45 },
      ...ev.filter(e => e.period === '2H'),
      { kind: 'fulltime', period: '2H', minute: 90 + this.added[1] },
    ];
  }

  start(emit) {
    this.emit = emit;
    this.period = 'PRE'; this.minute = 0; this.cursor = 0; this.wait = 2.5; this.clockAcc = 0;
    this.stats = { shots: [0, 0], onTarget: [0, 0], corners: [0, 0], possession: [50, 50] };
    this.possDrift = (this.rand() - 0.5) * 16;
    const strip = t => ({ name: t.name, short: t.short, shirt: t.shirt, shorts: t.shorts, num: t.num, gk: t.gk, formation: t.formation, players: t.players.map(p => ({ name: p.name, num: p.num })) });
    emit({ type: 'meta', home: strip(this.home), away: strip(this.away), source: '데모 피드' });
    emit({ type: 'status', text: `· 1분 = ${this.secPerMin}초` });
    this.emitStats();
    let last = performance.now();
    this.timer = setInterval(() => { const now = performance.now(); this.tick((now - last) / 1000); last = now; }, 100);
  }

  stop() { clearInterval(this.timer); }

  tick(dt) {
    if (this.period === 'FT') return;
    if (this.period === 'PRE' || this.period === 'HT') {
      this.wait -= dt;
      if (this.wait > 0) return;
      this.period = this.period === 'PRE' ? '1H' : '2H';
      this.minute = this.period === '1H' ? 0 : 45;
    } else {
      this.minute += dt / this.secPerMin;
    }
    while (this.cursor < this.timeline.length) {
      const e = this.timeline[this.cursor];
      if (e.period !== this.period || e.minute > this.minute) break;
      this.cursor++;
      this.fire(e);
      if (e.kind === 'halftime') { this.period = 'HT'; this.wait = Math.min(6, this.secPerMin * 1.2); break; }
      if (e.kind === 'fulltime') { this.period = 'FT'; break; }
    }
    this.clockAcc += dt;
    if (this.clockAcc > 0.25) { this.clockAcc = 0; this.emit({ type: 'clock', period: this.period, minute: this.minute, running: this.period === '1H' || this.period === '2H' }); }
    if (Math.floor(this.minute) % 3 === 0 && Math.floor(this.minute) !== this.lastStatMin && (this.period === '1H' || this.period === '2H')) {
      this.lastStatMin = Math.floor(this.minute);
      const h = Math.round(clamp(50 + this.possDrift + (this.rand() - 0.5) * 10, 30, 70));
      this.stats.possession = [h, 100 - h];
      this.emitStats();
    }
  }

  fire(e) {
    const s = this.stats;
    if (e.kind === 'goal') { if (e.detail !== 'own') { s.shots[e.team]++; s.onTarget[e.team]++; } }
    if (e.kind === 'shot') { s.shots[e.team]++; if (e.detail === 'on') s.onTarget[e.team]++; }
    if (e.kind === 'penmiss') s.shots[e.team]++;
    if (e.kind === 'corner') s.corners[e.team]++;
    this.emit({ type: 'event', ...e, id: `${e.period}-${e.minute.toFixed(2)}-${e.kind}-${e.team}` });
    if (['goal', 'shot', 'corner', 'penmiss'].includes(e.kind)) this.emitStats();
  }

  emitStats() { const s = this.stats; this.emit({ type: 'stats', possession: [...s.possession], shots: [...s.shots], onTarget: [...s.onTarget], corners: [...s.corners] }); }
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ───────────────────────── API-Football (api-sports.io) ─────────────────────────
// 진행 중인 경기의 이벤트(골·카드·교체·VAR)와 통계(슈팅·코너킥·점유율)를 주기적으로 받아
// 표준 메시지로 바꾼다. 통계가 늘어난 만큼 슈팅·코너킥 이벤트를 만들어 낸다.
const BASE = 'https://v3.football.api-sports.io';
const KEEP_STATUS = { NS: 'pregame', TBD: 'pregame', '1H': 'play', '2H': 'play', ET: 'play', HT: 'halftime', BT: 'halftime', P: 'play', LIVE: 'play', FT: 'fulltime', AET: 'fulltime', PEN: 'fulltime', SUSP: 'halftime', INT: 'halftime' };

async function apiGet(key, path) {
  let res;
  try { res = await fetch(BASE + path, { headers: { 'x-apisports-key': key } }); }
  catch (e) { throw new Error('API에 연결하지 못했어요. 네트워크나 브라우저 차단(CORS)을 확인해 주세요.'); }
  if (!res.ok) throw new Error(`API 오류 (HTTP ${res.status})`);
  const j = await res.json();
  const errs = j.errors;
  const n = Array.isArray(errs) ? errs.length : errs ? Object.keys(errs).length : 0;
  if (n) throw new Error('API: ' + (Array.isArray(errs) ? errs.join(' / ') : Object.values(errs).join(' / ')));
  return j.response || [];
}

const statOf = (list, type) => {
  const s = list?.find(x => x.type === type);
  if (!s || s.value == null) return 0;
  return typeof s.value === 'string' ? parseInt(s.value, 10) || 0 : s.value;
};

const hex = c => (c && /^[0-9a-f]{6}$/i.test(c) ? '#' + c : null);

export class ApiFootballFeed {
  constructor({ key, fixtureId, pollSec = 30 }) {
    this.key = key; this.fixtureId = fixtureId; this.pollSec = pollSec;
    this.seen = new Set(); this.init = false; this.requests = 0;
  }

  static async listLive(key) {
    const list = await apiGet(key, '/fixtures?live=all');
    return list.map(f => ({
      id: f.fixture.id, league: `${f.league?.country ?? ''} ${f.league?.name ?? ''}`.trim(),
      home: f.teams.home.name, away: f.teams.away.name, goals: [f.goals.home ?? 0, f.goals.away ?? 0],
      elapsed: f.fixture.status.elapsed, status: f.fixture.status.short,
    }));
  }

  start(emit) {
    this.emit = emit;
    this.poll();
    this.timer = setInterval(() => this.poll(), this.pollSec * 1000);
  }
  stop() { clearInterval(this.timer); }

  async poll() {
    let fx;
    try {
      this.requests++;
      [fx] = await apiGet(this.key, '/fixtures?id=' + this.fixtureId);
      if (!fx) throw new Error('경기를 찾을 수 없어요.');
    } catch (e) { this.emit({ type: 'status', text: e.message, level: 'error' }); return; }

    const homeId = fx.teams.home.id;
    const side = id => (id === homeId ? 0 : 1);
    const st = fx.fixture.status.short, elapsed = fx.fixture.status.elapsed ?? 0;
    const period = st === '2H' || st === 'ET' || st === 'P' ? '2H' : st === 'HT' || st === 'BT' ? 'HT' : st === '1H' ? '1H' : KEEP_STATUS[st] === 'fulltime' ? 'FT' : 'PRE';
    const score = [fx.goals.home ?? 0, fx.goals.away ?? 0];

    if (!this.init) {
      this.init = true;
      const team = (t, li) => {
        const c = li?.team?.colors;
        const order = (li?.startXI || []).map(x => x.player).sort((a, b) => gridKey(a.grid) - gridKey(b.grid));
        return {
          name: t.name, short: t.name.replace(/[^A-Za-z가-힣]/g, '').slice(0, 3).toUpperCase(),
          shirt: hex(c?.player?.primary), num: hex(c?.player?.number), gk: hex(c?.goalkeeper?.primary),
          formation: li?.formation, players: order.map(p => ({ name: p.name, num: p.number })),
        };
      };
      const li = fx.lineups || [];
      const lh = li.find(x => x.team.id === homeId), la = li.find(x => x.team.id !== homeId);
      this.hadLineups = !!(lh && la);
      this.emit({ type: 'meta', home: team(fx.teams.home, lh), away: team(fx.teams.away, la), source: fx.league?.name || 'API-Football' });
      for (const e of fx.events || []) this.seen.add(evKey(e));
      this.score = score; this.status = st;
      this.prevStats = this.readStats(fx, side);
      this.emit({ type: 'baseline', score, status: KEEP_STATUS[st] || 'pregame', half: period === '2H' ? 2 : 1 });
      this.emit({ type: 'status', text: `${fx.league?.name ?? ''} · ${this.pollSec}초마다 갱신` });
    } else {
      if (!this.hadLineups && fx.lineups?.length === 2) {
        this.hadLineups = true;
        const lists = [homeId, null].map(id => {
          const li = fx.lineups.find(x => (id ? x.team.id === id : x.team.id !== homeId));
          return (li?.startXI || []).map(x => x.player).sort((a, b) => gridKey(a.grid) - gridKey(b.grid)).map(p => ({ name: p.name, num: p.number }));
        });
        this.emit({ type: 'names', lists });
      }
      // 상태 변화 → 킥오프/하프타임/종료
      if (st !== this.status) {
        const prev = this.status; this.status = st;
        if (st === '1H') this.emitEvent({ kind: 'kickoff', period: '1H', minute: 0 });
        else if (st === 'HT') this.emitEvent({ kind: 'halftime', period: '1H', minute: 45 });
        else if (st === '2H' && prev !== '2H') this.emitEvent({ kind: 'kickoff', period: '2H', minute: 45 });
        else if (KEEP_STATUS[st] === 'fulltime') this.pendingFT = true;
      }
      // 통계 차이 → 슈팅·코너킥
      const now = this.readStats(fx, side), prev = this.prevStats; this.prevStats = now;
      const newEvents = (fx.events || []).filter(e => !this.seen.has(evKey(e)));
      newEvents.forEach(e => this.seen.add(evKey(e)));
      const delta = [score[0] - this.score[0], score[1] - this.score[1]];
      this.score = score;
      const synth = [];
      for (let s = 0; s < 2; s++) {
        const goalsHere = newEvents.filter(e => e.type === 'Goal' && !/missed/i.test(e.detail) && !/own/i.test(e.detail) && side(e.team.id) === s).length;
        const add = (n, mk) => { for (let k = 0; k < Math.max(0, n); k++) synth.push(mk()); };
        add(now.on[s] - prev.on[s] - goalsHere, () => ({ kind: 'shot', team: s, detail: 'on' }));
        add(now.corners[s] - prev.corners[s], () => ({ kind: 'corner', team: s }));
        add(now.off[s] - prev.off[s], () => ({ kind: 'shot', team: s, detail: 'off' }));
        add(now.blocked[s] - prev.blocked[s], () => ({ kind: 'shot', team: s, detail: 'blocked' }));
      }
      synth.slice(0, 4).forEach(e => this.emitEvent({ ...e, period, minute: elapsed, synthetic: true }));
      newEvents.sort((a, b) => (a.time.elapsed + (a.time.extra || 0) / 100) - (b.time.elapsed + (b.time.extra || 0) / 100));
      for (const e of newEvents) {
        const ne = this.normalize(e, side, delta, period);
        if (ne) this.emitEvent(ne);
      }
      if (this.pendingFT) { this.pendingFT = false; this.emitEvent({ kind: 'fulltime', period: '2H', minute: elapsed }); }
      this.emitStats(now);
    }
    if (this.prevStats && !this.statsSent) { this.statsSent = true; this.emitStats(this.prevStats); }
    this.emit({ type: 'clock', period, minute: elapsed + (fx.fixture.status.extra || 0), running: period === '1H' || period === '2H', real: true });
  }

  readStats(fx, side) {
    const out = { on: [0, 0], off: [0, 0], blocked: [0, 0], total: [0, 0], corners: [0, 0], possession: [50, 50] };
    for (const t of fx.statistics || []) {
      const s = side(t.team.id), l = t.statistics;
      out.on[s] = statOf(l, 'Shots on Goal'); out.off[s] = statOf(l, 'Shots off Goal'); out.blocked[s] = statOf(l, 'Blocked Shots');
      out.total[s] = statOf(l, 'Total Shots'); out.corners[s] = statOf(l, 'Corner Kicks'); out.possession[s] = statOf(l, 'Ball Possession') || 50;
    }
    return out;
  }

  emitStats(s) { this.emit({ type: 'stats', possession: s.possession, shots: s.total, onTarget: s.on, corners: s.corners }); }

  emitEvent(e) { this.emit({ type: 'event', id: `${e.kind}-${e.period}-${e.minute}-${Math.random().toString(36).slice(2, 7)}`, ...e }); }

  normalize(e, side, delta, period) {
    const team = side(e.team?.id), minute = (e.time?.elapsed ?? 0) + (e.time?.extra || 0);
    const base = { team, player: e.player?.name || '', assist: e.assist?.name || '', period, minute };
    const type = (e.type || '').toLowerCase(), detail = e.detail || '';
    if (type === 'goal') {
      if (/missed/i.test(detail)) return { ...base, kind: 'penmiss' };
      let scoring = /own/i.test(detail) ? 1 - team : team;
      // 점수 변화와 맞춰 본다 (자책골 표기가 공급사마다 달라서)
      if (delta[scoring] <= 0 && delta[1 - scoring] > 0) scoring = 1 - scoring;
      delta[scoring]--;
      return { ...base, kind: 'goal', team: scoring, detail: /own/i.test(detail) ? 'own' : /penalty/i.test(detail) ? 'penalty' : 'normal' };
    }
    if (type === 'card') return { ...base, kind: 'card', detail: /red|second/i.test(detail) ? 'red' : 'yellow' };
    if (type === 'subst') return { ...base, kind: 'sub' };
    if (type === 'var') return { ...base, kind: 'var', detail };
    return null;
  }
}

function gridKey(g) { if (!g) return 999; const [r, c] = g.split(':').map(Number); return r * 10 + c; }
function evKey(e) { return [e.time?.elapsed, e.time?.extra, e.type, e.detail, e.player?.id ?? e.player?.name, e.team?.id].join('|'); }
