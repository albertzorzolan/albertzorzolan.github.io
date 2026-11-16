// Network map on the home page. Each dot links to an item on the Projects, Experience or Creative page.
const HUBS = {
  brain:    { label: "Brain",         w: [230, 170], t: [100, 80] },
  ai:       { label: "AI and ML",     w: [470, 250], t: [260, 210] },
  health:   { label: "Health",        w: [730, 170], t: [110, 350] },
  business: { label: "Business",      w: [720, 420], t: [270, 480] },
  school:   { label: "School",        w: [400, 470], t: [110, 560] },
  making:   { label: "Making things", w: [130, 400], t: [210, 760] }
};
const NODES = [
  { id: "mendr",     cat: "projects",   title: "Mendr",              to: "projects.html#p-mendr",     w: [620, 320], t: [180, 420, "r"], hubs: ["ai", "health", "business"] },
  { id: "kinwise",   cat: "projects",   title: "Kinwise",            to: "projects.html#p-kinwise",   w: [600, 90],  t: [310, 320, "l"], hubs: ["ai", "health"] },
  { id: "eeg",       cat: "projects",   title: "EEG decoding",       to: "projects.html#p-eeg",       w: [150, 60],  t: [210, 50, "r"],  hubs: ["brain", "ai"] },
  { id: "research",  cat: "projects",   title: "Research",           to: "projects.html#p-research",  w: [290, 330], t: [150, 280, "r"], hubs: ["brain", "ai", "school"] },
  { id: "trialcave", cat: "projects",   title: "TrialCave",          to: "projects.html#p-trialcave", w: [870, 80],  t: [20, 440, "r"],  hubs: ["health"] },
  { id: "ey",        cat: "experience", title: "EY",                 to: "experience.html#x-ey",        w: [560, 410], t: [340, 380, "l"], hubs: ["ai", "business"] },
  { id: "biotech",   cat: "experience", title: "Biotech Club",       to: "experience.html#x-biotech",   w: [420, 60],  t: [20, 200, "r"],  hubs: ["brain", "health"] },
  { id: "analyst",   cat: "experience", title: "Analyst Initiative", to: "experience.html#x-analyst",   w: [820, 520], t: [330, 580, "l"], hubs: ["business"] },
  { id: "babson",    cat: "experience", title: "Babson",             to: "experience.html#x-babson",    w: [580, 540], t: [240, 640, "r"], hubs: ["school", "business"] },
  { id: "aisb",      cat: "experience", title: "IB Diploma",         to: "experience.html#x-aisb",      w: [300, 560], t: [30, 650, "r"],  hubs: ["school"] },
  { id: "print",     cat: "creative",   title: "Banknote print",     to: "creative.html#c-print",     w: [40, 270],  t: [40, 720, "r"],  hubs: ["making"] },
  { id: "planter",   cat: "creative",   title: "Planter",            to: "creative.html#c-planter",   w: [40, 520],  t: [360, 720, "l"], hubs: ["making"] },
  { id: "pc",        cat: "creative",   title: "PC builds",          to: "creative.html#c-pc1",       w: [170, 570], t: [210, 850, "r"], hubs: ["making"] }
];

const NS = "http://www.w3.org/2000/svg";
const svg = document.getElementById("map");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTall = () => innerWidth < 640;
let tall = isTall(), edges = [], nodeEls = {};

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const P = o => tall ? o.t : o.w;

function draw() {
  tall = isTall();
  svg.innerHTML = "";
  svg.setAttribute("viewBox", tall ? "0 20 400 870" : "0 20 1000 600");
  svg.classList.toggle("tall", tall);
  const gE = el("g", {}, svg), gP = el("g", {}, svg), gN = el("g", {}, svg);
  svg._pulse = gP; edges = []; nodeEls = {};

  for (const n of NODES) for (const h of n.hubs) {
    const [x1, y1] = P(n), [x2, y2] = P(HUBS[h]);
    edges.push({ a: n.id, b: h, line: el("line", { class: "edge", x1, y1, x2, y2 }, gE) });
  }
  for (const id in HUBS) {
    const [x, y] = P(HUBS[id]);
    const g = el("g", { class: "node hub", "data-id": id }, gN);
    el("circle", { cx: x, cy: y, r: 6 }, g);
    const t = el("text", { x, y: y - 14, "text-anchor": "middle" }, g); t.textContent = HUBS[id].label;
    nodeEls[id] = g;
    g.addEventListener("mouseenter", () => focusNode(id));
    g.addEventListener("mouseleave", () => focusNode(null));
  }
  for (const n of NODES) {
    const [x, y] = P(n);
    const left = (tall ? n.t[2] : (x > 760 ? "l" : "r")) === "l";
    const g = el("a", { class: "node item", "data-id": n.id, href: n.to, "aria-label": n.title, style: `--c: var(--${n.cat})` }, gN);
    el("circle", { class: "halo", cx: x, cy: y, r: 22 }, g);
    el("circle", { cx: x, cy: y, r: tall ? 8 : 9, fill: `var(--${n.cat})` }, g);
    const t = el("text", { x: left ? x - 16 : x + 16, y: y + 7, "text-anchor": left ? "end" : "start" }, g);
    t.textContent = n.title;
    const w = 40 + n.title.length * (tall ? 9 : 12.5);
    el("rect", { x: left ? x + 20 - w : x - 20, y: y - 22, width: w, height: 44, fill: "transparent" }, g);
    nodeEls[n.id] = g;
    g.addEventListener("mouseenter", () => focusNode(n.id));
    g.addEventListener("mouseleave", () => focusNode(null));
    g.addEventListener("focus", () => focusNode(n.id));
    g.addEventListener("blur", () => focusNode(null));
  }
}

function focusNode(id) {
  if (!id) {
    svg.classList.remove("focus");
    for (const k in nodeEls) nodeEls[k].classList.remove("on");
    for (const e of edges) e.line.classList.remove("on");
    return;
  }
  const on = new Set([id]);
  for (const e of edges) if (e.a === id || e.b === id) { on.add(e.a); on.add(e.b); }
  svg.classList.add("focus");
  for (const k in nodeEls) nodeEls[k].classList.toggle("on", on.has(k));
  for (const e of edges) {
    const hit = e.a === id || e.b === id;
    e.line.classList.toggle("on", hit);
    if (hit) pulse(e, id);
  }
}

// A small dot travels along each highlighted line
function pulse(e, from) {
  if (reduce) return;
  const a = e.a === from, L = e.line;
  const x1 = +L.getAttribute(a ? "x1" : "x2"), y1 = +L.getAttribute(a ? "y1" : "y2");
  const x2 = +L.getAttribute(a ? "x2" : "x1"), y2 = +L.getAttribute(a ? "y2" : "y1");
  const c = el("circle", { class: "pulse", r: tall ? 3.5 : 4.5, cx: x1, cy: y1 }, svg._pulse);
  const t0 = performance.now(), dur = 600;
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur), s = k * k * (3 - 2 * k);
    c.setAttribute("cx", x1 + (x2 - x1) * s); c.setAttribute("cy", y1 + (y2 - y1) * s);
    if (k < 1) requestAnimationFrame(step); else c.remove();
  })(t0);
}

draw();
addEventListener("resize", () => { if (isTall() !== tall) draw(); });
