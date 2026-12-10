(() => {
"use strict";
const D = window.REGALO, C = D.config;
const KEY = "para-vicky-v4";
const $ = (s, el = document) => el.querySelector(s);

/* ---------- flags de prueba ---------- */
const qs = new URLSearchParams(location.search);
if (qs.has("reset")) { try { localStorage.removeItem(KEY); sessionStorage.clear(); } catch {} history.replaceState(null, "", location.pathname); }
try {
  if (qs.has("preview")) sessionStorage.setItem("preview", qs.get("preview") === "0" ? "" : "1");
  if (qs.has("hoy")) sessionStorage.setItem("hoy", qs.get("hoy"));
} catch {}
const ss = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
const PREVIEW = !!ss("preview");

/* ---------- fechas ---------- */
const pad = n => String(n).padStart(2, "0");
const toStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = ss("hoy") || toStr(new Date());
const utc = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const days = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const parts = s => { const [, m, d] = s.split("-").map(Number); return { d, m: MES[m - 1] }; };
const localMidnight = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

/* ---------- moneda ---------- */
const coinWord = n => n === 1 ? C.moneda[0] : C.moneda[1];

/* ---------- estado ---------- */
const fresh = () => ({ coins: 0, lastDaily: null, welcomed: false, opened: {}, unlocked: {}, used: {}, played: {}, round: 1 });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// para probar: ?monedas=500 te carga esas moneditas (solo para que Valen vea cómo se abren las sorpresas)
if (qs.has("monedas")) { const n = parseInt(qs.get("monedas"), 10); if (n >= 0) { S.coins = n; S.welcomed = true; save(); } history.replaceState(null, "", location.pathname); }

/* ---------- íconos ---------- */
const P = {
  heart: '<path d="M12 20.5s-7.2-4.4-9.4-9C1 8 3.2 4 7 4c2.2 0 3.7 1.2 5 3 1.3-1.8 2.8-3 5-3 3.8 0 6 4 4.4 7.5-2.2 4.6-9.4 9-9.4 9z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1.2"/><path d="M12 8v13M19 12v6.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V12M7.8 8a2.4 2.4 0 0 1 0-4.8C10.2 3.2 12 8 12 8s1.8-4.8 4.2-4.8a2.4 2.4 0 0 1 0 4.8"/>',
  sparkles: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 15v4M17 17h4M5 3v3M3.5 4.5h3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  camera: '<path d="M14.5 5h-5L8 7.5H5a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9.5a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13.5" r="3.3"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
  ticket: '<path d="M3 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M13 6v2M13 16v2M13 11v2"/>',
  x: '<path d="M17 7 7 17M7 7l10 10"/>', up: '<path d="m17 14-5-5-5 5"/>', down: '<path d="m7 10 5 5 5-5"/>', left: '<path d="m14 7-5 5 5 5"/>', joy: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M7.5 11v4M5.5 13h4"/><circle cx="15.5" cy="12" r="1"/><circle cx="17.5" cy="14.5" r="1"/>', skate: '<path d="M3 14h18M6.5 17.5a1.5 1.5 0 1 0 0 .01M17.5 17.5a1.5 1.5 0 1 0 0 .01"/><circle cx="12" cy="6" r="2.5"/><path d="M12 8.5V12"/>', walls: '<path d="M4 3v18M20 3v18"/><circle cx="8" cy="15" r="2.4"/><path d="M10 13.5 15.5 8"/>', wing: '<circle cx="12" cy="12" r="3"/><path d="M9 12c-3-3-6-3-7-1 2 0 4 1 7 1zM15 12c3-3 6-3 7-1-2 0-4 1-7 1z"/>', mouth: '<circle cx="12" cy="14" r="6"/><path d="M9.5 15.5a3 3 0 0 0 5 0M12 2v4M9 4l3 2 3-2"/>', ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7 3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v4M20.5 9.5l-5 0M17 19.5l-2.8-6M7 19.5l2.8-6M3.5 9.5h5"/>', right: '<path d="m10 7 5 5-5 5"/>', cloudup: '<path d="M7 18h10a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.3A3.8 3.8 0 0 0 7 18z"/><path d="M12 15V9m-2.5 2.5L12 9l2.5 2.5"/>', fall: '<circle cx="12" cy="7" r="3"/><path d="M5 13h4M15 13h4M12 12v8m-3-3 3 3 3-3"/>', knife: '<path d="M4 20 15.5 8.5l2-2a2.1 2.1 0 0 1 3 3l-2 2L7 23"/><path d="m13 11 3 3"/>', puzzle: '<path d="M4 4h6v2.5a1.5 1.5 0 1 0 3 0V4h7v7h-2.5a1.5 1.5 0 1 0 0 3H20v6h-7v-2.5a1.5 1.5 0 1 0-3 0V20H4v-6h2.5a1.5 1.5 0 1 0 0-3H4z"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', playf: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', kiss: '<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/><path d="M9.5 12.5c1 .8 2 .8 3 0"/>',
  check: '<path d="M19 7 10 16l-4-4"/>', msg: '<path d="M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 3.6M12 16.8h.01"/>',
  vf: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2a5 5 0 0 1 5.5 5"/>',
  split: '<path d="M12 4v16M7 8 4 12l3 4M17 8l3 4-3 4"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10M4.5 5.5h1v3M4.5 11h2l-2 2.5h2M4.5 17h2v2h-2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  abc: '<path d="M4 18 7.5 6 11 18M5.2 14h4.6M14 6v12h3.2a3 3 0 0 0 0-6H14m0 0h2.6a3 3 0 0 0 0-6H14"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  flower: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C10 5 14 5 12 9.6M14.4 12c4.6-2 4.6 2 0 0M12 14.4c2 4.6-2 4.6 0 0M9.6 12C5 14 5 10 9.6 12"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  music: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  cherry: '<circle cx="7.5" cy="17" r="3.5"/><circle cx="16.5" cy="17" r="3.5"/><path d="M7.5 13.5C9 9 11 6 15 4M16.5 13.5C16 10 15.5 7 15 4M15 4c2 0 4 .5 5 2"/>',
  k0: '<path d="M12 4 21 19H3z"/>', k1: '<path d="M12 3 21 12 12 21 3 12z"/>', k2: '<circle cx="12" cy="12" r="9"/>', k3: '<rect x="4" y="4" width="16" height="16" rx="3"/>'
};
const ico = (n, fill = false) => `<svg viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${fill ? 0 : 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.heart}</svg>`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SEAL = `<span class="seal" aria-hidden="true"><i>${esc((C.inicial || C.de || "V")[0])}</i></span>`;
document.querySelectorAll("[data-ico]").forEach(el => el.innerHTML = ico(el.dataset.ico));

/* ---------- helpers ui ---------- */
const overlay = $("#overlay"), sheet = $("#sheet");
let onClose = null;
function openSheet(html, full = false) {
  sheet.className = "sheet" + (full ? " full" : "");
  sheet.innerHTML = `<button class="close" data-close aria-label="Cerrar">${ico("x")}</button>${html}`;
  overlay.hidden = false; document.body.style.overflow = "hidden"; sheet.scrollTop = 0;
}
function closeSheet() {
  if (window.__sAu) { window.__sAu.pause(); window.__sAu = null; }
  overlay.hidden = true; sheet.innerHTML = ""; document.body.style.overflow = "";
  Game.stop(); clearInterval(clockT); if (onClose) { const f = onClose; onClose = null; f(); } render();
}
overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest("[data-close]")) closeSheet(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !overlay.hidden) closeSheet(); });
let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800); }
function addCoins(n, why) {
  if (n <= 0) return;
  S.coins += n; save(); paintCoins();
  const b = $("#coins-btn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  if (why) toast(`+${n} ${coinWord(n)} · ${why}`);
}
const CARAS = { yum: C.caraFeliz, yuck: C.caraAsco };
const ALBUM = D.album || [], ALBUM_FOTOS = ALBUM.filter(a => a.img).map(a => a.mini);
const paintCoins = () => $("#coins-count").textContent = S.coins;
function heartBurst(el, n = 9) {
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect(), box = document.createElement("div");
  box.className = "hburst"; box.style.left = (r.left + r.width / 2) + "px"; box.style.top = (r.top + r.height / 2) + "px";
  box.innerHTML = Array.from({ length: n }, (_, i) => { const ang = (i / n) * Math.PI * 2 + Math.random() * .5, d = 46 + Math.random() * 44;
    return `<i style="--tx:${(Math.cos(ang) * d).toFixed(0)}px;--ty:${(Math.sin(ang) * d - 20).toFixed(0)}px;--r:${(Math.random() * 60 - 30).toFixed(0)}deg;--s:${(.6 + Math.random() * .7).toFixed(2)};animation-delay:${(Math.random() * 80).toFixed(0)}ms"></i>`; }).join("");
  document.body.appendChild(box); setTimeout(() => box.remove(), 1300);
}
function petals(n = 40) {
  const box = document.createElement("div"); box.className = "petals";
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.className = i % 3 ? "spark" : "flake";
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDuration = 2.4 + Math.random() * 2.4 + "s";
    p.style.animationDelay = Math.random() * .7 + "s";
    p.style.setProperty("--s", (.5 + Math.random() * 1.1).toFixed(2));
    box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 5500);
}
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* ---------- tilt 3D ---------- */
function bindTilt(root) {
  root.querySelectorAll(".card").forEach(card => {
    const move = e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", (x - .5) * 18 + "deg");
      card.style.setProperty("--rx", (.5 - y) * 16 + "deg");
      card.style.setProperty("--gx", x * 100 + "%"); card.style.setProperty("--gy", y * 100 + "%");
    };
    const leave = () => { card.style.setProperty("--ry", "0deg"); card.style.setProperty("--rx", "0deg"); };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerdown", move);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("pointerup", () => setTimeout(leave, 250));
  });
}

/* ---------- reglas de sorpresas ---------- */
const byDate = x => !!x.fecha;
function status(x) {
  if (byDate(x)) return (PREVIEW || x.fecha <= TODAY) ? (S.opened[x.id] ? "open" : "ready") : "locked";
  return S.unlocked[x.id] ? (S.opened[x.id] ? "open" : "ready") : "locked";
}
const TIPO = { carta: ["Carta", "mail"], foto: ["Foto", "camera"], video: ["Video", "play"], vale: ["Vale", "ticket"] };

/* ---------- tabs ---------- */
let TAB = "sorpresas";
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => {
  TAB = b.dataset.tab;
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("is-on", x === b));
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
}));
function render() {
  paintCoins();
  const v = $("#view");
  v.innerHTML = ({ sorpresas: viewSorpresas, juegos: viewJuegos, arcade: viewArcade, mio: viewMio }[TAB])();
  v.classList.remove("swap"); void v.offsetWidth; v.classList.add("swap");
  if (TAB === "arcade") requestAnimationFrame(() => v.querySelectorAll("[data-prev]").forEach(cv => { try { Arcade.preview(cv, cv.dataset.prev, C.cara, CARAS, ALBUM_FOTOS); } catch (e) {} }));
  bindTilt(v);
  if (TAB === "sorpresas") requestAnimationFrame(fitBento);
  [["#track", "#track-bar"], ["#orbs", "#orbs-bar"]].forEach(([t, b]) => {
    const el = $(t), bar = $(b); if (!el || !bar) return;
    const upd = () => { const max = el.scrollWidth - el.clientWidth, w = Math.min(1, el.clientWidth / el.scrollWidth); bar.style.width = (w * 100) + "%"; bar.style.marginLeft = (max > 0 ? el.scrollLeft / max * (1 - w) * 100 : 0) + "%"; };
    el.addEventListener("scroll", upd, { passive: true }); upd();
    // compu: rueda del mouse mueve para el costado, y se puede arrastrar con el mouse
    el.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) { const max = el.scrollWidth - el.clientWidth; if ((e.deltaY > 0 && el.scrollLeft < max - 1) || (e.deltaY < 0 && el.scrollLeft > 0)) { e.preventDefault(); el.scrollLeft += e.deltaY; } } }, { passive: false });
    let drag = null;
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, left: el.scrollLeft, moved: false }; });
    window.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { drag.moved = true; el.classList.add("dragging"); } if (drag.moved) el.scrollLeft = drag.left - dx; });
    window.addEventListener("pointerup", () => { if (!drag) return; const moved = drag.moved; drag = null; el.classList.remove("dragging"); if (moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 50); } });
    el.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); el.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * el.clientWidth * .8, behavior: "smooth" }); } });
  });
  const firstFree = $(".orb.free"), orbs = $("#orbs");
  if (firstFree && orbs) orbs.scrollLeft = Math.max(0, firstFree.offsetLeft - orbs.offsetLeft - 24);
  const ready = D.sorpresas.some(x => status(x) === "ready");
  const canBuy = D.sorpresas.some(x => !byDate(x) && status(x) === "locked" && (x.costo <= S.coins));
  dot("sorpresas", ready || canBuy);
}
function dot(tab, on) {
  const b = $(`.tab[data-tab="${tab}"]`); let d = $(".dot", b);
  if (on && !d) { d = document.createElement("span"); d.className = "dot"; b.appendChild(d); }
  if (!on && d) d.remove();
}
function countdown() {
  // sin cuenta regresiva del viaje (a pedido de Valen): solo los días de novios
  const novios = C.novios ? days(C.novios, TODAY) : 0;
  const html = novios > 0 ? `<b>${novios}</b> días de novios` : "";
  $("#countdown").innerHTML = html;
  return html;
}

/* ---------- vista: sorpresas ---------- */
function cardSorpresa(x, i) {
  const st = status(x), [kind, kIco] = TIPO[x.tipo] || TIPO.carta;
  let main;
  if (st === "locked" && byDate(x)) {
    const p = parts(x.fecha);
    main = `<div class="big-num">${p.d}</div><div class="big-sub">de ${p.m}</div><div class="c-title">${esc(x.titulo)}</div>`;
  } else if (st === "locked") {
    main = `<div class="cost"><span class="coin"></span><span class="big-num">${x.costo}</span></div><div class="big-sub">${coinWord(x.costo)}</div><div class="c-title">${esc(x.titulo)}</div>`;
  } else {
    main = `<div class="c-tag">${ico(kIco)} ${kind}${st === "ready" ? " · nuevo" : ""}</div><div class="c-title">${esc(x.titulo)}</div>`;
  }
  const label = st === "locked" ? (byDate(x) ? `bloqueada hasta el ${parts(x.fecha).d} de ${parts(x.fecha).m}` : `se desbloquea con ${x.costo} ${coinWord(x.costo)}`) : "abrir";
  return `<div class="g3 ${x.tamano || "m"}" style="--i:${i}"><div class="float">
    <button class="card ${st}${st === "locked" && !byDate(x) && x.costo <= S.coins ? " afford" : ""}" data-s="${x.id}" aria-label="${esc(x.titulo)}: ${label}">
      <span class="face"></span>
      <span class="layer l-frame"></span>
      ${st === "locked" ? `<span class="layer l-lock">${ico("lock")}</span>` : ""}
      <span class="layer l-main">${main}</span>
    </button></div></div>`;
}
/* arma el mosaico sin huecos: las grandes ocupan todo el ancho y las chicas se reparten en 2 columnas parejas */
/* carrusel horizontal: las grandes ocupan una columna sola y las chicas van de a dos, intercaladas */
function slides(items) {
  const wide = [], narrow = [];
  items.forEach(x => ((x.tamano === "l" || x.tamano === "xl") ? wide : narrow).push(x));
  const cols = [];
  let wi = 0, ni = 0;
  while (wi < wide.length || ni < narrow.length) {
    if (wi < wide.length) cols.push({ w: [wide[wi++]] });
    if (ni < narrow.length) { cols.push({ n: narrow.slice(ni, ni + 2) }); ni += 2; }
    if (wi >= wide.length && ni < narrow.length) { cols.push({ n: narrow.slice(ni, ni + 2) }); ni += 2; }
  }
  return cols;
}
/* mosaico tipo tetris: todas mezcladas, cada una con su forma */
const FORMAS = { xl: [[3, 2], [2, 2], [2, 3], [4, 2]], l: [[2, 2], [2, 1], [1, 2], [3, 1]], m: [[2, 1], [1, 2], [1, 1], [2, 1]], s: [[1, 1], [1, 1], [2, 1], [1, 2]] };
const hashId = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const bentoCols = () => innerWidth >= 1500 ? 8 : innerWidth >= 1024 ? 6 : innerWidth >= 640 ? 4 : 2;
/* arma el mosaico sin huecos: cada pieza va al primer lugar libre; si no entra, se achica; al final se estiran las del borde */
function packBento(list, C) {
  const grid = [], free = (r, c) => c < C && !(grid[r] && grid[r][c]);
  const fits = (r, c, w, h) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (!free(y, x)) return false; return true; };
  const mark = (t) => { for (let y = t.r; y < t.r + t.h; y++) { grid[y] = grid[y] || []; for (let x = t.c; x < t.c + t.w; x++) grid[y][x] = t; } };
  const out = [];
  let r = 0, c = 0;
  for (const it of list) {
    while (!free(r, c)) { c++; if (c >= C) { c = 0; r++; } }
    const [w0, h0] = it.shape, w1 = Math.min(w0, C);
    const tries = [[w1, h0], [w1, 1], [1, h0], [Math.min(2, w1), 1], [1, 1]];
    const [w, h] = tries.find(([w, h]) => fits(r, c, w, h));
    const t = { it, r, c, w, h, h0: h }; mark(t); out.push(t);
  }
  const rows = Math.max(...out.map(t => t.r + t.h));
  for (let pass = 0; pass < 6; pass++) {
    let changed = false;
    for (const t of out) {
      while (t.c + t.w < C) { let ok = true; for (let y = t.r; y < t.r + t.h; y++) if (!free(y, t.c + t.w)) ok = false; if (!ok) break; t.w++; mark(t); changed = true; }
      while (t.r + t.h < rows && t.h < t.h0 + 1) { let ok = true; for (let x = t.c; x < t.c + t.w; x++) if (!free(t.r + t.h, x)) ok = false; if (!ok) break; t.h++; mark(t); changed = true; }
    }
    if (!changed) break;
  }
  return { tiles: out, rows };
}
function viewSorpresas() {
  const items = D.sorpresas;
  const abiertas = items.filter(x => status(x) !== "locked").length;
  const NC = bentoCols();
  let k = 0;
  const bento = (arr, seed) => {
    const list = seeded(arr, seed).map(x => { const opts = FORMAS[x.tamano] || FORMAS.m; return { x, shape: opts[hashId(x.id) % opts.length] }; });
    const { tiles, rows } = packBento(list, NC);
    return `<div class="bento" data-cols="${NC}" data-rows="${rows}" style="grid-template-columns:repeat(${NC},minmax(0,1fr))">${tiles.map(t => `<div class="tile" style="grid-column:${t.c + 1} / span ${t.w};grid-row:${t.r + 1} / span ${t.h}">${cardSorpresa(t.it.x, k++)}</div>`).join("")}</div>`;
  };
  const conFecha = items.filter(byDate), conMonedas = items.filter(x => !byDate(x));
  return `<div class="head"><h2>Tus <em>sorpresas</em></h2>
    <p>las que tienen fecha se abren solas ese día, las otras con ${C.moneda[1]}. llevás ${abiertas} de ${items.length} 👉🏻👈🏻</p></div>
    <h3 class="sgroup">${ico("calendar")} Se abren solas <span>${conFecha.length}</span></h3>${bento(conFecha, 2026)}
    <h3 class="sgroup">${ico("coin")} Con ${C.moneda[1]} <span>${conMonedas.length}</span></h3>${bento(conMonedas, 2027)}`;
}
function fitBento() {
  const g = $(".bento"); if (g && +g.dataset.cols !== bentoCols()) render();
}
addEventListener("resize", () => { if (TAB === "sorpresas") fitBento(); });
let clockT;
function tapSorpresa(id) {
  const x = D.sorpresas.find(s => s.id === id), st = status(x);
  if (st !== "locked") return openContent(x);
  if (byDate(x)) {
    const p = parts(x.fecha);
    openSheet(`<div class="lockbox">${SEAL}<h3>${esc(x.titulo)}</h3>
      <p class="when">se abre el ${p.d} de ${p.m}</p>
      <div class="clock" id="clock"></div>
      <p class="need">todavía no miamor, tranqui que ya llega</p></div>`);
    const target = localMidnight(x.fecha);
    const tick = () => {
      const now = ss("hoy") ? localMidnight(TODAY) : new Date();
      let ms = Math.max(0, target - now);
      const d = Math.floor(ms / 864e5); ms -= d * 864e5;
      const h = Math.floor(ms / 36e5); ms -= h * 36e5;
      const m = Math.floor(ms / 6e4);
      const c = $("#clock"); if (!c) return clearInterval(clockT);
      c.innerHTML = `<div><b>${d}</b><span>${d === 1 ? "día" : "días"}</span></div><div><b>${h}</b><span>horas</span></div><div><b>${m}</b><span>min</span></div>`;
    };
    tick(); clearInterval(clockT); clockT = setInterval(tick, 20000);
    return;
  }
  const cost = PREVIEW ? 0 : x.costo, falta = cost - S.coins;
  openSheet(`<div class="lockbox">${SEAL}<h3>${esc(x.titulo)}</h3>
    <p class="when">${(TIPO[x.tipo] || TIPO.carta)[0]} · ${x.costo} ${coinWord(x.costo)}</p>
    <div class="clock"><div><b>${S.coins}</b><span>tenés</span></div><div><b>${x.costo}</b><span>cuesta</span></div></div>
    ${falta > 0 ? `<p class="need">te ${falta === 1 ? "falta" : "faltan"} ${falta} ${coinWord(falta)} be. jugá un poquito y volvé, de una</p>
      <div class="btn-row"><button class="btn soft" data-close>Después</button><button class="btn" data-go="juegos">${ico("sparkles")} Vamo a jugar</button></div>`
    : `<p class="need">te ${S.coins - cost === 1 ? "quedaría" : "quedarían"} ${S.coins - cost} ${coinWord(S.coins - cost)}. ¿le damos?</p>
      <div class="btn-row"><button class="btn soft" data-close>Nono, todavía no</button><button class="btn" data-unlock="${x.id}">${ico("gift")} Dale, abrilo</button></div>`}
  </div>`);
}
function unlock(id) {
  const x = D.sorpresas.find(s => s.id === id), cost = PREVIEW ? 0 : x.costo;
  if (S.coins < cost || S.unlocked[id]) return;
  S.coins -= cost; S.unlocked[id] = TODAY; save(); paintCoins(); petals(); openContent(x);
}
function media(x) {
  const m = x.media;
  if (!m || (Array.isArray(m) && !m.length)) return (PREVIEW && (x.tipo === "foto" || x.tipo === "video")) ? `<div class="photo"><div class="missing">Vista previa: acá va ${x.tipo === "foto" ? "la foto" : "el video"}.<br>Pegá el link de Bunny en data.js → media</div></div>` : "";
  if (x.tipo === "video") {
    const yt = m.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
    if (yt) return `<div class="video"><iframe src="https://www.youtube.com/embed/${yt[1]}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe></div>`;
    if (/iframe\.mediadelivery\.net|video\.bunnycdn\.com/.test(m)) return `<div class="video"><iframe src="${esc(m)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe></div>`;
    return `<div class="video"><video src="${esc(m)}" controls playsinline preload="metadata"></video></div>`;
  }
  const one = (src, i) => /\.(mp4|mov|webm)$/i.test(src) ? `<div class="video"><video src="${esc(src)}" controls playsinline preload="metadata"></video></div>` : `<div class="photo"${i ? ` style="--rot:${i % 2 ? 2.2 : -2.4}deg"` : ""}><img src="${esc(src)}" alt="" decoding="async" onerror="this.outerHTML='<div class=missing>No encuentro esta foto</div>'"></div>`;
  return Array.isArray(m) ? `<div class="photos">${m.map(one).join("")}</div>` : one(m, 0);
}
function openContent(x) {
  const first = !S.opened[x.id];
  if (first) { S.opened[x.id] = TODAY; save(); }
  const kind = (TIPO[x.tipo] || TIPO.carta)[0];
  const k = byDate(x) ? `${parts(x.fecha).d} de ${parts(x.fecha).m}` : kind.toLowerCase();
  const used = S.used[x.id];
  const wa = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(`Hola amor, quiero canjear mi vale: "${x.titulo}"`)}`;
  openSheet(`<article class="letter reveal">${SEAL}
    <div class="letter-k">${esc(k)}</div><h2>${esc(x.titulo)}</h2>
    ${media(x)}${x.audio ? `<div class="q-audio s-audio"><button class="q-play" id="splay" aria-label="Escuchar mi audio">${ico("playf")}</button><div class="q-wave"><i id="sprog"></i></div><span class="q-time" id="stime">tocá para escuchar</span></div>` : ""}<p class="letter-text">${esc(x.texto)}</p><p class="letter-sign">${esc(C.de)}</p></article>
    ${x.tipo === "vale" ? (used ? `<p class="need" style="text-align:center;margin-top:16px">Lo canjeaste el ${parts(used).d} de ${parts(used).m}.</p>`
      : `<div class="btn-row"><a class="btn" href="${wa}" target="_blank" rel="noopener" data-use="${x.id}">${ico("msg")} Canjear por WhatsApp</a></div>`) : ""}`);
  if (x.audio) {
    const au = window.__sAu = new Audio(x.audio), pb = $("#splay"), pr = $("#sprog"), tm = $("#stime");
    au.preload = "metadata";
    const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    pb.addEventListener("click", () => { if (au.paused) au.play().catch(() => {}); else au.pause(); });
    au.addEventListener("play", () => { pb.innerHTML = ico("pause"); pb.classList.add("on"); });
    au.addEventListener("pause", () => { pb.innerHTML = ico("playf"); pb.classList.remove("on"); });
    au.addEventListener("timeupdate", () => { if (au.duration) { pr.style.transform = `scaleX(${au.currentTime / au.duration})`; tm.textContent = `${fmt(au.currentTime)} / ${fmt(au.duration)}`; } });
  }
  if (first) petals(24);
}

/* ---------- vista: juegos ---------- */
const GT = {
  quiz: ["Quiz", "help"], vf: ["Verdadero o falso", "vf"], quien: ["¿Quién de los dos?", "users"], dijo: ["¿Quién lo dijo?", "chat"], situacion: ["¿Qué haría Valen?", "sparkles"], prefiere: ["¿Qué prefiere?", "split"],
  ruleta: ["Preguntados", "wheel"], audio: ["Escuchá y adiviná", "music"], ordenar: ["Ordenar", "list"], memotest: ["Memotest", "grid"], ahorcado: ["Adiviná la palabra", "abc"], foto: ["¿Dónde fue?", "camera"]
};
const DIF = { facil: [1, "fácil", "s"], media: [2, "media", "m"], dificil: [3, "difícil", "l"] };
/* arma los 100 juegos a partir de las listas de preguntas */

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function seeded(arr, seed) { const r = rng(seed), b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function slice(list, k, n, seed) { if (!list || !list.length) return []; const p = seeded(list, seed), out = []; for (let i = 0; i < Math.min(n, p.length); i++) out.push(p[(k * n + i) % p.length]); return out; }
GT.jefe = ["Jefe", "star"];
GT.arcade = ["Arcade", "joy"];
/* orden de los 100 sin patrón: cupos por tipo, mezclados al azar (siempre igual), sin dos del mismo tipo seguidos */
// los 100 juegos son de preguntas (el arcade queda aparte, en su pestaña)
const MEZCLA = { quiz: 10, foto: 9, vf: 11, quien: 8, dijo: 10, situacion: 8, prefiere: 4, ruleta: 14, memotest: 5, ordenar: 6, ahorcado: 10, jefe: 5 };
function secuencia(total) {
  const r = rng(20261215), left = {};
  let sum = 0; for (const k in MEZCLA) { left[k] = Math.round(MEZCLA[k] * total / 100); sum += left[k]; }
  left.quiz += total - sum;
  const J = left.jefe, jefePos = new Set();
  for (let i = 0; i < J; i++) jefePos.add(Math.min(total - 1, Math.max(6, Math.round((i + 1) * total / (J + 1)) + Math.floor(r() * 7) - 3)));
  left.jefe = 0;
  const seq = [];
  for (let n = 0; n < total; n++) {
    if (jefePos.has(n)) { seq.push("jefe"); continue; }
    const prev = seq[n - 1], prev2 = seq[n - 2];
    let opts = Object.keys(left).filter(k => left[k] > 0 && k !== prev && !(k === prev2 && left[k] < 3));
    if (!opts.length) opts = Object.keys(left).filter(k => left[k] > 0);
    if (!opts.length) { seq.push("quiz"); continue; }
    const tot = opts.reduce((s, k) => s + left[k], 0); let x = r() * tot, pick = opts[0];
    for (const k of opts) { x -= left[k]; if (x <= 0) { pick = k; break; } }
    left[pick]--; seq.push(pick);
  }
  return seq;
}
function ordenArcade(n) {
  const ids = window.Arcade ? Arcade.ids : [], r = rng(777), out = [];
  while (out.length < n && ids.length) { let b = seeded(ids, Math.floor(r() * 1e9)); if (out.length && b[0] === out[out.length - 1]) b.push(b.shift()); out.push(...b); }
  // el primer arcade que ve es el más fácil y tierno: besos a Valen
  const i = out.indexOf("besos"); if (i > 0) { [out[0], out[i]] = [out[i], out[0]]; for (let k = 1; k < out.length; k++) if (out[k] === out[k - 1]) { const j = out.findIndex((x, m) => m > k + 1 && x !== out[k] && x !== out[m - 1] && x !== out[m + 1 >= out.length ? m : m + 1]); if (j > 0) [out[k], out[j]] = [out[j], out[k]]; } }
  return out;
}
const JUEGOS = (() => {
  const cfg = D.juegos || {}, total = cfg.cantidad || 100, pr = cfg.premio || { facil: 2, media: 3, dificil: 5, jefe: 8 };
  // las preguntas que todavía dicen (EDITAR) no aparecen en el juego (salvo en vista previa)
  const listo = q => PREVIEW || !/\(EDITAR\)/.test(JSON.stringify(q));
  const Q0 = D.preguntas || {}, Q = {}; for (const k in Q0) Q[k] = (Q0[k] || []).filter(listo);
  D.palabras = (D.palabras || []).filter(listo); D.historias = (D.historias || []).filter(listo);
  (D.ruleta || []).forEach(c => c.preguntas = (c.preguntas || []).filter(listo));
  const cnt = {}, out = [], SEQ = secuencia(total), ARC = ordenArcade(total);
  for (let n = 1; n <= total; n++) {
    const tipo = SEQ[n - 1];
    const k = cnt[tipo] = (cnt[tipo] ?? -1) + 1;
    const dificultad = n <= total * .3 ? "facil" : n <= total * .7 ? "media" : "dificil";
    const g = { id: "g" + n, n, tipo, dificultad, premio: tipo === "jefe" ? pr.jefe + (dificultad === "dificil" ? 4 : dificultad === "media" ? 2 : 0) : pr[dificultad] };
    if (tipo === "quiz") g.preguntas = slice(Q.quiz, k, 5, 11);
    else if (tipo === "foto") g.preguntas = slice(Q.foto, k, Math.max(3, Math.ceil((Q.foto || []).length / MEZCLA.foto)), 99); /* que entren todas las fotos */
    else if (tipo === "audio") g.preguntas = slice(Q.audio, k, 2, 101);
    else if (tipo === "vf") g.preguntas = slice(Q.vf, k, 6, 22);
    else if (tipo === "quien") g.preguntas = slice(Q.quien, k, 6, 33);
    else if (tipo === "dijo") g.preguntas = slice(Q.dijo, k, 6, 44);
    else if (tipo === "situacion") g.preguntas = slice(Q.situacion, k, 4, 121);
    else if (tipo === "prefiere") g.preguntas = slice(Q.prefiere, k, 6, 44);
    else if (tipo === "jefe") g.mezcla = [...slice(Q.quiz, k, 3, 55).map(q => ["quiz", q]), ...slice(Q.vf, k, 3, 66).map(q => ["vf", q]), ...slice(Q.quien, k, 2, 77).map(q => ["quien", q])];
    else if (tipo === "ordenar") { const hs = D.historias || [], h = hs[k % Math.max(1, hs.length)]; g.items = h ? h.items : []; g.subtitulo = h ? h.titulo : ""; }
    else if (tipo === "ahorcado") g.palabras = slice(D.palabras, k, 3, 88);
    else if (tipo === "ruleta") g.giros = 4;
    else if (tipo === "arcade" && window.Arcade) { g.arcade = ARC[k] || Arcade.ids[k % Arcade.ids.length]; g.meta = Arcade.TARGET[g.arcade][dificultad === "facil" ? 0 : dificultad === "media" ? 1 : 2]; g.subtitulo = Arcade.GAMES[g.arcade].name; }
    else if (tipo === "memotest") { g.pares = dificultad === "dificil" ? 8 : 6; g.fotos = D.memotest || []; }
    out.push(g);
  }
  return out;
})();
function checkRound() {
  if (JUEGOS.every(j => S.played[j.id])) { S.round++; S.played = {}; save(); return true; }
  return false;
}
const SECCIONES = [["ruleta", "Preguntados"], ["quiz", "Quiz"], ["foto", "¿Dónde fue?"], ["vf", "Verdadero o falso"], ["quien", "¿Quién de los dos?"], ["dijo", "¿Quién lo dijo?"],
  ["situacion", "¿Qué haría Valen?"], ["prefiere", "¿Qué prefiere Valen?"], ["ahorcado", "Ahorcado"], ["ordenar", "Ordená la historia"], ["memotest", "Memotest"], ["jefe", "Jefes"]];
function orbHTML(j) {
  const [name] = GT[j.tipo] || GT.quiz, ic = (GT[j.tipo] || GT.quiz)[1], p = S.played[j.id];
  const st = p ? (p.won ? "won" : "lost") : "free";
  return `<button class="orb ${st} ${j.tipo === "jefe" ? "boss" : ""} d-${j.dificultad}" data-g="${j.id}" aria-label="Juego ${j.n}, ${name}, ${(DIF[j.dificultad] || DIF.media)[1]}, ${p ? (p.won ? "ganado" : "perdido") : `vale ${j.premio} ${coinWord(j.premio)}`}">
    <span class="ball"><span class="ball-ico">${p ? ico(p.won ? "check" : "x") : ico(ic)}</span><span class="ball-n">${j.n}</span></span>
    <span class="orb-coin">${p ? (p.won ? `+${p.earn}` : "perdido") : `<span class="coin sm"></span>${j.premio}`}</span>
  </button>`;
}
function viewJuegos() {
  const played = JUEGOS.filter(j => S.played[j.id]), won = played.filter(j => S.played[j.id].won).length, tot = JUEGOS.length;
  const coinsWon = played.reduce((s, j) => s + (S.played[j.id].earn || 0), 0);
  return `<div class="head"><h2>Juegos <em>de nosotros</em></h2>
    <p>elegí el que quieras be. cada uno se juega una sola vez: si ganás te llevás las ${C.moneda[1]}, si perdés mal, no suma jaja. cuando termines los ${tot} arranca otra ronda</p></div>
    <div class="round"><small>Ronda ${S.round}</small><div class="bar"><i style="width:${played.length / tot * 100}%"></i></div><small>${played.length} de ${tot}</small></div>
    <div class="stats"><span><b>${won}</b> ganados</span><span><b>${played.length - won}</b> perdidos</span><span><b>${coinsWon}</b> ${coinWord(coinsWon)}</span></div>
    ${SECCIONES.map(([tipo, titulo]) => {
      const lista = JUEGOS.filter(j => j.tipo === tipo).sort((x, y) => x.n - y.n);
      if (!lista.length) return "";
      const g = lista.filter(j => S.played[j.id] && S.played[j.id].won).length, jug = lista.filter(j => S.played[j.id]).length;
      return `<section class="gsec"><h3 class="gsec-h"><span class="gsec-ico">${ico((GT[tipo] || GT.quiz)[1])}</span>${titulo}<small>${jug} de ${lista.length} jugados · ${g} ganados</small></h3>
        <div class="orbs-grid">${lista.map(orbHTML).join("")}</div></section>`;
    }).join("")}
    <div class="legend"><span><i class="lg free"></i>sin jugar</span><span><i class="lg won"></i>ganado</span><span><i class="lg lost"></i>perdido</span><span><i class="lg boss"></i>jefe</span></div>`;
}

/* ---------- vista: arcade (siempre disponible) ---------- */
const MEDAL_COINS = [1, 1, 2], MEDAL_NAME = ["bronce", "plata", "oro"];
// en el arcade libre: cada ARC_RATE monedas del juego = 1 monedita de verdad, hasta ARC_MAX por día
const ARC_RATE = (D.juegos && D.juegos.arcadeCambio) || 10, ARC_MAX = (D.juegos && D.juegos.arcadeMaxDia) || 3;
function arcadeBank(n) {
  const d = S.arcDia && S.arcDia.d === TODAY ? S.arcDia : (S.arcDia = { d: TODAY, n: 0 });
  S.arcPend = (S.arcPend || 0) + n;
  let earned = 0;
  while (S.arcPend >= ARC_RATE && d.n < ARC_MAX) { S.arcPend -= ARC_RATE; d.n++; earned++; }
  if (d.n >= ARC_MAX) S.arcPend = Math.min(S.arcPend, ARC_RATE - 1);
  save(); return earned;
}
function viewArcade() {
  if (!window.Arcade) return "";
  S.arcade = S.arcade || {};
  return `<div class="head"><h2>Arcade <em>con mi cara</em></h2>
    <p>jugá todas las veces que quieras. cada ${ARC_RATE} monedas que juntes adentro te doy 1 ${C.moneda[0]}, hasta ${ARC_MAX} por día (no te zarpes jiji). cada medalla nueva te da un extra.<span class="arc-today">Hoy: <b>${S.arcDia && S.arcDia.d === TODAY ? S.arcDia.n : 0}</b> de ${ARC_MAX}${S.arcPend ? ` · ${S.arcPend}/${ARC_RATE} para la próxima` : ""}</span></p></div>
    <div class="arcades">${Arcade.ids.map((id, i) => {
      const g = Arcade.GAMES[id], st = S.arcade[id] || { best: 0, medals: 0 }, m = Arcade.MEDALS[id];
      return `<button class="acard" data-arc="${id}" style="--i:${i}" aria-label="${g.name}, récord ${st.best} ${g.unit}">
        <canvas class="acv" data-prev="${id}"></canvas>
        <span class="ainfo"><span class="aname">${ico(g.ico)} ${g.name}</span>
          <span class="abest">récord <b>${st.best}</b> ${g.unit}</span>
          <span class="amedals">${m.map((v, k) => `<span class="med ${k < st.medals ? "on" : ""} m${k}" title="${MEDAL_NAME[k]}: ${v}">${v}</span>`).join("")}</span></span>
      </button>`;
    }).join("")}</div>
    ${C.cara ? "" : `<p class="need" style="margin-top:14px">Por ahora es una cara dibujada: cargá tu foto en data.js → cara.</p>`}`;
}
function playArcade(id) {
  const g = Arcade.GAMES[id];
  openSheet(`<div class="g-top"><span class="g-title">${g.name}</span><span class="g-prog" id="g-prog"></span></div><div class="g-body"></div>`, true);
  const st = (S.arcade = S.arcade || {})[id] || { best: 0, medals: 0 };
  $("#g-prog").textContent = `récord: ${st.best}`;
  const stop = Arcade.play($(".g-body", sheet), id, { face: C.cara, faces: CARAS, album: ALBUM_FOTOS, practice: true, walletNote: `${ARC_RATE} = 1`, onEnd: (s, cause, got) => {
    const cur = S.arcade[id] || { best: 0, medals: 0 };
    if (s > cur.best) cur.best = s;
    const m = Arcade.MEDALS[id]; let earned = 0;
    while (cur.medals < 3 && s >= m[cur.medals]) { earned += MEDAL_COINS[cur.medals]; cur.medals++; }
    S.arcade[id] = cur; save();
    const p = $("#g-prog"); if (p) p.textContent = `récord: ${cur.best}`;
    if (earned) { addCoins(earned, `medalla de ${MEDAL_NAME[cur.medals - 1]}`); petals(30); }
    const real = arcadeBank(got || 0);
    if (real) setTimeout(() => addCoins(real, "del arcade"), earned ? 1400 : 300);
    const day = S.arcDia.n;
    if (real) return `+${real} ${coinWord(real)}${day >= ARC_MAX ? " · ya juntaste las de hoy" : ""}`;
    if (got && day >= ARC_MAX) return `ya juntaste las ${ARC_MAX} ${C.moneda[1]} de hoy. mañana hay más, tranqui`;
    if (got) return `${S.arcPend}/${ARC_RATE} para la próxima ${C.moneda[0]}`;
    return "";
  } });
  onClose = stop;
}

/* ---------- vista: lo mío ---------- */
function albumHTML() {
  if (!ALBUM.length) return "";
  const n = Math.min(S.album || 0, ALBUM.length);
  return `<p class="section-label">Nuestro álbum · ${n} de ${ALBUM.length}</p>
    <p class="album-note">${n < ALBUM.length ? "cada juego que ganás te desbloquea una foto o un video nuestro 😍" : "¡desbloqueaste todo el álbum! q genia"}</p>
    <div class="album">${ALBUM.slice(0, n).map((a, i) =>
      `<button class="ph ${a.video ? "is-video" : ""}" data-alb="${i}" style="--i:${i % 12}" aria-label="${a.video ? "Video" : "Foto"} ${i + 1}"><img src="${a.mini}" alt="" loading="lazy">${a.video ? `<span class="ph-play">${ico("play")}</span>` : ""}</button>`).join("")}${
      Array.from({ length: Math.min(5, ALBUM.length - n) }, () => `<span class="ph locked" aria-hidden="true">${ico("lock")}</span>`).join("")}${
      ALBUM.length - n > 5 ? `<span class="ph locked more">+${ALBUM.length - n - 5}</span>` : ""}</div>`;
}
function openAlbum(i) {
  const a = ALBUM[i]; if (!a || i >= (S.album || 0)) return;
  openSheet(`<div class="g-top"><span class="g-title">${a.video ? "Video" : "Foto"} ${i + 1} de ${ALBUM.length}</span></div>
    <figure class="alb-big">${a.video ? `<video src="${a.video}" poster="${a.mini}" controls playsinline autoplay></video>` : `<img src="${a.img}" alt="Foto de nosotros">`}</figure>
    <div class="btn-row alb-nav">${i > 0 ? `<button class="btn ghost" data-alb="${i - 1}">${ico("left")} Anterior</button>` : ""}${i + 1 < (S.album || 0) ? `<button class="btn ghost" data-alb="${i + 1}">Siguiente ${ico("right")}</button>` : ""}</div>`, true);
}
function viewMio() {
  const mine = D.sorpresas.filter(x => status(x) !== "locked");
  if (!mine.length) return `<div class="head"><h2>Lo <em>mío</em></h2></div><p class="empty">todavía no abriste nada gordita.<br>andá a jugar y juntá ${C.moneda[1]}</p>${albumHTML()}`;
  const vales = mine.filter(x => x.tipo === "vale"), otros = mine.filter(x => x.tipo !== "vale");
  const row = x => { const [k, ic] = TIPO[x.tipo] || TIPO.carta, u = S.used[x.id];
    return `<button class="row ${u ? "used" : ""}" data-open="${x.id}"><span class="ri">${ico(ic)}</span><span class="rt"><b>${esc(x.titulo)}</b><span>${k}${u ? ` · canjeado el ${parts(u).d} de ${parts(u).m}` : x.tipo === "vale" ? " · sin usar" : ""}</span></span></button>`; };
  return `<div class="head"><h2>Lo <em>mío</em></h2><p>todo lo que ya abriste, pa que lo vuelvas a ver cuando quieras</p></div>
    ${vales.length ? `<p class="section-label">Vales</p><div class="list">${vales.map(row).join("")}</div>` : ""}
    ${otros.length ? `<p class="section-label">Cartas, fotos y videos</p><div class="list">${otros.map(row).join("")}</div>` : ""}
    ${albumHTML()}`;
}

/* ---------- clicks ---------- */
document.addEventListener("click", e => {
  const sc = e.target.closest("[data-scroll],[data-scroll-orbs]");
  if (sc) { const t = $(sc.dataset.scroll ? "#track" : "#orbs"); if (t) t.scrollBy({ left: (+(sc.dataset.scroll || sc.dataset.scrollOrbs)) * t.clientWidth * .8, behavior: "smooth" }); return; }
  const ar = e.target.closest("[data-arc]"); if (ar) return playArcade(ar.dataset.arc);
  const al = e.target.closest("[data-alb]"); if (al) return openAlbum(+al.dataset.alb);
  const el = e.target.closest("[data-s],[data-g],[data-unlock],[data-open],[data-use],[data-go]");
  if (!el) return;
  const d = el.dataset;
  if (d.s) tapSorpresa(d.s);
  else if (d.g) {
    const j = JUEGOS.find(x => x.id === d.g), left = JUEGOS.length - Object.keys(S.played).length;
    if (S.played[j.id] && !PREVIEW) return toast(`Ya jugaste el ${j.n} (${S.played[j.id].won ? "lo ganaste" : "lo perdiste"}). Te ${left === 1 ? "queda" : "quedan"} ${left} para terminar la ronda.`);
    Game.start(j);
  }
  else if (d.unlock) unlock(d.unlock);
  else if (d.open) openContent(D.sorpresas.find(x => x.id === d.open));
  else if (d.use) { S.used[d.use] = TODAY; save(); setTimeout(() => { if (!overlay.hidden) openContent(D.sorpresas.find(x => x.id === d.use)); }, 400); }
  else if (d.go) { closeSheet(); $(`.tab[data-tab="${d.go}"]`).click(); }
});
$("#coins-btn").addEventListener("click", () => toast(`tenés ${S.coins} ${coinWord(S.coins)}. se ganan jugando y entrando cada día`));

/* =====================================================================
   MOTOR DE JUEGOS
   ===================================================================== */
const Game = (() => {
  let J, items, idx, ok, raf, locked, used, stopArc = null;
  let curAudio = null;
  const stop = () => { cancelAnimationFrame(raf); raf = null; if (stopArc) { stopArc(); stopArc = null; } if (curAudio) { curAudio.pause(); curAudio = null; } const v = document.querySelector(".q-video video"); if (v) v.pause(); };
  const body = () => $(".g-body", sheet);
  const prog = t => { const p = $("#g-prog"); if (p) p.textContent = t; };
  const timeFor = k => ({ quiz: [22, 16, 11], foto: [24, 18, 13], audio: [75, 65, 55], situacion: [32, 26, 20], vf: [14, 10, 7], quien: [16, 12, 8], dijo: [16, 12, 9], prefiere: [16, 12, 8] }[k] || [18, 14, 10])[(DIF[J.dificultad] || DIF.media)[0] - 1] * 1000;

  function norm(kind, q) {
    if (kind === "quiz" || kind === "foto" || kind === "audio") { const idx = shuffle(q.o.map((_, i) => i)); return { kind: q.audio ? "audio" : kind, p: q.p, img: q.img, audio: q.audio, video: q.video, poster: q.poster, opts: idx.map(i => q.o[i]), ok: idx.indexOf(q.ok) }; }
    if (kind === "vf") return { kind, p: q.p, img: q.img, opts: ["Verdadero", "Falso"], ok: q.v ? 0 : 1, big: true };
    if (kind === "prefiere") return { kind, p: `¿Qué elegiría ${C.de}?`, opts: [q.a, q.b], ok: q.r === "b" ? 1 : 0, big: true };
    if (kind === "dijo") return { kind, p: `«${q.p}»`, note: q.n, opts: [C.de, C.apodo || C.para], ok: q.r === "el" ? 0 : 1, big: true, quote: true };
    return { kind, p: q.p, opts: [C.de, C.apodo || C.para], ok: q.r === "el" ? 0 : 1, big: true };
  }
  function start(j) {
    J = j; idx = 0; ok = 0; used = new Set();
    const [name] = GT[j.tipo] || GT.quiz;
    openSheet(`<div class="g-top"><span class="g-title">Juego ${j.n} · ${name}${j.subtitulo ? `: ${esc(j.subtitulo)}` : ""}</span><span class="g-prog" id="g-prog"></span></div><div class="g-body"></div>`, true);
    const t = j.tipo;
    if (["quiz", "foto", "audio", "vf", "quien", "dijo", "situacion", "prefiere"].includes(t)) items = shuffle(j.preguntas || []).map(q => t === "situacion" ? { ...norm("quiz", q), kind: "situacion" } : norm(t, q));
    else if (t === "jefe") items = shuffle(j.mezcla || []).map(([k, q]) => norm(k, q));
    else if (t === "arcade") {
      const meta = Arcade.GAMES[j.arcade];
      prog(`meta: ${j.meta} ${meta.unit}`);
      stopArc = Arcade.play(body(), j.arcade, { face: C.cara, faces: CARAS, album: ALBUM_FOTOS, target: j.meta, wallet: false, onEnd: (s, cause) => setTimeout(() => { if (stopArc) { stopArc(); stopArc = null; } finish(s >= j.meta ? 1 : 0, 1, `${s} ${meta.unit} (la meta era ${j.meta})${cause && s < j.meta ? ". " + cause : ""}`); }, 1100) });
      return;
    }
    else if (t === "ruleta") items = Array.from({ length: j.giros || 3 }, () => ({ wheel: true }));
    else if (t === "ordenar") return order();
    else if (t === "memotest") return memo();
    else if (t === "ahorcado") return hangman();
    if (!items.length) return finish(0, 1, "Todavía no hay preguntas cargadas.");
    next();
  }
  function next() {
    stop();
    if (idx >= items.length) return finish(ok, items.length, `${ok} de ${items.length} bien`);
    prog(`${idx + 1} / ${items.length}`);
    const it = items[idx];
    if (it.wheel && !it.p) return wheel(it);
    ask(it);
  }
  function ask(it) {
    locked = false;
    const T = timeFor(it.kind);
    body().innerHTML = `${it.cat ? `<div style="text-align:center"><span class="chip" style="background:${it.color}">${esc(it.cat)}</span></div>` : ""}
      <div class="timer"><i id="tbar"></i></div>
      ${it.quote ? `<p class="q-quote-lbl">Mensaje real de nuestro chat${it.note ? ` · ${esc(it.note)}` : ""}</p>` : ""}
      <div class="question${it.quote ? " is-quote" : ""}${it.p.length > 85 ? " is-long" : ""}${it.img || it.audio || it.video ? " has-media" : ""}">${esc(it.p)}</div>
      ${it.img ? `<figure class="q-photo${/stickers\//.test(it.img) ? " is-sticker" : ""}" style="--src:url('${esc(it.img)}')"><img src="${esc(it.img)}" alt="${/stickers\//.test(it.img) ? "Sticker de nuestro chat" : "Foto de nosotros"}"></figure>` : ""}
      ${it.video ? `<figure class="q-photo q-video"><video src="${esc(it.video)}" ${it.poster ? `poster="${esc(it.poster)}"` : ""} playsinline muted loop autoplay controls preload="auto"></video></figure>` : ""}
      ${it.audio ? `<div class="q-audio"><button class="q-play" id="qplay" aria-label="Escuchar el audio">${ico("playf")}</button><div class="q-wave"><i id="qprog"></i></div><span class="q-time" id="qtime">tocá para escuchar</span></div>` : ""}
      <div class="feedback" id="fb" aria-live="assertive"></div>
      <div class="answers">${it.opts.map((o, i) => `<button class="ans a${i} ${it.big ? "big" : ""}" data-a="${i}">${it.big ? "" : `<span class="sh">${ico("k" + i, true)}</span>`}<span>${esc(o)}</span></button>`).join("")}</div>`;
    const t0 = performance.now(), bar = $("#tbar");
    const tick = now => { const f = Math.min(1, (now - t0) / T); bar.style.transform = `scaleX(${1 - f})`; if (f >= 1) return answer(it, -1); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    body().querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", () => answer(it, +b.dataset.a)));
    if (it.audio) {
      const au = curAudio = new Audio(it.audio), pb = $("#qplay"), pr = $("#qprog"), tm = $("#qtime");
      const fmt = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
      pb.addEventListener("click", () => { if (au.paused) au.play().catch(() => {}); else au.pause(); });
      au.addEventListener("play", () => { pb.innerHTML = ico("pause"); pb.classList.add("on"); });
      au.addEventListener("pause", () => { pb.innerHTML = ico("playf"); pb.classList.remove("on"); });
      au.addEventListener("timeupdate", () => { if (au.duration) { pr.style.transform = `scaleX(${au.currentTime / au.duration})`; tm.textContent = `${fmt(au.currentTime)} / ${fmt(au.duration)}`; } });
      au.play().catch(() => {});
    }
  }
  const STK_OK = ["pato", "perrito", "gatito-chanchito", "beso-frente", "corazon-rosa", "bicho"], STK_NO = ["corazon-bailando", "bicho", "pato"];
  function stkPop(right) {
    const l = right ? STK_OK : STK_NO, s = l[Math.floor(Math.random() * l.length)];
    let el = document.getElementById("stk-pop");
    if (!el) { el = document.createElement("img"); el.id = "stk-pop"; el.alt = ""; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); }
    el.className = ""; el.src = `stickers/${s}.webp`; void el.offsetWidth; el.className = "on " + (right ? "ok" : "no");
  }
  const YES = ["¡eso miamor!", "siii me conocés", "q genia", "tal cual", "más vale jaja"], NO = ["nonono", "casi casi", "uy mal", "nop jaja", "ay gordita…"];
  function answer(it, a) {
    if (locked) return; locked = true; stop();
    const right = a === it.ok; if (right) ok++;
    body().querySelectorAll("[data-a]").forEach(b => { const i = +b.dataset.a; b.disabled = true; b.classList.add(i === it.ok ? "right" : "dim"); if (i === a && !right) b.classList.add("wrong"); });
    const fb = $("#fb"); fb.className = "feedback " + (right ? "ok" : "no");
    fb.textContent = a === -1 ? "se te acabó el tiempo be" : right ? YES[idx % 5] : NO[idx % 5];
    stkPop(right);
    if (right) heartBurst(body().querySelector(`[data-a="${a}"]`));
    setTimeout(() => { idx++; next(); }, 1400);
  }
  function wheel(it) {
    const cats = (D.ruleta || []).filter(c => c.preguntas && c.preguntas.length);
    if (!cats.length) { items = []; return finish(0, 1, "No hay categorías cargadas."); }
    const seg = 360 / cats.length;
    body().innerHTML = `<p class="hint">girá la ruleta be</p>
      <div class="wheel-wrap"><div class="wheel-pin"></div><div class="wheel" id="wheel" style="background:conic-gradient(${cats.map((c, i) => `${c.color} ${i * seg}deg ${(i + 1) * seg}deg`).join(",")})">
        ${cats.map((c, i) => `<span class="wheel-label" data-m="${i * seg + seg / 2}">${esc(c.categoria)}</span>`).join("")}</div>
        <div class="wheel-hub">${idx + 1}/${items.length}</div></div>
      <button class="btn" id="spin" style="width:100%">${ico("wheel")} Girar</button>`;
    const w = $("#wheel"), size = w.offsetWidth;
    let rot = +(w.dataset.rot || 0);
    w.querySelectorAll(".wheel-label").forEach(l => { const m = +l.dataset.m, off = size * .14;
      l.style.transform = m <= 180 ? `rotate(${m - 90}deg) translate(${off}px,-50%)` : `rotate(${m + 90}deg) translate(-100%,-50%) translateX(-${off}px)`; });
    $("#spin").addEventListener("click", e => {
      e.currentTarget.disabled = true;
      const j = Math.floor(Math.random() * cats.length), c = cats[j];
      rot += 360 * 5 + (360 - (j * seg + seg / 2)) + (Math.random() - .5) * seg * .6;
      w.style.transform = `rotate(${rot}deg)`;
      setTimeout(() => {
        const free = c.preguntas.filter(q => !used.has(q)), pool = free.length ? free : c.preguntas;
        const q = pool[Math.floor(Math.random() * pool.length)]; used.add(q);
        Object.assign(it, norm("quiz", q), { cat: c.categoria, color: c.color }); ask(it);
      }, 3800);
    });
  }
  function order() {
    const set = J.items || [];
    if (set.length < 2) return finish(0, 1, "No hay momentos cargados.");
    let cur = shuffle(set), g = 0; while (cur.every((x, i) => x === set[i]) && g++ < 10) cur = shuffle(set);
    prog("subí y bajá");
    const draw = checked => {
      body().innerHTML = `<p class="hint">ordená de lo primero a lo último</p>
        <ol class="order-list">${cur.map((x, i) => `<li class="oi ${checked ? (x === set[i] ? "ok" : "bad") : ""}"><span class="n">${i + 1}</span><span class="t">${esc(x)}</span>
          ${checked ? "" : `<button data-mv="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} aria-label="Subir">${ico("up")}</button><button data-mv="${i}" data-d="1" ${i === cur.length - 1 ? "disabled" : ""} aria-label="Bajar">${ico("down")}</button>`}</li>`).join("")}</ol>
        ${checked ? "" : `<button class="btn" id="chk" style="width:100%;margin-top:18px">${ico("check")} Listo</button>`}`;
      body().querySelectorAll("[data-mv]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.mv, j = i + +b.dataset.d; [cur[i], cur[j]] = [cur[j], cur[i]]; draw(false); }));
      const c = $("#chk"); c && c.addEventListener("click", () => { draw(true); const n = cur.filter((x, i) => x === set[i]).length; setTimeout(() => finish(n, cur.length, `${n} de ${cur.length} en su lugar`), 1600); });
    };
    draw(false);
  }
  function memo() {
    const pairs = Math.min(8, J.pares || 6);
    const icons = ["heart", "flower", "star", "moon", "music", "plane", "gift", "camera"];
    const cols = ["#B76E79", "#9C7A4A", "#8E5A6B", "#B08D57"];
    const photos = (J.fotos || []).length >= pairs ? shuffle(J.fotos).slice(0, pairs) : null;
    const deck = shuffle([...Array(pairs).keys(), ...Array(pairs).keys()]);
    let open = [], found = 0, moves = 0, busy = false;
    body().innerHTML = `<p class="hint">encontrá los ${pairs} pares</p><div class="memo">${deck.map((f, i) => `<button class="mc" data-c="${i}" aria-label="Carta ${i + 1}"><div class="mc-in"><div class="mc-f"><span class="mc-mark">${esc((C.inicial || C.de || "V")[0])}</span></div><div class="mc-b">${photos ? `<img src="${esc(photos[f])}" alt="">` : `<span style="color:${cols[f % 4]}">${ico(icons[f], true)}</span>`}</div></div></button>`).join("")}</div>`;
    prog("movimientos: 0");
    body().querySelectorAll(".mc").forEach(card => card.addEventListener("click", () => {
      if (busy || card.classList.contains("flip") || card.classList.contains("match")) return;
      card.classList.add("flip"); open.push(card); if (open.length < 2) return;
      moves++; prog("movimientos: " + moves); const [a, b] = open; busy = true;
      if (deck[+a.dataset.c] === deck[+b.dataset.c]) setTimeout(() => { a.classList.add("match"); b.classList.add("match"); open = []; busy = false;
        if (++found === pairs) { const score = moves <= pairs + 2 ? 3 : moves <= pairs * 2 ? 2 : 1; setTimeout(() => finish(score, 3, `${moves} movimientos`), 600); } }, 350);
      else setTimeout(() => { a.classList.remove("flip"); b.classList.remove("flip"); open = []; busy = false; }, 900);
    }));
  }
  function hangman() {
    const norm = s => [...String(s).toUpperCase()].map(ch => ch === "Ñ" ? ch : ch.normalize("NFD")[0]).join("").replace(/[^A-ZÑ]/g, "");
    const words = (J.palabras || []).map(x => ({ w: norm(x.w), pista: x.pista })).filter(x => x.w);
    if (!words.length) return finish(0, 1, "No hay palabras cargadas.");
    let wi = 0, solved = 0;
    const KB = "QWERTYUIOPASDFGHJKLÑZXCVBNM".split("");
    const play = () => {
      const { w, pista } = words[wi]; let lives = 6; const guessed = new Set();
      prog(`${wi + 1} / ${words.length}`);
      const draw = () => {
        const won = [...w].every(ch => guessed.has(ch)), lost = lives <= 0;
        body().innerHTML = `<div class="lives">${Array.from({ length: 6 }, (_, i) => `<span>${ico("heart", true).replace("<svg", `<svg class="${i >= lives ? "lost" : ""}"`)}</span>`).join("")}</div>
          <p class="hint">${esc(pista || "")}</p>
          <div class="word">${[...w].map(ch => `<span>${guessed.has(ch) || lost ? ch : ""}</span>`).join("")}</div>
          <div class="feedback ${won ? "ok" : lost ? "no" : ""}">${won ? "¡La sacaste!" : lost ? "Uy, no era" : ""}</div>
          <div class="keys">${KB.map(k => `<button data-k="${k}" ${guessed.has(k) || won || lost ? "disabled" : ""} class="${guessed.has(k) ? (w.includes(k) ? "hit" : "miss") : ""}">${k}</button>`).join("")}</div>`;
        body().querySelectorAll("[data-k]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.k; guessed.add(k); if (!w.includes(k)) lives--; draw(); }));
        if (won || lost) { if (won) solved++; setTimeout(() => { wi++; wi < words.length ? play() : finish(solved, words.length, `${solved} de ${words.length} palabras`); }, 1500); }
      };
      draw();
    };
    play();
  }
  function finish(got, total, detail) {
    stop();
    const ratio = total ? got / total : 0, need = (D.juegos && D.juegos.paraGanar) || .6;
    const won = ratio >= need - 1e-9;
    const first = !S.played[J.id];
    const earn = won && (first || PREVIEW) ? J.premio : 0;
    const nuevaFoto = won && first && (S.album || 0) < ALBUM.length;
    if (first) { S.played[J.id] = { at: TODAY, won, earn }; if (nuevaFoto) S.album = (S.album || 0) + 1; save(); }
    if (nuevaFoto) setTimeout(() => toast(`se desbloqueó ${ALBUM[S.album - 1].video ? "un video nuevo" : "una foto nueva"} en el álbum 👉🏻👈🏻`), 1600);
    const newRound = first && checkRound();
    prog("");
    body().innerHTML = `<div class="result ${won ? "is-won" : "is-lost"}">
      <img class="result-stk" src="stickers/${won ? ["perrito", "gatito-chanchito", "beso-frente", "corazon-rosa"][Math.floor(Math.random() * 4)] : ["corazon-bailando", "pato"][Math.floor(Math.random() * 2)]}.webp" alt="" aria-hidden="true">
      <h2>${won ? "¡Ganaste miamor!" : "Uy, perdiste"}</h2>
      <p>${esc(detail)}${won || total <= 1 ? "" : ` · necesitabas ${Math.ceil(need * total)}`}</p>
      <p class="earn">${earn ? `+${earn} <span class="coin"></span>` : won ? "" : `<span style="font-size:20px">este no suma be. quedan ${JUEGOS.length - Object.keys(S.played).length} por jugar, tranqui</span>`}</p>
      ${newRound ? `<p>terminaste los ${JUEGOS.length} 😍 arranca la ronda ${S.round}, se habilitan todos de nuevo</p>` : ""}
      <div class="btn-row" style="width:100%"><button class="btn" data-close>Volver</button></div></div>`;
    if (earn) { setTimeout(() => addCoins(earn), 500); petals(); }
  }
  return { start, stop };
})();

/* ---------- destellos sobre el satén ---------- */
(() => {
  const spots = [[12, 14, 1], [80, 8, .7], [64, 30, 1.2], [22, 46, .8], [88, 52, 1], [8, 70, .9], [52, 64, .6], [74, 86, 1.1], [34, 90, .7], [46, 22, .5]];
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3.1 1.6-1.9 3.1-3.1 5.2-3.1 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  const hearts = Array.from({ length: 14 }, (_, i) => `<b class="fh" style="left:${(i * 7.3 + 3) % 97}%;--d:${16 + (i * 5) % 14}s;--dl:${(-i * 2.9).toFixed(1)}s;--z:${(.55 + (i % 4) * .2).toFixed(2)};--x:${(i % 2 ? 1 : -1) * (14 + i % 3 * 10)}px">${heart}</b>`).join("");
  $("#deco").innerHTML = spots.map(([x, y, s], i) => `<i class="glint" style="left:${x}%;top:${y}%;--s:${s};animation-delay:${(-i * 1.37).toFixed(2)}s"></i>`).join("") + hearts;
})();

/* ---------- arranque ---------- */
if (window.Arcade && C.cara) Arcade.loadFace(C.cara, CARAS);
$("#para-name").textContent = C.apodo || C.para;
document.title = `Para ${C.apodo || C.para}`;
if (PREVIEW) { const f = document.createElement("div"); f.className = "preview-flag"; f.textContent = "vista previa · " + TODAY; document.body.appendChild(f); }
const cd = countdown();
render();

function afterIntro() {
  if (!S.welcomed) {
    S.welcomed = true; S.lastDaily = TODAY; save();
    setTimeout(() => addCoins(C.monedasBienvenida, "pa que arranques"), 500);
  } else if (S.lastDaily !== TODAY) {
    S.lastDaily = TODAY; save();
    setTimeout(() => addCoins(C.monedasPorDia, "por entrar hoy"), 500);
  }
}
// cuenta: usuario y contraseña (se pide una sola vez por dispositivo)
const LOGIN_KEY = "para-vicky-cuenta-v2";
const normTxt = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };
const loggedIn = () => { try { return !C.cuenta || localStorage.getItem(LOGIN_KEY) === C.cuenta.clave; } catch (e) { return true; } };
(function setupLogin() {
  const f = $("#login");
  if (loggedIn()) { f.remove(); document.body.classList.remove("pre"); return; }
  f.hidden = false; $(".login-seal i").textContent = (C.inicial || "V")[0];
  const eye = $("#login-eye"), pass = $("#login-pass"), err = $("#login-err");
  eye.innerHTML = ico("eye"); eye.onclick = () => { const show = pass.type === "password"; pass.type = show ? "text" : "password"; eye.setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña"); };
  setTimeout(() => $("#login-user").focus(), 300);
  f.addEventListener("submit", e => {
    e.preventDefault();
    const okU = fnv("pv|" + normTxt($("#login-user").value)) === C.cuenta.usuario, okP = fnv("pv|" + normTxt(pass.value)) === C.cuenta.clave;
    if (okU && okP) { try { localStorage.setItem(LOGIN_KEY, C.cuenta.clave); } catch (e2) {} f.classList.add("out"); document.body.classList.remove("pre"); document.dispatchEvent(new Event("pv-login")); setTimeout(() => f.remove(), 800); return; }
    err.textContent = !okU ? "ese usuario no es el tuyo miamor" : "nono, esa no es. pista: es sobre mí jiji";
    f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
  });
})();

// intro cada vez que entra
const intro = $("#intro");
const name = C.apodo || C.para;
$(".intro-seal i").textContent = (C.inicial || C.de || "V")[0];
$("#intro-name").innerHTML = [...name].map((ch, i) => `<span style="animation-delay:${1.2 + i * .09}s">${esc(ch)}</span>`).join("");
$("#intro-count").innerHTML = cd;
let introDone = false;
const endIntro = () => { if (introDone) return; introDone = true; intro.classList.add("out"); setTimeout(() => { intro.remove(); afterIntro(); }, 800); };
intro.addEventListener("click", endIntro);
intro.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") endIntro(); });
// la intro se cierra sola a los 5 s, pero recién después de entrar con la cuenta
const armIntro = () => setTimeout(endIntro, 5200);
if (document.body.classList.contains("pre")) document.addEventListener("pv-login", armIntro, { once: true }); else armIntro();

/* ---------- app instalable: offline en la tablet ---------- */
if ("serviceWorker" in navigator && location.protocol !== "file:" && !/claudeusercontent|claude\.ai/.test(location.host)) {
  try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch {}
}
document.documentElement.classList.toggle("is-app", matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true);
})();
