"use strict";
// The artwork is painted on a low resolution canvas. Layers farther from the
// train travel more slowly. The same renderer makes the downloadable postcards.
const ExpressScene = (() => {
  const H = 232,
    ink = "#172945",
    shade = "#394665",
    ivory = "#fff3ca",
    blue = "#2558d6",
    sun = "#ffbe32";
  const names = [
    "SMRIVA",
    "LUNARGRID",
    "UDYAMSAKHI",
    "JARVIS",
    "FOODBRIDGE",
    "ESP32 ROBOT",
    "HOME SWEET BUILD",
  ];
  const places = [
    "Amritsar",
    "The observatory",
    "Market square",
    "Radio hill",
    "The bazaar",
    "The workshop",
    "The countryside",
  ];
  const skies = [
    ["#65bcec", "#a9e3fa", "#ffedce", "#92cecb", "#5882a5"],
    ["#748cdd", "#b7cafa", "#ffdcca", "#869fcd", "#575c94"],
    ["#f59468", "#ffca86", "#ffe3b2", "#d8a270", "#ae6457"],
    ["#4eaec5", "#95dbe7", "#ffefc5", "#88c3bd", "#428695"],
    ["#89ccec", "#caf2ff", "#fff2c1", "#add0ac", "#568993"],
    ["#978cd9", "#e1c3ea", "#ffe3b7", "#b59fc0", "#77719c"],
    ["#ffac7e", "#ffdb83", "#fff1bd", "#e0ac74", "#938576"],
  ];
  const round = Math.round,
    wrap = (v, n) => ((v % n) + n) % n;
  function seed(n) {
    let i = n;
    return () => (i = (Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  // Integer drawing primitives keep the outlines crisp at every pixel ratio.
  function brush(c) {
    function rect(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(round(x), round(y), round(w), round(h));
    }
    function line(x, y, xx, yy, color, size = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(xx - x), Math.abs(yy - y))));
      for (let j = 0; j <= n; j++) rect(x + ((xx - x) * j) / n, y + ((yy - y) * j) / n, size, size, color);
    }
    function oval(x, y, rx, ry, color) {
      ry = round(ry);
      for (let i = -ry; i <= ry; i++) {
        const dx = round(rx * Math.sqrt(1 - (i / (ry + 0.25)) ** 2));
        rect(x - dx, y + i, 2 * dx + 1, 1, color);
      }
    }
    const circle = (x, y, r, color) => oval(x, y, r, r, color);
    function text(str, x, y, sz, color, max, align = "center") {
      c.fillStyle = color;
      c.font = "bold " + sz + "px Mono,monospace";
      c.textAlign = align;
      c.textBaseline = "middle";
      c.fillText(str, round(x), round(y), max);
    }
    function fade(y, h, ...colors) {
      const grad = c.createLinearGradient(0, y, 0, y + h);
      colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color));
      return grad;
    }
    return { rect, line, oval, circle, text, fade };
  }
  function cloud(g, x, y, s, shadow) {
    const { rect, oval } = g;
    for (const delta of [4, 0]) {
      const col = delta ? shadow : "#fffbed";
      for (const [xx, rr] of [
        [-38, 10],
        [-24, 16],
        [-5, 23],
        [16, 15],
        [31, 10],
        [46, 5],
      ]) {
        oval(x + xx * s, y + delta * s - rr * 0.32 * s, rr * s, rr * s * 0.76, col);
      }
      rect(x - 57 * s, y + delta * s, 119 * s, 5 * s, col);
      rect(x - 66 * s, y + delta * s + 3 * s, 135 * s, 2 * s, col);
    }
  }
  function sky(c, W, n) {
    const g = brush(c),
      { rect, oval, circle, line, fade } = g;
    const [a, b, d, e, f] = skies[n],
      r = seed(423);
    rect(0, 0, W, H, fade(0, 134, a, b, d));
    const sx = W * 0.225;
    circle(sx, 58, 37, "#fff7d526");
    circle(sx, 58, 32, "#fff8d652");
    circle(sx, 58, 26, n === 1 ? "#fff8ea" : "#fff8bf");
    if (n === 1) {
      for (let j = 0; j < 10; j++) circle(sx - 13 + r() * 24, 43 + r() * 26, 1 + r() * 3, "#dbd5d8");
      for (let k = 0; k < W / 8; k++) rect(r() * W, r() * 75, 1 + r(), 1 + r(), "#fffcde");
    }
    for (let k = 0; k < 15; k++) rect(r() * W, 34 + r() * 58, 10 + r() * 46, 1 + r(), "#fff7e44a");
    for (const [x, y, s] of [
      [0, 51, 1],
      [0.14, 81, 0.48],
      [0.279, 75, 0.48],
      [0.42, 36, 0.85],
      [0.53, 65, 0.3],
      [0.81, 70, 0.6],
      [0.96, 42, 1.31],
    ]) {
      cloud(g, W * x, y, s, n === 1 ? "#e8ddeb" : "#e6eff1");
    }
    for (let q = 0; q < 2; q++) {
      for (let x = 0; x < W; x++) {
        let y = 96 + q * 14 + 7 * Math.sin(x * 0.027 + q * 3.1) + 5 * Math.cos(x * 0.055 + q * 2.7) + r() * 3;
        rect(x, y, 1, 135 - y, q ? "#fff3d097" : e);
      }
    }
    rect(0, 130, W, H - 130, fade(130, 49, "#c4e1d6", "#62adbc", "#499099"));
    for (let j = 0; j < 300; j++)
      rect(r() * W, 131 + r() * 38, 2 + r() * 21, 1, r() > 0.4 ? "#ffffff61" : "#2a818d52");
    for (let j = 0; j < 34; j++) rect(sx - 10 + (r() - 0.5) * 43, 131 + r() * 34, 2 + r() * 20, 1, ivory);
  }
  function skyline(c, W, n) {
    const g = brush(c),
      { rect, oval, line } = g,
      r = seed(417),
      col = skies[n][4];
    for (let x = 0; x < W;) {
      const w = 7 + Math.floor(r() * 18),
        h = 5 + round(r() * 19);
      rect(x, 131 - h, w, h, col);
      rect(x, 131 - h, w, 2, "#fff1dd99");
      if (r() > 0.5) rect(x + 3, 126 - h, 4, 5, col);
      if (r() > 0.7) {
        line(x + 5, 118 - h, x + 5, 130 - h, col);
        rect(x + 5, 119 - h, 4, 2, "#ed8b59");
      }
      for (let j = 0; j < w - 4; j += 5) rect(x + 2 + j, 134 - h, 2, 3, "#ffe8bb96");
      x += w + round(r() * 4);
    }
    for (let j = 0; j < W / 11; j++) oval(r() * W, 128, 4 + r() * 13, 3 + r() * 6, col);
    rect(0, 129, W, 2, col);
  }

  function landmark(c, n) {
    const g = brush(c),
      { rect: B, line: L, oval: O, circle: C, text: T } = g,
      r = seed(680 + n);
    const dark = "#84452f",
      orange = "#e88b35",
      cream = "#fff2c8",
      red = "#cb503a",
      deep = "#1c4659";
    // Local coordinates put the base of every building at the waterline.
    function arch(x, y, w, h, tone) {
      O(x, y - h + w / 2, w / 2, w / 2, tone);
      B(x - w / 2, y - h + w / 2, w + 1, h - w / 2, tone);
      B(x - w / 2, y - h + w / 2, 1, h - w / 2, "#ffd986");
    }
    function dome(x, y, s, white = false) {
      const shadow = white ? "#ab8f84" : "#ae5722",
        mid = white ? "#fed9b7" : "#ea9519",
        lit = white ? "#fff5e1" : "#ffd73f";
      const profile = [
        0.37, 0.49, 0.63, 0.77, 0.86, 0.94, 0.98, 1, 1, 0.97, 0.88, 0.77, 0.65, 0.52, 0.41, 0.29, 0.21, 0.14,
        0.1, 0.07,
      ];
      const h = round(s * 1.45);
      for (let i = 0; i < h; i++) {
        let k = round(profile[Math.floor((i / h) * profile.length)] * s);
        B(x - k, y - i, 2 * k + 1, 1, shadow);
        B(x - k + 1, y - i, k * 1.64, 1, mid);
        B(x - k + 1, y - i, k * 1.08, 1, lit);
        B(x - k * 0.62, y - i, k * 0.23, 1, "#fff4ad");
        if (k > 5) B(x + k * 0.36, y - i, 1, 1, lit);
      }
      B(x - 1, y - h - 8, 2, 10, shadow);
      C(x, y - h - 2, 2, mid);
      B(x - 1, y - h - 3, 1, 2, cream);
      B(x - s * 0.85, y, s * 1.7, 3, mid);
      B(x - s * 0.85, y, s * 1.7, 1, cream);
    }
    function terrace(x, y, w, h, light, side, step = 9) {
      B(x, y, w, h, light);
      B(x + w * 0.8, y, w * 0.2, h, side);
      B(x - 2, y - 2, w + 4, 3, side);
      B(x - 2, y - 2, w + 4, 1, cream);
      B(x, y + 2, w, 2, "#ad532952");
      for (let j = step * 0.5; j < w - 1; j += step) {
        arch(x + j, y + h - 2, step * 0.46, h * 0.6, dark);
        B(x + j - 1, y + h - 5, 2, 3, deep);
        B(x + j, y - 5, 1, 4, side);
      }
      B(x - 1, y + h - 2, w + 2, 2, side);
      B(x - 1, y + h - 3, w + 2, 1, cream);
    }
    function tower(x, h) {
      B(x - 5, -h, 11, h, "#ffdda5");
      B(x + 2, -h, 4, h, "#cb8062");
      for (let i = 0; i < 3; i++) {
        const y = -h + round((i * h) / 3);
        B(x - 7, y, 15, 3, "#ffe5ba");
        B(x - 7, y + 2, 15, 2, "#b6664c");
        arch(x - 1, y + 14, 3, 8, dark);
      }
      dome(x, -h, 6, true);
    }
    function roof(x, y, w, color) {
      for (let j = 0; j < 14; j++) B(x + 14 - j, y + j, w - 28 + 2 * j, 1, j % 4 ? color : dark);
      B(x - 2, y + 14, w + 4, 3, dark);
    }
    function tree(x, y, s = 1) {
      B(x - 1, y - s * 21, 3, s * 21, "#684938");
      for (let j = 0; j < 6; j++) {
        const xx = x + (r() - 0.5) * s * 22,
          yy = y - s * 13 - r() * 14 * s;
        C(xx, yy, 8 * s, "#326657");
        C(xx - 1, yy - 3, 7 * s, "#4e9352");
        O(xx - 2, yy - 6, 5 * s, 3 * s, "#99be58");
      }
    }
    for (let j = 0; j < 32; j++) tree((r() - 0.5) * 302, 0, 0.3 + r() * 0.44);
    if (n === 0) {
      // A golden waterfront, flanked by two pale towers and an arched arcade.
      tower(-104, 58);
      tower(103, 68);
      for (const x of [-76, 76]) {
        terrace(x - 17, -34, 34, 17, cream, "#d79b74", 8);
        dome(x, -36, 10, true);
      }
      terrace(-141, -18, 282, 18, "#fce5bb", "#cf8656", 10);
      terrace(-56, -39, 112, 38, "#e69528", "#96481d", 13);
      terrace(-41, -61, 82, 21, "#ffcc45", "#ce7120", 10);
      B(-24, -70, 48, 12, orange);
      B(-22, -71, 39, 10, "#ffd750");
      dome(0, -71, 19);
      for (const x of [-35, 35]) dome(x, -62, 7);
      for (const x of [-51, 51, -30, 30]) dome(x, -40, 6);
      B(-15, -49, 30, 47, "#ffcf55");
      B(-17, -50, 34, 3, "#ca7528");
      arch(0, -3, 19, 38, dark);
      arch(0, -3, 15, 32, deep);
      for (let i = -55; i <= 55; i += 4) B(i, -43, 2, 4, cream);
      for (let i = -57; i <= 57; i += 3) B(i, -4, 2, 4, orange);
      L(-64, 0, -64, -93, "#c16735", 2);
      for (let j = 0; j < 20; j++) B(-62 + j, -91 + j * 0.31, 1, 12 - j * 0.59, "#f56620");
    } else if (n === 1) {
      for (let j = 0; j < 48; j++) O((r() - 0.5) * 190, -15 - r() * 6, 5 + r() * 19, 13 + r() * 7, "#69639a");
      for (let j = 0; j < 70; j++) O((r() - 0.5) * 195, -9 + r() * 6, 9 + r() * 9, 3 + r() * 7, "#514c83");
      for (let j = 0; j < 60; j++) B((r() - 0.5) * 193, -r() * 20, 3 + r() * 7, 2, "#a294bc");
      terrace(-75, -50, 146, 23, "#ffe4c8", "#b58285", 17);
      B(-43, -77, 86, 40, cream);
      B(17, -77, 26, 40, "#bfaabe");
      O(0, -78, 43, 34, "#57518b");
      O(-8, -78, 34, 34, "#7f87c7");
      O(-15, -80, 23, 30, "#b1bfec");
      B(-17, -112, 13, 35, deep);
      L(-12, -87, -61, -106, ink, 12);
      L(-13, -86, -60, -104, "#dddff3", 8);
      L(-62, -106, -66, -94, ink, 5);
      L(-62, -102, -63, -97, "#7dcfff", 2);
      B(-48, -77, 96, 6, "#403f6c");
      B(-46, -77, 92, 2, cream);
      for (let i = -32; i <= 32; i += 13) B(i, -62, 7, 14, "#515384");
      B(-44, -45, 88, 4, "#a17889");
      B(-47, -44, 94, 1, cream);
      tower(83, 41);
    } else if (n === 2 || n === 4) {
      for (let j = -3; j <= 3; j++) {
        const x = 37 * j - 17,
          h = round(31 + r() * 31);
        const paint = ["#ffcc6e", "#dc7653", "#7dc0b4", "#ffd68e"][wrap(j, 4)];
        terrace(x, -h, 35, h, paint, "#ac6348", 9);
        B(x + 5, -h - 7, 15, 7, paint);
        for (let i = 0; i < 8; i++) B(x - 2 + i * 5, -23, 5, 8, i % 2 ? cream : n === 4 ? "#259078" : red);
        B(x + 3, -14, 29, 13, dark);
        B(x + 4, -8, 27, 8, "#916342");
        for (let i = 0; i < 6; i++) C(x + 6 + i * 4, -9, 2, [red, sun, "#8db94d"][i % 3]);
      }
      if (n === 2) {
        terrace(-28, -81, 56, 81, "#da7648", "#ac4837", 13);
        arch(0, -1, 33, 54, cream);
        arch(0, -1, 29, 50, dark);
        tower(-29, 83);
        tower(28, 83);
        dome(0, -81, 14);
        C(0, -67, 10, dark);
        C(0, -67, 8, cream);
        L(0, -67, 0, -73, dark);
        L(0, -67, 5, -65, dark);
      } else {
        tree(-60, 0, 2.8);
        tree(67, 0, 2.9);
        B(-39, -45, 78, 44, "#2b8466");
        B(-32, -27, 64, 24, "#573836");
        roof(-43, -65, 86, "#e96636");
        B(-30, -51, 60, 13, "#ffebad");
        T("KITCHEN", 0, -44, 10, dark, 54);
        for (let i = -4; i < 5; i++) B(i * 9 - 4, -36, 9, 10, i % 2 ? "#f65f48" : "#fff0b9");
        B(-39, -11, 78, 10, "#df8752");
        for (let j = 0; j < 12; j++) C(j * 5 - 28, -13, 2, r() > 0.5 ? "#84c44b" : "#ffb01e");
      }
      for (let i = -118; i <= 118; i++) {
        let y = -78 + 13 * Math.cos(i * 0.04);
        B(i, y, 1, 1, ink);
        if (i % 9 === 0)
          for (let j = 0; j < 6; j++)
            B(i - 3 + j / 2, y + 1 + j, 6 - j, 1, [cream, red, "#33879d", sun][wrap(i, 4)]);
      }
    } else if (n === 3) {
      for (let i = 0; i < 90; i++) O((r() - 0.5) * 213, r() * -20, 17, 4 + r() * 15, "#4e8764");
      for (let j = 0; j < 20; j++) tree((r() - 0.5) * 221, 0, 0.36 + r() * 0.48);
      for (let j = 0; j < 8; j++) {
        const w = 22 - j * 2,
          y = -24 - j * 11;
        L(-w, y, w - 2, y - 11, deep);
        L(w, y, -w + 2, y - 11, deep);
        L(-w, y, -w + 2, y - 11, j % 2 ? red : cream, 3);
        L(w, y, w - 2, y - 11, j % 2 ? red : cream, 3);
        B(-w, y, w * 2, 2, ink);
      }
      B(-1, -124, 3, 33, deep);
      C(0, -123, 3, red);
      for (let j = 0; j < 3; j++) B(-10, -111 + j * 6, 22, 2, j % 2 ? red : cream);
      for (let d of [1, -1])
        for (let j = 0; j < 3; j++)
          for (let i = -15; i < 16; i++) B(d * (17 + j * 8 - (i * i) / 42), -102 + i, 2, 1, "#fff9da");
      terrace(31, -48, 37, 24, cream, "#b85d48");
      roof(27, -62, 45, red);
      B(-66, -55, 3, 32, deep);
      for (let i = -23; i <= 23; i++) B(-64 + i, -52 - i * i * 0.025 - i * 0.42, 2, 4, cream);
    } else if (n === 5) {
      terrace(-105, -42, 208, 42, "#d9764a", "#9d4736", 13);
      for (let i = -3; i <= 2; i++)
        for (let j = 0; j < 34; j++) B(i * 34 + j, -44 - j * 0.48, 1, 6 + j * 0.48, j % 6 === 0 ? ink : deep);
      for (let i = 0; i < 3; i++) {
        B(34 + i * 17, -103 + 11 * i, 10, 62 - 11 * i, red);
        B(34 + i * 17, -99 + 11 * i, 10, 6, cream);
      }
      L(-54, -49, -25, -100, ink, 12);
      L(-55, -48, -25, -100, sun, 8);
      L(-25, -100, 7, -80, ink, 12);
      L(-25, -100, 7, -80, orange, 9);
      for (const [x, y] of [
        [-21, -94],
        [-48, -46],
        [11, -75],
      ]) {
        C(x, y, 9, deep);
        C(x, y, 6, sun);
        C(x, y, 3, ink);
      }
      L(0, -61, 11, -72, ink, 3);
      L(22, -61, 11, -72, ink, 3);
    } else {
      tree(-83, 0, 3.2);
      tree(85, 0, 2.6);
      B(-48, -53, 99, 53, "#fde7ac");
      B(19, -52, 32, 52, "#eda664");
      B(26, -81, 10, 28, dark);
      roof(-55, -67, 111, red);
      for (let k = 0; k < 32; k++) B(-14 - k, -84 + k, 2 * k + 1, 2, cream);
      L(-49, -52, -16, -86, dark, 4);
      L(-15, -86, 18, -52, dark, 4);
      C(-14, -61, 6, deep);
      for (const x of [-33, 5, 33]) {
        B(x - 6, -38, 14, 19, deep);
        B(x, -38, 2, 19, cream);
        B(x - 6, -30, 14, 2, cream);
      }
      arch(-14, -1, 14, 33, dark);
      for (let i = -138; i < 138; i += 6) B(i, -9, 3, 10, cream);
      B(-136, -5, 273, 2, cream);
      for (let j = 0; j < 240; j++) B((r() - 0.5) * 240, -r() * 8, 3, 2, sun);
    }
    B(-147, -1, 296, 3, "#885d48");
    B(-147, -1, 296, 1, cream);
  }

  function foliage(c, W, near) {
    const { rect: B, oval: O, circle: C, line: L } = brush(c),
      r = seed(96);
    const leaves = ["#184c4b", "#257359", "#529348", "#8bbd50", "#c5d754"];
    function tuft(x, y, k) {
      O(x, y, k * 1.4, k, leaves[0]);
      for (let j = 0; j < 18; j++) {
        let m = r() * 2 - 1,
          l = r();
        const xx = x + m * k,
          yy = y - k * (0.8 + l * 0.3 - m * m * 0.5) + r() * k * 0.54;
        O(xx, yy, k * 0.55, k * 0.5, leaves[1]);
        O(xx - 1, yy - 2, k * 0.44, k * 0.3, leaves[2]);
        if (r() < 0.68) B(xx - 3, yy - k * 0.42, 4, 2, leaves[3]);
      }
    }
    if (!near) {
      B(0, 167, W, 23, "#739944");
      for (let i = 0; i < W; i += 2) B(i, 163 + r() * 4, 3, 5, r() > 0.5 ? "#9abf56" : "#b5ce58");
      for (let i = 0; i < W; i += 4) B(i, 166 + r() * 3, 1, 16, "#487653");
      for (let i = 0; i < W; i += 17) tuft(i, 174, r() * 8 + 6);
      for (const [x, y, h] of [
        [W * 0.021, 167, 85],
        [W * 0.08, 168, 48],
        [W * 0.972, 170, 75],
      ]) {
        B(x - 3, y - h, 7, h, "#744538");
        B(x + 2, y - h, 4, h, "#453743");
        L(x, y - 25, x - 15, y - h + 11, "#614336", 4);
        L(x + 1, y - 21, x + 18, y - h + 16, "#533738", 3);
        for (let k = 0; k < 10; k++) tuft(x + (r() - 0.5) * 53, y - h + r() * 32, 11 + r() * 9);
      }
      for (let i = 0; i < W; i += 15) B(i, 174, 3, 18, "#cc9058");
      B(0, 178, W, 3, "#ffe2aa");
      B(0, 185, W, 3, "#b9784b");
      B(0, 192, W, 10, "#be8b61");
      B(0, 192, W, 2, "#ffeab9");
      B(0, 196, W, 2, "#7c5850");
    } else {
      B(0, 220, W, 16, "#37613b");
      for (let x = 0; x < W; x++) {
        const y = 221 + Math.sin(x * 0.041) * 4 + Math.cos(x * 0.023) * 3;
        B(x, y - r() * 6, 2, 12, leaves[1 + Math.floor(r() * 4)]);
        if (r() < 0.17) {
          const d = round(r() * 8 + 3);
          B(x, y - d, 1, d, leaves[1]);
          C(x, y - d, 1 + r() * 1.6, r() > 0.5 ? sun : "#ff762c");
          B(x - 1, y - d - 1, 2, 1, "#fff2ab");
        }
      }
      for (let j = 0; j < W / 18; j++) B(r() * W, 226 + r() * 5, 8, 5, leaves[0]);
    }
  }
  function station(c, x, i, compact) {
    const { rect: B, text: T } = brush(c);
    const w = i === 6 ? 124 : 102;
    for (const p of [-1, 1]) {
      B(x + p * (w / 2 - 9) - 2, 153, 5, 39, ink);
      B(x + p * (w / 2 - 9) - 1, 163, 1, 27, ivory);
      B(x + p * (w / 2 - 9) - 4, 189, 9, 4, shade);
    }
    B(x - w / 2 - 2, 134, w + 4, 33, ink);
    B(x - w / 2, 132, w, 37, ink);
    B(x - w / 2, 135, w, 30, sun);
    B(x - w / 2 + 1, 134, w - 2, 32, sun);
    B(x - w / 2 + 1, 134, w - 2, 2, "#ffea76");
    for (const p of [-1, 1]) B(x + p * (w / 2 - 5), 148, 2, 2, ink);
    T(compact ? "AMRITSAR" : names[i], x, 146, i === 6 ? 11 : 12, ink, w - 16);
    T(compact ? "PK  09" : "STOP  0" + (i + 1), x, 158, 8, ink, w - 12);
  }
  function engine(c, x, t, miles, moving) {
    const { rect: B, circle: C, line: L, oval: O, text: T } = brush(c);
    c.save();
    c.translate(round(x), 196);
    const gold = "#ffaf22",
      deep = "#163476",
      light = "#64abfa";
    for (let j = 0; j < 9; j++) {
      const age = wrap(t * 0.36 + j / 9, 1),
        xx = 37 - age * age * (moving ? 128 : 73),
        yy = -54 - age * 43 + Math.sin(age * 17) * 2;
      c.globalAlpha = (1 - age) * 0.86;
      O(xx, yy, 3 + age * 13, 3 + age * 8, "#fff9e6");
      O(xx + 2, yy - 2, 2 + age * 8, 2 + age * 7, "#ffffff");
    }
    c.globalAlpha = 1;
    const wheel = (cx, cy, r) => {
      C(cx, cy, r, ink);
      C(cx, cy, r - 2, "#d8e1e4");
      C(cx, cy, r - 3, shade);
      for (let k = 0; k < 4; k++) {
        const a = miles / r + (k * Math.PI) / 2;
        L(cx, cy, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), "#92a2bc");
      }
      C(cx, cy, 2, gold);
    };
    for (let j = 0; j < 5; j++) {
      const a = -181 - j * 123;
      B(a, -14, 137, 5, ink);
      for (const xx of [12, 25, 91, 104]) wheel(a + xx, -6, 6);
      B(a, -44, 118, 34, ink);
      B(a + 2, -43, 114, 30, ivory);
      B(a + 2, -22, 114, 9, blue);
      B(a + 2, -24, 114, 3, gold);
      B(a + 2, -15, 114, 4, deep);
      B(a - 1, -45, 120, 5, ink);
      B(a + 2, -48, 114, 5, ink);
      B(a + 3, -47, 112, 4, blue);
      B(a + 6, -47, 106, 1, light);
      for (let u = 0; u < 7; u++) {
        const px = a + 8 + u * 15;
        B(px, -38, 12, 12, ink);
        B(px + 1, -37, 10, 9, "#6593bb");
        B(px + 1, -37, 10, 2, deep);
        if (u % 3 !== 1) {
          C(px + 6, -32, 3, ink);
          B(px + 6, -32, 3, 3, "#f3b876");
          B(px + 3, -29, 6, 2, u % 2 ? redTone : deep);
        } else L(px + 2, -30, px + 8, -36, "#bff1ff", 2);
        B(px, -26, 12, 1, "#df8623");
      }
    }
    B(-56, -21, 116, 13, ink);
    B(-55, -19, 112, 4, "#ed5537");
    B(-55, -20, 111, 1, gold);
    B(43, -12, 16, 6, ink);
    L(56, -15, 66, -4, ink, 3);
    L(55, -14, 64, -5, "#e3432a", 2);
    B(48, -4, 20, 3, ink);
    B(53, -8, 5, 4, redTone);
    c.save();
    if (moving) c.translate(0, round(Math.sin(miles * 0.09) * 0.6));
    // Brass-rimmed boiler, whistle and chimney
    B(-11, -42, 63, 22, ink);
    B(-10, -40, 58, 18, blue);
    B(-8, -39, 55, 3, light);
    B(-8, -27, 55, 5, deep);
    B(46, -40, 7, 17, shade);
    B(48, -38, 3, 13, ink);
    B(50, -40, 3, 18, ink);
    for (const xx of [-4, 18, 43]) {
      B(xx, -41, 3, 20, deep);
      B(xx, -41, 2, 18, gold);
      B(xx, -39, 2, 3, ivory);
    }
    B(53, -39, 5, 9, ink);
    B(54, -38, 4, 6, "#ffed8c");
    B(56, -37, 2, 4, "#fffceb");
    B(32, -53, 10, 14, ink);
    B(34, -51, 3, 10, shade);
    B(29, -57, 16, 6, ink);
    B(29, -56, 16, 2, gold);
    C(9, -43, 7, ink);
    C(9, -43, 5, gold);
    B(1, -44, 16, 4, ink);
    B(3, -43, 13, 2, gold);
    B(22, -49, 3, 9, ink);
    B(21, -49, 5, 2, orangeTone);
    B(-54, -57, 44, 37, ink);
    B(-52, -53, 40, 30, blue);
    B(-52, -28, 40, 3, gold);
    B(-57, -59, 50, 5, ink);
    B(-52, -62, 40, 3, ink);
    B(-54, -58, 45, 2, light);
    B(-49, -51, 23, 20, deep);
    B(-47, -49, 19, 16, "#94d9ed");
    B(-24, -51, 9, 20, ink);
    B(-22, -49, 5, 16, "#81cadd");
    // Driver with glasses and a wave
    B(-44, -39, 14, 9, deep);
    B(-42, -46, 11, 11, "#d8864f");
    B(-40, -45, 10, 8, "#ffbc79");
    B(-44, -48, 12, 5, ink);
    B(-41, -50, 7, 4, ink);
    B(-42, -46, 13, 2, ink);
    B(-44, -45, 3, 7, ink);
    B(-42, -42, 13, 2, ink);
    B(-40, -42, 4, 4, ink);
    B(-34, -42, 4, 4, ink);
    B(-39, -41, 2, 1, ivory);
    B(-33, -41, 2, 1, ivory);
    B(-36, -37, 3, 1, darkTone);
    B(-39, -34, 5, 4, ivory);
    B(-47, -32, 19, 2, sun);
    const handX = -49 + Math.sin(t * 5) * 2,
      handY = -38 + Math.sin(t * 5) * 1.8;
    L(-43, -32, handX, handY, blue, 3);
    C(handX, handY, 2, "#ffbc79");
    T("PK 09", -32, -24, 6, ivory, 25);
    B(-7, -32, 46, 3, ink);
    B(-5, -32, 44, 1, ivory);
    c.restore();
    for (const a of [-37, -14, 9]) wheel(a, -10, 10);
    for (const a of [29, 44]) wheel(a, -6, 6);
    const crankX = round(Math.cos(miles / 10) * 5),
      crankY = round(Math.sin(miles / 10) * 5);
    B(-38 + crankX, -11 + crankY, 50, 4, ink);
    B(-38 + crankX, -10 + crankY, 50, 2, "#c2dae5");
    for (const a of [-37, -14, 9]) C(a + crankX, -10 + crankY, 1, redTone);
    c.restore();
  }
  const redTone = "#f25b43",
    orangeTone = "#f1971f",
    darkTone = "#823f33";

  function create(canvas, factory, compact = false) {
    const c = canvas.getContext("2d"),
      W = canvas.width;
    canvas.height = H;
    c.imageSmoothingEnabled = false;
    const g = brush(c),
      { rect: B, line: L, circle: C } = g;
    const cache = new Map();
    function layer(key, draw, width = W) {
      if (!cache.has(key)) {
        const item = factory(width, H);
        item.width = width;
        item.height = H;
        const ctx = item.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        draw(ctx);
        cache.set(key, item);
      }
      return cache.get(key);
    }
    const city = (n) => layer("city" + n, (ctx) => skyline(ctx, W, n));
    const skyFor = (n) => layer("sky" + n, (ctx) => sky(ctx, W, n));
    const stop = (n) =>
      layer(
        "stop" + n,
        (ctx) => {
          ctx.translate(163, 129);
          landmark(ctx, n);
        },
        326,
      );
    function tile(image, shift) {
      const start = -round(wrap(shift, W));
      c.drawImage(image, start, 0);
      c.drawImage(image, start + W, 0);
    }
    function render(pos, t, rolling = false, returning = false) {
      const i = Math.floor(pos),
        a = wrap(i, 7),
        b = wrap(i + 1, 7),
        mix = pos - i;
      const drift = compact ? t * 14 : 0,
        miles = round(pos * W * 2.75 + drift * 3);
      c.drawImage(skyFor(a), 0, 0);
      if (mix > 0.001) {
        c.globalAlpha = mix;
        c.drawImage(skyFor(b), 0, 0);
        c.globalAlpha = 1;
      }
      tile(city(a), pos * W * 0.29 + drift * 0.12);
      if (mix > 0.001) {
        c.globalAlpha = mix;
        tile(city(b), pos * W * 0.29 + drift * 0.12);
        c.globalAlpha = 1;
      }
      for (let j = 0; j < 6; j++) {
        const x = wrap(W * 0.19 + t * 10 + j * 15 - pos * W * 0.32, W + 36) - 18;
        const y = round(27 + 9 * Math.sin(0.52 * j + t * 0.63) + j * 2.9);
        const wing = round(Math.sin(6 * t + j) * 2) - 2;
        L(x - 4, y + wing, x, y, shade);
        L(x + 4, y + wing, x, y, shade);
        B(x - 1, y, 3, 1, shade);
      }
      for (let j = -1; j <= 1; j++) {
        const n = wrap(i + j, 7),
          x = round((0.624 + j - mix) * W) - 163;
        if (x >= W || x + 326 <= 0) continue;
        const art = stop(n);
        c.drawImage(art, x, 0);
        c.globalAlpha = 0.44;
        for (let z = 0; z < 35; z += 2)
          c.drawImage(art, 0, 129 - z * 2, 326, 3, x + round(Math.cos(0.8 * z + t * 2) * 3), 131 + z, 326, 2);
        c.globalAlpha = 1;
      }
      for (let k = 0; k < 35; k++) {
        const x = wrap(k * 91.37 + t * 4 - pos * W * 0.75, W);
        const y = 132 + wrap(k * 11, 30);
        const len = 3 + 3 * Math.sin(k * 13 + t * 3);
        B(x, y, len, 1, "#fff7d8ac");
        if (len > 5.85) B(x + 2, y - 1, 1, 3, "#fffad4");
      }
      tile(
        layer("bank", (ctx) => foliage(ctx, W, false)),
        pos * W * 2 + drift,
      );
      const track = round(miles);
      B(0, 198, W, 30, "#65453f");
      B(0, 196, W, 5, ink);
      B(0, 197, W, 2, "#b5a597");
      B(0, 210, W, 3, ink);
      for (let x = -wrap(track, 16); x < W; x += 16) {
        B(x, 201, 12, 7, "#976549");
        B(x + 1, 201, 11, 2, "#c89258");
        B(x + 2, 203, 2, 2, shade);
        B(x + 2, 209, 10, 1, "#3a343c");
      }
      for (const j of [0, 1]) {
        const fg = round(W * (0.81 + j - mix));
        if (fg < -75 || fg > W + 75) continue;
        station(c, fg, wrap(i + j, 7), compact || (returning && i + j === 7));
        B(fg - 76, 151, 4, 43, ink);
        B(fg - 75, 151, 1, 42, "#fdf2cd");
        B(fg - 81, 134, 14, 27, ink);
        B(fg - 80, 131, 12, 4, ink);
        B(fg - 80, 134, 2, 25, "#586477");
        C(fg - 74, 139, 4, rolling ? "#5f3340" : "#ff5026");
        C(fg - 74, 152, 4, rolling ? "#76ed6f" : "#366c58");
        B(fg - 75, rolling ? 150 : 137, 2, 2, ivory);
      }
      engine(
        c,
        W * (compact ? 0.39 : 0.405) + Math.min(1, W / 850) * Math.sin(t * 0.92) * (rolling ? 3 : 0),
        t,
        miles,
        rolling || compact,
      );
      tile(
        layer("flowers", (ctx) => foliage(ctx, W, true)),
        pos * W * 3 + drift * 4,
      );
    }
    return { render };
  }
  return { create, places, names, H };
})();
if (typeof module !== "undefined") module.exports = ExpressScene;
