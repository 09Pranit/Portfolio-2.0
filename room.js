"use strict";
// A cylindrical exhibition. World dimensions are in metres. The canvas and DOM share a pinhole camera.
const Room = (() => {
  const radius = 12.7,
    eye = 1.54,
    roof = 3.11,
    distance = 5.25;
  function camera(width, height, progress, offset = 0) {
    const aspect = width / height,
      phone = width <= 760 && !(height <= 600 && aspect >= 1);
    // Reserve clear plaster above the track for the navigation, including the two-line mobile header.
    const viewHeight = phone
      ? Math.max(6.08, 3.28 / aspect, 1.82 / Math.max(0.21, 0.46 - 102 / height))
      : Math.max(5.54, 7.42 / aspect, height < 490 ? 5.96 : 0);
    const s = height / viewHeight;
    const spacing = phone ? Math.min(3.34, (width / s) * 0.93) : 3.34;
    const y = phone ? height * 0.46 : height * 0.446;
    const d = distance + Math.abs(Math.sin(Math.PI * progress)) * 0.48;
    const lens = distance * s;
    return {
      width,
      height,
      s,
      lens,
      y,
      phone,
      d,
      spacing,
      progress,
      offset,
      wall: (x, r = radius) => {
        const q = (x - width / 2 - offset) / lens,
          c = radius - d,
          rr = r * r - c * c;
        const z = rr / (Math.sqrt(r * r + rr * q * q) + c);
        return lens / z;
      },
      plane: (i, push = 0) => {
        const a = ((i - progress) * spacing) / radius,
          r = radius - push;
        const x = r * Math.sin(a),
          z = d - radius + r * Math.cos(a);
        return { x, z, a, u: width / 2 + offset + (lens * x) / z, k: lens / z, scale: lens / distance };
      },
    };
  }
  function size(c, ratio, door = false) {
    if (door) return [1.67, 2.54, 1.27];
    let h = Math.min(2.04, 2.48 / ratio, Math.sqrt(4.08 / ratio));
    if (c.phone) h = Math.min(h * 1.1, ((c.width / c.s) * 0.785) / ratio, (c.spacing - 0.44) / ratio);
    return [h * ratio, h, 1.57];
  }
  function pose(c, p, mid, mirror = false) {
    return (
      "translate3d(" +
      (p.x * c.s).toFixed(3) +
      "px," +
      ((eye + (mirror ? mid : -mid)) * c.s).toFixed(3) +
      "px," +
      ((distance - p.z) * c.s).toFixed(3) +
      "px) rotateY(" +
      (-p.a).toFixed(6) +
      "rad)" +
      (mirror ? " scaleY(-1)" : "")
    );
  }
  function glow(g, x, y, rx, ry, color) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [t, v] of color) halo.addColorStop(t, v);
    g.fillStyle = halo;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  function grad(g, y, h, stops) {
    const v = g.createLinearGradient(0, y, 0, y + h);
    for (const [t, col] of stops) v.addColorStop(t, col);
    return v;
  }
  function curve(g, c, r, h, reverse = false) {
    let n = Math.ceil(c.width / 11);
    for (let i = 0; i <= n; i++) {
      const x = ((reverse ? n - i : i) * c.width) / n;
      g.lineTo(x, c.y + (eye - h) * c.wall(x, r));
    }
  }
  function edge(g, c, r, h, w, color) {
    g.beginPath();
    curve(g, c, r, h);
    g.lineWidth = w;
    g.strokeStyle = color;
    g.stroke();
  }
  function lamp(g, u, y, k, angle) {
    g.save();
    g.translate(u, y);
    g.scale(k, k);
    g.rotate(angle);
    g.fillStyle = "#4c4a45";
    g.fillRect(-0.017, -0.014, 0.034, 0.08);
    g.fillStyle = "#343430";
    g.fillRect(-0.047, -0.015, 0.094, 0.022);
    g.translate(0, 0.056);
    g.rotate(-angle * 0.65);
    const casing = g.createLinearGradient(-0.063, 0, 0.063, 0);
    [
      [0, "#242420"],
      [0.24, "#63635e"],
      [0.57, "#363633"],
      [1, "#1c1b1a"],
    ].forEach(([t, v]) => casing.addColorStop(t, v));
    g.fillStyle = casing;
    g.beginPath();
    g.moveTo(-0.059, 0);
    g.lineTo(0.059, 0);
    g.lineTo(0.064, 0.13);
    g.lineTo(-0.064, 0.13);
    g.fill();
    g.fillStyle = "#242421";
    g.beginPath();
    g.ellipse(0, 0.129, 0.064, 0.032, 0, 0, 7);
    g.fill();
    g.fillStyle = "#fffefa";
    g.beginPath();
    g.ellipse(0, 0.13, 0.047, 0.021, 0, 0, 7);
    g.fill();
    g.restore();
  }
  function draw(g, c) {
    const { width: w, height: h, y, s, progress, phone } = c;
    const base = y + eye * c.wall(w / 2),
      top = y - (roof - eye) * c.wall(w / 2);
    // Continuous cove and a pale limestone floor.
    g.fillStyle = grad(g, 0, h, [
      [0, "#f6f5f2"],
      [0.15, "#d3d2ce"],
      [0.6, "#b2b0a9"],
      [0.93, "#dfddd6"],
      [1, "#e9e8e3"],
    ]);
    g.fillRect(0, 0, w, h);
    let n = Math.ceil(w / s / c.spacing / 2) + 1;
    const lights = [];
    for (let i = Math.round(progress) - n; i <= Math.round(progress) + n; i++) {
      const p = c.plane(i);
      if (p.z < 2 || p.u < -s * 2.7 || p.u > w + s * 2.7) continue;
      lights.push([i, p]);
    }
    // Stone slab joints follow the same lens as the perimeter.
    g.save();
    g.beginPath();
    curve(g, c, radius, 0);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.clip();
    g.fillStyle = grad(g, base - 0.01 * s, h - base + 0.01 * s, [
      [0, "#b9b6ae"],
      [0.22, "#cac8c0"],
      [0.85, "#e6e4df"],
      [1, "#ebe9e4"],
    ]);
    g.fillRect(0, base - 3, w, h);
    for (const [i, p] of lights) {
      glow(g, p.u, base + 0.24 * p.k, 1.85 * p.k, 2 * p.k, [
        [0, "#fffef5c4"],
        [0.43, "#fffefa6e"],
        [1, "#fffefa00"],
      ]);
      let a = c.plane(i + 0.5),
        b = c.plane(i + 0.5, 3);
      g.lineWidth = 0.67;
      g.strokeStyle = "#625d521d";
      g.beginPath();
      g.moveTo(a.u, y + eye * a.k);
      g.lineTo(b.u, y + eye * b.k);
      g.stroke();
    }
    for (const r of [0.88, 1.74, 2.58]) edge(g, c, radius - r, 0, 0.65, "#403c311a");
    g.restore();
    // Plaster wall and recessed shadow gap.
    g.save();
    g.beginPath();
    curve(g, c, radius, roof);
    curve(g, c, radius, 0, true);
    g.closePath();
    g.clip();
    g.fillStyle = grad(g, top, base - top, [
      [0, "#d7d6d1"],
      [0.14, "#e2e1dc"],
      [0.72, "#e9e8e3"],
      [1, "#d6d5cf"],
    ]);
    g.fillRect(0, 0, w, h);
    for (const [i, p] of lights) {
      let k = p.k;
      glow(g, p.u, y - 0.31 * k, 2.02 * k, 2.16 * k, [
        [0, "#fffefaff"],
        [0.47, "#fffefae5"],
        [0.75, "#fffefa93"],
        [1, "#fffefa00"],
      ]);
      glow(g, p.u, y - 1.15 * k, 1.3 * k, 0.74 * k, [
        [0, "#fffffff0"],
        [0.55, "#fffffff0"],
        [0.96, "#ffffff12"],
        [1, "#ffffff00"],
      ]);
    }
    g.restore();
    g.save();
    g.shadowColor = "#544e405c";
    g.shadowBlur = s * 0.08;
    edge(g, c, radius, 0, 0.029 * s, "#adaba3");
    g.restore();
    edge(g, c, radius, 0.013, 1.2, "#f9f8f3");
    edge(g, c, radius, 0.001, 0.94, "#736e62");
    edge(g, c, radius, roof, 0.026 * s, "#c3c2bd");
    edge(g, c, radius, roof - 0.012, 0.012 * s, "#fafaf5");
    // Track and downlights.
    const inset = 0.51,
      track = radius - inset;
    if (top > 0) {
      edge(g, c, track, roof, 0.027 * s, "#484844");
      edge(g, c, track, roof - 0.01, 0.008 * s, "#696963");
      for (const [i] of lights) {
        const p = c.plane(i, inset);
        lamp(g, p.u, y + (eye - roof) * p.k, p.k, -p.a * 0.72);
      }
    }
    const vignette = g.createLinearGradient(0, 0, w, 0);
    for (const [q, color] of [
      [0, "#4c473d16"],
      [0.33, "#97866500"],
      [0.7, "#97866500"],
      [1, "#4c473d14"],
    ])
      vignette.addColorStop(q, color);
    g.fillStyle = vignette;
    g.fillRect(0, 0, w, h);
  }
  return { camera, size, pose, draw };
})();
