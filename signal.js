"use strict";
// A portrait as a luminance field. The source photograph always remains in the document.
(() => {
  const $ = (s) => document.querySelector(s),
    print = $(".print"),
    face = $(".face"),
    frame = $(".print-subject");
  const front = $(".front"),
    rear = $(".rear"),
    dots = $(".imprint"),
    mode = $(".toggle-signal"),
    motion = $(".motion-control");
  if (!front?.getContext?.("2d")) {
    $(".art-switch").hidden = true;
    return;
  }
  const prefers = matchMedia("(prefers-reduced-motion: reduce)");
  let still = prefers.matches,
    signal = false,
    visible = true,
    request = 0,
    last = 0,
    time = 0,
    points,
    cycle = 0;
  let x = 0,
    y = 0,
    toX = 0,
    toY = 0,
    active = false;
  const aspect = 153 / 88;
  function size() {
    const w = print.getBoundingClientRect().width;
    const px = Math.min(2050, Math.round(w * Math.min(2, devicePixelRatio || 1) * 1.53));
    if (!px || front.width === px) return;
    for (const el of [front, rear]) {
      el.width = px;
      el.height = Math.round(px / aspect);
    }
    render();
  }
  function readImage() {
    if (!face.naturalWidth) return;
    const temp = document.createElement("canvas");
    temp.width = temp.height = 202;
    const c = temp.getContext("2d", { willReadFrequently: true });
    c.drawImage(face, 0, 0, 202, 202);
    try {
      const pix = c.getImageData(0, 0, 202, 202).data;
      points = [];
      for (let j = 0; j < 202; j++) {
        for (let i = 0; i < 202; i++) {
          const k = (j * 202 + i) * 4;
          if (pix[k + 3] < 60) continue;
          const value = Math.min(1, pix[k] / 245);
          points.push(i * 5 + 2.5, j * 5 + 2.5, Math.pow(1 - value, 0.68), pix[k + 3] / 255);
        }
      }
    } catch {
      // File URLs sometimes forbid sampling. A monochrome print is the fallback.
      dots.classList.add("fallback");
    }
    dots.width = dots.height = 1010;
    render();
  }
  function field() {
    const c = dots.getContext("2d");
    c.clearRect(0, 0, 1010, 1010);
    if (!points) {
      c.filter = "grayscale(1) contrast(1.9)";
      c.drawImage(face, 0, 0, 1010, 1010);
      return;
    }
    const scan = 790 + Math.sin(time * 0.93) * 142;
    const cursorX = 505 + x * 510,
      cursorY = 505 + y * 505;
    let previous;
    for (let k = 0; k < points.length; k += 4) {
      let u = points[k],
        v = points[k + 1],
        strength = points[k + 2];
      const d = active && !still ? Math.hypot(u - cursorX, v - cursorY) : 200,
        ripple = Math.max(0, 1 - d / 200) ** 2;
      const band = scan + 50 * Math.sin(u * 0.008 + time * 1.3);
      const amp = Math.max(0, 1 - Math.abs(v - band) / 60);
      const color = amp > 0.85 || (amp > 0.25 && (u + v) % 15 === 0) ? "#ed471d" : "#141412";
      if (previous !== color) {
        c.fillStyle = color;
        previous = color;
      }
      const rad = (0.48 + 2.25 * strength) * (1 - 0.32 * ripple);
      c.globalAlpha = points[k + 3];
      c.fillRect(
        u - rad + (still ? 0 : Math.sin(v * 0.15 + time * 3) * amp * 3),
        v - rad + Math.sin(d * 0.052 - time * 4) * ripple * 8,
        2 * rad,
        2 * rad,
      );
    }
    c.globalAlpha = 1;
  }
  function render() {
    const shift = still ? 0 : x * 6;
    frame.style.setProperty("--face-x", shift + "px");
    const w = front.width,
      h = front.height;
    if (signal && cycle++ % 2 === 0) field();
    for (const canvas of [rear, front]) {
      const c = canvas.getContext("2d"),
        back = canvas === rear;
      c.setTransform(w / 1530, 0, 0, h / 880, 0, 0);
      c.clearRect(0, 0, 1530, 880);
      if (!back && (!face.naturalWidth || signal)) continue;
      const gradient = c.createLinearGradient(0, 0, 1530, 0);
      if (back) {
        gradient.addColorStop(0, "#dd3f1400");
        gradient.addColorStop(0.135, "#ef511bac");
        gradient.addColorStop(0.45, "#c3320cdd");
        gradient.addColorStop(0.8, "#d33a15c9");
        gradient.addColorStop(1, "#ff420a11");
      } else {
        gradient.addColorStop(0, "#ffffff45");
        gradient.addColorStop(0.54, "#fffff7ba");
        gradient.addColorStop(1, "#fffff794");
      }
      c.strokeStyle = gradient;
      c.lineWidth = back ? 1.04 : 1.15;
      const t = time * 0.54;
      for (let k = 0; k < 32; k++) {
        const p = k / 31;
        c.beginPath();
        for (let i = 0; i <= 1530; i += 6) {
          const a = i / 1530;
          const phase = a * 10.9 + Math.sin(t) * 0.36 + p * 1.28 + x * 0.36;
          const envelope = 1 + 0.17 * Math.cos(t + 2 * a);
          const v = back
            ? 446 +
              Math.sin(phase - 1.3) * 128 * envelope +
              (p - 0.5) * (130 + 48 * Math.cos(phase + t)) +
              Math.sin(phase * 1.65 + t * 0.36) * 38 +
              y * 44
            : 697 +
              Math.cos(phase - 0.36) * 73 * envelope +
              Math.sin(phase * 1.7 - t * 0.76) * 41 +
              (p - 0.5) * (114 + 60 * Math.sin(phase + t)) +
              y * 33;
          if (i === 0) c.moveTo(i, v);
          else c.lineTo(i, v);
        }
        c.stroke();
      }
      if (!back || (signal && face.naturalWidth)) {
        const box = frame.getBoundingClientRect(),
          bounds = canvas.getBoundingClientRect();
        if (!bounds.width) continue;
        c.globalCompositeOperation = back ? "destination-out" : "destination-in";
        c.drawImage(
          face,
          ((box.x - bounds.x) * 1530) / bounds.width,
          ((box.y - bounds.y) * 880) / bounds.height,
          (box.width * 1530) / bounds.width,
          (box.height * 880) / bounds.height,
        );
        c.globalCompositeOperation = "source-over";
      }
    }
  }
  function draw(now) {
    request = 0;
    if (still || !visible || document.hidden) return;
    if (now - last >= 32) {
      time += last ? Math.min(0.075, (now - last) / 1000) : 0;
      last = now;
      x += (toX - x) * 0.16;
      y += (toY - y) * 0.16;
      render();
    }
    schedule();
  }
  function schedule() {
    if (!request && !still && visible && !document.hidden) request = requestAnimationFrame(draw);
  }
  function setStill(v) {
    still = v;
    document.documentElement.classList.toggle("still", still);
    motion.title = still ? "Play motion" : "Pause motion";
    motion.setAttribute("aria-label", motion.title);
    cycle = 0;
    render();
    schedule();
  }
  function setMode() {
    signal = !signal;
    mode.setAttribute("aria-pressed", String(signal));
    $(".hero").classList.toggle("signal-on", signal);
    $(".readout").textContent = signal ? "SIG — 09" : "PK — 09";
    cycle = 0;
    if (signal && !points) readImage();
    render();
  }
  mode.addEventListener("click", setMode);
  motion.addEventListener("click", () => setStill(!still));
  prefers.addEventListener("change", () => setStill(prefers.matches));
  print.addEventListener("pointermove", (e) => {
    if (still) return;
    active = true;
    const r = print.getBoundingClientRect();
    toX = (2 * (e.clientX - r.x)) / r.width - 1;
    toY = (2 * (e.clientY - r.y)) / r.height - 1;
  });
  print.addEventListener("pointerleave", () => {
    active = false;
    toX = toY = 0;
  });
  print.addEventListener("click", setMode);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      schedule();
    }).observe(print);
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(print);
  else window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", schedule);
  face.addEventListener("load", () => {
    if (signal) readImage();
    else render();
  });
  size();
  setStill(still);
})();
