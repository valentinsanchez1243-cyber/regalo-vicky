/* =====================================================================
   ARCADE — juegos con la cara de Valen (canvas, táctil)
   La foto se configura en data.js → config.cara
   ===================================================================== */
window.Arcade = (() => {
  "use strict";

  const GAMES = {
    skate:   { name: "Valen en skate",   ico: "skate",  unit: "puntos", hint: "tocá pa que salte, dos toques es doble salto. esquivá las verduras y agarrá coca, milas y hamburguesas" },
    volar:   { name: "Valen volador",    ico: "wing",   unit: "arcos",  hint: "tocá pa que aletee y pasame entre los arcos sin chocar" },
    salto:   { name: "Valen al cielo",   ico: "cloudup", unit: "metros", hint: "reboto solo. tocá o arrastrá pal costado pa llevarme de nube en nube. que no me caiga ni toque las berenjenas" },
    caida:   { name: "Caída libre",      ico: "fall",   unit: "metros", hint: "caigo sin parar. arrastrá pa meterme por los huecos entre las verduras" },
    crush:   { name: "Valen Crush",      ico: "grid",   unit: "puntos", hint: "deslizá una ficha a la de al lado pa hacer filas de 3 o más iguales. tenés 60 segundos" },
    ninja:   { name: "Ninja de verduras", ico: "knife", unit: "verduras", hint: "pasá el dedo pa cortar los brócolis y las berenjenas. a mí no me cortes eh, y no dejes caer tres verduras" },
    puzzle:  { name: "Rompecabezas",     ico: "puzzle", unit: "fotos",  hint: "tocá dos piezas pa cambiarlas de lugar y armá nuestra foto. cada foto suma y después se pone más difícil" },
    simon:   { name: "Valen dice",       ico: "music",  unit: "rondas", hint: "mirá qué colores toco y repetilos en el mismo orden. cada ronda suma uno más" }
  };
  // puntaje para ganar en los 100 juegos, según dificultad [fácil, media, difícil]
  const TARGET = { skate: [12, 22, 35], paredes: [10, 18, 28], volar: [4, 8, 14], atajar: [12, 22, 35], penales: [3, 5, 8], salto: [15, 35, 60], caida: [12, 25, 40], besos: [12, 25, 40], crush: [50, 90, 140], ninja: [12, 25, 40], puzzle: [1, 2, 4], simon: [4, 7, 10] };
  // medallas del modo libre [bronce, plata, oro]
  const MEDALS = { skate: [15, 30, 50], paredes: [12, 25, 40], volar: [5, 12, 20], atajar: [15, 30, 50], penales: [4, 8, 12], salto: [20, 45, 80], caida: [15, 30, 50], besos: [15, 30, 50], crush: [70, 120, 180], ninja: [15, 30, 50], puzzle: [2, 3, 5], simon: [5, 9, 13] };

  /* ---------------- cara ---------------- */
  // cara normal + (opcional) cara feliz y cara de asco: fotos reales de Valen
  let face = null, faceSrc = null; const moodFace = {};
  function loadFace(src, extra) {
    if (extra) for (const k in extra) if (extra[k] && (!moodFace[k] || moodFace[k].src.indexOf(extra[k]) < 0)) { const im = new Image(); im.decoding = "async"; im.onload = () => { moodFace[k] = im; }; im.src = extra[k]; }
    if (!src || src === faceSrc) return; faceSrc = src;
    const im = new Image(); im.decoding = "async";
    im.onload = () => { face = im; }; im.onerror = () => { face = null; };
    im.src = src;
  }
  function head(ctx, x, y, r, o = {}) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.sx || 1, o.sy || 1);
    // sombra
    ctx.shadowColor = "rgba(58,20,30,.35)"; ctx.shadowBlur = r * .5; ctx.shadowOffsetY = r * .18;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * .92, 0, Math.PI * 2); ctx.clip();
    const fimg = (o.mood && moodFace[o.mood]) || face;
    if (fimg) {
      const s = (r * 2) / Math.min(fimg.width, fimg.height);
      const w = fimg.width * s, h = fimg.height * s;
      ctx.drawImage(fimg, -w / 2, -h / 2, w, h);
    } else drawCartoon(ctx, r * .92, o.mood);
    ctx.restore();
    // brillo
    const g = ctx.createRadialGradient(-r * .4, -r * .5, 0, -r * .4, -r * .5, r * 1.1);
    g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(.5, "rgba(255,255,255,0)");
    ctx.beginPath(); ctx.arc(0, 0, r * .92, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    if (o.mood === "yuck" && face) { // cachetes verdes de asco
      ctx.globalAlpha = moodFace.yuck ? .16 : .35; ctx.fillStyle = "#6FBF4A"; ctx.beginPath(); ctx.arc(0, 0, r * .92, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (o.mood === "yum" && face) {
      ctx.globalAlpha = moodFace.yum ? .08 : .25; ctx.fillStyle = "#F2B544"; ctx.beginPath(); ctx.arc(0, 0, r * .92, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function drawCartoon(ctx, r, mood) {
    ctx.fillStyle = "#F2C9A8"; ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = "#3B2A22"; ctx.beginPath(); ctx.ellipse(0, -r * .78, r * 1.05, r * .55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2B1F1A";
    const ey = -r * .05;
    if (mood === "yuck") { ctx.lineWidth = r * .09; ctx.strokeStyle = "#2B1F1A"; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * r * .45, ey - r * .1); ctx.lineTo(s * r * .2, ey); ctx.lineTo(s * r * .45, ey + r * .1); ctx.stroke(); }); }
    else { ctx.beginPath(); ctx.arc(-r * .32, ey, r * .1, 0, Math.PI * 2); ctx.arc(r * .32, ey, r * .1, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = r * .08; ctx.strokeStyle = "#7A3B3B"; ctx.beginPath();
    if (mood === "yuck") { ctx.moveTo(-r * .3, r * .45); ctx.quadraticCurveTo(0, r * .25, r * .3, r * .45); }
    else if (mood === "yum") { ctx.fillStyle = "#7A3B3B"; ctx.ellipse(0, r * .42, r * .28, r * .2, 0, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.arc(0, r * .28, r * .32, .15 * Math.PI, .85 * Math.PI); }
    ctx.stroke();
    ctx.fillStyle = "rgba(230,120,120,.35)"; ctx.beginPath(); ctx.arc(-r * .55, r * .25, r * .14, 0, Math.PI * 2); ctx.arc(r * .55, r * .25, r * .14, 0, Math.PI * 2); ctx.fill();
  }

  /* ---------------- dibujos ---------------- */
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  function can(ctx, x, y, s) { // lata de gaseosa roja (genérica)
    ctx.save(); ctx.translate(x, y);
    const w = s * .62, h = s;
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, "#8E0F12"); g.addColorStop(.35, "#E3262B"); g.addColorStop(.55, "#FF5A5A"); g.addColorStop(1, "#9C1215");
    rr(ctx, -w / 2, -h / 2, w, h, w * .18); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = "#D9D9DE"; rr(ctx, -w / 2, -h / 2, w, h * .1, w * .1); ctx.fill(); rr(ctx, -w / 2, h * .4, w, h * .1, w * .1); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = s * .06; ctx.beginPath(); ctx.moveTo(-w / 2, h * .08); ctx.bezierCurveTo(-w * .1, -h * .12, w * .1, h * .22, w / 2, -h * .02); ctx.stroke();
    ctx.restore();
  }
  function mila(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.2);
    const g = ctx.createRadialGradient(-s * .1, -s * .1, s * .05, 0, 0, s * .6);
    g.addColorStop(0, "#F4C46A"); g.addColorStop(1, "#B9782C");
    ctx.beginPath(); ctx.ellipse(0, 0, s * .6, s * .38, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = "rgba(120,70,20,.35)"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 2.3) * s * .4, Math.sin(i * 1.7) * s * .22, s * .035, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#F7E36B"; ctx.beginPath(); ctx.arc(s * .38, -s * .2, s * .16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#E8C93A"; ctx.lineWidth = s * .025; ctx.stroke();
    ctx.restore();
  }
  function burger(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    const w = s * .9;
    ctx.fillStyle = "#E3A048"; ctx.beginPath(); ctx.ellipse(0, -s * .12, w / 2, s * .26, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#FFF3D6"; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * w * .14, -s * .25, s * .03, s * .018, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#6DBE45"; rr(ctx, -w / 2, -s * .14, w, s * .07, s * .03); ctx.fill();
    ctx.fillStyle = "#F7C52B"; rr(ctx, -w / 2 + 2, -s * .08, w - 4, s * .06, s * .02); ctx.fill();
    ctx.fillStyle = "#6B3A1E"; rr(ctx, -w / 2, -s * .03, w, s * .14, s * .06); ctx.fill();
    ctx.fillStyle = "#D98E3A"; rr(ctx, -w / 2, s * .11, w, s * .13, s * .06); ctx.fill();
    ctx.restore();
  }
  function broccoli(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#9CCB6A"; rr(ctx, -s * .12, 0, s * .24, s * .5, s * .08); ctx.fill();
    const g = ctx.createRadialGradient(-s * .1, -s * .25, s * .05, 0, -s * .1, s * .5);
    g.addColorStop(0, "#5FB24A"); g.addColorStop(1, "#2E6E2A"); ctx.fillStyle = g;
    [[-.25, -.05, .24], [.25, -.05, .24], [0, -.25, .28], [-.1, .05, .2], [.12, .06, .2]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(a * s, b * s, c * s, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function eggplant(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(.35);
    const g = ctx.createLinearGradient(-s * .3, 0, s * .3, 0); g.addColorStop(0, "#3D1A4F"); g.addColorStop(.5, "#7A3A97"); g.addColorStop(1, "#331342");
    ctx.beginPath(); ctx.ellipse(0, s * .08, s * .26, s * .42, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = "#4E8A3A"; ctx.beginPath(); ctx.moveTo(-s * .2, -s * .3); ctx.quadraticCurveTo(0, -s * .45, s * .2, -s * .3); ctx.quadraticCurveTo(0, -s * .22, -s * .2, -s * .3); ctx.fill();
    ctx.fillRect(-s * .03, -s * .5, s * .06, s * .16);
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.ellipse(-s * .1, -s * .02, s * .05, s * .16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ball(ctx, x, y, r, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.strokeStyle = "#333"; ctx.lineWidth = r * .08; ctx.stroke();
    ctx.fillStyle = "#222"; const pent = (cx, cy, rad) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - Math.PI / 2; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } ctx.fill(); };
    pent(0, 0, r * .36); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - Math.PI / 2; pent(Math.cos(a) * r * .85, Math.sin(a) * r * .85, r * .22); }
    ctx.restore();
  }
  function coin(ctx, x, y, r, t = 0) {
    const sx = Math.max(.18, Math.abs(Math.cos(t * 3 + x * .01)));
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
    ctx.shadowColor = "rgba(255,220,140,.9)"; ctx.shadowBlur = r * .9;
    const g = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r);
    g.addColorStop(0, "#FFF6DC"); g.addColorStop(.35, "#F1D79E"); g.addColorStop(.75, "#C9A15C"); g.addColorStop(1, "#9A7334");
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = r * .14; ctx.strokeStyle = "rgba(255,240,200,.7)"; ctx.beginPath(); ctx.arc(0, 0, r * .74, 0, Math.PI * 2); ctx.stroke();
    if (sx > .5) { ctx.fillStyle = "#8A6428"; ctx.font = `italic 600 ${Math.round(r * 1.05)}px "Cormorant Garamond", Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("V", 0, r * .06); }
    ctx.restore();
  }
  const near = (ax, ay, bx, by, d) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by) < d * d;
  const GOOD = [{ d: can, v: 1 }, { d: mila, v: 2 }, { d: burger, v: 3 }];
  const BAD = [broccoli, eggplant];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function sky(ctx, W, H, top = "#FBE9EC", bot = "#F3D3D8") {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  let quiet = false; // en las vistas previas no se muestran textos
  function popText(fx, x, y, t, c = "#5E2A3A") { if (!quiet) fx.push({ x, y, t, c, life: .9 }); }
  function drawFx(ctx, fx, dt, U) {
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.y -= U * 60 * dt; if (f.life <= 0) { fx.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillStyle = f.c; ctx.font = `600 ${Math.round(U * 22)}px Jost, sans-serif`; ctx.textAlign = "center"; ctx.fillText(f.t, f.x, f.y); ctx.globalAlpha = 1; }
  }

  /* =================== 1. SKATE =================== */
  function Skate() {
    let W, H, U, gy, p, obs, items, speed, dist, bonus, spawnT, itemT, fx, t, over, cause, cs, coinT, cg;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; gy = H * .8; p = { x: W * .22, y: gy, vy: 0, jumps: 0, r: U * 30, tilt: 0 }; obs = []; items = []; speed = W * .42 + U * 120; dist = 0; bonus = 0; spawnT = 1.2; itemT = .6; fx = []; t = 0; over = false; cs = []; coinT = .5; cg = 0; },
      tap() { if (p.jumps < 2) { p.vy = -Math.sqrt(2 * (H * 2.6) * (H * (p.jumps ? .2 : .3))); p.jumps++; } },
      update(dt) {
        t += dt; speed += U * 9 * dt; dist += speed * dt;
        const g = H * 2.6; p.vy += g * dt; p.y += p.vy * dt;
        if (p.y >= gy) { p.y = gy; p.vy = 0; p.jumps = 0; }
        p.tilt = p.y < gy ? Math.max(-.4, p.vy / (H * 4)) : Math.sin(t * 14) * .03;
        spawnT -= dt; itemT -= dt;
        if (spawnT <= 0) { const s = U * (34 + Math.random() * 14); obs.push({ x: W + s, y: gy - s * .45, s, k: pick(BAD) }); spawnT = Math.max(.65, 1.5 - t * .012) * (.7 + Math.random() * .7); }
        if (itemT <= 0) { const gd = pick(GOOD); items.push({ x: W + 40, y: gy - U * (60 + Math.random() * 150), s: U * 30, gd }); itemT = .7 + Math.random() * 1.1; }
        coinT -= dt;
        if (coinT <= 0) { const n = 3 + Math.floor(Math.random() * 4), base = gy - U * (40 + Math.random() * 170), arc = Math.random() < .5;
          for (let i = 0; i < n; i++) cs.push({ x: W + U * 30 + i * U * 34, y: base - (arc ? Math.sin(i / (n - 1) * Math.PI) * U * 50 : 0) }); coinT = 1 + Math.random() * 1.4; }
        cs.forEach(c => c.x -= speed * dt);
        for (const c of cs) if (!c.got && near(c.x, c.y, p.x, p.y - p.r * 1.8, p.r * 1.6)) { c.got = true; cg++; popText(fx, c.x, c.y, "+1", "#9A7334"); }
        cs = cs.filter(c => !c.got && c.x > -40);
        obs.forEach(o => o.x -= speed * dt); items.forEach(o => o.x -= speed * dt);
        obs = obs.filter(o => o.x > -80); items = items.filter(o => o.x > -80 && !o.got);
        const box = { x: p.x - p.r * .7, y: p.y - p.r * 3.2, w: p.r * 1.4, h: p.r * 3.2 };
        for (const o of obs) if (hit(box, { x: o.x - o.s * .3, y: o.y - o.s * .3, w: o.s * .6, h: o.s * .75 })) { over = true; cause = o.k === broccoli ? "me la di contra un brócoli. q asco deus" : "me tropecé con una berenjena jaja"; }
        for (const o of items) if (hit(box, { x: o.x - o.s * .4, y: o.y - o.s * .5, w: o.s * .8, h: o.s })) { o.got = true; bonus += o.gd.v; popText(fx, o.x, o.y, "+" + o.gd.v); }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FCEFF1", "#F4D6DB");
        // montañas (le gusta la montaña)
        ctx.fillStyle = "rgba(183,110,121,.18)"; const off = (dist * .1) % (W * .8);
        for (let i = -1; i < 3; i++) { const bx = i * W * .8 - off; ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + W * .3, gy - H * .32); ctx.lineTo(bx + W * .6, gy - H * .12); ctx.lineTo(bx + W * .8, gy); ctx.fill(); }
        ctx.fillStyle = "#E7C4C9"; ctx.fillRect(0, gy + U * 8, W, H - gy);
        ctx.strokeStyle = "rgba(94,42,58,.25)"; ctx.lineWidth = U * 2; ctx.setLineDash([U * 18, U * 18]); ctx.lineDashOffset = dist % (U * 36); ctx.beginPath(); ctx.moveTo(0, gy + U * 30); ctx.lineTo(W, gy + U * 30); ctx.stroke(); ctx.setLineDash([]);
        cs.forEach(c => coin(ctx, c.x, c.y, U * 11, t));
        items.forEach(o => o.gd.d(ctx, o.x, o.y + Math.sin(t * 5 + o.x) * U * 4, o.s));
        obs.forEach(o => o.k(ctx, o.x, o.y, o.s));
        // valen en skate
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.tilt);
        ctx.fillStyle = "#5E2A3A"; rr(ctx, -p.r * 1.3, -p.r * .25, p.r * 2.6, p.r * .25, p.r * .12); ctx.fill();
        ctx.fillStyle = "#2B1F1A"; [-.85, .85].forEach(s => { ctx.beginPath(); ctx.arc(s * p.r, p.r * .05, p.r * .17, 0, Math.PI * 2); ctx.fill(); });
        ctx.strokeStyle = "#3A242C"; ctx.lineWidth = p.r * .2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-p.r * .4, -p.r * .3); ctx.lineTo(-p.r * .15, -p.r * 1.1); ctx.lineTo(p.r * .4, -p.r * .3); ctx.stroke();
        ctx.fillStyle = "#B76E79"; rr(ctx, -p.r * .45, -p.r * 2, p.r * .9, p.r * 1, p.r * .3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-p.r * .4, -p.r * 1.8); ctx.lineTo(-p.r * 1, -p.r * (p.y < gy ? 2.4 : 1.3)); ctx.moveTo(p.r * .4, -p.r * 1.8); ctx.lineTo(p.r * 1, -p.r * (p.y < gy ? 2.4 : 1.4)); ctx.stroke();
        head(ctx, 0, -p.r * 2.7, p.r * 1.05, { rot: Math.sin(t * 9) * .08, mood: over ? "yuck" : p.y < gy ? "yum" : "" });
        ctx.restore();
        drawFx(ctx, fx, dt, U);
      },
      get score() { return Math.floor(dist / (W * .5)) + bonus; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 2. PARED A PARED =================== */
  function Walls() {
    let W, H, U, wl, wr, p, climb, h, obs, items, fx, t, over, cause, nextY, cans, cs, cg;
    return {
      reset(w, hh) { W = w; H = hh; U = Math.min(W, H) / 400; wl = W * .14; wr = W * .86; p = { side: 0, x: wl, y: H * .72, j: 0, r: U * 28 }; climb = H * .32; h = 0; obs = []; items = []; fx = []; t = 0; over = false; nextY = -H * .2; cans = 0; cs = []; cg = 0; },
      tap() { if (p.j === 0) p.j = .0001; },
      update(dt) {
        t += dt; climb += U * 6 * dt; h += climb * dt;
        if (p.j > 0) { p.j += dt / .36; if (p.j >= 1) { p.j = 0; p.side = 1 - p.side; } }
        const from = p.side ? wr : wl, to = p.side ? wl : wr;
        const k = p.j > 0 ? p.j : 0;
        p.x = from + (to - from) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        // obstáculos en coordenadas de mundo (y crece hacia arriba)
        while (nextY < h + H * 1.2) {
          const side = Math.random() < .5 ? 0 : 1;
          obs.push({ wy: nextY + H * .9, side, s: U * 40, k: pick(BAD) });
          for (let i = 0; i < 4; i++) cs.push({ wy: nextY + H * .9 + H * (.05 + i * .06), x: W / 2 + Math.sin(i * 1.3 + nextY) * W * .18 });
          if (Math.random() < .5) items.push({ wy: nextY + H * .9 + H * .18, x: W / 2 + (Math.random() - .5) * W * .3, s: U * 28, gd: GOOD[0] });
          nextY += H * (.32 + Math.random() * .22) * Math.max(.6, 1 - t * .01);
        }
        const sy = wy => H * .72 - (wy - h);
        obs = obs.filter(o => sy(o.wy) < H + 80); items = items.filter(o => sy(o.wy) < H + 80 && !o.got);
        for (const c of cs) if (!c.got && near(c.x, sy(c.wy), p.x, p.y, p.r * 1.4)) { c.got = true; cg++; popText(fx, c.x, sy(c.wy), "+1", "#9A7334"); }
        cs = cs.filter(c => !c.got && sy(c.wy) < H + 40);
        const box = { x: p.x - p.r * .8, y: p.y - p.r * .8, w: p.r * 1.6, h: p.r * 1.6 };
        for (const o of obs) { const ox = o.side ? wr - o.s * .5 : wl + o.s * .5, oy = sy(o.wy);
          if (hit(box, { x: ox - o.s * .4, y: oy - o.s * .4, w: o.s * .8, h: o.s * .8 })) { over = true; cause = o.k === broccoli ? "me di la cara contra un brócoli" : "una berenjena me bajó de la pared, mal"; } }
        for (const o of items) { const oy = sy(o.wy); if (hit(box, { x: o.x - o.s * .4, y: oy - o.s * .5, w: o.s * .8, h: o.s })) { o.got = true; cans++; popText(fx, o.x, oy, "+2"); } }
        this._sy = sy;
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#F8E3E7", "#EFCBD2");
        const sy = this._sy || (() => 0);
        // paredes de ladrillo rosado
        const brick = (x0, x1) => { ctx.fillStyle = "#D9A9B2"; ctx.fillRect(x0, 0, x1 - x0, H); ctx.strokeStyle = "rgba(94,42,58,.18)"; ctx.lineWidth = U * 1.5;
          const bh = U * 22, o = (h % (bh * 2)); for (let y = -bh * 2 + o; y < H; y += bh) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); } };
        brick(0, wl); brick(wr, W);
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(wl - U * 3, 0, U * 3, H); ctx.fillRect(wr, 0, U * 3, H);
        cs.forEach(c => coin(ctx, c.x, sy(c.wy), U * 11, t));
        items.forEach(o => can(ctx, o.x, sy(o.wy), o.s));
        obs.forEach(o => o.k(ctx, o.side ? wr - o.s * .5 : wl + o.s * .5, sy(o.wy), o.s));
        const squash = p.j > 0 ? 1 : 1 + Math.sin(t * 16) * .04;
        head(ctx, p.x, p.y, p.r * 1.05, { rot: p.j > 0 ? p.j * Math.PI * 2 * (p.side ? -1 : 1) : 0, sx: p.j > 0 ? 1 : squash, sy: p.j > 0 ? 1 : 2 - squash, mood: over ? "yuck" : "" });
        if (p.j === 0) { ctx.strokeStyle = "#3A242C"; ctx.lineWidth = p.r * .18; ctx.lineCap = "round"; const sx = p.side ? 1 : -1;
          ctx.beginPath(); ctx.moveTo(p.x + sx * p.r * .6, p.y - p.r * .3); ctx.lineTo(p.x + sx * p.r * 1.05, p.y - p.r * (.6 + Math.sin(t * 16) * .2)); ctx.moveTo(p.x + sx * p.r * .6, p.y + p.r * .4); ctx.lineTo(p.x + sx * p.r * 1.05, p.y + p.r * (.8 - Math.sin(t * 16) * .2)); ctx.stroke(); }
        drawFx(ctx, fx, dt, U);
      },
      get score() { return Math.floor(h / (H * .3)) + cans * 2; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 3. VALEN VOLADOR =================== */
  function Fly() {
    let W, H, U, p, posts, speed, t, over, cause, passed, spawnX, fx, cs, cg;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; p = { x: W * .3, y: H * .45, vy: 0, r: U * 26 }; posts = []; speed = W * .3 + U * 60; t = 0; over = false; passed = 0; spawnX = W * 1.1; fx = []; cs = []; cg = 0; },
      tap() { p.vy = -H * .9; },
      update(dt) {
        t += dt; p.vy += H * 2.4 * dt; p.y += p.vy * dt;
        speed += U * 2 * dt;
        if (posts.length === 0 || posts[posts.length - 1].x < W - W * .58) {
          const gap = H * Math.max(.24, .34 - passed * .006), cy = H * (.25 + Math.random() * .45);
          posts.push({ x: W + U * 30, gap, cy, w: U * 34, done: false });
          for (let i = -1; i <= 1; i++) cs.push({ x: W + U * 47 + i * W * .12, y: cy + (i === 0 ? 0 : (Math.random() - .5) * gap * .5) });
        }
        posts.forEach(o => o.x -= speed * dt); posts = posts.filter(o => o.x > -U * 60);
        cs.forEach(c => c.x -= speed * dt);
        for (const c of cs) if (!c.got && near(c.x, c.y, p.x, p.y, p.r * 1.3)) { c.got = true; cg++; popText(fx, c.x, c.y - U * 10, "+1", "#9A7334"); }
        cs = cs.filter(c => !c.got && c.x > -40);
        if (p.y > H - p.r * .9 || p.y < p.r * .5) { over = true; cause = p.y < p.r ? "me fui al cielo jajaja" : "aterricé de cara"; }
        const box = { x: p.x - p.r * .75, y: p.y - p.r * .75, w: p.r * 1.5, h: p.r * 1.5 };
        for (const o of posts) {
          if (hit(box, { x: o.x, y: -10, w: o.w, h: o.cy - o.gap / 2 + 10 }) || hit(box, { x: o.x, y: o.cy + o.gap / 2, w: o.w, h: H })) { over = true; cause = "me comí el travesaño"; }
          if (!o.done && o.x + o.w < p.x) { o.done = true; passed++; popText(fx, p.x, p.y - p.r * 1.5, "¡Pasó!"); }
        }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FDF2F4", "#F1CDD4");
        ctx.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 5; i++) { const cx = ((i * W * .4) - t * U * 20) % (W * 1.6); const x = cx < -W * .3 ? cx + W * 1.6 : cx; ctx.beginPath(); ctx.ellipse(x, H * (.12 + i * .14), U * 50, U * 16, 0, 0, Math.PI * 2); ctx.fill(); }
        for (const o of posts) { // arcos de fútbol: palos blancos con red
          const top = o.cy - o.gap / 2, bot = o.cy + o.gap / 2;
          [[0, top], [bot, H]].forEach(([y0, y1]) => {
            ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(o.x, y0, o.w, y1 - y0);
            ctx.strokeStyle = "rgba(94,42,58,.25)"; ctx.lineWidth = 1; for (let yy = y0; yy < y1; yy += U * 8) { ctx.beginPath(); ctx.moveTo(o.x, yy); ctx.lineTo(o.x + o.w, yy); ctx.stroke(); }
            ctx.fillStyle = "#FFFFFF"; ctx.fillRect(o.x - U * 3, y0, U * 6, y1 - y0); ctx.fillRect(o.x + o.w - U * 3, y0, U * 6, y1 - y0);
          });
          ctx.fillStyle = "#fff"; ctx.fillRect(o.x - U * 6, top - U * 6, o.w + U * 12, U * 7); ctx.fillRect(o.x - U * 6, bot, o.w + U * 12, U * 7);
        }
        cs.forEach(c => coin(ctx, c.x, c.y, U * 11, t));
        const flap = Math.sin(t * 26) * .6;
        ctx.fillStyle = "#fff"; [-1, 1].forEach(s => { ctx.save(); ctx.translate(p.x + s * p.r * .1, p.y); ctx.rotate(s * (.5 + flap)); ctx.beginPath(); ctx.ellipse(s * p.r * 1.1, 0, p.r * .8, p.r * .32, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(94,42,58,.3)"; ctx.lineWidth = U * 1.5; ctx.stroke(); ctx.restore(); });
        head(ctx, p.x, p.y, p.r * 1.05, { rot: Math.max(-.5, Math.min(.7, p.vy / (H * 1.6))), mood: over ? "yuck" : "" });
        drawFx(ctx, fx, dt, U);
      },
      get score() { return passed; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 4. ATAJÁ LA COMIDA =================== */
  function Catch() {
    let W, H, U, p, tx, items, lives, pts, t, spawnT, over, cause, fx, mood, moodT, cg;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; p = { x: W / 2, y: H * .84, r: U * 40 }; tx = W / 2; items = []; lives = 3; pts = 0; t = 0; spawnT = .4; over = false; fx = []; mood = ""; moodT = 0; cg = 0; },
      tap(x) { tx = x; }, move(x) { tx = x; },
      update(dt) {
        t += dt; p.x += (tx - p.x) * Math.min(1, dt * 12);
        p.x = Math.max(p.r, Math.min(W - p.r, p.x));
        spawnT -= dt; moodT -= dt; if (moodT <= 0) mood = "";
        if (spawnT <= 0) { const r0 = Math.random(); if (r0 > .94 && album.length) { items.push({ photo: photoPick(), x: U * 40 + Math.random() * (W - U * 80), y: -U * 40, vy: H * .3, s: U * 44, rot: (Math.random() - .5) * .5, vr: 0 }); spawnT = .6; } else { const isCoin = r0 < .3, bad = !isCoin && Math.random() < Math.min(.5, .3 + t * .004); items.push({ coin: isCoin, x: U * 30 + Math.random() * (W - U * 60), y: -U * 30, vy: H * (.28 + Math.random() * .12 + t * .004), s: U * 36, bad, k: bad ? pick(BAD) : pick(GOOD), rot: Math.random() * 6, vr: (Math.random() - .5) * 3 }); spawnT = Math.max(.35, .95 - t * .01); } }
        items.forEach(o => { o.y += o.vy * dt; o.rot += o.vr * dt; });
        for (const o of items) {
          if (!o.done && Math.abs(o.x - p.x) < p.r * 1.1 && o.y > p.y - p.r * 1.3 && o.y < p.y) {
            o.done = true;
            if (o.photo) { cg += 2; pts += 3; mood = "yum"; moodT = .6; popText(fx, p.x, p.y - p.r * 1.6, "¡Una foto nuestra! +3", "#C0475F"); }
            else if (o.coin) { cg++; pts += 1; mood = "yum"; moodT = .3; popText(fx, p.x, p.y - p.r * 1.6, "+1", "#9A7334"); }
            else if (o.bad) { lives--; mood = "yuck"; moodT = .6; popText(fx, p.x, p.y - p.r * 1.6, "¡Puaj!", "#3E7A2E"); if (lives <= 0) { over = true; cause = o.k === broccoli ? "mucho brócoli, no da 🤢" : "no soporto más berenjena, posta"; } }
            else { pts += o.k.v; mood = "yum"; moodT = .4; popText(fx, p.x, p.y - p.r * 1.6, "+" + o.k.v); }
          }
        }
        items = items.filter(o => !o.done && o.y < H + 60);
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FCEEF0", "#F2D0D6");
        ctx.fillStyle = "#E7C4C9"; ctx.fillRect(0, H * .92, W, H * .08);
        items.forEach(o => { if (o.photo) return polaroid(ctx, o.x, o.y, o.s, o.photo, o.rot); if (o.coin) return coin(ctx, o.x, o.y, U * 13, t); ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot * .3); if (o.bad) o.k(ctx, 0, 0, o.s); else o.k.d(ctx, 0, 0, o.s); ctx.restore(); });
        head(ctx, p.x, p.y, p.r, { mood, sx: mood === "yum" ? 1.08 : 1, sy: mood === "yum" ? .94 : 1, rot: mood === "yuck" ? Math.sin(t * 40) * .15 : 0 });
        // vidas
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < lives ? 1 : .2; ctx.fillStyle = "#B76E79"; const x = W - 26 - i * U * 26, y = 74, s = U * 9;
          ctx.beginPath(); ctx.moveTo(x, y + s * .9); ctx.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .7, y - s * 1.3, x, y - s * .4); ctx.bezierCurveTo(x + s * .7, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); ctx.fill(); }
        ctx.globalAlpha = 1;
        drawFx(ctx, fx, dt, U);
      },
      get score() { return pts; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 5. PENALES =================== */
  function Penalty() {
    let W, H, U, goal, k, shot, goals, misses, t, over, cause, fx, flash, cg;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; goal = { x: W * .1, y: H * .14, w: W * .8, h: H * .3 }; k = { x: W / 2, dir: 1, speed: W * .35, r: U * 30, react: 0, target: null }; shot = null; goals = 0; misses = 0; t = 0; over = false; fx = []; flash = 0; cg = 0; },
      tap(x, y) {
        if (shot) return;
        const tx = Math.max(goal.x + U * 14, Math.min(goal.x + goal.w - U * 14, x)), ty = Math.max(goal.y + U * 14, Math.min(goal.y + goal.h - U * 10, y));
        shot = { sx: W / 2, sy: H * .86, tx, ty, t: 0, dur: Math.max(.38, .6 - goals * .015) };
        k.react = Math.max(.12, .34 - goals * .02); k.target = tx;
      },
      update(dt) {
        t += dt; flash = Math.max(0, flash - dt);
        if (!shot) { k.x += k.dir * k.speed * dt * (1 + goals * .08); if (k.x > goal.x + goal.w - k.r * 1.6) k.dir = -1; if (k.x < goal.x + k.r * 1.6) k.dir = 1; if (Math.random() < dt * .8) k.dir *= -1; }
        else {
          shot.t += dt;
          if (shot.t > k.react && k.target != null) { const d = k.target - k.x; k.x += Math.sign(d) * Math.min(Math.abs(d), W * (.5 + goals * .05) * dt); }
          if (shot.t >= shot.dur) {
            const reach = k.r * 1.7, saved = Math.abs(shot.tx - k.x) < reach && shot.ty > goal.y + goal.h * .05;
            if (saved) { misses++; popText(fx, shot.tx, shot.ty + U * 30, "¡Atajó!", "#8E4A5E"); if (misses >= 3) { over = true; cause = "te atajé tres, soy una muralla jiji"; } }
            else { goals++; flash = .4; const corner = shot.tx < goal.x + goal.w * .18 || shot.tx > goal.x + goal.w * .82; cg += corner ? 2 : 1; popText(fx, shot.tx, shot.ty + U * 30, corner ? "¡Golazo! +2" : "¡Gol! +1", "#2F7A5B"); }
            shot = null; k.target = null;
          }
        }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#F7F0F1", "#EBD2D6");
        const g = ctx.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, "#BFD9B8"); g.addColorStop(1, "#8FB98A"); ctx.fillStyle = g; ctx.fillRect(0, H * .44, W, H * .56);
        ctx.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 6; i++) if (i % 2) ctx.fillRect(0, H * .44 + i * H * .093, W, H * .093);
        ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = U * 3; ctx.strokeRect(W * .22, H * .44, W * .56, H * .16);
        ctx.beginPath(); ctx.arc(W / 2, H * .86, U * 4, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
        // red
        ctx.fillStyle = flash ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.3)"; ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
        ctx.strokeStyle = "rgba(94,42,58,.18)"; ctx.lineWidth = 1;
        for (let x = goal.x; x <= goal.x + goal.w; x += U * 12) { ctx.beginPath(); ctx.moveTo(x + (flash ? Math.sin(x) * 3 : 0), goal.y); ctx.lineTo(x, goal.y + goal.h); ctx.stroke(); }
        for (let y = goal.y; y <= goal.y + goal.h; y += U * 12) { ctx.beginPath(); ctx.moveTo(goal.x, y); ctx.lineTo(goal.x + goal.w, y); ctx.stroke(); }
        ctx.fillStyle = "#fff"; ctx.fillRect(goal.x - U * 5, goal.y - U * 5, goal.w + U * 10, U * 7); ctx.fillRect(goal.x - U * 5, goal.y, U * 7, goal.h + U * 4); ctx.fillRect(goal.x + goal.w - U * 2, goal.y, U * 7, goal.h + U * 4);
        [goal.x + U * 26, goal.x + goal.w - U * 26].forEach(x => coin(ctx, x, goal.y + U * 26, U * 9, t));
        // arquero Valen
        const ky = goal.y + goal.h - k.r * 1.6, stretch = shot && shot.t > k.react ? 1 : 0;
        ctx.strokeStyle = "#3A242C"; ctx.lineWidth = k.r * .22; ctx.lineCap = "round";
        ctx.fillStyle = "#8E4A5E"; rr(ctx, k.x - k.r * .6, ky + k.r * .5, k.r * 1.2, k.r * 1.1, k.r * .3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(k.x - k.r * .5, ky + k.r * .7); ctx.lineTo(k.x - k.r * (1.4 + stretch * .5), ky - k.r * (.2 + stretch * .5)); ctx.moveTo(k.x + k.r * .5, ky + k.r * .7); ctx.lineTo(k.x + k.r * (1.4 + stretch * .5), ky - k.r * (.2 + stretch * .5)); ctx.stroke();
        ctx.fillStyle = "#F2B544"; [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(k.x + s * k.r * (1.45 + stretch * .5), ky - k.r * (.25 + stretch * .5), k.r * .28, 0, Math.PI * 2); ctx.fill(); });
        head(ctx, k.x, ky, k.r * 1.05, { rot: Math.sin(t * 6) * .1, mood: flash ? "yuck" : "" });
        // pelota
        if (shot) { const q = Math.min(1, shot.t / shot.dur), e = 1 - Math.pow(1 - q, 2); const bx = shot.sx + (shot.tx - shot.sx) * e, by = shot.sy + (shot.ty - shot.sy) * e - Math.sin(q * Math.PI) * H * .06; ball(ctx, bx, by, U * (16 - q * 7), q * 12); }
        else ball(ctx, W / 2, H * .86, U * 16, 0);
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < 3 - misses ? 1 : .2; ball(ctx, W - U * 22 - i * U * 26, H * .96, U * 9); } ctx.globalAlpha = 1;
        drawFx(ctx, fx, dt, U);
      },
      get score() { return goals; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  function heart(ctx, x, y, s, c = "#D9566E") {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, s * .9);
    ctx.bezierCurveTo(-s * 1.6, -s * .2, -s * .7, -s * 1.3, 0, -s * .4); ctx.bezierCurveTo(s * .7, -s * 1.3, s * 1.6, -s * .2, 0, s * .9); ctx.fill(); ctx.restore();
  }
  function cloud(ctx, x, y, w, k) { // nube-plataforma (k: "move" | "break")
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = k === "break" ? "rgba(255,255,255,.55)" : "#fff";
    ctx.shadowColor = "rgba(94,42,58,.18)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    const h = w * .22; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.ellipse(-w * .18, -h * .35, w * .2, h * .55, 0, 0, Math.PI * 2); ctx.ellipse(w * .14, -h * .4, w * .22, h * .6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = "transparent";
    if (k === "move") { ctx.fillStyle = "rgba(201,161,92,.8)"; ctx.fillRect(-w * .3, h * .18, w * .6, h * .14); }
    if (k === "break") { ctx.strokeStyle = "rgba(94,42,58,.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w * .1, -h * .4); ctx.lineTo(0, 0); ctx.lineTo(-w * .05, h * .4); ctx.stroke(); }
    ctx.restore();
  }

  /* =================== 6. VALEN AL CIELO (tipo Sky Jump) =================== */
  function SkyJump() {
    let W, H, U, p, tx, plats, cs, foes, cam, top, t, over, cause, fx, cg, best, g, v0, hs, lastX, lastSolid;
    const addPlat = y => { const lvl = -y / (U * 40); const r = Math.random(); let k = lvl > 25 && r < .18 ? "break" : lvl > 12 && r < .4 ? "move" : "";
      if (k === "break" && lastSolid === false) k = ""; // nunca dos nubes que se rompen seguidas
      const w = U * (78 - Math.min(26, lvl * .25)), reach = Math.min(W * .42, hs * .55);
      let x = lastX + (Math.random() - .5) * 2 * reach; x = ((x % W) + W) % W; x = Math.max(w / 2, Math.min(W - w / 2, x)); lastX = x; lastSolid = k !== "break";
      plats.push({ x, y, w, k, vx: k === "move" ? U * (40 + Math.random() * 50) * (Math.random() < .5 ? -1 : 1) : 0 });
      if (Math.random() < .35) cs.push({ x: Math.random() * W, y: y - U * (40 + Math.random() * 60), photo: album.length && Math.random() < .2 ? photoPick() : null });
      if (lvl > 8 && Math.random() < Math.min(.22, lvl * .006)) foes.push({ x: U * 30 + Math.random() * (W - U * 60), y: y - U * 70, s: U * 34, k: pick(BAD), ph: Math.random() * 6 }); };
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; g = U * 1800; v0 = U * 800; hs = Math.max(U * 520, W * 1.1); lastX = W / 2; lastSolid = true; p = { x: W / 2, y: H * .8, vy: -v0, r: U * 24 }; tx = W / 2; plats = []; cs = []; foes = []; cam = 0; t = 0; over = false; fx = []; cg = 0; best = 0;
        plats.push({ x: W / 2, y: H * .9, w: W, k: "floor", vx: 0 }); top = H * .9; while (top > -H) { top -= U * (70 + Math.random() * 30); addPlat(top); } },
      tap(x) { tx = x; }, move(x) { tx = x; },
      update(dt) {
        t += dt;
        const dx = tx - p.x; p.x += Math.sign(dx) * Math.min(Math.abs(dx), hs * dt);
        if (p.x < -p.r) p.x += W + p.r * 2; if (p.x > W + p.r) p.x -= W + p.r * 2;
        const prevY = p.y; p.vy += g * dt; p.y += p.vy * dt;
        plats.forEach(pl => { if (pl.vx) { pl.x += pl.vx * dt; if (pl.x < pl.w / 2 || pl.x > W - pl.w / 2) pl.vx *= -1; } });
        if (p.vy > 0) for (const pl of plats) {
          if (pl.gone) continue; const feet = p.y + p.r * .9, prevFeet = prevY + p.r * .9;
          if (prevFeet <= pl.y && feet >= pl.y && Math.abs(p.x - pl.x) < pl.w / 2 + p.r * .4) {
            if (pl.k === "break") { pl.gone = true; popText(fx, pl.x, pl.y, "¡crack!", "#8E4A5E"); continue; }
            p.y = pl.y - p.r * .9; p.vy = -v0; break; }
        }
        // cámara: sube cuando Valen pasa el 40% de la pantalla
        const lim = cam + H * .4; if (p.y < lim) cam = p.y - H * .4;
        best = Math.max(best, (H * .8 - p.y) / (U * 40));
        while (top > cam - H * .3) { const lvl = -top / (U * 40); top -= U * (72 + Math.random() * (30 + Math.min(70, lvl * .9))); addPlat(top); }
        plats = plats.filter(pl => pl.y < cam + H + 40); cs = cs.filter(c => !c.got && c.y < cam + H + 40); foes = foes.filter(f => f.y < cam + H + 60);
        for (const c of cs) if (!c.got && near(c.x, c.y, p.x, p.y, p.r * 1.5)) { c.got = true; cg += c.photo ? 2 : 1; popText(fx, c.x, c.y, c.photo ? "¡Foto nuestra! +2" : "+1", c.photo ? "#C0475F" : "#9A7334"); }
        for (const f of foes) { const fx2 = f.x + Math.sin(t * 2 + f.ph) * U * 30; if (near(fx2, f.y, p.x, p.y, p.r + f.s * .35)) { over = true; cause = f.k === broccoli ? "un brócoli me voló justo a la cara" : "me choqué una berenjena en el aire"; } }
        if (p.y - cam > H + p.r * 2) { over = true; cause = "me caí de las nubes jaja"; }
      },
      draw(ctx, dt) {
        const k = Math.min(1, best / 150); sky(ctx, W, H, k > .5 ? "#F3DDE8" : "#FBEDF0", "#F6D9DE");
        ctx.save(); ctx.translate(0, -cam);
        ctx.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 6; i++) { const y = Math.floor(cam / (H * .5)) * H * .5 + i * H * .3; ctx.beginPath(); ctx.arc((i * 137) % W, y, U * 3, 0, Math.PI * 2); ctx.fill(); }
        plats.forEach(pl => { if (pl.gone) return; if (pl.k === "floor") { ctx.fillStyle = "#E7C4C9"; ctx.fillRect(0, pl.y, W, H); } else cloud(ctx, pl.x, pl.y + U * 6, pl.w, pl.k); });
        cs.forEach(c => c.photo ? polaroid(ctx, c.x, c.y, U * 34, c.photo, Math.sin(t * 2 + c.x) * .12) : coin(ctx, c.x, c.y, U * 11, t));
        foes.forEach(f => f.k(ctx, f.x + Math.sin(t * 2 + f.ph) * U * 30, f.y, f.s));
        // cuerpito con piernas que se estiran al rebotar
        const stretch = Math.max(-.2, Math.min(.25, -p.vy / (v0 * 4)));
        ctx.strokeStyle = "#3A242C"; ctx.lineWidth = p.r * .2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(p.x - p.r * .35, p.y + p.r * .6); ctx.lineTo(p.x - p.r * .45, p.y + p.r * (1.2 + stretch)); ctx.moveTo(p.x + p.r * .35, p.y + p.r * .6); ctx.lineTo(p.x + p.r * .45, p.y + p.r * (1.2 + stretch)); ctx.stroke();
        head(ctx, p.x, p.y, p.r * 1.1, { sx: 1 - stretch * .3, sy: 1 + stretch * .3, mood: over ? "yuck" : p.vy < -v0 * .7 ? "yum" : "" });
        ctx.restore();
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ p, plats, foes, cam }),
      get score() { return Math.max(0, Math.floor(best)); }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 7. CAÍDA LIBRE (tipo Free Fall) =================== */
  function FreeFall() {
    let W, H, U, p, tx, rows, cs, speed, fall, t, over, cause, fx, cg, nextY, hs, lastGx;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; p = { x: W / 2, y: H * .28, r: U * 24 }; tx = W / 2; rows = []; cs = []; speed = U * 150; fall = 0; t = 0; over = false; fx = []; cg = 0; nextY = H * .9; hs = Math.max(U * 600, W * 1.5); lastGx = W / 2; },
      tap(x) { tx = x; }, move(x) { tx = x; },
      update(dt) {
        t += dt; speed = U * (150 + Math.min(230, t * 7)); const dy = speed * dt; fall += dy;
        const dx = tx - p.x; p.x += Math.sign(dx) * Math.min(Math.abs(dx), hs * dt); p.x = Math.max(p.r, Math.min(W - p.r, p.x));
        rows.forEach(r => r.y -= dy); cs.forEach(c => c.y -= dy); nextY -= dy;
        while (nextY < H + U * 60) {
          const gap = Math.max(p.r * 2.9, p.r * 4.2 - t * .03 * p.r), sp = U * Math.max(165, 210 - t * 1.2);
          // el próximo hueco siempre se puede alcanzar a tiempo desde el anterior
          const reach = hs * (sp / (U * 380)) * .55, lo = Math.max(gap / 2 + U * 10, lastGx - reach), hi = Math.min(W - gap / 2 - U * 10, lastGx + reach);
          const gx = lo + Math.random() * Math.max(0, hi - lo); lastGx = gx;
          rows.push({ y: nextY, gx, gap, k: pick(BAD) });
          const ph = album.length && Math.random() < .18 ? photoPick() : null;
          for (let i = 0; i < (ph ? 1 : 3); i++) cs.push({ x: gx + (ph ? 0 : (Math.random() - .5) * gap * .5), y: nextY - U * (60 + i * 30), photo: ph });
          nextY += sp;
        }
        rows = rows.filter(r => r.y > -U * 40); cs = cs.filter(c => !c.got && c.y > -U * 20);
        for (const c of cs) if (!c.got && near(c.x, c.y, p.x, p.y, p.r * 1.4)) { c.got = true; cg += c.photo ? 2 : 1; popText(fx, c.x, c.y, c.photo ? "¡Foto nuestra! +2" : "+1", c.photo ? "#C0475F" : "#9A7334"); }
        for (const r of rows) if (Math.abs(r.y - p.y) < p.r * .75 + U * 12 && (p.x - p.r * .7 < r.gx - r.gap / 2 || p.x + p.r * .7 > r.gx + r.gap / 2)) { over = true; cause = r.k === broccoli ? "caí de cara en los brócolis 🤢" : "aterricé en una pila de berenjenas, mal"; }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#F9E6EA", "#EFCFD6");
        ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = U * 2; for (let i = 0; i < 9; i++) { const x = (i * 97 + 30) % W, y = H - ((fall * 1.6 + i * 131) % (H + 80)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + U * 40); ctx.stroke(); }
        for (const r of rows) {
          ctx.fillStyle = "rgba(183,110,121,.35)"; rr(ctx, 0, r.y - U * 10, r.gx - r.gap / 2, U * 20, U * 10); ctx.fill(); rr(ctx, r.gx + r.gap / 2, r.y - U * 10, W - r.gx - r.gap / 2, U * 20, U * 10); ctx.fill();
          const s = U * 30; for (let x = s / 2; x < W; x += s * .95) if (x < r.gx - r.gap / 2 - s * .2 || x > r.gx + r.gap / 2 + s * .2) r.k(ctx, x, r.y, s);
        }
        cs.forEach(c => c.photo ? polaroid(ctx, c.x, c.y, U * 34, c.photo, Math.sin(t * 3 + c.y * .01) * .15) : coin(ctx, c.x, c.y, U * 11, t));
        ctx.strokeStyle = "#3A242C"; ctx.lineWidth = p.r * .2; ctx.lineCap = "round"; const wv = Math.sin(t * 18) * .3;
        ctx.beginPath(); ctx.moveTo(p.x - p.r * .8, p.y + p.r * .2); ctx.lineTo(p.x - p.r * 1.5, p.y - p.r * (.8 + wv)); ctx.moveTo(p.x + p.r * .8, p.y + p.r * .2); ctx.lineTo(p.x + p.r * 1.5, p.y - p.r * (.8 - wv)); ctx.stroke();
        head(ctx, p.x, p.y, p.r * 1.1, { rot: (tx - p.x) / W * .8, mood: over ? "yuck" : "" });
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ p, rows }),
      get score() { return Math.floor(fall / (U * 100)); }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 8. BESOS A VALEN (tipo topo) =================== */
  function Kisses() {
    let W, H, U, holes, lives, kisses, t, spawnT, over, cause, fx, cg, hearts;
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400;
        const cols = 3, rows = 3, cw = Math.min(W / cols, U * 140), ch = Math.min((H * .72) / rows, cw * 1.25), ox = (W - cw * cols) / 2, oy = H * .2 + ((H * .74) - ch * rows) / 2;
        holes = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) holes.push({ x: ox + cw * (c + .5), y: oy + ch * (r + .62), r: Math.min(cw, ch) * .37, who: null, up: 0, life: 0 });
        lives = 3; kisses = 0; t = 0; spawnT = .6; over = false; fx = []; cg = 0; hearts = []; },
      tap(x, y) {
        for (const h of holes) { if (!h.who || h.up < .4 || h.hit) continue; if (!near(x, y, h.x, h.y - h.r * .6, h.r * 1.25)) continue;
          h.hit = true; h.life = Math.min(h.life, .25);
          if (h.who === "valen") { kisses++; for (let i = 0; i < 5; i++) hearts.push({ x: h.x, y: h.y - h.r, vx: (Math.random() - .5) * U * 160, vy: -U * (120 + Math.random() * 120), l: .9 }); popText(fx, h.x, h.y - h.r * 1.9, "¡muak!", "#C0475F"); }
          else if (h.who === "coin") { cg++; popText(fx, h.x, h.y - h.r * 1.6, "+1", "#9A7334"); }
          else if (h.who === "photo") { cg += 2; popText(fx, h.x, h.y - h.r * 1.9, "¡Foto nuestra! +2", "#C0475F"); }
          else { lives--; popText(fx, h.x, h.y - h.r * 1.6, "¡Puaj!", "#3E7A2E"); if (lives <= 0) { over = true; cause = "le diste un beso a un brócoli. toy celoso eh"; } }
          return; }
      },
      update(dt) {
        t += dt; spawnT -= dt;
        const stay = Math.max(.48, 1.25 - t * .012);
        if (spawnT <= 0) { const free = holes.filter(h => !h.who); if (free.length) { const h = pick(free), r = Math.random(); h.who = r < .16 ? "bad" : r < .26 ? "coin" : r < .31 && album.length ? "photo" : "valen"; h.k = pick(BAD); h.ph = photoPick(); h.up = 0; h.life = stay; h.hit = false; }
          spawnT = Math.max(.28, .8 - t * .01) * (.6 + Math.random() * .7); }
        for (const h of holes) { if (!h.who) continue; h.life -= dt; h.up = h.life > .15 ? Math.min(1, h.up + dt * 7) : Math.max(0, h.up - dt * 8);
          if (h.life <= 0 && h.up <= 0) { if (h.who === "valen" && !h.hit) { lives--; popText(fx, h.x, h.y - h.r, "se escapó", "#8E4A5E"); if (lives <= 0) { over = true; cause = "me quedé sin beso. me voy a miami ofendido jaja"; } } h.who = null; } }
        hearts.forEach(p => { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += U * 200 * dt; }); hearts = hearts.filter(p => p.l > 0);
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FCEEF1", "#F1D2D8");
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < lives ? 1 : .2; heart(ctx, W - 26 - i * U * 26, 74, U * 9, "#B76E79"); } ctx.globalAlpha = 1;
        for (const h of holes) {
          ctx.fillStyle = "#C98C97"; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r * 1.15, h.r * .42, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#6E3445"; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * .32, 0, 0, Math.PI * 2); ctx.fill();
          if (h.who && h.up > 0) {
            ctx.save(); ctx.beginPath(); ctx.rect(h.x - h.r * 1.6, h.y - h.r * 3, h.r * 3.2, h.r * 3); ctx.ellipse(h.x, h.y, h.r, h.r * .32, 0, 0, Math.PI); ctx.clip();
            const yy = h.y + h.r * 1.1 - h.up * h.r * 1.75;
            if (h.who === "valen") head(ctx, h.x, yy, h.r * .95, { mood: h.hit ? "yum" : "" });
            else if (h.who === "coin") coin(ctx, h.x, yy, h.r * .6, t);
            else if (h.who === "photo") polaroid(ctx, h.x, yy, h.r * 1.3, h.ph, -.08);
            else h.k(ctx, h.x, yy, h.r * 1.5);
            ctx.restore();
          }
          ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.ellipse(h.x, h.y + h.r * .3, h.r * 1.1, h.r * .18, 0, 0, Math.PI); ctx.fill();
        }
        hearts.forEach(p => { ctx.globalAlpha = Math.min(1, p.l * 2); heart(ctx, p.x, p.y, U * 7); }); ctx.globalAlpha = 1;
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ holes }),
      get score() { return kisses; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }


  /* ---------- más dibujos ---------- */
  function sushi(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#1F2A24"; ctx.beginPath(); ctx.arc(0, 0, s * .46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FBF7EE"; ctx.beginPath(); ctx.arc(0, 0, s * .36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F28C6B"; ctx.beginPath(); ctx.arc(0, 0, s * .17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9FCB7A"; ctx.beginPath(); ctx.arc(s * .08, -s * .06, s * .06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  let crushPhoto = null;
  function gem(ctx, x, y, s, k, t) { // fichas del Valen Crush
    if (k === 0) return can(ctx, x, y, s * .82);
    if (k === 1) return mila(ctx, x, y, s * .78);
    if (k === 2) return burger(ctx, x, y, s * .86);
    if (k === 3) return sushi(ctx, x, y, s * .9);
    if (k === 4) return crushPhoto ? polaroid(ctx, x, y + s * .02, s * .62, crushPhoto, -.06) : heart(ctx, x, y + s * .06, s * .3, "#D9566E");
    if (k === 5) return head(ctx, x, y, s * .4, {});
  }

  /* =================== 9. VALEN CRUSH (tipo Candy Crush) =================== */
  function Crush() {
    const N = 7, KINDS = 6, TIME = 60;
    let W, H, U, cs, ox, oy, g, sel, drag, busy, anims, fx, t, left, cleared, over, cause, cg, combo, hint;
    const at = (r, c) => r >= 0 && r < N && c >= 0 && c < N ? g[r][c] : null;
    const rnd = () => ({ k: Math.floor(Math.random() * KINDS), dy: 0, a: 1, gone: false });
    function matches() {
      const m = new Set(), runs = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; ) { let e = c; while (e + 1 < N && g[r][e + 1].k === g[r][c].k) e++; if (e - c >= 2) { const run = []; for (let i = c; i <= e; i++) { m.add(r * N + i); run.push(r * N + i); } runs.push(run); } c = e + 1; }
      for (let c = 0; c < N; c++) for (let r = 0; r < N; ) { let e = r; while (e + 1 < N && g[e + 1][c].k === g[r][c].k) e++; if (e - r >= 2) { const run = []; for (let i = r; i <= e; i++) { m.add(i * N + c); run.push(i * N + c); } runs.push(run); } r = e + 1; }
      return { m, runs };
    }
    function anyMove() {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue;
        [g[r][c], g[r2][c2]] = [g[r2][c2], g[r][c]]; const ok = matches().m.size > 0; [g[r][c], g[r2][c2]] = [g[r2][c2], g[r][c]];
        if (ok) return [r, c, r2, c2];
      }
      return null;
    }
    function fresh() { do { g = Array.from({ length: N }, () => Array.from({ length: N }, rnd)); while (matches().m.size) { const { m } = matches(); m.forEach(i => g[Math.floor(i / N)][i % N] = rnd()); } } while (!anyMove()); }
    function cell(x, y) { const c = Math.floor((x - ox) / cs), r = Math.floor((y - oy) / cs); return r >= 0 && r < N && c >= 0 && c < N ? [r, c] : null; }
    function trySwap(a, b) {
      if (busy || over) return; busy = true; sel = null; hint = null;
      const [r1, c1] = a, [r2, c2] = b;
      anims = { kind: "swap", a, b, p: 0, back: false };
      [g[r1][c1], g[r2][c2]] = [g[r2][c2], g[r1][c1]];
      if (!matches().m.size) anims.back = true;
      combo = 0;
    }
    function resolve() {
      const { m, runs } = matches();
      if (!m.size) { busy = false; if (!anyMove()) { popText(fx, W / 2, oy - cs * .3, "Mezclando…"); fresh(); } return; }
      combo++;
      m.forEach(i => { g[Math.floor(i / N)][i % N].gone = true; });
      cleared += m.size;
      const big = runs.some(r => r.length >= 4);
      if (big || combo >= 2) { cg++; popText(fx, W / 2, oy + cs * N * .5, big ? "¡Bien ahí! +1" : `Combo x${combo}  +1`, "#9A7334"); }
      const cx = [...m].reduce((s, i) => s + i % N, 0) / m.size, cy = [...m].reduce((s, i) => s + Math.floor(i / N), 0) / m.size;
      popText(fx, ox + (cx + .5) * cs, oy + (cy + .5) * cs, "+" + m.size);
      anims = { kind: "clear", p: 0 };
    }
    function collapse() {
      for (let c = 0; c < N; c++) {
        const keep = []; for (let r = N - 1; r >= 0; r--) if (!g[r][c].gone) keep.push({ tile: g[r][c], r });
        const fresh = N - keep.length;
        for (let i = 0, r = N - 1; r >= 0; r--, i++) {
          if (i < keep.length) { const { tile, r: oldR } = keep[i]; tile.dy += (r - oldR) * cs; g[r][c] = tile; }
          else { const nt = rnd(); nt.dy = fresh * cs + cs * .3; g[r][c] = nt; }
        }
      }
      anims = { kind: "fall" };
    }
    return {
      reset(w, h) { crushPhoto = photoPick(); W = w; H = h; U = Math.min(W, H) / 400; cs = Math.floor(Math.min(W * .94, H * .8) / N); ox = (W - cs * N) / 2; oy = Math.max(H * .14, (H - cs * N) / 2 + H * .04); sel = null; drag = null; busy = false; anims = null; fx = []; t = 0; left = TIME; cleared = 0; over = false; cg = 0; combo = 0; hint = null; fresh(); },
      tap(x, y) { const c = cell(x, y); if (!c || busy) return; drag = { c, x, y };
        if (sel && Math.abs(sel[0] - c[0]) + Math.abs(sel[1] - c[1]) === 1) { trySwap(sel, c); drag = null; return; }
        sel = c; },
      drag(x, y) { if (!drag || busy) return; const dx = x - drag.x, dy = y - drag.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < cs * .4) return;
        const [r, c] = drag.c, to = Math.abs(dx) > Math.abs(dy) ? [r, c + Math.sign(dx)] : [r + Math.sign(dy), c];
        drag = null; if (at(to[0], to[1])) trySwap([r, c], to); },
      up() { drag = null; },
      update(dt) {
        t += dt; if (!over) { left -= dt; if (left <= 0) { left = 0; if (!busy) { over = true; cause = `se terminó el tiempo: hiciste ${cleared} puntos`; } } }
        if (!anims && !busy && t > 3) { if (!hint && (t % 6) < dt) hint = anyMove(); }
        if (!anims) return;
        if (anims.kind === "swap") { anims.p += dt / .16; if (anims.p >= 1) { if (anims.back) { const [r1, c1] = anims.a, [r2, c2] = anims.b; [g[r1][c1], g[r2][c2]] = [g[r2][c2], g[r1][c1]]; anims = { kind: "swapback", a: anims.a, b: anims.b, p: 0 }; } else { anims = null; resolve(); } } }
        else if (anims.kind === "swapback") { anims.p += dt / .16; if (anims.p >= 1) { anims = null; busy = false; } }
        else if (anims.kind === "clear") { anims.p += dt / .22; g.forEach(row => row.forEach(tl => { if (tl.gone) tl.a = Math.max(0, 1 - anims.p); })); if (anims.p >= 1) collapse(); }
        else if (anims.kind === "fall") { let moving = false; g.forEach(row => row.forEach(tl => { if (tl.dy > 0) { tl.dy = Math.max(0, tl.dy - cs * 14 * dt); moving = moving || tl.dy > 0; } })); if (!moving) { anims = null; resolve(); } }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FCEFF2", "#F2D3D9");
        // reloj
        ctx.fillStyle = "rgba(94,42,58,.12)"; rr(ctx, ox, oy - U * 26, cs * N, U * 8, U * 4); ctx.fill();
        ctx.fillStyle = left < 10 ? "#C0475F" : "#C9A15C"; rr(ctx, ox, oy - U * 26, cs * N * (left / TIME), U * 8, U * 4); ctx.fill();
        ctx.fillStyle = "#6B4E57"; ctx.font = `500 ${Math.round(U * 13)}px Jost, sans-serif`; ctx.textAlign = "right"; ctx.fillText(`${Math.ceil(left)} s`, ox + cs * N, oy - U * 34);
        // tablero
        ctx.fillStyle = "rgba(255,255,255,.55)"; rr(ctx, ox - U * 6, oy - U * 6, cs * N + U * 12, cs * N + U * 12, U * 16); ctx.fill();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if ((r + c) % 2) { ctx.fillStyle = "rgba(183,110,121,.08)"; ctx.fillRect(ox + c * cs, oy + r * cs, cs, cs); } }
        ctx.save(); ctx.beginPath(); ctx.rect(ox - U * 6, oy - U * 6, cs * N + U * 12, cs * N + U * 12); ctx.clip();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const tl = g[r][c]; let x = ox + (c + .5) * cs, y = oy + (r + .5) * cs - tl.dy;
          if (anims && (anims.kind === "swap" || anims.kind === "swapback")) {
            const [r1, c1] = anims.a, [r2, c2] = anims.b, e = anims.p < 1 ? anims.p : 1;
            const k = anims.kind === "swap" ? 1 - e : 1 - e;
            if (r === r1 && c === c1) { x += (c2 - c1) * cs * k; y += (r2 - r1) * cs * k; }
            if (r === r2 && c === c2) { x += (c1 - c2) * cs * k; y += (r1 - r2) * cs * k; }
          }
          const isSel = sel && sel[0] === r && sel[1] === c, isHint = hint && ((hint[0] === r && hint[1] === c) || (hint[2] === r && hint[3] === c));
          if (isSel) { ctx.fillStyle = "rgba(201,161,92,.35)"; rr(ctx, ox + c * cs + 2, oy + r * cs + 2, cs - 4, cs - 4, cs * .2); ctx.fill(); }
          ctx.globalAlpha = tl.a; const sc = (tl.gone ? 1 + (1 - tl.a) * .4 : 1) * (isHint ? 1 + Math.sin(t * 8) * .06 : 1) * (isSel ? 1.08 : 1);
          ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); gem(ctx, 0, 0, cs, tl.k, t); ctx.restore(); ctx.globalAlpha = 1;
        }
        ctx.restore();
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ g, N, cs, ox, oy, busy, anyMove }),
      get score() { return cleared; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 10. NINJA DE VERDURAS (tipo Fruit Ninja) =================== */
  function Ninja() {
    let W, H, U, items, halves, trail, lives, sliced, t, spawnT, over, cause, fx, cg, down, splats;
    const segHit = (ax, ay, bx, by, cx, cy, r) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; let k = ((cx - ax) * dx + (cy - ay) * dy) / l2; k = Math.max(0, Math.min(1, k)); const px = ax + k * dx - cx, py = ay + k * dy - cy; return px * px + py * py < r * r; };
    function toss(n) {
      for (let i = 0; i < n; i++) {
        const r = Math.random(), kind = r < .14 + Math.min(.08, t * .002) ? "valen" : r < .26 ? "coin" : "veg";
        const x = W * (.15 + Math.random() * .7), vx = (W / 2 - x) * (.3 + Math.random() * .5) / 1.2 + (Math.random() - .5) * U * 60;
        items.push({ kind, k: pick(BAD), x, y: H + U * 30, vx, vy: -Math.sqrt(2 * U * 900 * H * (.55 + Math.random() * .3)), r: U * (kind === "coin" ? 16 : 26), rot: Math.random() * 6, vr: (Math.random() - .5) * 6, dead: false });
      }
    }
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; items = []; halves = []; trail = []; lives = 3; sliced = 0; t = 0; spawnT = .5; over = false; fx = []; cg = 0; down = false; splats = []; },
      tap(x, y) { down = true; trail = [{ x, y, l: .2 }]; },
      drag(x, y) {
        if (!down || over) return; const p = trail[trail.length - 1]; trail.push({ x, y, l: .2 });
        if (!p) return;
        for (const it of items) { if (it.dead || !segHit(p.x, p.y, x, y, it.x, it.y, it.r * 1.05)) continue;
          it.dead = true; const ang = Math.atan2(y - p.y, x - p.x);
          if (it.kind === "valen") { over = true; cause = "¡ay! me cortaste a mí jajaja, eran las verduras"; popText(fx, it.x, it.y - it.r, "¡Auch!", "#C0475F"); halves.push({ face: true, x: it.x, y: it.y, vx: -U * 60, vy: -U * 200, r: it.r, rot: 0, vr: -3, s: -1, ang }); halves.push({ face: true, x: it.x, y: it.y, vx: U * 60, vy: -U * 200, r: it.r, rot: 0, vr: 3, s: 1, ang }); }
          else if (it.kind === "coin") { cg++; popText(fx, it.x, it.y - it.r, "+1", "#9A7334"); }
          else { sliced++; splats.push({ x: it.x, y: it.y, r: it.r * 1.4, l: 1.4, c: it.k === broccoli ? "rgba(95,178,74,.25)" : "rgba(122,58,151,.22)" });
            [-1, 1].forEach(s => halves.push({ k: it.k, x: it.x, y: it.y, vx: Math.cos(ang + Math.PI / 2 * s) * U * 90 + it.vx * .3, vy: Math.sin(ang + Math.PI / 2 * s) * U * 90 - U * 60, r: it.r, rot: it.rot, vr: s * 4, s, ang })); }
        }
      },
      up() { down = false; },
      move() {},
      update(dt) {
        t += dt; spawnT -= dt;
        if (spawnT <= 0 && !over) { toss(1 + Math.floor(Math.random() * Math.min(4, 1.5 + t / 15))); spawnT = Math.max(.75, 1.7 - t * .015); }
        const G = U * 900;
        items.forEach(it => { it.vy += G * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; });
        for (const it of items) if (!it.dead && it.vy > 0 && it.y > H + it.r * 2) { it.dead = true; if (it.kind === "veg" && !over) { lives--; popText(fx, Math.max(U * 40, Math.min(W - U * 40, it.x)), H - U * 40, "se escapó", "#8E4A5E"); if (lives <= 0) { over = true; cause = "se te escaparon tres verduras be"; } } }
        items = items.filter(it => !it.dead);
        halves.forEach(h => { h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; }); halves = halves.filter(h => h.y < H + 80);
        trail.forEach(p => p.l -= dt); trail = trail.filter(p => p.l > 0);
        splats.forEach(s => s.l -= dt); splats = splats.filter(s => s.l > 0);
      },
      draw(ctx, dt) {
        // tabla de picar
        sky(ctx, W, H, "#F6E5DC", "#EBCDBF");
        ctx.strokeStyle = "rgba(150,100,70,.12)"; ctx.lineWidth = U * 2; for (let y = U * 30; y < H; y += U * 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * .3, y + U * 8, W * .6, y - U * 8, W, y + U * 4); ctx.stroke(); }
        splats.forEach(s => { ctx.globalAlpha = Math.min(1, s.l); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }); ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < lives ? 1 : .2; heart(ctx, W - 26 - i * U * 26, 74, U * 9, "#B76E79"); } ctx.globalAlpha = 1;
        items.forEach(it => { if (it.kind === "coin") return coin(ctx, it.x, it.y, it.r, t); if (it.kind === "valen") return head(ctx, it.x, it.y, it.r * 1.05, { rot: it.rot * .2 }); ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot); it.k(ctx, 0, 0, it.r * 1.9); ctx.restore(); });
        halves.forEach(h => { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.ang); ctx.beginPath(); ctx.rect(-h.r * 2, h.s > 0 ? 0 : -h.r * 2, h.r * 4, h.r * 2); ctx.clip(); ctx.rotate(-h.ang + h.rot * .3);
          if (h.face) head(ctx, 0, 0, h.r * 1.05, { mood: "yuck" }); else h.k(ctx, 0, 0, h.r * 1.9); ctx.restore(); });
        if (trail.length > 1) { ctx.lineCap = "round"; ctx.lineJoin = "round"; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; ctx.strokeStyle = `rgba(255,255,255,${Math.min(.95, b.l * 5)})`; ctx.lineWidth = U * 7 * (b.l / .2); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ items }),
      get score() { return sliced; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 11. ROMPECABEZAS (con nuestras fotos) =================== */
  let album = [], albumImgs = {};
  function loadAlbum(list) { if (Array.isArray(list) && list.length) album = list; }
  // polaroid con una foto nuestra (premio especial en varios juegos)
  function polaroid(ctx, x, y, s, src, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = "rgba(58,20,30,.28)"; ctx.shadowBlur = s * .25; ctx.shadowOffsetY = s * .06;
    ctx.fillStyle = "#FFFDF9"; ctx.fillRect(-s / 2, -s * .56, s, s * 1.14); ctx.shadowColor = "transparent";
    const im = src ? albumImg(src) : null, ps = s * .84;
    if (im && im.complete && im.naturalWidth) { const m = Math.min(im.naturalWidth, im.naturalHeight); ctx.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, -ps / 2, -s * .48, ps, ps); }
    else { ctx.fillStyle = "#EBC9CF"; ctx.fillRect(-ps / 2, -s * .48, ps, ps); }
    heart(ctx, 0, s * .45, s * .05, "#D9566E");
    ctx.restore();
  }
  const photoPick = () => album.length ? pick(album) : null;
  function albumImg(src) { if (!albumImgs[src]) { const im = new Image(); im.decoding = "async"; im.src = src; albumImgs[src] = im; } return albumImgs[src]; }
  function Puzzle() {
    const TIME = 100;
    let W, H, U, n, cs, ox, oy, order, sel, img, src, solved, left, t, over, cause, fx, cg, done, showT, used, peek;
    function next() {
      n = solved < 2 ? 3 : solved < 4 ? 4 : 5;
      const pool = album.filter(a => !used.includes(a)); src = (pool.length ? pick(pool) : pick(album)) || null; if (src) used.push(src);
      img = src ? albumImg(src) : null;
      const side = Math.floor(Math.min(W * .9, H * .74)); cs = side / n; ox = (W - side) / 2; oy = Math.max(H * .15, (H - side) / 2 + H * .05);
      order = [...Array(n * n).keys()]; do { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } } while (order.every((v, i) => v === i));
      sel = null; done = false; showT = 0; peek = 1.8; // primero muestra la foto armada
    }
    const isDone = () => order.every((v, i) => v === i);
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; solved = 0; left = TIME; t = 0; over = false; fx = []; cg = 0; used = []; next(); },
      tap(x, y) {
        if (done || over) return; if (peek > 0) { peek = 0; return; } const c = Math.floor((x - ox) / cs), r = Math.floor((y - oy) / cs); if (r < 0 || r >= n || c < 0 || c >= n) return;
        const i = r * n + c; if (sel === null) { sel = i; return; } if (sel === i) { sel = null; return; }
        [order[sel], order[i]] = [order[i], order[sel]]; sel = null;
        if (isDone()) { done = true; solved++; showT = 1.3; if (solved % 2 === 0) cg++; popText(fx, W / 2, oy - U * 10, solved % 2 === 0 ? "¡Lo armaste! +1" : "¡Lo armaste!", "#2F7A5B"); }
      },
      update(dt) {
        t += dt; if (peek > 0) { peek -= dt; return; } if (!done) { left -= dt; if (left <= 0) { left = 0; over = true; cause = solved ? `armaste ${solved} ${solved === 1 ? "foto" : "fotos"} a tiempo, q genia` : "se terminó el tiempo antes de armar la foto"; } }
        if (done) { showT -= dt; if (showT <= 0) next(); }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FBEFF2", "#F1D4DA");
        ctx.fillStyle = "rgba(94,42,58,.12)"; rr(ctx, ox, oy - U * 26, cs * n, U * 8, U * 4); ctx.fill();
        ctx.fillStyle = left < 15 ? "#C0475F" : "#C9A15C"; rr(ctx, ox, oy - U * 26, cs * n * (left / TIME), U * 8, U * 4); ctx.fill();
        ctx.fillStyle = "#6B4E57"; ctx.font = `500 ${Math.round(U * 13)}px Jost, sans-serif`; ctx.textAlign = "right"; ctx.fillText(`${Math.ceil(left)} s`, ox + cs * n, oy - U * 34);
        ctx.textAlign = "left"; ctx.fillText(`${n}×${n}`, ox, oy - U * 34);
        ctx.fillStyle = "#fff"; ctx.shadowColor = "rgba(58,20,30,.25)"; ctx.shadowBlur = 18; rr(ctx, ox - U * 5, oy - U * 5, cs * n + U * 10, cs * n + U * 10, U * 12); ctx.fill(); ctx.shadowColor = "transparent";
        const ready = img && img.complete && img.naturalWidth;
        const side = ready ? Math.min(img.naturalWidth, img.naturalHeight) : 1, sx0 = ready ? (img.naturalWidth - side) / 2 : 0, sy0 = ready ? (img.naturalHeight - side) / 2 : 0, ps = side / n;
        for (let i = 0; i < n * n; i++) {
          const piece = peek > 0 ? i : order[i], r = Math.floor(i / n), c = i % n, pr = Math.floor(piece / n), pc = piece % n;
          const x = ox + c * cs, y = oy + r * cs;
          if (ready) ctx.drawImage(img, sx0 + pc * ps, sy0 + pr * ps, ps, ps, x, y, cs, cs);
          else { ctx.fillStyle = `hsl(${340 + piece * 4},45%,${80 - piece}%)`; ctx.fillRect(x, y, cs, cs); ctx.fillStyle = "#5E2A3A"; ctx.font = `${Math.round(cs * .3)}px Jost`; ctx.textAlign = "center"; ctx.fillText(piece + 1, x + cs / 2, y + cs * .6); }
          if (!done) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = U * 1.5; ctx.strokeRect(x, y, cs, cs); }
          if (sel === i) { ctx.strokeStyle = "#C9A15C"; ctx.lineWidth = U * 4; ctx.strokeRect(x + U * 2, y + U * 2, cs - U * 4, cs - U * 4); }
        }
        if (done) { ctx.globalAlpha = Math.min(.5, showT); ctx.fillStyle = "#fff"; ctx.fillRect(ox, oy, cs * n, cs * n); ctx.globalAlpha = 1; }
        if (peek > 0) { ctx.fillStyle = "rgba(255,255,255,.88)"; rr(ctx, W / 2 - U * 90, oy + cs * n - U * 44, U * 180, U * 32, U * 16); ctx.fill(); ctx.fillStyle = "#5E2A3A"; ctx.font = `500 ${Math.round(U * 14)}px Jost, sans-serif`; ctx.textAlign = "center"; ctx.fillText("Mirá bien la foto…", W / 2, oy + cs * n - U * 23); }
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ order, n, cs, ox, oy, done }), _img: () => img,
      get score() { return solved; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  /* =================== 12. VALEN DICE (tipo Simón) =================== */
  let actx = null, soundOn = false;
  function beep(f, d = .22) { if (!soundOn) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(.18, actx.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + d + .05); } catch (e) {} }
  function Simon() {
    const PADS = [{ c: "#D98BA0", l: "#F7C3D1", f: 330 }, { c: "#C9A15C", l: "#F3DCA6", f: 392 }, { c: "#8FA894", l: "#CBE0CF", f: 494 }, { c: "#8E4A5E", l: "#D79AAC", f: 262 }];
    let W, H, U, cx, cy, R, seq, step, phase, timer, lit, litT, rounds, over, cause, fx, cg, t, mood;
    function addStep() { seq.push(Math.floor(Math.random() * 4)); step = 0; phase = "show"; timer = .7; }
    function padAt(x, y) { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d < R * .42 || d > R * 1.05) return -1; const a = Math.atan2(dy, dx); return a < -Math.PI / 2 ? 0 : a < 0 ? 1 : a < Math.PI / 2 ? 2 : 3; }
    return {
      reset(w, h) { W = w; H = h; U = Math.min(W, H) / 400; cx = W / 2; cy = H * .54; R = Math.min(W * .44, H * .36); seq = []; rounds = 0; over = false; fx = []; cg = 0; t = 0; lit = -1; litT = 0; mood = ""; addStep(); },
      tap(x, y) {
        if (phase !== "input" || over) return; const p = padAt(x, y); if (p < 0) return;
        lit = p; litT = .2; beep(PADS[p].f, .18);
        if (p !== seq[step]) { over = true; mood = "yuck"; beep(140, .5); cause = `nono, yo dije otra cosa. llegaste a ${rounds} ${rounds === 1 ? "ronda" : "rondas"}`; return; }
        step++;
        if (step >= seq.length) { rounds++; mood = "yum"; popText(fx, cx, cy - R * 1.12, rounds % 3 === 0 ? "¡Perfecto! +1" : "¡Bien!", "#2F7A5B"); if (rounds % 3 === 0) cg++; phase = "wait"; timer = .9; }
      },
      update(dt) {
        t += dt; litT -= dt; if (litT <= 0) lit = -1;
        if (phase === "show") { timer -= dt; if (timer <= 0) { if (step < seq.length) { const p = seq[step]; lit = p; const on = Math.max(.28, .5 - seq.length * .015); litT = on; beep(PADS[p].f, on); step++; timer = on + .16; } else { phase = "input"; step = 0; mood = ""; } } }
        else if (phase === "wait") { timer -= dt; if (timer <= 0) { mood = ""; addStep(); } }
      },
      draw(ctx, dt) {
        sky(ctx, W, H, "#FBEEF1", "#F0D1D8");
        ctx.fillStyle = "#6B4E57"; ctx.font = `500 ${Math.round(U * 15)}px Jost, sans-serif`; ctx.textAlign = "center";
        ctx.fillText(phase === "input" ? "tu turno: repetí lo que dije" : phase === "show" ? "mirá bien…" : "", cx, cy - R * 1.28);
        for (let i = 0; i < 4; i++) {
          const a0 = -Math.PI + i * Math.PI / 2 + .04, a1 = a0 + Math.PI / 2 - .08, on = lit === i;
          ctx.beginPath(); ctx.arc(cx, cy, R * (on ? 1.04 : 1), a0, a1); ctx.arc(cx, cy, R * .46, a1, a0, true); ctx.closePath();
          ctx.fillStyle = on ? PADS[i].l : PADS[i].c; if (on) { ctx.shadowColor = PADS[i].l; ctx.shadowBlur = 30; } ctx.fill(); ctx.shadowColor = "transparent";
          ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = U * 2; ctx.stroke();
        }
        head(ctx, cx, cy, R * .4, { mood, rot: phase === "show" ? Math.sin(t * 6) * .06 : 0 });
        drawFx(ctx, fx, dt, U);
      },
      _dbg: () => ({ seq, phase, step, cx, cy, R }),
      get score() { return rounds; }, get coins() { return cg; }, get over() { return over; }, get cause() { return cause; }
    };
  }

  const FACTORY = { skate: Skate, paredes: Walls, volar: Fly, atajar: Catch, penales: Penalty, salto: SkyJump, caida: FreeFall, besos: Kisses, crush: Crush, ninja: Ninja, puzzle: Puzzle, simon: Simon };

  /* ---------------- motor ---------------- */
  function play(box, id, opts = {}) {
    loadFace(opts.face, opts.faces); loadAlbum(opts.album);
    const meta = GAMES[id], game = FACTORY[id]();
    box.innerHTML = `<div class="arc">
      <canvas class="arc-cv" aria-label="${meta.name}"></canvas>
      <div class="arc-hud"><span class="arc-score" id="arc-score">0</span><span class="arc-unit">${meta.unit}</span>${opts.target ? `<span class="arc-goal">meta ${opts.target}</span>` : ""}</div>
      ${opts.wallet === false ? "" : `<div class="arc-wallet"><span class="coin sm"></span><b id="arc-coins">0</b>${opts.walletNote ? `<small>${opts.walletNote}</small>` : ""}</div>`}
      <div class="arc-msg" id="arc-msg"><p class="arc-title">${meta.name}</p><p class="arc-hint">${meta.hint}</p><p class="arc-go">Tocá para empezar</p></div>
    </div>`;
    const wrap = box.querySelector(".arc"), cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
    const scoreEl = box.querySelector("#arc-score"), msg = box.querySelector("#arc-msg"), coinEl = box.querySelector("#arc-coins");
    let seenCoins = 0, runCoins = 0;
    let W = 0, H = 0, state = "ready", raf = 0, last = 0, alive = true;
    const fit = () => {
      const r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(200, r.width); H = Math.max(260, r.height);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (state !== "run") { game.reset(W, H); game.draw(ctx, 0); }
    };
    const ro = new ResizeObserver(fit); ro.observe(wrap); fit();
    const loop = now => {
      if (!alive) return;
      const dt = Math.min(.033, (now - last) / 1000 || 0); last = now;
      if (state === "run") {
        game.update(dt);
        scoreEl.textContent = game.score;
        const c = game.coins || 0; if (c > seenCoins) { const d = c - seenCoins; seenCoins = c; runCoins += d; if (coinEl) { coinEl.textContent = runCoins; coinEl.parentNode.classList.remove("pop"); void coinEl.offsetWidth; coinEl.parentNode.classList.add("pop"); } if (opts.onCoin) opts.onCoin(d); }
        if (game.over) { state = "over"; game.draw(ctx, dt); end(); return; }
      }
      game.draw(ctx, dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { soundOn = true; seenCoins = 0; state = "run"; msg.classList.add("hide"); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const end = () => {
      const s = game.score;
      const earn = opts.onEnd ? opts.onEnd(s, game.cause, seenCoins) : "";
      if (opts.practice) {
        msg.innerHTML = `<p class="arc-title">${s} ${meta.unit}</p><p class="arc-hint">${game.cause || ""}</p>${typeof earn === "string" && earn ? `<p class="arc-earn"><span class="coin"></span>${earn}</p>` : ""}<p class="arc-go">Tocá para jugar otra vez</p>`;
        msg.classList.remove("hide"); state = "again";
      }
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let down = false;
    wrap.addEventListener("pointerdown", e => {
      e.preventDefault(); down = true;
      if (state === "ready") return start();
      if (state === "again") { game.reset(W, H); scoreEl.textContent = 0; runCoins = 0; if (coinEl) coinEl.textContent = 0; return start(); }
      if (state === "run") { const [x, y] = pos(e); game.tap(x, y); }
    });
    wrap.addEventListener("pointermove", e => { if (state !== "run") return; const [x, y] = pos(e);
      if (game.drag && down) game.drag(x, y);
      if (game.move && (down || e.pointerType === "mouse")) game.move(x, y); });
    const onUp = e => { if (down && state === "run" && game.up) { const [x, y] = pos(e); game.up(x, y); } down = false; };
    window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onUp);
    const onKey = e => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); if (state === "run") game.tap(W / 2, H / 2); else if (state === "ready" || state === "again") { if (state === "again") game.reset(W, H); start(); } } };
    window.addEventListener("keydown", onKey);
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else if (state === "run") { last = performance.now(); raf = requestAnimationFrame(loop); } };
    document.addEventListener("visibilitychange", vis);
    return () => { alive = false; soundOn = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", onKey); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp); document.removeEventListener("visibilitychange", vis); };
  }

  function preview(cv, id, face, faces, alb) {
    loadFace(face, faces); loadAlbum(alb); soundOn = false;
    const g = FACTORY[id](), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(100, r.width), H = Math.max(100, r.height);
    cv.width = W * dpr; cv.height = H * dpr; const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    quiet = true; g.reset(W, H); for (let i = 0; i < 70; i++) { try { g.update(1 / 30); } catch (e) {} if (g.over) break; }
    g.draw(ctx, 0); quiet = false;
    const im = g._img && g._img(); if (im && !(im.complete && im.naturalWidth)) im.addEventListener("load", () => g.draw(ctx, 0), { once: true });
  }
  return { GAMES, TARGET, MEDALS, play, preview, loadFace, ids: Object.keys(GAMES), _factory: FACTORY };
})();
