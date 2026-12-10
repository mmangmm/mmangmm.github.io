// 캔버스 노트 소개 페이지 — 버터 에디트 홈페이지(AppStore/site/home.js)처럼 한 페이지에서 언어를 고른다.
// 언어: ?lang=ko 처럼 고르거나, 전에 고른 것(localStorage), 아니면 브라우저 언어. 없는 언어면 영어.
(function () {
  const T = window.CN_I18N, LANGS = Object.keys(T);
  const SECS = ["place", "write", "study", "plan", "show", "connect"];
  const EMOJI = ["🧳", "📚", "🎤", "💡"];
  const TABS = [["img/board.jpg", false], [null, true], ["img/notebook.jpg", true], ["img/diary.jpg", true]];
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

  function showTab(d, i) {
    tab = i;
    document.querySelectorAll("#tabs button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
    const img = document.getElementById("stage-img"), doc = document.getElementById("stage-doc");
    img.hidden = !TABS[i][0]; doc.hidden = !!TABS[i][0];
    if (TABS[i][0]) { img.src = TABS[i][0]; img.classList.toggle("page", TABS[i][1]); img.alt = d.imgAlt; }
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
