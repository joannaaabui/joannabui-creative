/* Joanna Bui — Creative. Hash router + the five views.
   #wall · #archive/N · #index · #book/KK/I · #about */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const S = window.SITE, ROLLS = window.ROLLS, PHOTOS = window.PHOTOS, ROMAN = window.ROMAN;
  const pad = (n, k = 2) => String(n).padStart(k, "0");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rollName = r => `Roll ${ROMAN[ROLLS.indexOf(r)]}`;
  const dash = v => v ? esc(v) : "—";

  /* ---------- chrome ---------- */
  $("#tagline").textContent = S.tagline;
  $("#city").textContent = S.city;
  $("#f1").textContent = `©${S.year} ${S.name}`;
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: S.timeZone });
  const tick = () => { $("#time").textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);

  const KEYS = `<span class="keys"><i>↑</i><i>←</i><i>↓</i><i>→</i></span>`;
  function footer(mid, right) { $("#f2").innerHTML = mid || ""; $("#f3").innerHTML = right || ""; }

  /* ---------- router ---------- */
  const views = { intro: "#v-intro", wall: "#v-wall", photo: "#v-photo", index: "#v-index", book: "#v-book", about: "#v-about" };
  let current = null;
  function show(v) {
    document.querySelectorAll(".view").forEach(el => el.classList.remove("on"));
    $(views[v]).classList.add("on");
    document.body.dataset.v = v;
    document.querySelectorAll("header nav a").forEach(a => {
      const t = a.dataset.v;
      a.classList.toggle("on", t === v || (t === "wall" && v === "photo") || (t === "index" && v === "book"));
    });
    current = v;
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const [k, a, b] = h.split("/");
    if (!k) { show("intro"); footer("Click the name to enter", ""); return; }
    if (k === "wall") { show("wall"); wallOn(); return; }
    if (k === "archive") { showPhoto(+a || 0); return; }
    if (k === "index") { showIndex(); return; }
    if (k === "book") { showBook(a, +b || 0); return; }
    if (k === "about") { showAbout(); return; }
    show("intro"); footer("Click the name to enter", "");
  }
  window.addEventListener("hashchange", () => { if (current === "wall") wallOff(); window.scrollTo(0, 0); route(); });

  /* =========================================================
     WALL — an endless grid on a torus. Drag, wheel, arrow keys.
     ========================================================= */
  const wall = $("#wall"), plane = $("#plane");
  const W = { ox: 0, oy: 0, vx: 0, vy: 0, mode: "mountain", tiles: [], C: 0, R: 0, cw: 0, ch: 0, raf: 0, on: false, order: [] };
  const MODES = { mountain: { cw: 104, ch: 152, iw: 96, ih: 144 }, sea: { cw: 60, ch: 92, iw: 54, ih: 81 } };
  const mod = (n, m) => ((n % m) + m) % m;

  function shuffled() {
    const a = PHOTOS.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function buildWall() {
    const m = MODES[W.mode];
    W.cw = m.cw; W.ch = m.ch;
    W.C = Math.ceil(innerWidth / W.cw) + 2;
    W.R = Math.ceil(innerHeight / W.ch) + 2;
    plane.innerHTML = "";
    W.tiles = [];
    let order = W.order.length ? W.order : (W.order = shuffled());
    for (let i = 0; i < W.C * W.R; i++) {
      const p = order[i % order.length];
      const r = ROLLS[p.roll];
      const a = document.createElement("a");
      a.className = "t"; a.href = `#archive/${p.id}`;
      a.style.width = W.cw + "px"; a.style.height = W.ch + "px";
      const fw = m.iw, ih = p.o ? Math.round(m.iw * 2 / 3) : m.ih;   // landscape frames: same width as a portrait one, two-thirds as tall
      a.innerHTML = `<div class="fr" style="width:${fw}px;height:${ih}px"><img alt="${esc(r.title)} — ${pad(p.n)}" loading="lazy" decoding="async" src="${p.src}"></div>`;
      a.addEventListener("click", e => { if (W.moved) { e.preventDefault(); } });
      plane.appendChild(a);
      W.tiles.push(a);
    }
    layout();
  }
  function layout() {
    const PW = W.C * W.cw, PH = W.R * W.ch;
    for (let i = 0; i < W.tiles.length; i++) {
      const c = i % W.C, r = (i / W.C) | 0;
      const x = mod(c * W.cw + W.ox, PW) - W.cw;
      const y = mod(r * W.ch + W.oy, PH) - W.ch;
      W.tiles[i].style.transform = `translate3d(${x}px,${y}px,0)`;
    }
  }
  function frame() {
    if (!W.on) return;
    if (!W.drag) {
      // inertia after a drag, then a very slow drift
      W.vx *= .94; W.vy *= .94;
      if (Math.abs(W.vx) < .02 && Math.abs(W.vy) < .02) { W.vx = -.12; W.vy = -.06; }
      W.ox += W.vx; W.oy += W.vy;
    }
    layout();
    W.raf = requestAnimationFrame(frame);
  }
  function wallOn() {
    footer(`Drag or use the arrows ${KEYS} to move around`,
      `<button data-m="sea" class="${W.mode === "sea" ? "on" : ""}">Sea ( ${W.mode === "sea" ? "■" : "&nbsp;"} )</button><button data-m="mountain" class="${W.mode === "mountain" ? "on" : ""}">Mountain ( ${W.mode === "mountain" ? "■" : "&nbsp;"} )</button>`);
    $("#f3").querySelectorAll("button").forEach(b => b.addEventListener("click", () => { W.mode = b.dataset.m; buildWall(); wallOn(); }));
    if (!W.tiles.length || W.builtW !== innerWidth || W.builtH !== innerHeight) { W.builtW = innerWidth; W.builtH = innerHeight; buildWall(); }
    W.on = true; cancelAnimationFrame(W.raf); W.raf = requestAnimationFrame(frame);
  }
  function wallOff() { W.on = false; cancelAnimationFrame(W.raf); }

  // drag
  let px = 0, py = 0, lx = 0, ly = 0, lt = 0;
  wall.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    W.drag = true; W.moved = false; wall.classList.add("drag");
    px = lx = e.clientX; py = ly = e.clientY; lt = performance.now();
    wall.setPointerCapture(e.pointerId);
  });
  wall.addEventListener("pointermove", e => {
    if (!W.drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now(), dt = Math.max(1, now - lt);
    W.ox += dx; W.oy += dy; W.vx = dx / dt * 16; W.vy = dy / dt * 16;
    lx = e.clientX; ly = e.clientY; lt = now;
    if (Math.hypot(e.clientX - px, e.clientY - py) > 4) W.moved = true;
  });
  const endDrag = () => { W.drag = false; wall.classList.remove("drag"); setTimeout(() => { W.moved = false; }, 0); };
  wall.addEventListener("pointerup", endDrag); wall.addEventListener("pointercancel", endDrag);
  wall.addEventListener("wheel", e => { e.preventDefault(); W.ox -= e.deltaX; W.oy -= e.deltaY; W.vx = W.vy = 0; }, { passive: false });
  window.addEventListener("resize", () => { if (current === "wall") { W.builtW = 0; wallOn(); } });

  /* =========================================================
     PHOTO — one frame from the wall
     ========================================================= */
  function showPhoto(id) {
    const p = PHOTOS[mod(id, PHOTOS.length)], r = ROLLS[p.roll], ri = p.roll;
    const prev = PHOTOS[mod(p.id - 1, PHOTOS.length)].id, next = PHOTOS[mod(p.id + 1, PHOTOS.length)].id;
    $("#v-photo").innerHTML = `
      <div class="px">
        <dl class="px-info">
          <div><dt>Roll</dt><dd>${rollName(r)} · ${esc(r.title)}</dd></div>
          <div><dt>Place</dt><dd>${dash(r.place)}</dd></div>
          <div><dt>Date</dt><dd>${dash(r.date)}</dd></div>
          <div><dt>Frame</dt><dd>${pad(p.n)} / ${pad(r.photos.length)}</dd></div>
        </dl>
        <figure><img src="${p.src}" alt="${esc(r.title)} — ${pad(p.n)}"></figure>
        <nav class="px-nav">
          <a href="#book/${r.id}/${p.n - 1}">Develop the roll →</a>
          <a href="#wall">← Back to the miscellany</a>
        </nav>
        <div class="px-arrows"><a href="#archive/${prev}">( ← ) Prev.</a><a href="#archive/${next}">Next ( → )</a></div>
      </div>`;
    show("photo");
    footer(`Press <span class="key">ESC</span> to return to the miscellany`, `Fig. ${r.id}.${pad(p.n)}`);
  }

  /* =========================================================
     INDEX — the archive table
     ========================================================= */
  function showIndex() {
    const years = [...new Set(ROLLS.map(r => (r.date || "").match(/\d{4}/)?.[0]).filter(Boolean))].sort();
    const span = years.length > 1 ? `${years[0]}—${years[years.length - 1]}` : (years[0] || "");
    const rows = ROLLS.map((r, i) => {
      const seed = (i * 7919) % 100;
      const thumbs = r.photos.slice(0, 5).map((p, k) => {
        const left = 8 + ((seed + k * 37) % 70), top = 2 + ((seed * (k + 1)) % 20);
        return `<img class="${p.o ? "" : "p"}" style="left:${left}%;top:${top}px" src="${p.src}" alt="" loading="lazy">`;
      }).join("");
      return `<a class="row" href="#book/${r.id}/0">
        <div class="c1">${rollName(r)}<small>${esc(r.title)}</small></div>
        <div class="c2">${dash(r.place)}<span>${esc(r.coords || "")}</span></div>
        <div class="c3">${dash(r.date)}</div>
        <div class="c4">${r.photos.length}</div>
        <div class="c5">${thumbs}</div>
      </a>`;
    }).join("");
    $("#v-index").innerHTML = `
      <div class="ix-top">
        <h1>Archive</h1>
        <p>${ROLLS.length === 5 ? "Five" : ROLLS.length} series${span ? `, <span class="hi">${span}</span>` : ""}: ${esc(S.intro.archive.replace(/^Five series, /, ""))}<br>${esc(S.intro.archive2).replace(/miscellany/i, '<a href="#wall">miscellany</a>')}</p>
      </div>
      <div class="hd"><div class="c1">Roll</div><div class="c2">Place</div><div class="c3">Date</div><div class="c4">Shots</div><div class="c5">Contact sheet</div></div>
      ${rows}`;
    show("index");
    footer(`<span class="key">▣</span> Click a roll to open it`, "");
  }

  /* =========================================================
     BOOK — one roll, laid out on the 1440 board
     ========================================================= */
  function layoutRoll(r) {
    // patterns in 1440 units; every block returns its items and its height
    const it = []; let y = 0, k = 0, i = 0; const ph = r.photos;
    const push = (p, x, w, h, c, yy) => it.push({ p, x, y: yy, w, h, c });
    while (i < ph.length) {
      const p = ph[i];
      if (p.o) {                                         // landscape
        if (k % 2 === 0) { push(p, 318, 765, 510, "l", y); y += 510 + 300; }
        else { push(p, 0, 1440, 960, "w", y); y += 960 + 300; }
        i++; k++; continue;
      }
      const trio = i + 2 < ph.length && !ph[i + 1].o && !ph[i + 2].o && k % 3 === 2;
      if (trio) {
        push(ph[i], 96, 321, 482, "l", y); push(ph[i + 1], 540, 321, 482, "l", y + 96); push(ph[i + 2], 984, 321, 482, "r", y);
        y += 482 + 96 + 300; i += 3; k++; continue;
      }
      if (k % 4 === 3) { push(p, 429, 654, 981, "l", y); y += 981 + 300; }
      else if (k % 2 === 0) { push(p, 207, 432, 648, "l", y); y += 648 + 300; }
      else { push(p, 762, 432, 648, "r", y); y += 648 + 300; }
      i++; k++;
    }
    return { it, H: y };
  }
  let bookState = null;
  function showBook(id, start) {
    const ri = ROLLS.findIndex(r => r.id === id);
    if (ri < 0) { location.hash = "#index"; return; }
    const r = ROLLS[ri], L = layoutRoll(r);
    const nextR = ROLLS[(ri + 1) % ROLLS.length];
    const lw = r.photos.length > 14 ? 40 : 42;
    const u = v => `calc(${v} * var(--fu))`;
    const items = L.it.map(o => `
      <figure class="cf c-${o.c}" data-n="${o.p.n}" style="left:${u(o.x)};top:${u(o.y)};width:${u(o.w)};height:${u(o.h)}">
        <div class="im"><img src="${o.p.src}" alt="${esc(r.title)} — ${pad(o.p.n)}" loading="lazy" decoding="async"></div>
        <figcaption><span>Fig. ${r.id}.${pad(o.p.n)}</span><span class="ex">${pad(o.p.n)} / ${pad(r.photos.length)}</span></figcaption>
      </figure>`).join("");
    const meta = [r.camera ? `<span>${esc(r.camera)}</span>` : "<span></span>", `<span class="dt">${dash(r.date)}</span>`, r.place ? `<span>${esc(r.place)}</span>` : "<span></span>"].join("");
    $("#v-book").innerHTML = `
      <div class="fo">
        <div class="op">
          <h1 class="tt">${rollName(r)}</h1>
          <div class="mt">${meta}</div>
          <div class="lrow" style="--lw:${lw}">${r.photos.map(p => `<a href="#book/${r.id}/${p.n - 1}" data-go="${p.n}"><img src="${p.src}" alt="" loading="lazy"></a>`).join("")}</div>
          <div class="qm">( <i>”</i> )</div>
          <p class="tx">${esc(r.note[0])}<b>${esc(r.note[1])}</b>${esc(r.note[2] || "")}</p>
        </div>
        <div class="pg" style="height:${u(L.H)}">${items}</div>
        <div class="fend">
          <a href="#index">← Back to the archive</a>
          <span class="who">${esc(r.title)} · ${pad(r.photos.length)} frames</span>
          <a href="#book/${nextR.id}/0">${rollName(nextR)} · ${esc(nextR.title)} →</a>
        </div>
        <nav class="sm ${r.photos.length > 11 ? "many" : ""}"><div class="sw">${r.photos.map(p => `<a href="#book/${r.id}/${p.n - 1}" data-go="${p.n}"><img src="${p.src}" alt=""></a>`).join("")}<div class="bx"></div></div></nav>
      </div>`;
    show("book");
    footer(`Press <span class="key">ESC</span> to return to the archive`, `${dash(r.date)} / ${dash(r.place)}`);
    bookState = { r };
    const go = n => { const f = $(`#v-book .cf[data-n="${n}"]`); if (f) window.scrollTo({ top: f.offsetTop + $("#v-book .pg").offsetTop - 80, behavior: "smooth" }); };
    document.querySelectorAll("#v-book [data-go]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(+a.dataset.go); }));
    if (start > 0) requestAnimationFrame(() => go(start + 1));
    bookScroll();
  }
  function bookScroll() {
    if (current !== "book" || !bookState) return;
    const figs = document.querySelectorAll("#v-book .cf"), bx = $("#v-book .sm .bx"), thumbs = document.querySelectorAll("#v-book .sm a");
    if (!figs.length || !bx) return;
    const mid = scrollY + innerHeight / 2; let best = null, bd = 1e9;
    figs.forEach(f => { const t = f.getBoundingClientRect().top + scrollY + f.offsetHeight / 2; const d = Math.abs(t - mid); if (d < bd) { bd = d; best = f; } });
    const n = best ? +best.dataset.n : 1, th = thumbs[n - 1];
    if (th) bx.style.transform = `translateY(${th.offsetTop - 4}px)`;
  }
  window.addEventListener("scroll", bookScroll, { passive: true });

  /* =========================================================
     ABOUT
     ========================================================= */
  function showAbout() {
    const A = S.about;
    const photo = (ref) => ROLLS.find(r => r.folder === ref[0]).photos[ref[1] - 1];
    const rows = A.rows.map(([k, v]) => {
      let val;
      if (v === "mailto") val = `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`;
      else if (v === "links") val = S.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join(" · ");
      else val = esc(v);
      return `<div class="r"><dt>${esc(k)}</dt><dd>${val}</dd></div>`;
    }).join("");
    $("#v-about").innerHTML = `
      <div class="ab">
        <div class="ph">
          <img src="${photo(A.heroPhoto).src}" alt="">
          <div class="rec">${esc(A.rec)}</div>
          <div class="lg"><b>${esc(S.name)}<sup>©</sup></b><span>${esc(S.tagline)}</span></div>
        </div>
        <div class="dos">
          <h2>${A.title.map(t => `<span>${esc(t)}</span>`).join("")}</h2>
          <div class="iss">${esc(A.issue)}</div>
          <dl style="margin:0">${rows}</dl>
          <figure class="pt"><img src="${photo(A.portrait).src}" alt="" loading="lazy"><figcaption>${esc(A.portraitCaption)}</figcaption></figure>
        </div>
      </div>`;
    show("about");
    footer("", "");
  }

  /* ---------- keyboard ---------- */
  window.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const h = location.hash.replace(/^#\/?/, "").split("/");
    if (e.key === "Escape") {
      if (current === "photo") location.hash = "#wall";
      else if (current === "book") location.hash = "#index";
      return;
    }
    if (current === "wall") {
      const step = W.cw;
      if (e.key === "ArrowLeft") { W.ox += step; W.vx = 0; }
      if (e.key === "ArrowRight") { W.ox -= step; W.vx = 0; }
      if (e.key === "ArrowUp") { W.oy += W.ch; W.vy = 0; }
      if (e.key === "ArrowDown") { W.oy -= W.ch; W.vy = 0; }
      if (e.key.startsWith("Arrow")) e.preventDefault();
    }
    if (current === "photo") {
      const id = +h[1] || 0;
      if (e.key === "ArrowLeft") location.hash = `#archive/${mod(id - 1, PHOTOS.length)}`;
      if (e.key === "ArrowRight") location.hash = `#archive/${mod(id + 1, PHOTOS.length)}`;
    }
  });

  route();
})();
