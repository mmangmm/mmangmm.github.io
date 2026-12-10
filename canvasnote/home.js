// 캔버스 노트 소개 페이지 — 버터 에디트 홈페이지(AppStore/site/home.js)처럼 한 페이지에서 언어를 고른다.
// 언어: ?lang=ko 처럼 고르거나, 전에 고른 것(localStorage), 아니면 브라우저 언어. 없는 언어면 영어.
(function () {
  const T = window.CN_I18N, LANGS = Object.keys(T);
  const SECS = ["place", "write", "study", "plan", "show", "connect"];
  const EMOJI = ["🧳", "📚", "🎤", "💡"];
  const TABS = [["board"], ["doc"], ["img/notebook.jpg", true], ["img/diary.jpg", true]];
  // 판 화면(img/board.jpg, 1800×844)에서 한글이 있는 자리: [가운데 정렬?, x, y, 덮을 폭, 높이, 바탕색, 글자 크기, 굵기, 글색]
  const SIDE_Y = [129, 184, 238, 292, 401, 455, 510, 564, 618, 673, 727];
  let tab = 0;

  function pick() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && T[q]) return q;
    try { const s = localStorage.getItem("cn-lang"); if (s && T[s]) return s; } catch (e) {}
    for (const raw of navigator.languages || [navigator.language || "en"]) {
      const base = raw.toLowerCase().split("-")[0];
      if (T[base]) return base;
    }
    return "en";
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function get(d, path) { return path.split(".").reduce((o, k) => o && o[k], d); }
  function link(href, title, desc) { const a = el("a"); a.href = href; a.append(el("b", "", title)); if (desc) a.append(el("span", "", desc)); return a; }
  function item(it) {
    const box = el("div", "item"), b = el("b", "", it[0]);
    if (it[2]) { b.append(" "); b.append(el("i", "pro", "Pro")); }
    box.append(b, el("span", "", it[1]));
    return box;
  }

  // 문서 화면: 맥 앱 문서(할 일 · 목록 · 인용)를 고른 언어의 글로 그린다. 글자 수는 앱처럼 제목 빼고 빈칸 빼고 센다.
  function renderDoc(box, c) {
    const n = Array.from([c.d1, ...c.todo, c.d2, ...c.list, c.quote].join("").replace(/\s/g, "")).length;
    const add = el("div", "add"); add.append(el("span", "", c.icon), el("span", "", c.cover));
    const todo = el("ul"); c.todo.forEach((t, k) => todo.append(el("li", k === 0 ? "done" : "", t)));
    const list = el("ul", "dot"); c.list.forEach(t => list.append(el("li", "", t)));
    box.replaceChildren(el("div", "cnt", c.count.replace("{n}", n)), add, el("h4", "", c.title), el("h5", "", c.d1), todo, el("h5", "", c.d2), list, el("blockquote", "", c.quote));
  }

  function renderBoard(box, d) {
    const img = new Image(); img.src = "img/board.jpg"; img.width = 1800; img.height = 844; img.alt = d.imgAlt; img.loading = "lazy";
    box.replaceChildren(img);
    const b = d.board; if (!b) return;   // 한국어: 원래 화면 그대로
    const put = (text, center, x, y, w, h, bg, fs, fw, col) => {
      const o = el("span", "o" + (center ? " c" : ""), text);
      o.style.cssText = `left:${x / 18}%;top:${y / 8.44}%;--w:${w};--h:${h};--fs:${fs};background:${bg};font-weight:${fw || 400};color:${col || "#2b2b2b"}`;
      box.append(o);
    };
    put(b.title, false, 108, 14, 70, 22, "#fbfaf7", 14, 600);
    put(b.saved, false, 1726, 15, 40, 18, "#fbfaf7", 12, 400, "#8b8b8b");
    b.side.forEach((t, k) => put(t, true, 55, SIDE_Y[k] - 7, 46, 17, k === 0 ? "#efeeed" : "#fbfaf7", 9, 400, "#6f6f6f"));
    put(b.n1[0], false, 452, 289, 228, 20, "#f5eac3", 14, 700);
    b.n1.slice(1).forEach((t, k) => put(t, false, 452, 319 + k * 21, 228, 17, "#f5eac3", 13.5, 400, "#3a3a3a"));
    put(b.n2[0], false, 560, 658, 80, 18, "#f7ecc5", 14, 700);
    put(b.n2[1], false, 560, 687, 200, 17, "#f7ecc5", 12.5, 400, "#3a3a3a");
    const c = d.doc, dc = el("div", "dc");
    dc.append(el("b", "", c.title), ...[c.d1, ...c.todo, c.d2, ...c.list, c.quote].map(t => el("i", "", t)));
    box.append(dc);
    put(c.title, true, 869, 496, 52, 15, "#fbfaf7", 12.5, 600);
    put(b.sketch, true, 1164, 527, 62, 15, "#fbfaf7", 12.5, 600);
    put(b.diary, true, 1432, 554, 82, 15, "#fbfaf7", 12.5, 600);
    put(b.food, true, 1073, 739, 52, 15, "#fbfaf7", 12.5, 600);
  }

  function showTab(d, i) {
    tab = i;
    document.querySelectorAll("#tabs button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
    const img = document.getElementById("stage-img"), doc = document.getElementById("stage-doc"), board = document.getElementById("stage-board");
    const t = TABS[i][0], isImg = t !== "board" && t !== "doc";
    img.hidden = !isImg; doc.hidden = t !== "doc"; board.hidden = t !== "board";
    if (isImg) { img.src = t; img.classList.toggle("page", TABS[i][1]); img.alt = d.imgAlt; }
    document.getElementById("stage-cap").textContent = d.tabs[i][1];
  }

  function apply(lang) {
    const d = T[lang];
    document.documentElement.lang = lang;
    document.title = d.htmlTitle;
    document.querySelectorAll("[data-i]").forEach(n => { const v = get(d, n.dataset.i); if (v != null) n.textContent = v; });

    // 기능 메뉴(마우스를 올리면 펼침) · 휴대폰 메뉴
    const drop = document.getElementById("drop-panel"), menu = document.getElementById("menu-panel");
    drop.replaceChildren(); menu.replaceChildren();
    menu.append(link("#screens", d.nav.screens), link("#uses", d.nav.uses));
    d.secs.forEach((s, i) => { drop.append(link("#" + SECS[i], s.eyebrow, s.menu)); menu.append(link("#" + SECS[i], s.eyebrow, s.menu)); });
    menu.append(link("#pricing", d.nav.pricing), link("#devices", d.nav.devices));
    menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { a.closest("details").open = false; }));

    document.querySelectorAll(".board").forEach(b => renderBoard(b, d));
    document.querySelectorAll(".docmock").forEach(b => { renderDoc(b, d.doc); b.setAttribute("role", "img"); b.setAttribute("aria-label", d.imgAlt); });

    // 화면 탭
    const tabs = document.getElementById("tabs");
    tabs.replaceChildren();
    d.tabs.forEach((t, i) => { const b = el("button", "", t[0]); b.type = "button"; b.setAttribute("role", "tab"); b.onclick = () => showTab(d, i); tabs.append(b); });
    showTab(d, tab);

    // 쓰임새
    const uses = document.getElementById("uses-list");
    uses.replaceChildren(...d.uses.items.map((u, i) => { const c = el("div", "use"); c.append(el("div", "em", EMOJI[i]), el("h3", "", u[0]), el("p", "", u[1])); return c; }));

    // 기능 구역 6개
    d.secs.forEach((s, i) => {
      const copy = document.querySelector("#" + SECS[i] + " .copy");
      const items = el("div", "items"); items.append(...s.items.map(item));
      copy.replaceChildren(el("p", "eyebrow", s.eyebrow), el("h2", "", s.title), el("p", "", s.sub), items);
    });
    document.querySelectorAll(".feature .media img").forEach(img => { img.alt = d.imgAlt; });

    // 기기
    const dev = document.getElementById("device-list");
    dev.replaceChildren(...d.devices.items.map((x, i) => {
      const c = el("div", "card"), h = el("h3", "", x[0]), p = el("p", "", x[2]);
      h.append(" "); h.append(el("span", "tag", x[1]));
      if (i === 0) { const a = el("a", "", d.devices.link); a.href = "download.html"; p.append(" "); p.append(a); }
      c.append(h, p); return c;
    }));

    // 가격
    document.getElementById("free-list").replaceChildren(...d.pricing.freeItems.map(t => el("li", "", t)));
    document.getElementById("pro-list").replaceChildren(...d.pricing.proItems.map(t => el("li", "", t)));

    const sel = document.getElementById("lang");
    sel.value = lang;
    sel.setAttribute("aria-label", d.langLabel);
  }

  const sel = document.getElementById("lang");
  LANGS.forEach(l => { const o = el("option", "", T[l].name); o.value = l; sel.append(o); });
  sel.addEventListener("change", () => {
    const l = sel.value;
    try { localStorage.setItem("cn-lang", l); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("lang", l); history.replaceState(null, "", u);
    apply(l);
  });
  apply(pick());
})();
