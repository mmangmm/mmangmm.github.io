import { Match } from './sim.js';
import { Renderer } from './render.js';
import { DemoFeed, ApiFootballFeed } from './feeds.js';
import { Sound } from './sound.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const renderer = new Renderer($('#pitch'));
const sound = new Sound();
let match = new Match(1), feed = null;
let clock = { period: 'PRE', minute: 0, running: false, at: performance.now(), real: false };
let banners = [], bannerT = 0;

// ───────── 피드 메시지 ─────────
function onFeed(msg) {
  switch (msg.type) {
    case 'meta':
      match.setTeams(msg);
      paintTeams();
      $('#source').textContent = msg.source || '';
      break;
    case 'names': match.setNames(msg.lists); break;
    case 'baseline': match.setLive(msg); break;
    case 'clock': clock = { ...msg, at: performance.now() }; break;
    case 'stats': paintStats(msg); match.possTarget = msg.possession; break;
    case 'status': $('#status').textContent = msg.text; $('#status').dataset.level = msg.level || ''; break;
    case 'event': logEvent(msg); match.push(msg); break;
  }
}

function paintTeams() {
  const [h, a] = match.teams;
  $('#hName').textContent = h.short; $('#aName').textContent = a.short;
  $('#hName').title = h.name; $('#aName').title = a.name;
  $('#hKit').style.background = h.shirt; $('#aKit').style.background = a.shirt;
  document.documentElement.style.setProperty('--home', h.shirt);
  document.documentElement.style.setProperty('--away', a.shirt);
  $('#stHome').textContent = h.name; $('#stAway').textContent = a.name;
}

function paintStats(s) {
  $('#possH').style.width = s.possession[0] + '%';
  $('#possTxt').textContent = `${s.possession[0]}% · ${s.possession[1]}%`;
  $('#shots').textContent = `${s.shots[0]} (${s.onTarget[0]}) · ${s.shots[1]} (${s.onTarget[1]})`;
  $('#corners').textContent = `${s.corners[0]} · ${s.corners[1]}`;
}

const ICON = { goal: '⚽', penmiss: '❌', shot: '🎯', corner: '🚩', card: '🟨', sub: '🔁', var: '📺', kickoff: '▶', halftime: '⏸', fulltime: '🏁' };

function describe(e) {
  const t = match.teams[e.team] || {}, who = e.player ? ` ${e.player}` : '';
  switch (e.kind) {
    case 'goal': return e.detail === 'own' ? `골! (${t.short}) ·${who} 자책골` : `골!${who} (${t.short})${e.detail === 'penalty' ? ' · 페널티킥' : ''}`;
    case 'penmiss': return `페널티킥 실축${who} (${t.short})`;
    case 'shot': return `${e.detail === 'on' ? '유효 슈팅' : e.detail === 'blocked' ? '슈팅 막힘' : '슈팅 빗나감'}${who} (${t.short})`;
    case 'corner': return `코너킥 (${t.short})`;
    case 'card': return `${e.detail === 'red' ? '퇴장' : '경고'}${who} (${t.short})`;
    case 'sub': return `교체 (${t.short}) ${e.player || ''} ↔ ${e.assist || ''}`;
    case 'var': return `VAR (${t.short}) ${e.detail || ''}`;
    case 'kickoff': return e.period === '2H' ? '후반 시작' : '경기 시작';
    case 'halftime': return '전반 종료';
    case 'fulltime': return '경기 종료';
  }
  return e.kind;
}

function minuteLabel(e) {
  if (e.minute == null) return '';
  const m = Math.floor(e.minute);
  if (e.period === '1H' && m >= 45 && e.kind !== 'halftime') return `45+${m - 44}'`;
  if (e.period === '2H' && m >= 90 && e.kind !== 'fulltime') return `90+${m - 89}'`;
  return `${Math.max(1, Math.ceil(e.minute))}'`;
}

function logEvent(e) {
  const li = document.createElement('li');
  li.className = 'ev ev-' + e.kind + (e.detail === 'red' ? ' red' : '');
  li.style.setProperty('--tc', match.teams[e.team]?.shirt || '#888');
  li.innerHTML = `<time>${esc(minuteLabel(e))}</time><span class="ic">${e.kind === 'card' && e.detail === 'red' ? '🟥' : ICON[e.kind] || '·'}</span><span class="tx">${esc(describe(e))}</span>${e.synthetic ? '<em title="통계 변화로 추정한 이벤트">추정</em>' : ''}`;
  const log = $('#log');
  log.prepend(li);
  while (log.children.length > 60) log.lastChild.remove();
}

// ───────── 시뮬레이션이 만든 장면 ─────────
function onSim(e) {
  const t = match.teams[e.team] || {};
  switch (e.type) {
    case 'whistle': sound.whistle(e.n); break;
    case 'kick': case 'shot': sound.kick(e.power); break;
    case 'goal':
      banner({ big: 'GOAL!', small: `${e.player || ''}${e.detail === 'own' ? ' (자책골)' : e.detail === 'penalty' ? ' (PK)' : ''}`, color: t.shirt, ms: 4200 });
      sound.roar(0.55, 5); renderer.excite = 3; flashScore(); break;
    case 'save': banner({ big: '선방!', small: match.teams[e.team].short, ms: 1800 }); sound.roar(0.25, 2); break;
    case 'miss': banner({ big: '아쉽게 빗나감', ms: 1600 }); sound.roar(0.2, 1.6); break;
    case 'block': banner({ big: '슈팅 블록', ms: 1400 }); break;
    case 'corner': banner({ big: '코너킥', small: e.short, ms: 1500 }); break;
    case 'penalty': banner({ big: '페널티킥!', small: e.short, color: t.shirt, ms: 2600 }); sound.roar(0.35, 3); break;
    case 'card': banner({ big: e.red ? '퇴장' : '경고', small: `${e.player || ''} (${e.short})`, card: e.red ? 'red' : 'yellow', ms: 2600 }); break;
    case 'sub': banner({ big: '교체', small: `${e.short} · ${e.player || ''} ↔ ${e.assist || ''}`, ms: 2200 }); break;
    case 'var': banner({ big: e.cancel ? 'VAR · 골 취소' : 'VAR 확인', small: e.detail || '', ms: 2600 }); if (e.cancel) flashScore(); break;
    case 'halftime': banner({ big: '하프타임', small: scoreText(), ms: 3500 }); break;
    case 'fulltime': banner({ big: '경기 종료', small: scoreText(), ms: 8000 }); sound.roar(0.3, 3); break;
    case 'reset': renderer.wipe = 1; break;
  }
}

const scoreText = () => `${match.teams[0].short} ${match.teams[0].score} : ${match.teams[1].score} ${match.teams[1].short}`;

function banner(b) { banners.push(b); if (banners.length > 4) banners.splice(1, banners.length - 4); }

function runBanners(dt) {
  const el = $('#banner');
  if (bannerT > 0) { bannerT -= dt * 1000; if (bannerT <= 0) el.classList.remove('show'); return; }
  if (!banners.length) return;
  const b = banners.shift();
  el.innerHTML = `${b.card ? `<i class="card ${b.card}"></i>` : ''}<b>${esc(b.big)}</b>${b.small ? `<span>${esc(b.small)}</span>` : ''}`;
  el.style.setProperty('--bc', b.color || 'rgba(255,255,255,.25)');
  el.classList.toggle('big', b.big === 'GOAL!');
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  bannerT = b.ms || 2000;
  // 배너가 밀리면 짧게
  if (banners.length > 1) bannerT = Math.min(bannerT, 1400);
}

function flashScore() { const s = $('#score'); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); }

// ───────── 시계 ─────────
function paintClock() {
  let m = clock.minute;
  if (clock.real && clock.running) m += Math.min(0.99, (performance.now() - clock.at) / 60000);
  const mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
  const label = { PRE: '킥오프 전', '1H': '전반', HT: '하프타임', '2H': '후반', FT: '종료' }[clock.period] || '';
  $('#clock').textContent = clock.period === 'PRE' ? '00:00' : `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  $('#period').textContent = label;
  $('#score').textContent = `${match.teams[0].score} - ${match.teams[1].score}`;
  const q = match.pending();
  $('#queue').textContent = q ? `장면 재생 대기 ${q}` : '실시간';
}

// ───────── 시작 ─────────
function begin(newFeed) {
  sound.init();
  stop();
  match = new Match((Math.random() * 1e9) | 0);
  match.on(onSim);
  feed = newFeed;
  $('#log').innerHTML = '';
  banners = []; bannerT = 0; $('#banner').classList.remove('show');
  clock = { period: 'PRE', minute: 0, running: false, at: performance.now(), real: false };
  paintStats({ possession: [50, 50], shots: [0, 0], onTarget: [0, 0], corners: [0, 0] });
  $('#start').hidden = true; $('#hud').hidden = false;
  feed.start(onFeed);
}

function stop() { if (feed) feed.stop(); feed = null; }

$('#demoGo').addEventListener('click', () => begin(new DemoFeed({ secPerMin: +$('#speed').value })));

const keyInput = $('#apiKey');
keyInput.value = localStorage.getItem('liveMatch.apiKey') || '';
$('#apiFind').addEventListener('click', async () => {
  const key = keyInput.value.trim();
  const out = $('#apiList'), msg = $('#apiMsg');
  if (!key) { msg.textContent = 'API 키를 넣어 주세요.'; return; }
  localStorage.setItem('liveMatch.apiKey', key);
  msg.textContent = '진행 중인 경기를 찾는 중…'; out.innerHTML = '';
  try {
    const list = await ApiFootballFeed.listLive(key);
    if (!list.length) { msg.textContent = '지금 진행 중인 경기가 없어요.'; return; }
    msg.textContent = `${list.length}경기 진행 중 — 하나를 고르세요.`;
    out.innerHTML = list.map(f => `<button class="fx" data-id="${f.id}"><small>${esc(f.league)}</small><span>${esc(f.home)} <b>${f.goals[0]} - ${f.goals[1]}</b> ${esc(f.away)}</span><em>${esc(f.status)} ${f.elapsed ?? ''}'</em></button>`).join('');
  } catch (e) { msg.textContent = e.message; }
});
$('#apiList').addEventListener('click', e => {
  const b = e.target.closest('.fx'); if (!b) return;
  begin(new ApiFootballFeed({ key: keyInput.value.trim(), fixtureId: +b.dataset.id, pollSec: +$('#poll').value }));
});
$('#apiForget').addEventListener('click', () => { localStorage.removeItem('liveMatch.apiKey'); keyInput.value = ''; $('#apiMsg').textContent = '저장된 키를 지웠어요.'; });

$('#menu').addEventListener('click', () => { stop(); $('#hud').hidden = true; $('#start').hidden = false; });
document.querySelectorAll('[data-cam]').forEach(b => b.addEventListener('click', () => {
  renderer.mode = b.dataset.cam;
  document.querySelectorAll('[data-cam]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));
$('#sound').addEventListener('click', () => { sound.init(); sound.setOn(!sound.on); $('#sound').setAttribute('aria-pressed', String(sound.on)); });
$('#feedToggle').addEventListener('click', () => $('#feed').classList.toggle('open'));
addEventListener('keydown', e => {
  if ($('#hud').hidden) return;
  const k = { 1: 'broadcast', 2: 'tactical', 3: 'close' }[e.key];
  if (k) document.querySelector(`[data-cam="${k}"]`).click();
});

// 주소로 바로 시작: ?demo=1&speed=4&seed=42
const qs = new URLSearchParams(location.search);
if (qs.has('demo')) begin(new DemoFeed({ secPerMin: +(qs.get('speed') || 8), seed: qs.has('seed') ? +qs.get('seed') : undefined }));

// ───────── 루프 ─────────
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!$('#hud').hidden) {
    match.update(dt);
    paintClock();
    runBanners(dt);
  } else match.update(dt * 0.3);
  renderer.draw(match, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__live = { get match() { return match; }, renderer };
