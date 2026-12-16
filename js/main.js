/* =========================================================
   GT Racing Manager – Startbildschirm (Pixel-Art)
   - Pixel-Landschaft mit Rennstrecke auf <canvas>
   - Pixel-Schrift (5×7) für Titel und Menü
   - Hauptmenü mit Maus- und Tastatursteuerung
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Spielpixel-Größe ---------- */
  let PX = 3; // CSS-Pixel pro Spielpixel

  function computePixelSize() {
    return Math.max(2, Math.floor(Math.min(window.innerWidth / 220, window.innerHeight / 220)));
  }

  /* =========================================================
     Pixel-Schrift (5×7)
     ========================================================= */
  const FONT = {
    A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
    H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
    J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
    K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    1: [".#.", "##.", ".#.", ".#.", ".#.", ".#.", "###"],
    2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    ".": [".", ".", ".", ".", ".", ".", "#"],
    "!": ["#", "#", "#", "#", "#", ".", "#"],
    "-": ["...", "...", "...", "###", "...", "...", "..."],
    ">": ["#...", "##..", "###.", "####", "###.", "##..", "#..."],
    " ": ["..", "..", "..", "..", "..", "..", ".."],
  };

  /** Rendert Text als weiße Pixel auf ein Canvas und liefert eine Data-URL. */
  function renderText(str, k) {
    const glyphs = Array.from(str.toUpperCase()).map((ch) => FONT[ch] || FONT[" "]);
    const units = glyphs.reduce((sum, g) => sum + g[0].length, 0) + Math.max(0, glyphs.length - 1);
    const c = document.createElement("canvas");
    c.width = Math.max(1, units * k);
    c.height = 7 * k;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    let x = 0;
    glyphs.forEach((rows) => {
      rows.forEach((row, y) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "#") g.fillRect((x + i) * k, y * k, k, k);
        }
      });
      x += rows[0].length + 1;
    });
    return { url: c.toDataURL(), w: c.width, h: c.height };
  }

  function applyPixelText(el) {
    const size = Number(el.dataset.size || 1);
    const t = renderText(el.dataset.text || "", PX * size);
    el.style.width = t.w + "px";
    el.style.height = t.h + "px";
    el.style.webkitMaskImage = `url(${t.url})`;
    el.style.maskImage = `url(${t.url})`;
  }

  function renderAllText() {
    document.querySelectorAll(".ptext[data-text]").forEach(applyPixelText);
  }

  /* =========================================================
     Pixel-Landschaft
     ========================================================= */
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let skyLayer = null;
  let landLayer = null;
  let clouds = [];
  let cars = [];

  // Fester Zufall, damit die Landschaft immer gleich aussieht.
  function seeded(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newLayer() {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  }

  function disc(g, cx, cy, r, color) {
    g.fillStyle = color;
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.floor(Math.sqrt(r * r - dy * dy));
      g.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
    }
  }

  // Höhenmarken der Landschaft (von unten gezählt)
  const lay = () => ({
    fgTop: H - 12,       // Vordergrund-Gras
    kerbBot: H - 14,     // unterer Randstein
    trackTop: H - 34,    // Asphalt (bis kerbBot)
    kerbTop: H - 36,     // oberer Randstein
    barrier: H - 44,     // Leitplanke
    field: H - 62,       // Wiese hinter der Strecke
  });

  function buildSky() {
    skyLayer = newLayer();
    const g = skyLayer.getContext("2d");
    const bands = ["#2f4f95", "#3a5fa8", "#4b74b9", "#5f89c8", "#78a1d6", "#94b9e2", "#b7d3ee", "#d9e8f5"];
    const horizon = H - 70;
    const bandH = Math.max(2, Math.ceil(horizon / bands.length));

    g.fillStyle = bands[bands.length - 1];
    g.fillRect(0, 0, W, H);
    bands.forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(0, i * bandH, W, bandH);
    });
    // Schachbrett-Dithering an den Farbübergängen
    for (let i = 1; i < bands.length; i++) {
      const y = i * bandH;
      for (let x = 0; x < W; x++) {
        g.fillStyle = bands[i];
        if ((x + i) % 2 === 0) g.fillRect(x, y - 1, 1, 1);
        g.fillStyle = bands[i - 1];
        if ((x + i) % 2 === 1) g.fillRect(x, y, 1, 1);
      }
    }

    // Sonne
    const sx = Math.round(W * 0.8);
    const sy = Math.max(16, H - 150);
    disc(g, sx, sy, 14, "#fbe7b0");
    disc(g, sx, sy, 11, "#fff4cf");
  }

  function buildLand() {
    landLayer = newLayer();
    const g = landLayer.getContext("2d");
    const rnd = seeded(7);
    const L = lay();

    // Ferne Berge mit Schneekappen
    for (let x = 0; x < W; x++) {
      const h = Math.round(38 + 16 * Math.sin(x * 0.031 + 1.3) + 9 * Math.sin(x * 0.077 + 0.4) + 4 * Math.sin(x * 0.19));
      const top = L.field - h;
      g.fillStyle = "#6d7fae";
      g.fillRect(x, top, 1, h);
      if (h > 50) {
        g.fillStyle = "#e6edf7";
        g.fillRect(x, top, 1, Math.min(4, h - 50));
      }
    }
    // Nähere Berge
    for (let x = 0; x < W; x++) {
      const h = Math.round(22 + 10 * Math.sin(x * 0.05 + 3) + 6 * Math.sin(x * 0.13 + 1));
      g.fillStyle = "#53638f";
      g.fillRect(x, L.field - h, 1, h);
    }
    // Hügel mit Bäumen
    const hillTop = [];
    for (let x = 0; x < W; x++) {
      const h = Math.round(10 + 5 * Math.sin(x * 0.06 + 0.5) + 3 * Math.sin(x * 0.15 + 2));
      hillTop[x] = L.field - h;
      g.fillStyle = "#4f8f4c";
      g.fillRect(x, L.field - h, 1, h);
    }
    for (let x = 2; x < W - 2; x += 3 + Math.floor(rnd() * 5)) {
      const th = 5 + Math.floor(rnd() * 4);
      const base = hillTop[x] + 2;
      for (let i = 0; i < th; i++) {
        const half = Math.min(2, Math.floor(i / 2));
        g.fillStyle = "#2f6a3a";
        g.fillRect(x - half, base - th + i, half * 2 + 1, 1);
        g.fillStyle = "#275a31";
        g.fillRect(x + half, base - th + i, 1, 1);
      }
    }

    // Wiese (gemähte Streifen)
    for (let y = L.field; y < L.barrier; y++) {
      g.fillStyle = (y >> 2) % 2 ? "#5fa652" : "#58a04c";
      g.fillRect(0, y, W, 1);
    }

    // Tribüne
    const gw = Math.min(64, Math.round(W * 0.4));
    const gx = Math.round(W * 0.08);
    const roofY = L.barrier - 20;
    const crowd = ["#ffb000", "#e9edf3", "#d9363e", "#2fd3ff", "#3ddc84", "#f08bb0", "#8a6cf0"];
    g.fillStyle = "#3b4150";
    g.fillRect(gx, roofY + 3, gw, 17);
    for (let y = roofY + 6; y < L.barrier - 1; y += 3) {
      g.fillStyle = "#596072";
      g.fillRect(gx + 1, y, gw - 2, 1);
      for (let x = gx + 1; x < gx + gw - 1; x++) {
        if (rnd() < 0.7) {
          g.fillStyle = crowd[Math.floor(rnd() * crowd.length)];
          g.fillRect(x, y - 1, 1, 1);
        }
      }
    }
    g.fillStyle = "#9aa1ad";
    g.fillRect(gx, roofY + 2, 1, 18);
    g.fillRect(gx + gw - 1, roofY + 2, 1, 18);
    g.fillRect(gx - 1, roofY + 2, gw + 2, 1);
    g.fillStyle = "#e3e7ee";
    g.fillRect(gx - 2, roofY, gw + 4, 2);
    // Fahnen auf dem Dach
    [["#d9363e", 4], ["#ffb000", Math.floor(gw / 2)], ["#2fd3ff", gw - 6]].forEach(([col, off]) => {
      g.fillStyle = "#c9ced8";
      g.fillRect(gx + off, roofY - 6, 1, 6);
      g.fillStyle = col;
      g.fillRect(gx + off + 1, roofY - 6, 3, 2);
    });
    g.fillStyle = "#2a2f3a";
    g.fillRect(gx, L.barrier - 1, gw, 1);

    // Leitplanke
    g.fillStyle = "#c4cad3";
    g.fillRect(0, L.barrier + 1, W, 1);
    g.fillRect(0, L.barrier + 3, W, 1);
    g.fillStyle = "#8d95a1";
    g.fillRect(0, L.barrier + 2, W, 1);
    g.fillStyle = "#5d6470";
    for (let x = 2; x < W; x += 8) g.fillRect(x, L.barrier, 1, 4);

    // Grünstreifen vor der Strecke
    g.fillStyle = "#4f9a46";
    g.fillRect(0, L.barrier + 4, W, L.kerbTop - L.barrier - 4);

    // Randsteine
    for (let x = 0; x < W; x += 4) {
      g.fillStyle = (x / 4) % 2 ? "#f2f2f2" : "#d9363e";
      g.fillRect(x, L.kerbTop, 4, 2);
      g.fillRect(x, L.kerbBot, 4, 2);
    }

    // Asphalt mit Körnung
    g.fillStyle = "#3d4149";
    g.fillRect(0, L.trackTop, W, L.kerbBot - L.trackTop);
    for (let y = L.trackTop; y < L.kerbBot; y++) {
      for (let x = 0; x < W; x++) {
        const r = rnd();
        if (r < 0.05) {
          g.fillStyle = "#464b54";
          g.fillRect(x, y, 1, 1);
        } else if (r < 0.08) {
          g.fillStyle = "#353840";
          g.fillRect(x, y, 1, 1);
        }
      }
    }

    // Start-/Ziellinie (Schachbrett)
    const fx = Math.round(W * 0.68);
    for (let y = L.trackTop; y < L.kerbBot; y += 2) {
      for (let c = 0; c < 2; c++) {
        g.fillStyle = (y / 2 + c) % 2 ? "#111318" : "#f2f2f2";
        g.fillRect(fx + c * 2, y, 2, 2);
      }
    }

    // Vordergrund-Gras mit Büscheln
    g.fillStyle = "#4a9145";
    g.fillRect(0, L.kerbBot + 2, W, H - L.kerbBot - 2);
    g.fillStyle = "#3e7d3a";
    for (let x = 0; x < W; x++) {
      if (rnd() < 0.25) g.fillRect(x, L.kerbBot + 3 + Math.floor(rnd() * (H - L.kerbBot - 4)), 1, 2);
    }
  }

  /* ---------- Wolken ---------- */
  function makeClouds() {
    const rnd = seeded(3);
    const n = Math.max(3, Math.round(W / 70));
    const maxY = Math.max(12, H - 125);
    clouds = Array.from({ length: n }, () => ({
      x: rnd() * W,
      y: 6 + Math.floor(rnd() * maxY),
      w: 14 + Math.floor(rnd() * 16),
      speed: 2 + rnd() * 3,
    }));
  }

  function drawCloud(c) {
    const x = Math.round(c.x);
    const y = c.y;
    const w = c.w;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y + 3, w, 3);
    ctx.fillRect(x + Math.round(w * 0.15), y + 1, Math.round(w * 0.5), 2);
    ctx.fillRect(x + Math.round(w * 0.25), y, Math.round(w * 0.25), 1);
    ctx.fillRect(x + Math.round(w * 0.55), y + 2, Math.round(w * 0.3), 1);
    ctx.fillStyle = "#d6e2f0";
    ctx.fillRect(x + 1, y + 6, w - 2, 1);
  }

  /* ---------- Autos ---------- */
  const CAR = [
    "SSS.....BBBB....",
    ".S....BBWWWBB...",
    ".BBBBBBBBBBBBBB.",
    "BBBBBBBBBBBBBBBL",
    "bbKKbbbbbbbKKbb.",
    "..KK.......KK...",
  ];
  const CAR_COLORS = [
    { B: "#ffb000", b: "#c98a00" }, // dein Team
    { B: "#d9363e", b: "#a3242b" },
    { B: "#2f7fd3", b: "#225f9f" },
    { B: "#e9edf3", b: "#b6bdc8" },
  ];
  const FIXED = { S: "#1a1d24", W: "#20304d", K: "#111318", L: "#fff3c4" };

  function makeCars() {
    const L = lay();
    const lanes = [L.trackTop + 3, L.trackTop + 11];
    cars = CAR_COLORS.map((colors, i) => ({
      x: (W / CAR_COLORS.length) * i + 10,
      y: lanes[i % 2],
      base: 34 + i * 4,
      phase: i * 1.7,
      colors,
    }));
    cars.sort((a, b) => a.y - b.y);
  }

  function drawCar(car) {
    const x = Math.round(car.x);
    ctx.fillStyle = "#2b2e34";
    ctx.fillRect(x + 1, car.y + 6, 14, 1);
    CAR.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        const ch = row[dx];
        if (ch === ".") continue;
        ctx.fillStyle = car.colors[ch] || FIXED[ch];
        ctx.fillRect(x + dx, car.y + dy, 1, 1);
      }
    });
  }

  /* ---------- Szene aufbauen & animieren ---------- */
  function buildScene() {
    W = Math.ceil(window.innerWidth / PX);
    H = Math.ceil(window.innerHeight / PX);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W * PX + "px";
    canvas.style.height = H * PX + "px";
    buildSky();
    buildLand();
    makeClouds();
    makeCars();
  }

  let time = 0;
  function update(dt) {
    time += dt;
    clouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > W) c.x = -c.w - 10;
    });
    cars.forEach((car) => {
      // leichte Tempo-Schwankung, damit sich die Autos überholen
      car.x += (car.base + 6 * Math.sin(time * 0.6 + car.phase)) * dt;
      if (car.x > W + 10) car.x = -30;
    });
  }

  function draw() {
    ctx.drawImage(skyLayer, 0, 0);
    clouds.forEach(drawCloud);
    ctx.drawImage(landLayer, 0, 0);
    cars.forEach(drawCar);
  }

  let last = 0;
  function frame(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  /* =========================================================
     Menü
     ========================================================= */
  const SAVE_KEY = "gtrm.save";
  const buttons = Array.from(document.querySelectorAll(".menu__btn"));
  const continueBtn = document.getElementById("btn-continue");
  const toast = document.getElementById("toast");
  const toastPixel = document.getElementById("toast-pixel");
  const toastText = document.getElementById("toast-text");

  function readSave() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY));
    } catch (e) {
      return null;
    }
  }

  const save = readSave();
  if (save && save.teamName) {
    continueBtn.setAttribute("aria-label", `Fortsetzen: ${save.teamName}, Saison ${save.season || 1}`);
  } else {
    continueBtn.disabled = true;
    continueBtn.setAttribute("aria-label", "Fortsetzen (kein Spielstand vorhanden)");
  }

  let toastTimer;
  function showToast(text) {
    toastPixel.dataset.text = text;
    applyPixelText(toastPixel);
    toastText.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2000);
  }

  // Die eigentlichen Spielseiten (Team gründen, Garage, Rennen …) kommen als eigene Seiten dazu.
  const ACTIONS = {
    new: () => showToast("KOMMT BALD!"),
    continue: () => showToast("KOMMT BALD!"),
    settings: () => showToast("KOMMT BALD!"),
  };

  const enabled = () => buttons.filter((b) => !b.disabled);
  let selected = null;

  function select(btn, focus) {
    selected = btn;
    buttons.forEach((b) => b.classList.toggle("is-selected", b === btn));
    if (focus) btn.focus({ preventScroll: true });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      if (!btn.disabled) select(btn, true);
    });
    btn.addEventListener("focus", () => select(btn, false));
    btn.addEventListener("click", () => {
      const action = ACTIONS[btn.dataset.action];
      if (action) action();
    });
  });

  document.addEventListener("keydown", (e) => {
    const list = enabled();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const i = list.indexOf(selected);
      const step = e.key === "ArrowDown" ? 1 : -1;
      select(list[(i + step + list.length) % list.length], true);
    } else if (e.key === "Enter" && !(document.activeElement instanceof HTMLButtonElement) && selected) {
      selected.click();
    }
  });

  /* =========================================================
     Start
     ========================================================= */
  function layout() {
    PX = computePixelSize();
    document.documentElement.style.setProperty("--px", PX + "px");
    renderAllText();
    buildScene();
    draw();
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 100);
  });

  layout();
  select(enabled()[0], true);
  if (!reduceMotion) requestAnimationFrame(frame);
})();
