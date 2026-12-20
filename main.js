"use strict";
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const num = (n) => String(n).padStart(2, "0");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $(".header"),
    menu = $("#menu"),
    hero = $(".hero");
  const sections = $$("nav a").map((link) => ({ link, section: $(link.getAttribute("href")) }));

  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    header.classList.toggle("expanded", open);
    if (open) sections[0].link.focus({ preventScroll: true });
  }
  menu.addEventListener("click", () => toggleMenu(!header.classList.contains("expanded")));
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && header.classList.contains("expanded")) toggleMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!header.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("expanded")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  matchMedia("(min-width:761px)").addEventListener("change", () => toggleMenu(false));

  const india = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  function clock() {
    $("[data-time]").textContent = india.format(new Date());
  }
  clock();
  setInterval(clock, 15000);
  $("#year").textContent = new Date().getFullYear();

  // Scroll uses the native browser model. Only the artwork follows the pointer.
  const portrait = $(".portrait-move");
  let pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const y = window.scrollY;
      const atEnd = Math.ceil(y + innerHeight) >= document.documentElement.scrollHeight - 3;
      const current = atEnd
        ? sections.at(-1)
        : sections.filter(({ section }) => section.getBoundingClientRect().top < innerHeight * 0.36).at(-1);
      header.classList.toggle("compact", y > 24);
      sections.forEach((item) => {
        if (current === item) item.link.setAttribute("aria-current", "location");
        else item.link.removeAttribute("aria-current");
      });
      portrait.style.setProperty(
        "--zoom",
        motion.matches ? 1 : 1 + Math.min(0.07, Math.max(0, (y / innerHeight) * 0.095)),
      );
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  let tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    frame;
  function follow() {
    x += (tx - x) * 0.11;
    y += (ty - y) * 0.11;
    portrait.style.setProperty("--dx", x.toFixed(2) + "px");
    portrait.style.setProperty("--dy", y.toFixed(2) + "px");
    portrait.style.setProperty("--twist", (x * 2.4).toFixed(1) + "deg");
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(follow) : null;
  }
  function aim(left = 0, top = 0) {
    tx = left;
    ty = top;
    if (!frame) frame = requestAnimationFrame(follow);
  }
  hero.addEventListener("pointermove", (e) => {
    if (!motion.matches && e.pointerType === "mouse" && innerWidth > 760) {
      aim((e.clientX / innerWidth - 0.5) * 16, (e.clientY / innerHeight) * 4);
    }
  });
  hero.addEventListener("pointerleave", () => aim());
  motion.addEventListener("change", () => {
    aim();
    onScroll();
  });
  if ("IntersectionObserver" in window && !motion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.remove("prep");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px 6% 0px" },
    );
    $$(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("prep");
        observer.observe(el);
        el.addEventListener("focusin", () => el.classList.remove("prep"), { once: true });
      }
    });
  }

  // Every layout uses this single set of case studies.
  const stage = $("#stage"),
    gallery = $("#gallery"),
    index = $("#index"),
    dialog = $("#case");
  const length = projects.length;
  const wrap = (n) => ((n % length) + length) % length;
  let active = 0,
    inDialog = 0,
    drag = null,
    suppressClick = false,
    rail = null;
  const slides = projects.map((p, i) => {
    const button = document.createElement("button");
    button.className = "slide " + p.id;
    button.innerHTML = artwork(p);
    button.addEventListener("click", () => {
      if (!suppressClick) i === active ? showCase(i) : select(i);
    });
    stage.append(button);
    const row = document.createElement("button");
    row.className = "index-line";
    row.innerHTML = `<span class="idx-num">${num(i + 1)}</span><span class="idx-title">${p.title}</span><span class="idx-summary">${p.summary}</span>${icon("up-right")}`;
    row.addEventListener("click", () => showCase(i));
    index.append(row);
    return button;
  });
  function select(n) {
    const keepFocus = stage.contains(document.activeElement);
    active = wrap(n);
    slides.forEach((button, i) => {
      const raw = wrap(i - active);
      const pos = raw > length / 2 ? raw - length : raw;
      button.style.setProperty("--pos", pos);
      button.toggleAttribute("data-active", pos === 0);
      button.toggleAttribute("data-near", Math.abs(pos) === 1);
      button.tabIndex = pos === 0 ? 0 : -1;
      button.setAttribute("aria-hidden", String(Math.abs(pos) > 1));
      button.setAttribute("aria-label", (pos === 0 ? "View " : "Show ") + projects[i].title);
    });
    if (keepFocus) slides[active].focus({ preventScroll: true });
    $(".counter").textContent = num(active + 1) + " / " + num(length);
    $(".current h3").textContent = projects[active].title;
    $(".current p").textContent = projects[active].summary;
    rail?.go(active);
  }
  if (typeof setupRailway === "function" && typeof ExpressScene !== "undefined") {
    rail = setupRailway({
      projects,
      motion,
      select,
      current: () => active,
      open: () => showCase(active),
    });
  }
  select(0);
  $(".previous").addEventListener("click", () => select(active - 1));
  $(".next").addEventListener("click", () => select(active + 1));
  $(".detail").addEventListener("click", () => showCase(active));
  document.addEventListener("keydown", (e) => {
    if (gallery.hidden || dialog.open || e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey) return;
    if (!gallery.contains(e.target)) {
      if (e.target !== document.body && e.target !== $("#work") && e.target !== document) return;
      const box = gallery.getBoundingClientRect();
      if (box.top > innerHeight * 0.52 || box.bottom < innerHeight * 0.48) return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      select(active + (e.key === "ArrowRight" ? 1 : -1));
      if (e.target.closest?.(".stops")) $(".stops button[aria-current]").focus({ preventScroll: true });
    }
  });
  stage.addEventListener("pointerdown", (e) => {
    if (e.isPrimary && e.button === 0) {
      suppressClick = false;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      const slide = e.target.closest("button");
      if (slide) slide.setPointerCapture(e.pointerId);
    }
  });
  stage.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true;
      select(active + (dx > 0 ? -1 : 1));
      setTimeout(() => (suppressClick = false), 250);
    }
  });
  stage.addEventListener("pointercancel", () => (drag = null));
  function switchView(view) {
    if (view === "train" && !rail) view = "gallery";
    gallery.hidden = view === "index";
    index.hidden = view !== "index";
    stage.hidden = view !== "gallery";
    $(".train-view").hidden = view !== "train";
    $("#work").dataset.layout = view;
    $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    rail?.display(view === "train");
  }
  $$("[data-view]").forEach((btn) => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  $(".jump-index").addEventListener("click", () => switchView("index"));
  $(".express-ticket").addEventListener("click", () => {
    switchView("train");
    select(0);
    rail?.depart();
  });
  switchView(rail ? "train" : "gallery");
  $$(".case-link").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showCase(projects.findIndex((p) => p.id === link.dataset.project));
    }),
  );

  const outbound = 'target="_blank" rel="noopener noreferrer"';
  const projectHash = (i) => "#project-" + projects[i].id;
  const projectAtHash = () => projects.findIndex((_, i) => projectHash(i) === location.hash);
  const copyLink = $(".share-case");
  copyLink.hidden = location.protocol === "file:" || !navigator.clipboard?.writeText;
  let resetLink;
  copyLink.addEventListener("click", async () => {
    const n = inDialog;
    try {
      await navigator.clipboard.writeText(location.href);
      if (inDialog === n) copyLink.textContent = "Copied!";
    } catch {
      copyLink.textContent = "Copy from address bar";
    }
    clearTimeout(resetLink);
    resetLink = setTimeout(() => (copyLink.textContent = "Copy link"), 2400);
  });
  function showCase(n, updateAddress = true) {
    inDialog = wrap(n);
    copyLink.textContent = "Copy link";
    const p = projects[inDialog];
    if (updateAddress && location.protocol !== "file:") {
      const route = { project: true, returnTo: history.state?.returnTo ?? location.hash };
      if (dialog.open) history.replaceState(route, "", projectHash(inDialog));
      else history.pushState(route, "", projectHash(inDialog));
    }
    $(".dialog-bar span").textContent = num(inDialog + 1) + " / " + num(length) + "  ·  " + p.kind;
    $("#case-body").innerHTML = `
      <h2 id="case-title">${p.title}<span>.</span></h2>
      <p class="case-deck">${p.deck}</p>
      <div class="tags">${p.stack.map((tag) => "<span>" + tag + "</span>").join("")}</div>
      ${p.links ? '<div class="case-actions">' + p.links.map(([title, href]) => `<a class="pill" href="${href}" ${outbound}>${title} ${icon("up-right")}</a>`).join("") + "</div>" : ""}
      <div class="case-visual ${p.id}" role="img" aria-label="${p.alt}">${artwork(p)}</div>
      ${p.demo === "lunar" ? '<p class="credit">Tycho crater · LROC WAC · <a href="https://science.nasa.gov/image-detail/amf-cc06843a-5b68-4cb4-9119-c62e383b54fa/" ' + outbound + ">NASA / GSFC / Arizona State University</a></p>" : ""}
      <div class="case-copy"><h3>${p.heading}</h3>${p.notes.map((t) => "<p>" + t + "</p>").join("")}</div>
      ${p.demo ? '<div class="demo"></div>' : ""}
      ${(p.images || []).map(([title, src]) => `<a class="image-link" href="assets/${src}.webp" ${outbound}>${title} ↗</a>`).join("")}
      <button class="case-next">Next · ${projects[wrap(inDialog + 1)].title} ${icon("right")}</button>`;
    if (p.demo) buildDemo(p.demo);
    $(".case-next").addEventListener("click", () => showCase(inDialog + 1));
    if (!dialog.open) dialog.showModal();
    rail?.suspend(true);
    dialog.scrollTop = 0;
    $(".close").focus({ preventScroll: true });
  }
  $(".close").addEventListener("click", () => dialog.close());
  // An application can link straight to a project. Back restores the reader's place.
  dialog.addEventListener("close", () => {
    rail?.suspend(false);
    if (projectAtHash() < 0 || dialog.open) return;
    if (history.state?.project) history.back();
    else if (location.protocol === "file:") location.hash = "work";
    else history.replaceState(null, "", "#work");
  });
  function readAddress() {
    const i = projectAtHash();
    if (i < 0) {
      if (dialog.open) dialog.close();
      return;
    }
    select(i);
    if (!history.state?.project) $("#work").scrollIntoView({ behavior: "instant" });
    showCase(i, false);
  }
  window.addEventListener("hashchange", readAddress);
  readAddress();
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  });

  function buildDemo(type) {
    const config = {
      lunar: [
        "Align the crater",
        -12,
        12,
        6,
        "Move the slider until the two images overlap. This is a visual illustration of horizontal alignment.",
      ],
      motor: [
        "Motor output",
        0,
        150,
        100,
        "Change the speed and turn direction to compare the two motor outputs.",
      ],
      order: [
        "Group quantity",
        1,
        120,
        40,
        "Example price of ₹100 per item. The group discount changes at 20, 50 and 100 units.",
      ],
    };
    const [title, min, max, start, desc] = config[type];
    $(".demo").innerHTML = `<label for="sample">${title}<output for="sample" id="reading"></output></label>
      ${type === "lunar" ? '<div class="moon-test"></div>' : ""}
      ${type === "motor" ? '<div class="wheels" aria-hidden="true"><span></span><span></span></div><div class="view-switch"><button data-turn="left">Left</button><button data-turn="straight">Straight</button><button data-turn="right">Right</button></div>' : ""}
      <input id="sample" type="range" min="${min}" max="${max}" value="${start}" aria-describedby="demo-help"><p id="demo-help">${desc}</p>`;
    let turn = "straight";
    const update = () => {
      const v = Number($("#sample").value);
      const out = $("#reading");
      if (type === "lunar") {
        $(".moon-test").style.setProperty("--offset", v + "%");
        out.textContent = v === 0 ? "Aligned" : v + "% offset";
      } else if (type === "order") {
        const discount = v >= 100 ? 25 : v >= 50 ? 18 : v >= 20 ? 10 : 0;
        out.textContent = v + " units · ₹" + (100 - discount) + " each";
      } else {
        const speeds = [turn === "left" ? Math.floor(v / 2) : v, turn === "right" ? Math.floor(v / 2) : v];
        $$(".wheels span").forEach((wheel, i) => {
          wheel.style.setProperty("--speed", 25 / Math.max(1, speeds[i]) + "s");
          wheel.style.animationPlayState = speeds[i] ? "running" : "paused";
        });
        $$("[data-turn]").forEach((btn) =>
          btn.setAttribute("aria-pressed", String(btn.dataset.turn === turn)),
        );
        out.textContent = "L " + speeds[0] + " / R " + speeds[1];
      }
    };
    $$("[data-turn]").forEach((btn) =>
      btn.addEventListener("click", () => {
        turn = btn.dataset.turn;
        update();
      }),
    );
    $("#sample").addEventListener("input", update);
    update();
  }

  let clearFeedback;
  $(".copy").addEventListener("click", async () => {
    const email = $(".email a");
    try {
      await navigator.clipboard.writeText(email.textContent);
      $("#feedback").textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $("#feedback").textContent = "Email selected. Use your device’s copy command.";
    }
    clearTimeout(clearFeedback);
    clearFeedback = setTimeout(() => ($("#feedback").textContent = ""), 3500);
  });
})();
