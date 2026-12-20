"use strict";

// Render directly from the same map as the journey. No photos or network requests
// are needed, so saving the postcard works from a local file too.
function makePostcard(create, project, index) {
  const card = create(1600, 1000);
  card.width = 1600;
  card.height = 1000;
  const c = card.getContext("2d");
  const dark = "#141619",
    paper = "#fffaf0",
    blue = "#214df9";
  c.fillStyle = paper;
  c.fillRect(0, 0, 1600, 1000);
  function label(str, x, y, size, weight, color, max, align = "left", mono = false) {
    c.fillStyle = color;
    c.font = weight + " " + size + "px " + (mono ? "Mono,monospace" : "Geist,Arial,sans-serif");
    c.textAlign = align;
    c.fillText(str, x, y, max);
  }
  const train = create(740, 232);
  ExpressScene.create(train, create).render(index, 1.21);
  c.imageSmoothingEnabled = false;
  c.drawImage(train, 60, 148, 1480, 464);
  c.fillStyle = blue;
  c.save();
  c.translate(87, 83);
  for (let i = 0; i < 4; i++) {
    c.fillRect(-5, -30, 10, 60);
    c.rotate(Math.PI / 4);
  }
  c.restore();
  label("Signal Express", 136, 100, 46, 700, dark, 470);
  label(
    ExpressScene.places[index].toUpperCase() + "   /   STOP 0" + (index + 1) + " OF 07",
    1537,
    96,
    28,
    500,
    blue,
    830,
    "right",
    true,
  );
  label(project.title, 56, 746, 108, 700, dark, 1470);
  label(project.summary, 60, 815, 40, 400, dark, 1470);
  c.strokeStyle = "#a1a5af";
  c.setLineDash([12, 10]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(60, 875);
  c.lineTo(1540, 875);
  c.stroke();
  label("Pranit Kumar", 60, 950, 39, 700, dark, 430);
  label("github.com/09Pranit", 1540, 949, 32, 500, blue, 715, "right", true);
  return card;
}

function setupRailway({ projects, motion, select, current, open }) {
  const $ = (s) => document.querySelector(s);
  const windowBtn = $("#rail-window"),
    canvas = $("#rail-art"),
    mini = $("#mini-train");
  const create = (w, h) => {
    const node = document.createElement("canvas");
    node.width = w;
    node.height = h;
    return node;
  };
  if (!canvas.getContext?.("2d") || !mini.getContext?.("2d")) {
    $(".express-ticket").hidden = true;
    return null;
  }
  $('[data-view="train"]').hidden = false;
  const ticket = ExpressScene.create(mini, create, true);
  const trainCount = projects.length;
  let track,
    shown = false,
    visible = false,
    ticketVisible = true,
    suspended = false;
  let paused = motion.matches,
    stamp = 0,
    frame = 0,
    lastPaint = -100,
    elapsed = 0;
  let position = 0,
    origin = 0,
    destination = 0,
    duration = 0,
    started = 0;
  let ticketEnd = 4.8,
    hovering = false,
    arrived = false;
  const sound = $(".sound"),
    pause = $(".pause");
  const tour = $(".tour"),
    tourLabel = $(".tour span");
  let touring = false,
    advances = 0,
    dwellStart = 0,
    autoStep = false;
  const dwell = 3800;
  function setTour(state) {
    touring = state;
    advances = 0;
    dwellStart = performance.now();
    tour.classList.toggle("running", state);
    tourLabel.textContent = state ? "Stop tour" : "Start tour";
    tour.style.setProperty("--progress", 0);
  }
  function stopTour() {
    if (touring) setTour(false);
  }
  function progress(now) {
    if (duration) dwellStart = now;
    const fraction = Math.min(1, Math.max(0, (now - dwellStart) / dwell));
    tour.style.setProperty("--progress", fraction);
    if (fraction < 1) return;
    advances++;
    autoStep = true;
    select(current() + 1);
    autoStep = false;
    dwellStart = now;
    if (advances === trainCount - 1) stopTour();
  }
  tour.addEventListener("click", () => {
    if (touring) {
      stopTour();
      return;
    }
    if (paused) setPaused(false);
    depart();
  });
  let audio = null,
    soundEnabled = false;
  function flag(node, enabled, title) {
    node.classList.toggle("on", enabled);
    node.title = title;
    node.setAttribute("aria-label", title);
  }
  // Opt-in, short whistle and arrival bell synthesized in the user's browser.
  function note(hz, delay, span, level = 0.045, slide = 0) {
    if (!audio || !soundEnabled || audio.state === "closed") return;
    const osc = audio.createOscillator(),
      amp = audio.createGain(),
      start = audio.currentTime + delay;
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.linearRampToValueAtTime(hz + slide, start + span * 0.67);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(level, start + 0.035);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + span);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(start);
    osc.stop(start + span + 0.01);
  }
  function whistle() {
    note(524, 0, 0.36, 0.05, 34);
    note(784, 0, 0.33, 0.026, 48);
    note(553, 0.22, 0.56, 0.045, -22);
    note(830, 0.22, 0.52, 0.024, -33);
  }
  if (!window.AudioContext && !window.webkitAudioContext) sound.hidden = true;
  sound.addEventListener("click", () => {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        audio.resume();
        whistle();
      } else audio.suspend();
      flag(sound, soundEnabled, soundEnabled ? "Mute train sounds" : "Enable train sounds");
    } catch {
      sound.hidden = true;
    }
  });
  const stops = projects.map((project, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = project.title;
    btn.setAttribute("aria-label", "Stop " + (i + 1) + ", " + project.title);
    btn.innerHTML = "<span>0" + (i + 1) + "</span>";
    btn.addEventListener("click", () => select(i));
    $(".stops").append(btn);
    return btn;
  });

  function resize() {
    if (!shown) return;
    const box = windowBtn.getBoundingClientRect();
    const w = box.height ? Math.max(350, Math.min(1240, Math.round((box.width * 232) / box.height))) : 780;
    if (!track || canvas.width !== w) {
      canvas.width = w;
      track = ExpressScene.create(canvas, create);
      track.render(position, elapsed);
    }
  }
  function moveToEnd() {
    position = destination;
    duration = 0;
    if (shown) track?.render(position, elapsed);
  }
  function schedule() {
    if (
      !frame &&
      !paused &&
      !suspended &&
      !document.hidden &&
      ((shown && visible) || (ticketVisible && (elapsed < ticketEnd || hovering)))
    ) {
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(now) {
    frame = 0;
    if (paused || suspended || document.hidden) return;
    const dt = stamp ? Math.min(0.08, (now - stamp) / 1000) : 0;
    stamp = now;
    elapsed += dt;
    const travel = duration > 0;
    const route = shown && visible;
    if (now - lastPaint >= (travel ? 14 : 40)) {
      lastPaint = now;
      if (route && touring) progress(now);
      if (travel) {
        const p = Math.min(1, (now - started) / duration);
        const eased = p * p * (3 - 2 * p);
        position = origin + (destination - origin) * eased;
        if (p === 1) {
          duration = 0;
          if (route && arrived) {
            note(783.99, 0, 0.32, 0.03);
            note(1046.5, 0.13, 0.52, 0.033);
          }
          arrived = false;
        }
      }
      if (ticketVisible && (elapsed < ticketEnd || hovering)) ticket.render(0, elapsed);
      if (route) track?.render(position, elapsed, !!duration);
    }
    schedule();
  }
  function setPaused(state) {
    paused = state;
    flag(pause, !paused, paused ? "Play animation" : "Pause animation");
    if (paused) {
      stopTour();
      moveToEnd();
      ticket.render(0, elapsed);
    } else {
      stamp = 0;
      schedule();
    }
  }
  pause.addEventListener("click", () => setPaused(!paused));
  motion.addEventListener("change", () => setPaused(motion.matches));
  const link = $(".express-ticket");
  link.addEventListener("pointerenter", () => {
    hovering = true;
    schedule();
  });
  link.addEventListener("pointerleave", () => (hovering = false));
  link.addEventListener("focus", () => {
    ticketEnd = elapsed + 2;
    schedule();
  });
  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === windowBtn) {
          visible = entry.isIntersecting;
          if (visible) {
            resize();
            track?.render(position, elapsed);
          } else stopTour();
        } else ticketVisible = entry.isIntersecting;
      }
      schedule();
    });
    watch.observe(windowBtn);
    watch.observe(mini);
  } else visible = true;
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(windowBtn);
  else window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTour();
    else schedule();
  });
  ticket.render(0, 1.25);
  setPaused(paused);

  function go(i) {
    if (!autoStep) stopTour();
    stops.forEach((btn, j) => {
      if (j === i) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });
    windowBtn.setAttribute("aria-label", "Open " + projects[i].title + " at " + ExpressScene.places[i]);
    if (Math.round(destination - i) % trainCount === 0) return;
    const next = i + Math.round((position - i) / trainCount) * trainCount;
    origin = position;
    destination = next;
    if (paused || !shown || !visible || suspended) {
      moveToEnd();
      return;
    }
    duration = 830 + Math.abs(destination - origin) * 305;
    started = performance.now();
    arrived = true;
    whistle();
    schedule();
  }
  function display(active) {
    shown = active;
    if (!active) {
      stopTour();
      moveToEnd();
      return;
    }
    resize();
    track.render(position, elapsed);
    schedule();
  }
  function depart() {
    if (!shown || paused) return;
    setTour(true);
    origin = position = destination - 0.53;
    duration = 1460;
    arrived = true;
    started = performance.now();
    track.render(position, elapsed, true);
    whistle();
    schedule();
  }
  let drag = null,
    ignoreClick = false;
  windowBtn.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    ignoreClick = false;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    windowBtn.setPointerCapture(e.pointerId);
  });
  windowBtn.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    drag = null;
    if (Math.abs(x) > 32 && Math.abs(x) > Math.abs(y)) {
      ignoreClick = true;
      select(current() + (x > 0 ? -1 : 1));
      setTimeout(() => (ignoreClick = false), 300);
    }
  });
  windowBtn.addEventListener("pointercancel", () => (drag = null));
  windowBtn.addEventListener("click", (e) => {
    if (!ignoreClick || e.detail === 0) open();
  });
  $(".postcard").addEventListener("click", () => {
    stopTour();
    const n = current();
    const card = makePostcard(create, projects[n], n);
    card.toBlob((blob) => {
      if (!blob) {
        $("#ride-status").textContent = "Couldn’t save this postcard.";
        return;
      }
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = "Pranit-Kumar-" + projects[n].id + ".png";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      $("#ride-status").textContent = projects[n].title + " postcard prepared.";
      setTimeout(() => URL.revokeObjectURL(href), 30000);
    }, "image/png");
  });
  return {
    go,
    display,
    depart,
    suspend(state) {
      suspended = state;
      if (state) {
        stopTour();
        moveToEnd();
      } else {
        stamp = 0;
        schedule();
      }
    },
  };
}
if (typeof module !== "undefined") module.exports = { makePostcard };
