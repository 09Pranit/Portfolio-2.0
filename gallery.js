"use strict";
(() => {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { rooms, about } = Exhibition;
  const world = $("#world"),
    stage = $("#stage"),
    canvas = $("#architecture"),
    g = canvas.getContext("2d", { alpha: false }),
    folio = $("#folio"),
    zoom = $("#zoom");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const count = (i) => String(i).padStart(2, "0"),
    mod = (i, len) => ((i % len) + len) % len;
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const dims = new Map();
  let room = 0,
    pos = 0,
    goal = 0,
    listing = !g,
    drag = null,
    frame = 0,
    last = 0,
    selected,
    shown = 0,
    current = -1,
    w = 0,
    h = 0,
    scale = 1;
  const collection = () => rooms[room].items,
    after = () => rooms[(room + 1) % rooms.length],
    length = () => collection().length + 1;
  // Both directions start among the exhibits. After a full circuit the doorway comes into view.
  const indexAt = (index) => (Math.abs(index) === length() - 1 ? length() - 1 : mod(index, length() - 1));
  const itemAt = (index) => collection()[indexAt(index)];
  const posters = new Map();
  function art(p) {
    let paper = p.photos[0];
    if (paper.src) return paper.src;
    if (posters.has(p.id)) return posters.get(p.id);
    const c = make("canvas");
    c.width = c.height = 840;
    const ctx = c.getContext("2d");
    if (!ctx) return "assets/preview.jpg";
    const seed = Number(p.id.slice(4)) || 1;
    ctx.fillStyle = "hsl(" + ((seed * 59) % 360) + " 68% 79%)";
    ctx.fillRect(0, 0, 840, 840);
    ctx.strokeStyle = "#181817";
    ctx.lineWidth = 3;
    for (let i = 0; i < 55; i++) {
      ctx.beginPath();
      ctx.ellipse(420, 340, 263, 58 + (seed % 6) * 16, (i * Math.PI) / 55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.font = "600 68px Geist, sans-serif";
    ctx.fillStyle = "#191914";
    ctx.fillText(p.title, 43, 754, 754);
    const url = c.toDataURL("image/webp", 0.9);
    posters.set(p.id, url);
    return url;
  }
  function image(p) {
    const img = make("img");
    img.alt = "";
    img.draggable = false;
    img.src = art(p);
    img.decoding = "async";
    return img;
  }
  function card(i) {
    const item = itemAt(i),
      door = !item,
      work = item || after().items[0];
    const panel = make("button", "mount" + (door ? " door" : ""));
    panel.setAttribute("aria-label", door ? "Enter " + after().name : "View " + item.title);
    panel.tabIndex = -1;
    if (!door) panel.setAttribute("aria-haspopup", "dialog");
    const mirror = make("div", "mirror");
    mirror.setAttribute("aria-hidden", "true");
    panel.append(image(work));
    if (door) {
      const strong = make("strong", "", after().name);
      strong.append(make("span", "", "→"));
      panel.append(strong);
    } else {
      mirror.append(image(item));
      const plaque = make("span", "plaque");
      plaque.append(make("b", "", item.title), make("em", "", item.meta));
      panel.append(plaque);
      panel.style.cursor = "zoom-in";
    }
    panel.addEventListener("click", (e) => {
      if (e.detail && performance.now() < ignoreClick) return;
      if (door) changeRoom((room + 1) % rooms.length);
      else {
        go(Math.abs(i) >= length() ? indexAt(i) : i, true);
        openWork(item);
      }
    });
    world.append(mirror, panel);
    const entry = { panel, mirror, item, door };
    dims.set(i, entry);
    return entry;
  }
  function clearWall() {
    dims.clear();
    world.replaceChildren();
    current = -1;
  }
  function updateLabel() {
    let idx = indexAt(Math.round(pos));
    if (idx === current) return;
    current = idx;
    const item = collection()[idx];
    $("#name").textContent = item?.title || after().name;
    $("#place").textContent = item
      ? count(idx + 1) + " / " + count(collection().length)
      : "Enter room " + count(((room + 1) % rooms.length) + 1);
    $("#current").setAttribute("aria-label", item ? "Open " + item.title : "Enter " + after().name);
    $("#announcement").textContent =
      rooms[room].name + ". " + $("#name").textContent + ". " + $("#place").textContent;
  }
  function paint() {
    if (listing || !w || !h) return;
    const cam = Room.camera(w, h, pos),
      span = Math.ceil(w / (2 * cam.s * cam.spacing) + 0.55);
    g.setTransform(scale, 0, 0, scale, 0, 0);
    Room.draw(g, cam);
    world.style.setProperty("--eye", cam.y + "px");
    world.style.setProperty("--lens", cam.lens + "px");
    const active = new Set();
    for (let i = Math.floor(pos) - span; i <= Math.ceil(pos) + span; i++) {
      const p = cam.plane(i, 0.078),
        middle = cam.plane(i);
      if (p.z < 2 || Math.abs(middle.u - w / 2) > w / 2 + middle.k * 1.9) continue;
      const { panel, mirror, item, door } = dims.get(i) || card(i);
      active.add(i);
      const plane = door ? middle : p;
      const [width, height, mid] = Room.size(cam, door ? 1 : item.photos[0].ratio, door);
      const pw = width * cam.s,
        ph = height * cam.s;
      for (const node of [panel, mirror]) {
        if (door && node === mirror) continue;
        const style = node.style;
        style.width = pw + "px";
        style.height = ph + "px";
        style.marginLeft = -pw / 2 + "px";
        style.marginTop = -ph / 2 + "px";
        style.fontSize = cam.s * 0.105 + "px";
        style.transform = Room.pose(cam, plane, mid, node === mirror);
      }
    }
    for (const [i, row] of dims)
      if (!active.has(i)) {
        row.panel.remove();
        row.mirror.remove();
        dims.delete(i);
      }
    updateLabel();
  }
  function size() {
    if (listing) return;
    const r = stage.getBoundingClientRect();
    w = r.width;
    h = r.height;
    scale = Math.min(window.devicePixelRatio || 1, 1.65, 2200 / w);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    paint();
  }
  function tick(now) {
    frame = 0;
    if (listing || drag) return;
    const dt = last ? Math.min(55, now - last) : 17;
    last = now;
    pos += (goal - pos) * (1 - Math.exp(-dt / 116));
    if (Math.abs(goal - pos) < 0.001 || reduced.matches) pos = goal;
    paint();
    if (pos !== goal) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function go(index, instant = false) {
    if (Math.abs(Math.round(index)) >= length()) {
      changeRoom((room + 1) % rooms.length);
      return;
    }
    goal = Math.round(index);
    if (instant || reduced.matches) {
      pos = goal;
      paint();
      return;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function step(d) {
    go(goal + d);
  }
  function list() {
    $("#index-no").textContent = "Room " + count(room + 1) + " / 03";
    $("#room-title").textContent = rooms[room].name;
    $("#room-copy").textContent = rooms[room].intro;
    const index = $("#index");
    index.replaceChildren();
    collection().forEach((p, i) => {
      const b = make("button", "entry");
      b.setAttribute("aria-haspopup", "dialog");
      const thumb = image(p);
      thumb.loading = "lazy";
      b.append(
        make("span", "micro", count(i + 1)),
        thumb,
        make("strong", "", p.title),
        make("span", "", p.meta),
      );
      b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#right"/></svg>');
      b.addEventListener("click", () => {
        goal = pos = i;
        openWork(p);
      });
      index.append(b);
    });
  }
  function layout(reset = false) {
    document.body.classList.toggle("list", listing);
    $("#walk").hidden = listing;
    $("#catalogue").hidden = !listing;
    $("#mode span").textContent = listing ? "Gallery view" : "List view";
    $("#mode use").setAttribute("href", listing ? "#cube" : "#rows");
    $("#mode").hidden = !g;
    $$("#rooms a").forEach((a, i) => {
      if (i === room) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $("#through").setAttribute("aria-label", "Next room, " + after().name);
    if (listing) {
      list();
      if (reset) $("#catalogue").scrollTop = 0;
    } else size();
  }
  function address(p) {
    return "#" + rooms[room].id + (listing ? "/list" : "") + (p ? "/" + p.id : "");
  }
  function changeRoom(which, animate = true) {
    drag = null;
    goal = pos = 0;
    room = which;
    clearWall();
    layout(true);
    history.replaceState(null, "", address());
    if (animate && !reduced.matches && !listing)
      $("#stage").animate?.(
        [
          { opacity: 0.18, transform: "scale(.945)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 550, easing: "cubic-bezier(.17,.71,.25,1)" },
      );
  }
  $$("#rooms a").forEach((a, i) =>
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      changeRoom(i);
    }),
  );
  $("#mode").onclick = () => {
    listing = !listing;
    pos = goal;
    layout(true);
    history.replaceState(null, "", address());
  };
  $("#through").onclick = () => changeRoom((room + 1) % rooms.length);
  $("#prev").onclick = () => step(-1);
  $("#next").onclick = () => step(1);
  $("#current").onclick = () => {
    const p = itemAt(Math.round(pos));
    if (p) {
      go(Math.round(pos), true);
      openWork(p);
    } else changeRoom((room + 1) % rooms.length);
  };
  let wheelAt = -Infinity,
    wheelTotal = 0,
    locked = -Infinity,
    ignoreClick = 0;
  const busy = () => folio.open || zoom.open;
  window.addEventListener(
    "wheel",
    (e) => {
      if (listing || busy() || e.ctrlKey || drag) return;
      const n =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? h : 1);
      if (!n) return;
      e.preventDefault();
      const t = performance.now(),
        gap = t - wheelAt;
      wheelAt = t;
      if (gap > 170 || n * wheelTotal < 0) wheelTotal = 0;
      if (t - locked < 340 && gap < 155) return;
      if (gap < 60 && t - locked < 650 && Math.abs(n) < 18) return;
      wheelTotal += n;
      if (Math.abs(wheelTotal) >= 24) {
        step(Math.sign(wheelTotal));
        wheelTotal = 0;
        locked = t;
      }
    },
    { passive: false },
  );
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || drag || busy()) return;
    drag = {
      start: e.clientX,
      y: e.clientY,
      index: pos,
      id: e.pointerId,
      dist: 0,
      started: performance.now(),
      original: goal,
    };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const x = drag.start - e.clientX,
      y = drag.y - e.clientY,
      delta = Math.abs(y) > Math.abs(x) ? y : x;
    if (!drag.moved && Math.abs(delta) < 7) return;
    if (!drag.moved) {
      stage.setPointerCapture?.(e.pointerId);
      drag.moved = true;
      stage.classList.add("dragging");
    }
    drag.dist = delta;
    pos = Math.min(
      length() - 0.58,
      Math.max(0.58 - length(), drag.index + delta / Math.min(w * 0.73, h * 0.62)),
    );
    paint();
  });
  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    stage.classList.remove("dragging");
    if (!d.moved) {
      go(d.original);
      return;
    }
    ignoreClick = performance.now() + 250;
    let dest = Math.round(pos);
    if (Math.abs(d.dist) > 35 && dest === Math.round(d.index) && performance.now() - d.started < 640)
      dest += Math.sign(d.dist);
    go(dest);
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    window.addEventListener(type, endDrag);
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (zoom.open) {
      if (["+", "=", "-"].includes(e.key)) {
        e.preventDefault();
        setZoom(mag * (e.key === "-" ? 0.7 : 1.44));
      }
      return;
    }
    if (folio.open) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        selectPhoto(shown + (e.key === "ArrowLeft" ? -1 : 1));
      }
      return;
    }
    if (listing) return;
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowUp":
        step(-1);
        break;
      case "ArrowRight":
      case "ArrowDown":
        step(1);
        break;
      case "Home":
        go(0, true);
        break;
      case "End":
        go(collection().length - 1, true);
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  function setPhoto(target, src, alt) {
    const container = target.parentElement;
    container.classList.add("waiting");
    container.classList.remove("failed");
    target.onload = () => container.classList.remove("waiting", "failed");
    target.onerror = () => {
      container.classList.remove("waiting");
      container.classList.add("failed");
    };
    target.alt = alt;
    target.src = src;
    if (target.complete && target.naturalWidth) target.onload();
  }
  function selectPhoto(i) {
    shown = mod(i, selected.photos.length);
    const pic = selected.photos[shown];
    const target = $("#picture img");
    setPhoto(target, pic.src || art(selected), pic.alt);
    $$("#thumbnails button").forEach((b, k) => {
      if (k === shown) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }
  function openWork(p, push = true) {
    selected = p;
    if (push) history.pushState({ folio: true }, "", address(p));
    $("#folio-meta").textContent = p.meta;
    $("#folio-name").textContent = p.title;
    $("#deck").textContent = p.description;
    $("#notes").textContent = p.body;
    $("#credit").textContent = p.credit || "";
    const links = $("#links"),
      thumbs = $("#thumbnails");
    links.replaceChildren();
    thumbs.replaceChildren();
    for (const [label, href] of p.links) {
      const a = make("a", "", label + " ↗");
      a.href = href;
      if (href.startsWith("https:")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      links.append(a);
    }
    if (p.photos.length > 1)
      p.photos.forEach((pic, i) => {
        const b = make("button");
        b.setAttribute("aria-label", "Photo " + (i + 1) + ", " + pic.alt);
        const im = make("img");
        im.alt = "";
        im.src = pic.src;
        b.append(im);
        b.onclick = () => selectPhoto(i);
        thumbs.append(b);
      });
    selectPhoto(0);
    if (!folio.open) folio.showModal();
    $(".spread").scrollTop = 0;
    $("#close").focus({ preventScroll: true });
  }
  $("#about").onclick = () => openWork(about);
  $("#close").onclick = () => folio.close();
  folio.addEventListener("click", (e) => {
    if (e.target === folio) folio.close();
  });
  folio.addEventListener("close", () => {
    if (folio.open || !selected) return;
    selected = null;
    if (history.state?.folio) history.back();
    else history.replaceState(null, "", address());
  });
  let mag = 1,
    panX = 0,
    panY = 0;
  const fingers = new Map(),
    pane = $("#pane"),
    large = $("#pane img");
  function setZoom(value, x = panX, y = panY) {
    mag = Math.max(1, Math.min(12, value));
    const limitX = Math.max(0, (large.clientWidth * mag - pane.clientWidth) / 2),
      limitY = Math.max(0, (large.clientHeight * mag - pane.clientHeight) / 2);
    panX = Math.min(limitX, Math.max(-limitX, x));
    panY = Math.min(limitY, Math.max(-limitY, y));
    large.style.transform = "translate(" + panX + "px," + panY + "px) scale(" + mag + ")";
    $("#scale").textContent = Math.round(mag * 100) + "%";
    pane.style.cursor = mag === 1 ? "zoom-in" : "grab";
  }
  $("#picture").onclick = () => {
    const pic = $("#picture img");
    if (pic.parentElement.classList.contains("failed")) {
      selectPhoto(shown);
      return;
    }
    setPhoto(large, pic.src, pic.alt);
    zoom.showModal();
    setZoom(1, 0, 0);
    $("#fit").focus();
  };
  $("#fit").onclick = () => zoom.close();
  $("#in").onclick = () => setZoom(mag * 1.55);
  $("#out").onclick = () => setZoom(mag / 1.55);
  pane.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      setZoom(mag * Math.exp(-e.deltaY * 0.002));
    },
    { passive: false },
  );
  let panned = false;
  pane.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!fingers.size) panned = false;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    pane.setPointerCapture(e.pointerId);
  };
  pane.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const [a, b] = fingers.get(e.pointerId),
      x = e.clientX,
      y = e.clientY;
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const d = Math.hypot(other[0] - x, other[1] - y),
        before = Math.hypot(other[0] - a, other[1] - b);
      if (before > 0) setZoom((mag * d) / before);
      panned = true;
    } else if (Math.hypot(a - x, b - y) > 2 || panned) {
      setZoom(mag, panX + x - a, panY + y - b);
      panned = true;
    } else return;
    fingers.set(e.pointerId, [x, y]);
  };
  pane.onpointerup = (e) => {
    fingers.delete(e.pointerId);
    if (!panned && !fingers.size) setZoom(mag > 1 ? 1 : 2.25);
  };
  pane.onpointercancel = (e) => fingers.delete(e.pointerId);
  zoom.onclose = () => fingers.clear();
  function route() {
    const [id, ...path] = location.hash.slice(1).split("/");
    const idx = Math.max(
      0,
      rooms.findIndex((r) => r.id === id),
    );
    const changed = idx !== room;
    if (changed) {
      room = idx;
      pos = goal = 0;
      clearWall();
    }
    const newList = path[0] === "list" || !g;
    const reset = changed || newList !== listing;
    listing = newList;
    const key = path.at(-1),
      row = collection().findIndex((x) => x.id === key),
      p = key === "about" ? about : collection()[row];
    if (row >= 0) pos = goal = row;
    if (!p && folio.open) {
      selected = null;
      if (zoom.open) zoom.close();
      folio.close();
    }
    if (!listing || reset || !$("#index").children.length) layout(reset);
    if (p && selected?.id !== p.id) openWork(p, false);
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", () => {
    size();
    if (zoom.open) setZoom(mag);
  });
  let cache = ProjectFeed.cached();
  Exhibition.update(cache);
  function sync(rows) {
    if (JSON.stringify(cache) === JSON.stringify(rows)) return;
    cache = rows;
    const old = itemAt(goal);
    Exhibition.update(rows);
    if (room === 0) {
      const i = collection().findIndex((p) => p.id === old?.id);
      goal = pos = i < 0 ? 0 : i;
      clearWall();
      layout();
      route();
    }
  }
  async function refresh() {
    if (document.hidden) return;
    try {
      sync(await ProjectFeed.list());
    } catch {}
  }
  window.addEventListener("storage", (e) => {
    if (e.key === ProjectFeed.key) sync(ProjectFeed.cached());
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  route();
  refresh();
  setInterval(refresh, 125000);
})();
