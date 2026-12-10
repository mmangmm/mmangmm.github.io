// 다운로드 · 감사 · 개인정보 페이지의 언어 고르기 — 소개 페이지(home.js)와 같은 순서로 언어를 정한다.
// ?lang= → 전에 고른 언어(localStorage cn-lang, 소개 페이지와 같이 씀) → 브라우저 언어 → 영어.
// 페이지 안의 <section data-lang="ko" data-title="…"> 중 하나만 보여 준다(head의 LANG_CSS가 나머지를 숨김).
(function () {
  const NAMES = { ko: "한국어", en: "English", ja: "日本語", es: "Español", de: "Deutsch", fr: "Français", it: "Italiano" };
  const LABEL = { ko: "언어", en: "Language", ja: "言語", es: "Idioma", de: "Sprache", fr: "Langue", it: "Lingua" };
  const secs = [...document.querySelectorAll("[data-lang]")];
  const have = secs.map(s => s.dataset.lang);

  function pick() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && have.includes(q)) return q;
    try { const s = localStorage.getItem("cn-lang"); if (s && have.includes(s)) return s; } catch (e) {}
    for (const raw of navigator.languages || [navigator.language || "en"]) {
      const base = raw.toLowerCase().split("-")[0];
      if (have.includes(base)) return base;
    }
    return "en";
  }

  const sel = document.getElementById("lang");
  have.forEach(l => { const o = document.createElement("option"); o.value = l; o.textContent = NAMES[l]; sel.append(o); });

  function apply(l) {
    secs.forEach(s => { s.classList.toggle("on", s.dataset.lang === l); });
    document.documentElement.lang = l;
    const s = secs.find(x => x.dataset.lang === l);
    if (s.dataset.title) document.title = s.dataset.title;
    sel.value = l;
    sel.setAttribute("aria-label", LABEL[l]);
  }

  sel.addEventListener("change", () => {
    const l = sel.value;
    try { localStorage.setItem("cn-lang", l); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("lang", l); history.replaceState(null, "", u);
    apply(l);
  });
  apply(pick());
})();
