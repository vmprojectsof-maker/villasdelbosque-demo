"use strict";
/* Villas del Bosque demo: datos del proyecto arriba; todo lo demás es comportamiento. */
const WA = "50400000000"; // PENDIENTE: WhatsApp real de ventas (formato 504XXXXXXXX)
const WA_LABEL = "+504 0000-0000";
// Datos de los modelos. Habitaciones, baños y m² son de ejemplo: confirmar con el cliente.
const MODELS = {
  colonial: {
    name: "Modelo Colonial", tag: "Clásico y acogedor",
    desc: "Techo a dos aguas, columnas blancas en el porche y piedra en la base de la fachada. Para quien quiere una casa con carácter de siempre.",
    specs: [["52 m²", "de construcción"], ["2", "habitaciones"], ["1", "baño completo"], ["Porche", "con columnas"], ["Sala y comedor", "integrados"], ["Patio", "trasero"]],
  },
  minimalista: {
    name: "Modelo Minimalista", tag: "Moderno y luminoso",
    desc: "Líneas rectas, ventanales amplios, alero flotante y luces cálidas en la fachada. Para quien quiere una casa moderna y fácil de mantener.",
    specs: [["52 m²", "de construcción"], ["2", "habitaciones"], ["1", "baño completo"], ["Alero", "con iluminación"], ["Cocina", "abierta"], ["Patio", "trasero"]],
  },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const lps = (n) => "L " + Math.round(n).toLocaleString("en-US");
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const openWA = (text) => { const w = window.open(waLink(text), "_blank", "noopener,noreferrer"); if (!w) location.href = waLink(text); };
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* ---------- intro ---------- */
(function intro() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);
  document.body.classList.add("is-loading");
  $$(".hero .kicker, .hero__sub, .hero__actions, .hero__facts").forEach((e) => e.classList.add("fade-up"));
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    document.body.classList.add("loaded"); document.body.classList.remove("is-loading");
    countUp();
    setTimeout(() => document.body.classList.add("intro-gone"), 1100);
  };
  $(".intro").addEventListener("click", finish);
  const img = $(".hero__media img");
  let ready = false, timeUp = false;
  const tryFinish = () => { if (ready && timeUp) finish(); };
  setTimeout(() => { timeUp = true; tryFinish(); }, REDUCED ? 0 : 2300);
  if (img.complete) ready = true; else { img.addEventListener("load", () => { ready = true; tryFinish(); }, { once: true }); img.addEventListener("error", () => { ready = true; tryFinish(); }, { once: true }); }
  setTimeout(finish, 4500); // nunca bloquea
})();

function countUp() {
  $$("[data-count]").forEach((e) => {
    const to = +e.dataset.count, pre = e.dataset.prefix || "", t0 = performance.now(), d = REDUCED ? 1 : 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / d), v = to * (1 - Math.pow(1 - p, 3));
      e.textContent = pre + Math.round(v).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- nav ---------- */
(function nav() {
  const n = $(".nav"), burger = $(".nav__burger");
  const close = () => { n.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; };
  burger.addEventListener("click", () => { const o = n.classList.toggle("is-open"); burger.setAttribute("aria-expanded", String(o)); document.body.style.overflow = o ? "hidden" : ""; });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", close));
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    n.classList.toggle("is-solid", y > 60);
    n.classList.toggle("is-hidden", y > 700 && y > lastY && !n.classList.contains("is-open"));
    lastY = y;
  }, { passive: true });
})();

/* ---------- WhatsApp links ---------- */
$$("[data-wa-plain]").forEach((a) => { a.href = waLink("Hola Villas del Bosque, quisiera información de las casas en La Ceiba."); a.target = "_blank"; a.rel = "noopener noreferrer"; });
$$("[data-wa-label]").forEach((e) => (e.textContent = WA_LABEL));
$("[data-year]").textContent = new Date().getFullYear();

/* ---------- word reveal text ---------- */
(function words() {
  const t = $(".reveal-words"); if (!t) return;
  const parts = t.textContent.trim().split(/\s+/);
  t.textContent = "";
  parts.forEach((w, i) => { t.append(el("span", "w", w)); if (i < parts.length - 1) t.append(" "); });
})();

/* ---------- models ---------- */
let currentModel = "colonial";
(function models() {
  const sw = $(".models__switch"), info = $(".models__info");
  function render(id) {
    const m = MODELS[id];
    $("[data-m=name]").textContent = m.name;
    $("[data-m=tag]").textContent = m.tag;
    $("[data-m=desc]").textContent = m.desc;
    $("[data-m=specs]").replaceChildren(...m.specs.map(([b, s]) => { const li = el("li"); li.append(el("b", null, b), el("small", null, s)); return li; }));
  }
  function set(id) {
    if (id === currentModel) return;
    currentModel = id;
    sw.dataset.active = id;
    $$("[data-model]", sw).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.model === id)));
    $$("[data-model-img]").forEach((i) => i.classList.toggle("is-on", i.dataset.modelImg === id));
    const sel = $("[data-form] select[name=modelo]"); if (sel) sel.selectedIndex = id === "colonial" ? 0 : 1;
    info.classList.add("swap");
    setTimeout(() => { render(id); info.classList.remove("swap"); }, REDUCED ? 0 : 280);
  }
  $$("[data-model]", sw).forEach((b) => b.addEventListener("click", () => set(b.dataset.model)));
  sw.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const id = currentModel === "colonial" ? "minimalista" : "colonial"; set(id); $(`[data-model=${id}]`, sw).focus(); } });
  render("colonial");
  $("[data-wa-model]").addEventListener("click", (e) => { e.preventDefault(); openWA(`Hola Villas del Bosque, me interesa el ${MODELS[currentModel].name}. ¿Me pueden dar precio, planos y disponibilidad de lotes?`); });
})();

/* ---------- mortgage calculator ---------- */
const calc = (function calculator() {
  const f = $("[data-calc]"), q = (id) => $("#c-" + id);
  const out = (k, v) => { const o = $(`[data-out=${k}]`); if (o) o.textContent = v; };
  let last = {};
  function update() {
    const precio = +q("precio").value, primaPct = +q("prima").value, años = +q("plazo").value, tasa = +q("tasa").value;
    const prima = precio * primaPct / 100, monto = precio - prima, r = tasa / 100 / 12, n = años * 12;
    const cuota = r ? monto * r / (1 - Math.pow(1 + r, -n)) : monto / n;
    out("precio", lps(precio)); out("prima", primaPct ? `${primaPct}% · ${lps(prima)}` : "Sin prima");
    out("plazo", `${años} años`); out("tasa", `${tasa.toFixed(2)}%`);
    out("cuota", lps(cuota)); out("monto", lps(monto)); out("ingreso", lps(cuota / 0.35));
    $$("input[type=range]", f).forEach((i) => i.style.setProperty("--p", `${((i.value - i.min) / (i.max - i.min)) * 100}%`));
    last = { precio, primaPct, prima, años, tasa, cuota, monto };
  }
  f.addEventListener("input", update);
  update();
  $("[data-wa-calc]").addEventListener("click", () => {
    const d = last;
    openWA([
      "Hola Villas del Bosque, quiero precalificar para una casa:",
      "",
      `*Precio:* ${lps(d.precio)}`,
      `*Prima:* ${d.primaPct ? d.primaPct + "% (" + lps(d.prima) + ")" : "Sin prima"}`,
      `*Plazo:* ${d.años} años a ${d.tasa.toFixed(2)}%`,
      `*Cuota estimada:* ${lps(d.cuota)} al mes`,
      "",
      "¿Qué documentos necesito?",
    ].join("\n"));
  });
  return { update };
})();

/* ---------- contact form ---------- */
(function contact() {
  const form = $("[data-form]"), err = $("[data-error]");
  const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const tel = (v) => String(v || "").replace(/\D/g, "").replace(/^504/, "");
  form.addEventListener("input", (e) => {
    if (e.target.name === "tel") { const v = tel(e.target.value).slice(0, 8); e.target.value = v.length > 4 ? `${v.slice(0, 4)}-${v.slice(4)}` : v; }
    e.target.removeAttribute("aria-invalid"); err.textContent = "";
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get("website")) return;
    const nombre = clean(fd.get("nombre"), 40), t = tel(fd.get("tel")), nota = clean(fd.get("nota"), 200);
    form.elements.nombre.setAttribute("aria-invalid", String(nombre.length < 2));
    form.elements.tel.setAttribute("aria-invalid", String(!/^[2389]\d{7}$/.test(t)));
    if (nombre.length < 2) { err.textContent = "Escribe tu nombre."; form.elements.nombre.focus(); return; }
    if (!/^[2389]\d{7}$/.test(t)) { err.textContent = "Escribe un teléfono de Honduras de 8 dígitos."; form.elements.tel.focus(); return; }
    const lines = [
      "Hola Villas del Bosque, quiero agendar una visita:",
      "",
      `*Nombre:* ${nombre}`,
      `*Teléfono:* ${t.slice(0, 4)}-${t.slice(4)}`,
      `*Modelo:* ${fd.get("modelo")}`,
      `*Forma de pago:* ${fd.get("pago")}`,
    ];
    if (nota) lines.push(`*Mensaje:* ${nota}`);
    openWA(lines.join("\n"));
  });
})();

/* ---------- scroll effects (one rAF loop) ---------- */
(function scrollFX() {
  const hero = $(".hero"), works = $(".works"), track = $(".works__track"), counter = $("[data-works-i]"), stepsLine = $(".steps-line");
  const wordsEls = $$(".manifesto .w"), wa = $(".wa-float"), desktop = matchMedia("(min-width: 901px)");
  let pending = $$(".reveal"), dist = 0, ticking = false;
  function measure() {
    if (desktop.matches && !REDUCED) {
      dist = Math.max(0, track.scrollWidth + track.offsetLeft - innerWidth);
      works.style.setProperty("--works-h", `${innerHeight + dist}px`);
    } else { dist = 0; works.style.removeProperty("--works-h"); track.style.removeProperty("--x"); }
  }
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    if (!REDUCED) hero.style.setProperty("--hs", Math.min(1, y / vh).toFixed(3));
    if (dist) {
      const p = Math.min(1, Math.max(0, (y - works.offsetTop) / dist));
      track.style.setProperty("--x", `${(-p * dist).toFixed(1)}px`);
      counter.textContent = String(Math.min(4, 1 + Math.floor(p * 4))).padStart(2, "0");
    }
    if (wordsEls.length) {
      const r = wordsEls[0].parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
      const n = REDUCED ? wordsEls.length : Math.round(p * wordsEls.length);
      wordsEls.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    if (pending.length) pending = pending.filter((t) => { const r = t.getBoundingClientRect(); if (r.top < vh * 0.9) { t.classList.add("in"); return false; } return true; });
    if (stepsLine.getBoundingClientRect().top < vh * 0.8) stepsLine.classList.add("drawn");
    wa.classList.toggle("show", y > vh * 0.7);
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { measure(); req(); });
  addEventListener("load", () => { measure(); req(); });
  desktop.addEventListener?.("change", () => { measure(); req(); });
  measure(); frame();
})();
