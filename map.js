// Network map in the home page hero. Each named dot links to an item on the Projects, Experience or Creative page.
// w: [x, y, label side] on the wide map (1000 x 420); t: the same on the tall phone map (360 x 650).
const HUBS = {
  brain:    { label: "Brain",         w: [190, 150], t: [70, 120] },
  ai:       { label: "AI and ML",     w: [455, 205], t: [180, 270] },
  health:   { label: "Health",        w: [735, 120], t: [290, 112] },
  business: { label: "Business",      w: [880, 285], t: [290, 400] },
  school:   { label: "School",        w: [620, 330], t: [90, 430] },
  making:   { label: "Making things", w: [120, 315], t: [180, 560] }
};
const NODES = [
  { id: "mendr",     cat: "projects",   title: "Mendr", blurb: "An iPhone app aimed at making wellness more social. Live on the App Store.",              to: "projects.html#p-mendr",     w: [760, 225, "r"], t: [330, 300, "l"], hubs: ["ai", "health", "business"] },
  { id: "research",  cat: "projects",   title: "Research", blurb: "How transformers learn compared to humans. Since Sept. 2026.",           to: "projects.html#p-research",  w: [330, 95, "r"], t: [150, 180, "r"],  hubs: ["brain", "ai", "school"] },
  { id: "kinwise",   cat: "projects",   title: "Kinwise", blurb: "Software making symptom monitoring for medicine-dependent patients easier. Top 100 of 486 at UnivaBio 2026.",            to: "projects.html#p-kinwise",   w: [590, 60, "r"], t: [330, 195, "l"],  hubs: ["ai", "health"] },
  { id: "lookout",   cat: "projects",   title: "Lookout", blurb: "Scavenger hunts for MBTA riders. BostonHacks 2026, team entry.",            to: "projects.html#p-lookout",   w: [285, 260, "r"], t: [30, 335, "r"], hubs: ["making", "ai"] },
  { id: "trialcave", cat: "projects",   title: "TrialCave", blurb: "Improving accessibility of clinical research for potential patients. Hackachusetts 2026, team entry.",          to: "projects.html#p-trialcave", w: [905, 45, "l"], t: [340, 32, "l"],  hubs: ["health"] },
  { id: "eeg",       cat: "projects",   title: "EEG decoding", blurb: "Decoding imagined movement from EEG, for rehabilitation. Kaggle, in progress.",       to: "projects.html#p-eeg",       w: [55, 55, "r"], t: [20, 32, "r"],   hubs: ["brain", "ai"] },
  { id: "notes",     cat: "projects",   title: "Notes Search", blurb: "Searching class notes by meaning instead of exact words, using RAG. My CS50x final project.",       to: "projects.html#p-notes",     w: [440, 300, "l"], t: [150, 362, "r"], hubs: ["ai", "school"] },
  { id: "ey",        cat: "experience", title: "EY", blurb: "Robotic Process Automation Intern at Ernst & Young, Bucharest, July 2025.",                 to: "experience.html#x-ey",        w: [560, 250, "r"], t: [255, 332, "l"], hubs: ["ai", "business"] },
  { id: "biotech",   cat: "experience", title: "Biotech Club", blurb: "President, Babson Biotech and Healthcare Club.",       to: "experience.html#x-biotech",   w: [440, 40, "r"], t: [130, 72, "r"],  hubs: ["brain", "health"] },
  { id: "analyst",   cat: "experience", title: "Analyst Initiative", blurb: "Equity research on NVIDIA. Our pitch placed 2nd.", to: "experience.html#x-analyst",   w: [975, 360, "l"], t: [340, 452, "l"], hubs: ["business"] },
  { id: "babson",    cat: "experience", title: "Babson", blurb: "BS Business Administration, class of 2030.",             to: "experience.html#x-babson",    w: [740, 375, "l"], t: [300, 522, "l"], hubs: ["school", "business"] },
  { id: "cs50",      cat: "experience", title: "CS50x", blurb: "Harvard’s intro computer science course. Finished Dec. 2026.",              to: "experience.html#x-cs50",      w: [600, 395, "l"], t: [20, 482, "r"], hubs: ["school", "ai"] },
  { id: "aisb",      cat: "experience", title: "IB Diploma", blurb: "IB Diploma, 42/45, American International School of Bucharest.",         to: "experience.html#x-aisb",      w: [330, 380, "r"], t: [110, 502, "r"], hubs: ["school"] },
  { id: "print",     cat: "creative",   title: "Banknote print", blurb: "A print about income inequality in Romania, March 2024.",     to: "creative.html#c-print",     w: [40, 215, "r"], t: [30, 612, "r"],  hubs: ["making"] },
  { id: "planter",   cat: "creative",   title: "Planter", blurb: "A wooden planter pot, my first woodworking project, 2022.",            to: "creative.html#c-planter",   w: [30, 390, "r"], t: [335, 612, "l"],  hubs: ["making"] },
  { id: "pc",        cat: "creative",   title: "PC builds", blurb: "Two PC builds, April and May 2023.",          to: "creative.html#c-pc1",       w: [190, 395, "r"], t: [170, 628, "r"], hubs: ["making"] }
];
const COLOURS = { projects: "var(--color-field)", experience: "var(--color-signal)", creative: "var(--color-accent)" };

const PAGE = { projects: "Projects", experience: "Experience", creative: "Creative" };

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("map");
  if (!svg) return;
  const fig = svg.closest("[data-loop]");
  const toggle = fig && fig.querySelector("[data-loop-toggle]");
  const tip = fig && fig.querySelector(".map-tip");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTall = () => innerWidth < 640;
  let tall = isTall(), edges = [], nodeEls = {}, gPulse, focusId = null, firstDraw = true;

  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const P = (o) => (tall ? o.t : o.w);

  function draw() {
    tall = isTall();
    svg.innerHTML = "";
    svg.setAttribute("viewBox", tall ? "0 10 360 640" : "-10 0 1020 420");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    const intro = firstDraw && !reduce;
    svg.classList.toggle("intro", intro);
    const gE = el("g", {}, svg); gPulse = el("g", { "aria-hidden": "true" }, svg); const gN = el("g", {}, svg);
    edges = []; nodeEls = {};
    const hubOrder = Object.keys(HUBS);
    const nodeDelay = {};
    // Each line is drawn from its hub out to the dot, so on load the network grows out of its six topics.
    NODES.forEach((n, i) => n.hubs.forEach((h) => {
      const [nx, ny] = P(n), [hx, hy] = P(HUBS[h]);
      const d = 260 + hubOrder.indexOf(h) * 70 + i * 22;
      nodeDelay[n.id] = Math.max(nodeDelay[n.id] || 0, d + 520);
      const line = el("line", { class: "edge", x1: hx, y1: hy, x2: nx, y2: ny, pathLength: 1, "data-cat": n.cat, style: `--d:${d}ms`, "aria-hidden": "true" }, gE);
      edges.push({ a: n.id, b: h, nx, ny, hx, hy, line });
    }));
    hubOrder.forEach((id, j) => {
      const [x, y] = P(HUBS[id]);
      const g = el("g", { class: "hub", "aria-hidden": "true", style: `--d:${120 + j * 70}ms` }, gN);
      el("circle", { cx: x, cy: y, r: 6 }, g);
      el("text", { x, y: y - 14, "text-anchor": "middle" }, g).textContent = HUBS[id].label;
      nodeEls[id] = g;
      g.addEventListener("pointerenter", () => setFocus(id));
      g.addEventListener("pointerleave", () => setFocus(null));
    });
    for (const n of NODES) {
      const [x, y, side] = P(n);
      const a = el("a", { href: n.to, class: "node", "data-cat": n.cat, "aria-label": `${n.title}. ${n.blurb}`, style: `--c:${COLOURS[n.cat]};--d:${nodeDelay[n.id]}ms` }, gN);
      el("circle", { class: "dot", cx: x, cy: y, r: 6 }, a);
      const t = el("text", { x: side === "l" ? x - 13 : x + 13, y: y + 5, "text-anchor": side === "l" ? "end" : "start" }, a);
      t.textContent = n.title;
      nodeEls[n.id] = a;
      a.addEventListener("pointerenter", () => setFocus(n.id, 140));
      a.addEventListener("pointerleave", () => setFocus(null));
      a.addEventListener("focus", () => setFocus(n.id, 0));
      a.addEventListener("blur", () => setFocus(null));
    }
    if (intro) { firstDraw = false; setTimeout(() => svg.classList.remove("intro"), 2600); }
  }

  // The card beside a dot: what the item is and which page it opens. Hover waits a beat; keyboard focus shows it at once.
  let tipTimer = 0;
  function showTip(id, delay) {
    clearTimeout(tipTimer);
    if (!tip) return;
    const n = NODES.find((x) => x.id === id);
    if (!n || tall) { tip.classList.remove("on"); return; }
    tipTimer = setTimeout(() => {
      tip.querySelector("b").textContent = n.title;
      tip.querySelector("span").textContent = n.blurb;
      tip.querySelector("small").textContent = `Opens on the ${PAGE[n.cat]} page`;
      const f = fig.getBoundingClientRect(), d = nodeEls[id].querySelector(".dot").getBoundingClientRect();
      const cx = d.left + d.width / 2 - f.left, cy = d.top + d.height / 2 - f.top;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      const left = cx + 24 + w > f.width ? cx - 24 - w : cx + 24;
      const top = Math.min(Math.max(cy - h / 2, 0), f.height - h);
      tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      tip.classList.add("on");
    }, delay);
  }

  function setFocus(id, tipDelay = 0) {
    focusId = id;
    svg.classList.toggle("has-focus", !!id);
    const near = new Set(id ? [id] : []);
    for (const e of edges) {
      const on = !!id && (e.a === id || e.b === id);
      e.line.classList.toggle("on", on);
      if (on) { near.add(e.a); near.add(e.b); }
    }
    for (const k in nodeEls) nodeEls[k].classList.toggle("on", near.has(k));
    if (id && NODES.some((n) => n.id === id)) showTip(id, tipDelay);
    else { clearTimeout(tipTimer); if (tip) tip.classList.remove("on"); }
    if (id && running()) for (const e of edges) if (e.a === id || e.b === id) fire(e, e.b === id);
  }

  // Legend buttons filter the map to one kind of item.
  if (fig) fig.querySelectorAll("[data-cat-filter]").forEach((b) => b.addEventListener("click", () => {
    const cat = b.dataset.catFilter, on = svg.dataset.cat !== cat;
    if (on) svg.dataset.cat = cat; else delete svg.dataset.cat;
    fig.querySelectorAll("[data-cat-filter]").forEach((x) => x.setAttribute("aria-pressed", String(on && x === b)));
  }));

  // Signals: a small dot runs along an edge, from the hub out to the item (or back when reversed).
  const pulses = [];
  function fire(e, reverse) {
    const c = el("circle", { class: "pulse", r: tall ? 3 : 3.5, cx: 0, cy: 0 }, gPulse);
    pulses.push({ e, c, t: 0, dur: 900 + Math.random() * 500, reverse });
  }
  const state = { seen: false, held: reduce, hidden: document.hidden };
  const running = () => state.seen && !state.held && !state.hidden;
  let last = 0, nextFire = performance.now() + 1700, raf = 0;
  function frame(now) {
    const dt = last ? Math.min(64, now - last) : 16; last = now;
    if (now > nextFire && !focusId) {
      const pool = svg.dataset.cat ? edges.filter((e) => e.line.dataset.cat === svg.dataset.cat) : edges;
      fire(pool[(Math.random() * pool.length) | 0], Math.random() < 0.35);
      nextFire = now + 380 + Math.random() * 520;
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt / p.dur;
      if (p.t >= 1) { p.c.remove(); pulses.splice(i, 1); continue; }
      const k = p.reverse ? 1 - p.t : p.t;
      const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const x = p.e.hx + (p.e.nx - p.e.hx) * ease, y = p.e.hy + (p.e.ny - p.e.hy) * ease;
      p.c.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      p.c.style.opacity = String(Math.sin(Math.PI * p.t));
    }
    raf = running() ? requestAnimationFrame(frame) : 0;
  }
  function sync() {
    if (toggle) toggle.textContent = state.held ? "Play" : "Pause";
    if (running() && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!running()) { pulses.forEach((p) => p.c.remove()); pulses.length = 0; }
  }

  draw();
  if (toggle) toggle.addEventListener("click", () => { state.held = !state.held; sync(); });
  document.addEventListener("visibilitychange", () => { state.hidden = document.hidden; sync(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { state.seen = e.isIntersecting; sync(); }).observe(svg);
  else { state.seen = true; sync(); }
  addEventListener("resize", () => { if (isTall() !== tall) { pulses.length = 0; draw(); } });
})();
