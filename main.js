"use strict";
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const num = (n) => String(n).padStart(2, "0");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $(".header"),
    menu = $("#menu");
  const sections = $$('nav a[href^="#"]').map((link) => ({ link, section: $(link.getAttribute("href")) }));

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

  const dialog = $("#case"),
    log = $("#log"),
    query = $("#filter");
  const wrap = (i) => (i + projects.length) % projects.length;
  let inDialog = -1;
  const disabledMotion = () => motion.matches || document.documentElement.classList.contains("still");
  const ids = ["smriva", "lunargrid", "robot", "udyam"];
  for (const [k, id] of ids.entries()) {
    const index = projects.findIndex((p) => p.id === id),
      p = projects[index];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card reveal " + id;
    card.innerHTML = `<span class="cover">${artwork(p)}
    <span class="work-no">[ ${num(k + 1)} ]</span><span class="open-orb" aria-hidden="true">View work</span></span>
    <span class="card-label"><b>${p.title}</b>${icon("up-right")}</span>
    <span class="card-sub">${p.summary}</span>`;
    card.addEventListener("click", () => showCase(index));
    const pane = card.querySelector(".cover");
    pane.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || disabledMotion()) return;
      const b = pane.getBoundingClientRect();
      const x = e.clientX - b.left - b.width / 2,
        y = e.clientY - b.top - b.height / 2;
      for (const [name, value] of Object.entries({ dx: x, dy: y, sx: x * -0.035, sy: y * -0.035 }))
        pane.style.setProperty("--" + name, value + "px");
    });
    pane.addEventListener("pointerleave", () => {
      pane.style.setProperty("--sx", "0px");
      pane.style.setProperty("--sy", "0px");
    });
    $("#featured").append(card);
  }
  let pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      let current = end
        ? sections.at(-1)
        : sections.filter((s) => s.section.getBoundingClientRect().top < innerHeight * 0.35).at(-1);
      if (!end && $("#skills").getBoundingClientRect().top < innerHeight * 0.35)
        current = sections.find((s) => s.section.id === "journey");
      header.classList.toggle("compact", window.scrollY > 22);
      for (const link of sections) {
        if (current === link) link.link.setAttribute("aria-current", "location");
        else link.link.removeAttribute("aria-current");
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if ("IntersectionObserver" in window && !motion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.remove("prep");
            observer.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px 10% 0px" },
    );
    for (const el of $$(".reveal"))
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("prep");
        observer.observe(el);
        el.addEventListener("focusin", () => el.classList.remove("prep"), { once: true });
      }
  }
  const external = (label, url) => {
    const a = document.createElement("a");
    a.textContent = label;
    a.insertAdjacentHTML("beforeend", icon("up-right"));
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  let posts = [],
    selectedPost = null;
  const allEntries = () => [...posts, ...projects];
  function showLog() {
    const entries = allEntries(),
      words = query.value.toLowerCase().trim().split(/\s+/);
    log.replaceChildren();
    let shown = 0;
    for (const [index, p] of entries.entries()) {
      const text = [p.title, p.summary, p.tags, p.kind, ...(p.stack || [])].join(" ").toLowerCase();
      if (!words.every((w) => text.includes(w))) continue;
      const custom = p.id.startsWith("log-");
      const item = document.createElement("article");
      item.className = "entry";
      const open = () => (custom ? showPost(p) : showCase(projects.indexOf(p)));
      const row = document.createElement("button");
      row.className = "row-main";
      row.type = "button";
      row.innerHTML = "<small></small><b></b><span></span>";
      row.querySelector("small").textContent = num(index + 1);
      row.querySelector("b").textContent = p.title;
      row.querySelector("span").textContent = p.summary || p.tags || new URL(p.live || p.github).hostname;
      row.addEventListener("click", open);
      const links = document.createElement("div");
      links.className = "row-links";
      const sources = custom
        ? [
            ["Live", p.live],
            ["GitHub", p.github],
          ]
        : p.links || [];
      for (const [name, href] of sources) {
        if (href)
          links.append(
            external(name.includes("GitHub") ? "GitHub" : name.includes("Play") ? "Play" : "Live", href),
          );
      }
      const details = document.createElement("button");
      details.type = "button";
      details.setAttribute("aria-label", "View " + p.title);
      details.innerHTML = icon("right");
      details.addEventListener("click", open);
      links.append(details);
      item.append(row, links);
      log.append(item);
      shown++;
    }
    $(".count").textContent = "(" + num(entries.length) + ")";
    $("#results").textContent = shown + " of " + entries.length + " projects";
    $(".empty").hidden = !!shown;
  }
  query.addEventListener("input", showLog);
  $(".reset").addEventListener("click", () => {
    query.value = "";
    showLog();
    query.focus();
  });
  function loadPosts(items) {
    posts = items;
    showLog();
    $(".latest")?.remove();
    if (posts.length) {
      const latest = document.createElement("button");
      latest.className = "latest";
      latest.type = "button";
      latest.innerHTML = "<small>Latest project</small><b></b>" + icon("up-right");
      latest.querySelector("b").textContent = posts[0].title;
      latest.addEventListener("click", () => showPost(posts[0]));
      $("#featured").before(latest);
    }
    if (location.hash.startsWith("#project-log-") && !dialog.open) readAddress();
  }
  function showPost(p, update = true) {
    selectedPost = p;
    inDialog = -1;
    if (update && location.protocol !== "file:")
      history.pushState({ project: true, returnTo: location.hash }, "", "#project-" + p.id);
    $(".share-case").textContent = "Copy link";
    $("#case-number").textContent = "Project index";
    const content = $("#case-body");
    content.innerHTML =
      '<h2 id="case-title"></h2><p class="case-deck"></p><div class="tags"></div><div class="case-actions"></div>';
    $("#case-title").textContent = p.title;
    $(".case-deck").textContent = p.summary || new URL(p.live || p.github).hostname;
    p.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((label) => {
        const node = document.createElement("span");
        node.textContent = label;
        $(".tags").append(node);
      });
    if (p.live) $(".case-actions").append(external("Visit project", p.live));
    if (p.github) $(".case-actions").append(external("GitHub", p.github));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $(".close").focus({ preventScroll: true });
  }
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
    selectedPost = null;
    inDialog = wrap(n);
    copyLink.textContent = "Copy link";
    const p = projects[inDialog];
    if (updateAddress && location.protocol !== "file:") {
      const route = { project: true, returnTo: history.state?.returnTo ?? location.hash };
      if (dialog.open) history.replaceState(route, "", projectHash(inDialog));
      else history.pushState(route, "", projectHash(inDialog));
    }
    $(".dialog-bar span").textContent = num(inDialog + 1) + " / " + num(projects.length) + "  ·  " + p.kind;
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

    dialog.scrollTop = 0;
    $(".close").focus({ preventScroll: true });
  }
  $(".close").addEventListener("click", () => dialog.close());
  // An application can link straight to a project. Back restores the reader's place.
  dialog.addEventListener("close", () => {
    if (dialog.open || (!selectedPost && projectAtHash() < 0)) return;
    if (history.state?.project) history.back();
    else if (location.protocol === "file:") location.hash = "work";
    else history.replaceState(null, "", "#work");
  });
  function readAddress() {
    const post = posts.find((p) => location.hash === "#project-" + p.id);
    if (post) {
      $("#archive").scrollIntoView({ behavior: "instant" });
      showPost(post, false);
      return;
    }
    const i = projectAtHash();
    if (i < 0) {
      if (dialog.open) dialog.close();
      return;
    }

    if (!history.state?.project) $("#work").scrollIntoView({ behavior: "instant" });
    showCase(i, false);
  }
  window.addEventListener("hashchange", readAddress);
  loadPosts(ProjectFeed.cached());
  if (!location.hash.startsWith("#project-log-")) readAddress();
  let checked = 0;
  async function refresh() {
    if (location.protocol === "file:" || document.hidden || Date.now() - checked < 60000) return;
    checked = Date.now();
    try {
      const items = await ProjectFeed.list();
      if (JSON.stringify(posts) !== JSON.stringify(items)) loadPosts(items);
    } catch {
      /* Offline visitors retain the last verified entries and the seven built-in projects. */
    }
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("storage", (e) => {
    if (e.key === ProjectFeed.key) loadPosts(ProjectFeed.cached());
  });
  setInterval(refresh, 125000);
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
