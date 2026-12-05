// Shared behaviour for every page. Everything here is an enhancement: with scripting off the pages show all content.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Top bar: a hairline once the page scrolls; hides on the way down, returns on the way up.
  const bar = document.querySelector(".bar");
  if (bar) {
    let lastY = scrollY, ticking = false;
    const update = () => {
      const y = scrollY;
      bar.classList.toggle("is-scrolled", y > 8);
      if (!reduce) bar.classList.toggle("is-hidden", y > 240 && y > lastY && !bar.contains(document.activeElement));
      lastY = y; ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    bar.addEventListener("focusin", () => bar.classList.remove("is-hidden"));
    update();
  }

  // Heads rise word by word: split into words, each in a clipping box.
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.textContent = "";
    words.forEach((w, i) => {
      const outer = document.createElement("span");
      outer.className = "w"; outer.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.textContent = w; inner.style.setProperty("--i", i);
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  // Reading progress: a thin coral line at the very top fills as the page scrolls.
  const prog = document.querySelector(".progress span");
  if (prog) {
    let ticking = false;
    const fill = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(fill); } }, { passive: true });
    addEventListener("resize", fill);
    fill();
  }

  // Reveals: blocks and split heads rise, rules draw left to right, pictures uncover. Each runs once, when it enters the screen.
  const targets = $$("[data-reveal], [data-split], .rule-draw, [data-clip]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    targets.forEach((el) => io.observe(el));
  }

  // The statement lights up word by word as it scrolls through the screen.
  $$("[data-scrub]").forEach((el) => {
    if (reduce) return;
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.textContent = "";
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.className = "sw"; s.textContent = w; s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      return s;
    });
    let ticking = false;
    const paint = () => {
      const r = el.getBoundingClientRect();
      const start = innerHeight * 0.9, end = innerHeight * 0.35;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.5)));
      const lit = p * spans.length;
      spans.forEach((s, i) => { s.style.opacity = String(Math.min(1, Math.max(0.28, lit - i + 0.28))); });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint);
    paint();
  });

  // Tabs on the home page: Work and research, Clubs, Education.
  $$("[data-tabs]").forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    const ink = root.querySelector(".tab-ink");
    const place = (tab) => {
      if (!ink) return;
      const list = tab.parentElement.getBoundingClientRect(), r = tab.getBoundingClientRect();
      ink.style.width = `${r.width}px`;
      ink.style.transform = `translateX(${r.left - list.left - 1}px)`;
    };
    const select = (tab, focus) => {
      tabs.forEach((t, i) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
        panels[i].classList.toggle("is-in", on);
      });
      place(tab);
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
        if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
        if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
    addEventListener("resize", () => place(tabs.find((t) => t.getAttribute("aria-selected") === "true")));
    if (document.fonts) document.fonts.ready.then(() => place(tabs.find((t) => t.getAttribute("aria-selected") === "true")));
    select(tabs[0]);
  });

  // Work index: pointing at a row shows that project in the preview beside the list.
  const preview = document.querySelector(".preview");
  if (preview) {
    const layers = new Map();
    const box = preview.querySelector(".pv-box") || preview;
    const cap = preview.querySelector(".pv-cap");
    const first = preview.querySelector("img.on");
    if (first) {
      const row = document.querySelector(`.index a[data-img="${first.getAttribute("src")}"]`);
      if (row) layers.set(row, first);
    }
    const layerFor = (a) => {
      if (layers.has(a)) return layers.get(a);
      const el = new Image();
      el.src = a.dataset.img; el.alt = "";
      box.appendChild(el);
      layers.set(a, el);
      return el;
    };
    // Rows without a picture (research, Lookout, EEG, Notes Search) empty the preview rather than show a stand-in.
    const show = (a) => {
      if (!a.dataset.img) { preview.classList.add("is-empty"); return; }
      const el = layerFor(a);
      preview.classList.remove("is-empty");
      if (cap) cap.textContent = a.querySelector(".t").textContent;
      // The frame takes the picture's own shape, so no screenshot is cropped.
      if (el.naturalWidth) box.style.setProperty("--ar", `${el.naturalWidth} / ${el.naturalHeight}`);
      else el.addEventListener("load", () => { if (el.classList.contains("on")) box.style.setProperty("--ar", `${el.naturalWidth} / ${el.naturalHeight}`); }, { once: true });
      layers.forEach((l) => l.classList.toggle("on", l === el));
      requestAnimationFrame(() => el.classList.add("on"));
    };
    $$(".index a").forEach((a) => {
      a.addEventListener("pointerenter", () => show(a));
      a.addEventListener("focus", () => show(a));
    });
  }

  // Photo rail: previous and next buttons, disabled at either end.
  const rail = document.getElementById("rail");
  if (rail) {
    const btns = $$("[data-rail]");
    const sync = () => {
      btns[0].disabled = rail.scrollLeft < 4;
      btns[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
    };
    btns.forEach((b) => b.addEventListener("click", () => {
      rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    }));
    const thumb = document.querySelector(".rail-thumb");
    const track = () => { if (thumb) thumb.style.transform = `scaleX(${Math.min(1, (rail.scrollLeft + rail.clientWidth) / rail.scrollWidth)})`; };
    rail.addEventListener("scroll", () => { sync(); track(); }, { passive: true });
    // Drag with a mouse to scroll sideways; touch and trackpads scroll natively.
    let drag = null;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
    });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; rail.classList.add("dragging"); }
      if (drag.moved) rail.scrollLeft = drag.left - dx;
    });
    addEventListener("pointerup", () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      if (moved) requestAnimationFrame(() => rail.classList.remove("dragging"));
    });
    rail.addEventListener("click", (e) => { if (rail.classList.contains("dragging")) e.preventDefault(); }, true);
    rail.addEventListener("dragstart", (e) => e.preventDefault());
    track();
    addEventListener("resize", sync);
    sync();
  }

  // Projects page: the contents list marks the last project whose top has passed 40% of the screen.
  const toc = document.querySelector(".toc");
  if (toc) {
    const links = $$("a", toc);
    const sections = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
    let ticking = false;
    const mark = () => {
      const line = innerHeight * 0.4;
      let current = sections[0];
      for (const sec of sections) if (sec.getBoundingClientRect().top <= line) current = sec;
      links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + current.id)));
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    addEventListener("resize", mark);
    mark();
  }
})();
