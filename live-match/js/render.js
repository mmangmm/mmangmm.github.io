// 캔버스 렌더러 — 3D 좌표를 직접 원근 투영해서 중계 카메라처럼 그린다 (라이브러리 없음)
import { L, W, GH, GZ } from './sim.js';
import { mulberry32 } from './rng.js';

const NEAR = 0.6;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;

function makeCrowd() {
  const r = mulberry32(7), pts = [];
  const cols = ['#2b3350', '#3b4466', '#59607a', '#7a2e3b', '#2e5a7a', '#8a8f9e', '#c9b26b', '#3d6b4f', '#1d2236', '#a14a3b'];
  // 맞은편 관중석
  for (let i = 0; i < 2600; i++) { const u = r(); pts.push({ x: -28 + r() * 161, y: 78 + u * 24, z: 1.4 + u * 16, c: cols[Math.floor(r() * cols.length)], ph: r() * 6 }); }
  // 양쪽 끝 관중석
  for (const side of [0, 1]) for (let i = 0; i < 900; i++) {
    const u = r(); const x = side ? 116 + u * 20 : -11 - u * 20;
    pts.push({ x, y: -20 + r() * 98, z: 1.4 + u * 14, c: cols[Math.floor(r() * cols.length)], ph: r() * 6 });
  }
  return pts;
}

const ADS = [['#0ea5e9', 'LIVE MATCH'], ['#f59e0b', 'DATA FEED'], ['#10b981', 'REAL-TIME'], ['#ef4444', 'LIVE MATCH'], ['#8b5cf6', 'SIMULATED'], ['#0ea5e9', 'DATA FEED'], ['#f59e0b', 'REAL-TIME'], ['#10b981', 'LIVE MATCH'], ['#ef4444', 'SIMULATED']];

export class Renderer {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d');
    this.mode = 'broadcast';
    this.pos = { x: 52.5, y: -34, z: 21 }; this.look = { x: 52.5, y: 34, z: 0 }; this.hfov = 46;
    this.excite = 0; this.wipe = 0; this.crowd = makeCrowd(); this.t = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    this.dpr = d; this.w = this.cv.clientWidth || innerWidth; this.h = this.cv.clientHeight || innerHeight;
    this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d);
  }

  // ───────── 카메라 ─────────
  updateCamera(m, dt) {
    const b = m.ball;
    const cel = m.phase === 'celebrate' && m.celebrator;
    const focus = cel ? { x: cel.x, y: cel.y } : { x: b.x, y: b.y };
    const portrait = this.h > this.w * 1.05;
    let P, Lk, fov;
    if (this.mode === 'tactical' && !cel) {
      if (portrait) { P = { x: clamp(focus.x, 22, 83), y: 6, z: 62 }; Lk = { x: clamp(focus.x, 22, 83), y: 36, z: 0 }; fov = 52; }
      else { P = { x: 52.5, y: -26, z: 64 }; Lk = { x: 52.5, y: 35, z: 0 }; fov = 64; }
    } else if (this.mode === 'close' || cel) {
      P = { x: focus.x - (cel ? 0 : 2), y: focus.y - 17, z: 7 }; Lk = { x: focus.x, y: focus.y, z: 1 }; fov = portrait ? 40 : 42;
    } else if (portrait) { // 세로 화면: 공을 따라가는 높은 카메라
      P = { x: clamp(focus.x, 8, 97), y: clamp(focus.y, 10, 58) - 22, z: 22 }; Lk = { x: clamp(focus.x, 8, 97), y: clamp(focus.y, 10, 58) + 1, z: 0 }; fov = 40;
    } else {
      P = { x: 52.5 + (focus.x - 52.5) * 0.2, y: -32, z: 20 };
      Lk = { x: clamp(focus.x, 12, 93), y: 31 + (focus.y - 34) * 0.35, z: 0 };
      fov = portrait ? 66 : 44;
    }
    const k = 1 - Math.exp(-dt * 2.6);
    for (const a of ['x', 'y', 'z']) { this.pos[a] = lerp(this.pos[a], P[a], k); this.look[a] = lerp(this.look[a], Lk[a], k * 1.3); }
    this.hfov = lerp(this.hfov, fov, k);
    // 기저 벡터
    const p = this.pos, l = this.look;
    let fx = l.x - p.x, fy = l.y - p.y, fz = l.z - p.z; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = fy, ry = -fx; const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl; // 오른쪽 = f × 위(0,0,1)
    this.f = [fx, fy, fz]; this.r = [rx, ry, 0];
    this.u = [ry * fz, -rx * fz, rx * fy - ry * fx]; // 위쪽 = 오른쪽 × f
    this.focal = (this.w / 2) / Math.tan((this.hfov * Math.PI) / 360);
  }

  cam(x, y, z) {
    const dx = x - this.pos.x, dy = y - this.pos.y, dz = z - this.pos.z, r = this.r, u = this.u, f = this.f;
    return [dx * r[0] + dy * r[1] + dz * r[2], dx * u[0] + dy * u[1] + dz * u[2], dx * f[0] + dy * f[1] + dz * f[2]];
  }
  scr(c) { return { x: this.w / 2 + (c[0] / c[2]) * this.focal, y: this.h / 2 - (c[1] / c[2]) * this.focal, s: this.focal / c[2] }; }
  P(x, y, z) { const c = this.cam(x, y, z); return c[2] < NEAR ? null : this.scr(c); }

  poly(pts, fill) {
    const cs = pts.map(p => this.cam(p[0], p[1], p[2] ?? 0));
    const out = [];
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i], b = cs[(i + 1) % cs.length], ain = a[2] >= NEAR, bin = b[2] >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
    }
    if (out.length < 3) return;
    const g = this.g; g.beginPath();
    out.forEach((c, i) => { const s = this.scr(c); i ? g.lineTo(s.x, s.y) : g.moveTo(s.x, s.y); });
    g.closePath(); g.fillStyle = fill; g.fill();
  }

  line(pts, closed = false) {
    const g = this.g; g.beginPath();
    const n = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
      let a = this.cam(...pts[i]), b = this.cam(...pts[(i + 1) % pts.length]);
      if (a[2] < NEAR && b[2] < NEAR) continue;
      if (a[2] < NEAR) { const t = (NEAR - a[2]) / (b[2] - a[2]); a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]; }
      if (b[2] < NEAR) { const t = (NEAR - b[2]) / (a[2] - b[2]); b = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, NEAR]; }
      const sa = this.scr(a), sb = this.scr(b);
      g.moveTo(sa.x, sa.y); g.lineTo(sb.x, sb.y);
    }
    g.stroke();
  }

  // ───────── 그리기 ─────────
  draw(m, dt) {
    this.t += dt;
    const g = this.g;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.updateCamera(m, dt);
    const sky = g.createLinearGradient(0, 0, 0, this.h);
    sky.addColorStop(0, '#070b16'); sky.addColorStop(1, '#151b2c');
    g.fillStyle = sky; g.fillRect(0, 0, this.w, this.h);
    this.drawStadium(m, dt);
    this.drawPitch();
    this.drawGoal(0); this.drawGoal(L);
    this.drawActors(m);
    this.drawMinimap(m);
    if (this.wipe > 0) { g.fillStyle = `rgba(5,8,16,${Math.min(1, this.wipe)})`; g.fillRect(0, 0, this.w, this.h); this.wipe -= dt * 1.6; }
  }

  drawStadium(m, dt) {
    this.excite = Math.max(0, this.excite - dt * 0.25);
    // 관중석 바탕
    this.poly([[-30, 77, 0], [135, 77, 0], [135, 103, 18], [-30, 103, 18]], '#141a29');
    this.poly([[-10, -22, 0], [-10, 80, 0], [-32, 80, 15], [-32, -22, 15]], '#121726');
    this.poly([[115, -22, 0], [115, 80, 0], [137, 80, 15], [137, -22, 15]], '#121726');
    // 관중
    const g = this.g;
    for (const c of this.crowd) {
      const jump = this.excite > 0 ? Math.max(0, Math.sin(this.t * 9 + c.ph)) * 0.45 * Math.min(1, this.excite) : 0;
      const s = this.P(c.x, c.y, c.z + jump);
      if (!s || s.x < -4 || s.x > this.w + 4 || s.y < -4 || s.y > this.h + 4) continue;
      const sz = Math.max(1, 0.42 * s.s);
      g.fillStyle = c.c; g.fillRect(s.x - sz / 2, s.y - sz, sz, sz * 1.3);
    }
    // 바깥 잔디
    this.poly([[-10, -22, 0], [115, -22, 0], [115, 77, 0], [-10, 77, 0]], '#2a5a2d');
    // 광고판 (맞은편)
    const n = ADS.length, x0 = -3, span = (L + 6) / n;
    for (let i = 0; i < n; i++) {
      const xa = x0 + i * span, xb = xa + span - 0.2;
      this.poly([[xa, 71.5, 0], [xb, 71.5, 0], [xb, 71.5, 1], [xa, 71.5, 1]], ADS[i][0]);
      const c = this.P((xa + xb) / 2, 71.5, 0.5), top = this.P((xa + xb) / 2, 71.5, 1);
      if (c && top) {
        const h = c.y - top.y;
        if (h > 5) { g.fillStyle = 'rgba(255,255,255,.92)'; g.font = `800 ${h * 1.1}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ADS[i][1], c.x, c.y); }
      }
    }
  }

  drawPitch() {
    const n = 18, sw = L / n;
    for (let i = 0; i < n; i++) this.poly([[i * sw, 0, 0], [(i + 1) * sw, 0, 0], [(i + 1) * sw, W, 0], [i * sw, W, 0]], i % 2 ? '#3a8a3e' : '#43974a');
    // 가장자리 잔디
    this.poly([[-4, -4, 0], [0, -4, 0], [0, W + 4, 0], [-4, W + 4, 0]], '#3a8a3e');
    this.poly([[L, -4, 0], [L + 4, -4, 0], [L + 4, W + 4, 0], [L, W + 4, 0]], '#3a8a3e');
    this.poly([[0, -4, 0], [L, -4, 0], [L, 0, 0], [0, 0, 0]], '#3f9244');
    this.poly([[0, W, 0], [L, W, 0], [L, W + 4, 0], [0, W + 4, 0]], '#3f9244');
    const g = this.g;
    g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = 1.6; g.lineCap = 'round';
    const z = 0.01;
    this.line([[0, 0, z], [L, 0, z], [L, W, z], [0, W, z]], true);
    this.line([[L / 2, 0, z], [L / 2, W, z]]);
    this.line(arc(L / 2, W / 2, 9.15, 0, Math.PI * 2, 48), true);
    for (const e of [0, 1]) {
      const x = e ? L : 0, d = e ? -1 : 1;
      this.line([[x, 34 - 20.16, z], [x + d * 16.5, 34 - 20.16, z], [x + d * 16.5, 34 + 20.16, z], [x, 34 + 20.16, z]]);
      this.line([[x, 34 - 9.16, z], [x + d * 5.5, 34 - 9.16, z], [x + d * 5.5, 34 + 9.16, z], [x, 34 + 9.16, z]]);
      const a0 = Math.acos(5.5 / 9.15);
      this.line(e ? arc(L - 11, 34, 9.15, Math.PI - a0, Math.PI + a0, 16) : arc(11, 34, 9.15, -a0, a0, 16));
      this.dot(x + d * 11, 34);
    }
    this.dot(L / 2, W / 2);
    for (const [cx, cy, a] of [[0, 0, 0], [L, 0, 1], [L, W, 2], [0, W, 3]]) this.line(arc(cx, cy, 1, (a * Math.PI) / 2, ((a + 1) * Math.PI) / 2, 6));
    // 코너 깃발
    g.strokeStyle = '#e8e8e8'; g.lineWidth = 1.2;
    for (const [x, y] of [[0, 0], [L, 0], [0, W], [L, W]]) {
      this.line([[x, y, 0], [x, y, 1.5]]);
      const a = this.P(x, y, 1.5), b = this.P(x + (x ? -0.5 : 0.5), y, 1.3), c = this.P(x, y, 1.1);
      if (a && b && c) { g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.fill(); }
    }
  }

  dot(x, y) { const s = this.P(x, y, 0.01); if (s) { this.g.fillStyle = '#fff'; this.g.beginPath(); this.g.ellipse(s.x, s.y, Math.max(1.2, 0.2 * s.s), Math.max(0.8, 0.08 * s.s), 0, 0, 7); this.g.fill(); } }

  drawGoal(x) {
    const g = this.g, d = x ? 1 : -1, bx = x + d * 2.0, y0 = 34 - GH, y1 = 34 + GH;
    const c = this.P(x, 34, 1); if (!c) return;
    // 그물
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.8;
    for (let y = y0; y <= y1 + 0.01; y += 0.61) this.line([[x, y, GZ], [bx, y, 2.0], [bx, y, 0]]);
    for (let z = 0.4; z < GZ; z += 0.5) this.line([[x, y0, z], [bx, y0, Math.min(z, 2.0)], [bx, y1, Math.min(z, 2.0)], [x, y1, z]]);
    for (let t = 0.5; t < 2; t += 0.5) this.line([[x + d * t, y0, GZ - (GZ - 2) * t / 2], [x + d * t, y1, GZ - (GZ - 2) * t / 2]]);
    // 골대
    g.strokeStyle = '#fafafa'; g.lineWidth = Math.max(2, 0.12 * c.s);
    this.line([[x, y0, 0], [x, y0, GZ], [x, y1, GZ], [x, y1, 0]]);
  }

  drawActors(m) {
    const g = this.g, list = [];
    for (const t of m.teams) for (const p of t.players) {
      if (p.off) continue;
      const c = this.cam(p.x, p.y, 0);
      if (c[2] < NEAR + 0.5) continue;
      list.push({ p, t, z: c[2] });
    }
    const b = m.ball, bc = this.cam(b.x, b.y, b.z);
    // 그림자
    for (const o of list) {
      const s = this.P(o.p.x, o.p.y, 0); if (!s) continue;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s.x + 0.15 * s.s, s.y, 0.5 * s.s, 0.17 * s.s, 0, 0, 7); g.fill();
    }
    const bs = this.P(b.x, b.y, 0);
    if (bs) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(bs.x, bs.y, Math.max(1.5, 0.16 * bs.s), Math.max(0.8, 0.06 * bs.s), 0, 0, 7); g.fill(); }
    // 공을 가진 선수 표시
    if (b.owner && !b.owner.off) {
      const s = this.P(b.owner.x, b.owner.y, 0.02);
      if (s) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, 0.07 * s.s); g.beginPath(); g.ellipse(s.x, s.y, 0.75 * s.s, 0.27 * s.s, 0, 0, 7); g.stroke(); }
    }
    if (bc[2] >= NEAR) list.push({ ball: true, z: bc[2] });
    list.sort((a, b2) => b2.z - a.z);
    for (const o of list) o.ball ? this.drawBall(b) : this.drawPlayer(o.p, o.t, m);
    // 이름표: 공 가진 선수
    if (b.owner && !b.owner.off) this.nameTag(b.owner, m.teams[b.owner.team]);
    if (m.phase === 'celebrate' && m.celebrator) this.nameTag(m.celebrator, m.teams[m.celebrator.team]);
  }

  nameTag(p, t) {
    const s = this.P(p.x, p.y, 2.25 + p.jump);
    if (!s || s.s < 3) return;
    const g = this.g, label = (p.num ? p.num + ' ' : '') + (p.name || '');
    g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(label).width + 14;
    g.fillStyle = 'rgba(8,12,22,.78)'; roundRect(g, s.x - w / 2, s.y - 11, w, 20, 6); g.fill();
    g.fillStyle = t.shirt; g.fillRect(s.x - w / 2 + 4, s.y - 5, 3, 8);
    g.fillStyle = '#fff'; g.fillText(label, s.x + 2, s.y - 1);
  }

  drawPlayer(p, t, m) {
    const foot = this.P(p.x, p.y, 0); if (!foot) return;
    const s = foot.s; if (s < 0.6) return;
    const g = this.g;
    const fr = this.P(p.x + Math.cos(p.face), p.y + Math.sin(p.face), 0);
    const fx = fr ? fr.x - foot.x : 0, fy = fr ? fr.y - foot.y : 0; // 바라보는 방향 1m 의 화면 크기
    const speed = Math.hypot(p.vx, p.vy), run = clamp(speed / 6.5, 0, 1);
    const sw = Math.sin(p.phase) * 0.34 * run;
    const isGK = p.idx === 0;
    const shirt = isGK ? t.gk : t.shirt, shorts = isGK ? '#1f2937' : t.shorts;
    let rot = 0, lift = 0;
    if (p.fallen > 0) rot = (p.idx % 2 ? 1 : -1) * 1.4;
    if (p.diveT > 0) { const k = Math.min(1, (1.3 - p.diveT) * 4); rot = (p.dive * (fx >= 0 ? 1 : -1) || p.dive) * 1.15 * k; lift = 0.45 * s * Math.sin(Math.min(1, (1.3 - p.diveT) * 1.6) * Math.PI); }
    lift += p.jump > 0 ? Math.sin((p.jump / 0.5) * Math.PI) * 0.5 * s : 0;
    if (p.celebrate) lift += Math.max(0, Math.sin(this.t * 10 + p.idx)) * 0.25 * s;
    g.save(); g.translate(foot.x, foot.y - lift); g.rotate(rot);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const hipY = -0.92 * s, kick = p.kickT > 0 ? 0.55 : 0;
    // 다리
    g.strokeStyle = isGK ? shirt : shorts === '#ffffff' ? '#e8e8e8' : t.shirt; g.lineWidth = Math.max(1, 0.15 * s);
    const leg = (side, k) => {
      const hx = side * 0.09 * s;
      g.beginPath(); g.moveTo(hx, hipY); g.lineTo(hx + fx * k, fy * k - (k > 0.5 ? 0.25 * s : 0)); g.stroke();
    };
    leg(-1, kick || sw); leg(1, -sw);
    // 바지
    g.fillStyle = shorts; g.fillRect(-0.21 * s, hipY - 0.1 * s, 0.42 * s, 0.27 * s);
    // 팔
    const shY = hipY - 0.52 * s;
    g.strokeStyle = shirt; g.lineWidth = Math.max(1, 0.11 * s);
    const arm = side => {
      const sx = side * 0.24 * s;
      let ex, ey;
      if (p.celebrate || (isGK && p.diveT > 0)) { ex = sx + side * 0.18 * s; ey = shY - 0.5 * s; }
      else { const k = -side * sw * 0.8; ex = sx + side * 0.05 * s + fx * k; ey = shY + 0.5 * s + fy * k; }
      g.beginPath(); g.moveTo(sx, shY + 0.04 * s); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = isGK ? '#222' : p.skin; g.beginPath(); g.arc(ex, ey, Math.max(0.6, 0.06 * s), 0, 7); g.fill();
    };
    arm(-1);
    // 몸통
    g.fillStyle = shirt; roundRect(g, -0.24 * s, shY - 0.06 * s, 0.48 * s, 0.58 * s, 0.1 * s); g.fill();
    if (s > 9) { g.fillStyle = isGK ? '#111' : t.num; g.font = `800 ${0.3 * s}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.num, 0, shY + 0.24 * s); }
    arm(1);
    // 머리
    g.fillStyle = p.skin; g.beginPath(); g.arc(0, shY - 0.2 * s, 0.13 * s, 0, 7); g.fill();
    g.fillStyle = p.hair; g.beginPath(); g.arc(0, shY - 0.23 * s, 0.13 * s, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.restore();
    // 카드
    if (p.cardT > 0 && s > 2) {
      const h = this.P(p.x, p.y, 2.4); if (h) { g.fillStyle = p.card === 'red' ? '#ef4444' : '#facc15'; g.fillRect(h.x - 0.12 * s, h.y - 0.36 * s, 0.24 * s, 0.34 * s); }
    }
  }

  drawBall(b) {
    const s = this.P(b.x, b.y, b.z); if (!s) return;
    const g = this.g, r = Math.max(2.2, 0.13 * s.s);
    g.fillStyle = '#fafafa'; g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = Math.max(0.6, r * 0.18); g.stroke();
    g.fillStyle = '#1f2937'; g.beginPath(); g.arc(s.x + Math.cos(b.spin) * r * 0.45, s.y + Math.sin(b.spin * 0.7) * r * 0.35, r * 0.32, 0, 7); g.fill();
  }

  drawMinimap(m) {
    const g = this.g;
    const small = this.w < 640;
    const mw = small ? 132 : 190, mh = mw * (W / L), x0 = 14, y0 = small ? 70 : this.h - mh - 18;
    g.fillStyle = 'rgba(10,30,16,.72)'; roundRect(g, x0 - 6, y0 - 6, mw + 12, mh + 12, 8); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1;
    g.strokeRect(x0, y0, mw, mh);
    g.beginPath(); g.moveTo(x0 + mw / 2, y0); g.lineTo(x0 + mw / 2, y0 + mh); g.stroke();
    g.beginPath(); g.arc(x0 + mw / 2, y0 + mh / 2, (9.15 / L) * mw, 0, 7); g.stroke();
    const k = mw / L;
    g.strokeRect(x0, y0 + (34 - 20.16) * k, 16.5 * k, 40.32 * k); g.strokeRect(x0 + mw - 16.5 * k, y0 + (34 - 20.16) * k, 16.5 * k, 40.32 * k);
    // 미니맵은 위가 먼 쪽(y=W)이 되도록 뒤집는다
    const X = x => x0 + x * k, Y = y => y0 + (W - y) * k;
    for (const t of m.teams) for (const p of t.players) {
      if (p.off) continue;
      g.fillStyle = p.idx === 0 ? t.gk : t.shirt; g.beginPath(); g.arc(X(p.x), Y(p.y), small ? 2.4 : 3.2, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 0.8; g.stroke();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(X(m.ball.x), Y(m.ball.y), small ? 2 : 2.6, 0, 7); g.fill();
    g.strokeStyle = '#000'; g.stroke();
  }
}

function arc(cx, cy, r, a0, a1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.01]); }
  return out;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
