// Three.js world, orthographic projection and a lightweight Canvas 2D vector renderer.
// Stacked layers are drawn back-to-front. No GPU or network access is required.
(() => {
  "use strict";
  const canvas = document.querySelector("#stack");
  if (!canvas || !window.THREE) return;
  const ctx = canvas.getContext("2d");
  const motion = document.querySelector("#motion");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-330, 330, 300, -300, 1, 3000);
  const group = new THREE.Group();
  const size = 334,
    half = size / 2;
  scene.add(group);
  const layers = [0, 1, 2].map((i) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, i === 1 ? 28 : 35, size));
    group.add(mesh);
    return mesh;
  });
  const point = new THREE.Vector3(),
    view = new THREE.Matrix4(),
    matrix = new THREE.Matrix4();
  const { sin, cos, PI, abs } = Math;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  function project(x, y, z) {
    point.set(x, y, z).applyMatrix4(matrix);
    return [point.x * 330, -point.y * 300];
  }
  function line(points, fill, stroke, width = 1, close = false) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function gradient(x, y, u, v, stops) {
    const g = ctx.createLinearGradient(x, y, u, v);
    stops.forEach(([p, c]) => g.addColorStop(p, c));
    return g;
  }
  function glow(x, y, r, color, ratio = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ratio);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fill();
  }
  function sparkle(x, y, r) {
    glow(x, y, r * 10, "#176bffd0");
    glow(x, y, r * 3, "#3eb9ffbf");
    dot(x, y, r, "#defaff");
  }
  // The same rounded corners drive the top face and the four curved edge bands.
  const ring = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j <= 12; j++) {
      const a = ((i + j / 12) * PI) / 2;
      ring.push([i === 0 || i === 3 ? 1 : -1, i < 2 ? 1 : -1, cos(a), sin(a)]);
    }
  }
  function outline(y, inset = 0) {
    const r = 31 - inset;
    return ring.map(([a, b, c, d]) => project(a * (half - 31) + r * c, y, b * (half - 31) + r * d));
  }
  function sides(top, bottom, paint, edge) {
    let lo = 0,
      hi = 0;
    for (let n = 1; n < top.length; n++) {
      if (top[n][0] < top[lo][0]) lo = n;
      if (top[n][0] > top[hi][0]) hi = n;
    }
    const front = [];
    for (let n = hi; n !== lo; n = (n + 1) % top.length) front.push(n);
    front.push(lo);
    line([...front.map((n) => top[n]), ...front.reverse().map((n) => bottom[n])], paint, edge, 0.85, true);
  }
  function circuit(y, level) {
    const bright = level === 1;
    for (let side = 0; side < 4; side++) {
      const a = (side * PI) / 2;
      const at = (x, z) => project(x * cos(a) - z * sin(a), y, z * cos(a) + x * sin(a));
      for (let i = -7; i <= 7; i++) {
        const x = i * 17 + 4,
          end = 90 + ((i * 7 + 85 + side * 5) % 36);
        const kink = (i % 3) * 5;
        line(
          [at(x, 154), at(x, end + 18), at(x + kink, end + 18 - abs(kink)), at(x + kink, end)],
          null,
          bright ? "#acfaff83" : "#5b9aff91",
          0.85,
        );
        dot(...at(x + kink, end), 1.65, bright ? "#b2faff" : "#528cff");
      }
    }
  }
  function emblem(y) {
    // Local coordinates follow the top plane, with a raised porcelain code mark.
    const a = -0.57;
    const mark = (x, z, h) => project(x * cos(a) - z * sin(a), y + h, z * cos(a) + x * sin(a));
    const shapes = [
      [
        [-43, -62],
        [-99, 0],
        [-43, 62],
        [-28, 44],
        [-68, 0],
        [-28, -44],
      ],
      [
        [4, -78],
        [-27, 78],
        [-5, 78],
        [27, -78],
      ],
      [
        [43, -62],
        [99, 0],
        [43, 62],
        [28, 44],
        [68, 0],
        [28, -44],
      ],
    ];
    for (const [k, shape] of shapes.entries()) {
      for (let i = -4; i <= 8; i++) {
        let c = i < 0 ? "#1322639a" : i < 7 ? "#86b5fa" : i === 7 ? "#b1e7ff" : "#f6fbff";
        line(
          shape.map(([x, z]) => mark(x + (k - 1) * 11, z, i)),
          c,
          c,
          4,
          true,
        );
      }
    }
  }
  function drawPlate(mesh, index, t) {
    matrix.multiplyMatrices(view, mesh.matrixWorld);
    const mid = index === 1,
      top = index === 2;
    const h = mesh.geometry.parameters.height / 2;
    const high = outline(h),
      low = outline(-h);
    const width = Math.max(...high.map(([x]) => x));
    const front = high.reduce((a, b) => (a[1] > b[1] ? a : b))[0];
    const q = clamp((front + width) / (2 * width), 0.15, 0.85);
    const sidePaint = gradient(-width, 0, width, 0, [
      [0, "#568aff"],
      [0.016, mid ? "#1dc7ff" : "#102290"],
      [0.075, mid ? "#094bff" : "#040f3f"],
      [q * 0.54, mid ? "#0a83ff" : "#0e2878"],
      [q - 0.04, mid ? "#0436cc" : "#071649"],
      [q - 0.009, mid ? "#38bbff" : "#234acb"],
      [q, "#77cdff"],
      [q + 0.013, mid ? "#0987ff" : "#254ac2"],
      [q + 0.065, mid ? "#003df1" : "#0b1d64"],
      [q + (1 - q) * 0.75, mid ? "#1788ff" : "#061037"],
      [0.987, mid ? "#28dbff" : "#244eca"],
      [1, "#82bcff"],
    ]);
    const rim = gradient(-width, 0, width, 0, [
      [0, "#e2f9ff"],
      [0.12, "#558fff"],
      [0.26, "#8be2ff"],
      [0.43, "#3183ff"],
      [0.55, "#ceeaff"],
      [0.76, "#3e72ff"],
      [1, "#b0f6ff"],
    ]);
    sides(high, low, sidePaint, mid ? "#45baff" : "#4368d8");
    for (let n of [-h + 3, -h + 6, h - 5]) {
      line(outline(n), null, mid ? "#8aeaff8c" : "#78afff61", 0.9, true);
    }
    line(outline(-h + 1), null, mid ? "#9dfdff" : rim, mid ? 2 : 1.35, true);
    // Fine contact pins and illuminated edge indicators on the visible walls.
    for (let s = 0; s < 4; s++) {
      const a = (s * PI) / 2;
      const at = (x, y) => project(x * cos(a) - half * sin(a), y, half * cos(a) + x * sin(a));
      if (at(0, 0)[1] < project(0, 0, 0)[1]) continue;
      if (!mid) {
        for (let i = 0; i < 16; i++) line([at(38 + i * 5, 5), at(38 + i * 5, -5)], null, "#00071bbb", 2.4);
        for (let i = 0; i < 3; i++) {
          const p = at(-110 + i * 12, 0);
          if (i === 0) sparkle(...p, 2.2);
          else dot(...p, 2, i === 1 ? "#36b7ff" : "#4c74e6");
        }
        line([at(-37, 0), at(15, 0)], null, "#030a24", 5);
        line([at(-36, 0), at(-21 + 12 * sin(t + s), 0)], null, "#4fcdff", 2.2);
      } else {
        for (let i = -36; i <= 36; i++) line([at(i * 3.6, 8), at(i * 3.6, -7)], null, "#99eeff52", 0.6);
        const p = at(sin(t * 0.9 + s) * 116, 0);
        glow(...p, 60, "#55fcffab", 0.46);
      }
    }
    const face = gradient(
      -167,
      -138,
      128,
      140,
      top
        ? [
            [0, "#256cff"],
            [0.16, "#174bd7"],
            [0.36, "#19379b"],
            [0.54, "#0b1f6d"],
            [0.72, "#0b288d"],
            [1, "#276aff"],
          ]
        : mid
          ? [
              [0, "#275dff"],
              [0.45, "#0051ff"],
              [0.73, "#008bff"],
              [1, "#35c6ff"],
            ]
          : [
              [0, "#172b6c"],
              [0.36, "#040b28"],
              [0.78, "#102e87"],
              [1, "#040e33"],
            ],
    );
    line(high, face, rim, 2, true);
    ctx.save();
    ctx.clip();
    if (top) {
      glow(-110, -80, 230, "#508dffb0", 0.78);
      glow(62, 5, 145, "#0e47ff81");
      const sweep = -65 + sin(t * 0.5) * 60;
      ctx.fillStyle = gradient(sweep - 110, -80, sweep + 115, 135, [
        [0, "#bcefff00"],
        [0.43, "#cbf4ff21"],
        [0.435, "#c7e8ff09"],
        [0.9, "#378aff03"],
      ]);
      ctx.fillRect(-260, -190, 520, 380);
      for (let i = -12; i <= 12; i++) {
        line([project(i * 14, h, -170), project(i * 14, h, 170)], null, "#94d9ff12", 0.65);
        line([project(-170, h, i * 14), project(170, h, i * 14)], null, "#94d9ff12", 0.65);
      }
      glow(0, 0, 145, "#377dffc0", 0.58);
      emblem(h);
    } else {
      glow(0, -20, 251, "#021150ef", 0.53);
      circuit(h, index);
      glow(0, 102, 160, mid ? "#31ecff96" : "#005bffa8", 0.32);
    }
    ctx.restore();
    line(high, null, rim, 1.65, true);
    line(outline(h, 5), null, mid ? "#c2faff" : "#98daffad", 1.2, true);
    line(outline(h, 10), null, "#7edcff55", 0.8, true);
    for (let i = 0; i < 4; i++) {
      const [x, y] = high[6 + 13 * i];
      glow(x, y, 32, "#357fffc0");
      sparkle(x, y, 1.6);
    }
  }
  // Independent orbiting satellites share the main camera.
  const cubes = [
    [-260, -165, 32],
    [242, -188, 40],
    [266, 65, 22],
    [-235, 181, 23],
  ].map(([x, y, w], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, w, w));
    scene.add(m);
    return { x, y, w, m, i };
  });
  const corners = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1],
  ];
  const faces = [
    [0, 1, 2, 3],
    [5, 4, 7, 6],
    [4, 0, 3, 7],
    [1, 5, 6, 2],
    [3, 2, 6, 7],
    [4, 5, 1, 0],
  ];
  function satellite({ x, y, m, w, i }) {
    matrix.multiplyMatrices(view, m.matrixWorld);
    const pts = corners.map((p) => project(...p.map((v) => (v * w) / 2)));
    const [cx, cy] = project(0, 0, 0);
    glow(cx, cy, w * 1.5, "#1f5dff62");
    for (let [j, f] of faces.entries()) {
      const pp = f.map((k) => pts[k]),
        [a, b, c] = pp;
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) continue;
      const tint = ["#0625ae", "#1034bc", "#1036cd", "#061e88", "#508fff", "#14248b"][j];
      line(
        pp,
        gradient(cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2, [
          [0, "#98e7ff"],
          [0.25, tint],
          [0.8, tint],
          [1, "#398eff"],
        ]),
        "#73adff",
        1,
        true,
      );
      line(
        pp.map(([x, y]) => [cx + (x - cx) * 0.86, cy + (y - cy) * 0.86]),
        null,
        "#94caff88",
        0.65,
        true,
      );
    }
  }
  let seed = 421;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const dust = Array.from({ length: 166 }, () => [
    rand() * 650 - 325,
    rand() * 520 - 260,
    rand() * 1.55,
    rand() * 6,
  ]);
  function backdrop(t) {
    const light = document.documentElement.dataset.theme === "light";
    for (const [x, y, r, a] of dust) {
      ctx.globalAlpha = 0.5 + 0.35 * sin(t + a);
      if (r > 1.38) glow(x, y, 7, "#1676ff9e");
      dot(x, y, r, light ? "#215dc9" : "#6fa9ff");
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 2; i++) {
      const path = [];
      const a = i === 0 ? 0.38 : -0.38;
      for (let n = 0; n <= 132; n++) {
        const u = (n * PI) / 66;
        const x = 315 * cos(u),
          y = 139 * sin(u);
        path.push([x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]);
      }
      ctx.setLineDash(i ? [2, 5] : []);
      line(path, null, light ? "#3268d445" : "#508bff50", 0.85);
      ctx.setLineDash([]);
      sparkle(...path[Math.floor((t * 2 + 14 + i * 83) % 132)], 1.65);
    }
  }
  let yaw = -0.7,
    pitch = 0.51,
    desired = yaw,
    tilt = pitch,
    offsetX = 0,
    offsetY = 0;
  let running = !reduce.matches,
    visible = true,
    frame = 0,
    last = 0,
    time = 0,
    drag = null;
  // A second Three.js camera projects a twisting ribbon behind the real, selectable name.
  // It shares the stack's timing, pause control, theme and reduced-motion setting.
  function makeNameBackdrop() {
    const title = document.querySelector(".intro .bio h1");
    if (!title) return () => {};
    const hero = title.closest(".intro");
    const wave = document.createElement("canvas");
    wave.setAttribute("aria-hidden", "true");
    title.style.position = "relative";
    Object.assign(wave.style, {
      display: "block",
      position: "absolute",
      pointerEvents: "none",
      zIndex: "-1",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      width: "176%",
      height: "auto",
      maxWidth: "none",
      aspectRatio: "900/380",
      maskImage: "linear-gradient(90deg, transparent 0%, #000 19%, #000 78%, transparent 100%)",
    });
    title.appendChild(wave);
    const pen = wave.getContext("2d");
    const lens = new THREE.OrthographicCamera(-450, 450, 190, -190, 1, 1800);
    const ribbon = new THREE.Group();
    const projection = new THREE.Matrix4();
    const v = new THREE.Vector3();
    let mx = 0,
      my = 0,
      x = 0,
      y = 0,
      dark;
    function fit() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      wave.width = Math.max(1, Math.round(wave.clientWidth * dpr));
      wave.height = Math.round((wave.width * 380) / 900);
      schedule();
    }
    new ResizeObserver(fit).observe(title);
    fit();
    hero.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || !running || reduce.matches) return;
        const bounds = title.getBoundingClientRect();
        mx = clamp((2 * (e.clientX - bounds.left)) / bounds.width - 1, -1, 1);
        my = clamp((e.clientY - bounds.top) / bounds.height - 0.5, -1, 1);
      },
      { passive: true },
    );
    hero.addEventListener("pointerleave", () => {
      mx = my = 0;
    });
    const stars = Array.from({ length: 114 }, () => [
      rand() * 820 - 410,
      rand() * 310 - 155,
      rand() * 2 * PI,
      rand(),
    ]);
    return function paint(t) {
      const isDark = document.documentElement.dataset.theme === "dark";
      if (isDark !== dark) {
        dark = isDark;
        title.style.textShadow = dark
          ? "0 1px 0 #b1cfff, 0 2px 0 #527dce, 0 3px 0 #234892, 0 5px 15px #000a, 0 0 25px #08153dee"
          : "0 1px 0 #94b4eb, 0 2px 0 #769adb, 0 5px 14px #84aafa44, 0 0 22px #fff";
      }
      if (running) {
        x += (mx - x) * 0.09;
        y += (my - y) * 0.09;
      }
      pen.setTransform(wave.width / 900, 0, 0, wave.height / 380, wave.width / 2, wave.height / 2);
      pen.clearRect(-450, -190, 900, 380);
      lens.position.set(x * 95, -y * 85, 900);
      lens.lookAt(0, 0, 0);
      lens.updateMatrixWorld();
      ribbon.rotation.set(0.12 * sin(t * 0.31) + y * 0.09, 0.05 * cos(t * 0.35), x * 0.035);
      ribbon.updateMatrixWorld();
      projection
        .multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse)
        .multiply(ribbon.matrixWorld);
      const haze = pen.createRadialGradient(0, 0, 0, 0, 0, 415);
      haze.addColorStop(0, dark ? "#09399a72" : "#5486ff35");
      haze.addColorStop(0.6, dark ? "#1255ef3c" : "#478aff22");
      haze.addColorStop(1, "#155bf000");
      pen.save();
      pen.scale(1, 0.44);
      pen.fillStyle = haze;
      pen.fillRect(-450, -430, 900, 860);
      pen.restore();
      const color = pen.createLinearGradient(-375, 0, 390, 0);
      ["#144cf0", "#47c4ff", "#3569ff", "#474aff", "#238aff", "#4adfff", "#3658ff"].forEach((c, i) =>
        color.addColorStop(i / 6, c),
      );
      pen.globalCompositeOperation = dark ? "lighter" : "source-over";
      pen.strokeStyle = color;
      const rows = 36,
        segments = 116,
        phase = 0.34 * sin(t * 0.39) + x * 0.12;
      const rails = [];
      for (let j = 0; j <= rows; j++) {
        const s = (2 * j) / rows - 1;
        const path = new Path2D();
        const pts = [];
        for (let i = 0; i <= segments; i++) {
          const u = 900 * (i / segments - 0.5);
          const twist = u * 0.011 + phase + 1.1;
          const height =
            35 -
            53 * Math.exp(-(((u + 252) / 96) ** 2)) +
            52 * sin(u * 0.014 + phase - 0.4) +
            17 * sin(u * 0.025 + 0.5 + phase);
          const posY = height + s * 58 * cos(twist) + 15 * (1 - s * s) * sin(u * 0.019 - t * 0.48);
          const depth = s * 87 * sin(twist) + 36 * cos(u * 0.016 + t * 0.36);
          v.set(u, posY, depth).applyMatrix4(projection);
          const a = v.x * 450,
            b = -v.y * 190;
          if (i % 3 === 0) pts.push([a, b]);
          if (i) path.lineTo(a, b);
          else path.moveTo(a, b);
        }
        rails.push(pts);
        pen.lineWidth = j % 9 === 0 ? 1.12 : 0.68;
        pen.globalAlpha =
          (dark ? 0.29 : 0.24) * (0.73 + 0.27 * sin(j * 0.55 + t * 0.73)) * (j % 9 === 0 ? 1.35 : 1);
        pen.stroke(path);
      }
      pen.globalAlpha = dark ? 0.14 : 0.13;
      pen.lineWidth = 0.6;
      pen.beginPath();
      for (let i = 0; i < rails[0].length; i++) {
        rails.forEach((r, j) => (j ? pen.lineTo(...r[i]) : pen.moveTo(...r[i])));
      }
      pen.stroke();
      for (let j = 0; j <= rows; j += 6) {
        for (let i = 1; i < rails[j].length; i += 3) {
          const p = rails[j][i];
          const shine = (0.5 + 0.5 * cos(i * 0.42 + j * 0.51 - t * 1.15)) ** 5;
          pen.globalAlpha = 0.24 + 0.64 * shine;
          pen.fillStyle = dark ? "#64c8ff" : "#285fd9";
          pen.beginPath();
          pen.arc(...p, 0.9 + shine * 0.88, 0, 2 * PI);
          pen.fill();
          if (shine > 0.72) {
            const g = pen.createRadialGradient(...p, 0, ...p, 10);
            g.addColorStop(0, "#278bffab");
            g.addColorStop(1, "#287aff00");
            pen.fillStyle = g;
            pen.fillRect(p[0] - 10, p[1] - 10, 20, 20);
          }
        }
      }
      for (const [a, b, c, r] of stars) {
        v.set(a, b + sin(t * 0.5 + c) * 7, r * 150 - 75).applyMatrix4(projection);
        pen.globalAlpha = (0.4 + 0.3 * sin(t + c)) * (1 - abs(b) / 185);
        pen.fillStyle = dark ? "#94caff" : "#305ef0";
        pen.beginPath();
        pen.arc(v.x * 450, -v.y * 190, 0.45 + r * 0.95, 0, 2 * PI);
        pen.fill();
      }
      pen.globalAlpha = 1;
      // Leave a quiet area under the availability text and job title.
      pen.globalCompositeOperation = "destination-out";
      pen.save();
      pen.translate(-156, -91);
      pen.scale(1, 0.23);
      const quiet = pen.createRadialGradient(0, 0, 50, 0, 0, 216);
      quiet.addColorStop(0, "#000e");
      quiet.addColorStop(0.6, "#000b");
      quiet.addColorStop(1, "#0000");
      pen.fillStyle = quiet;
      pen.fillRect(-216, -216, 432, 432);
      pen.restore();
      const fade = pen.createLinearGradient(0, 38, 0, 114);
      fade.addColorStop(0, "#0000");
      fade.addColorStop(0.48, "#000e");
      fade.addColorStop(1, "#000");
      pen.fillStyle = fade;
      pen.fillRect(-450, 38, 900, 152);
      pen.globalCompositeOperation = "source-over";
    };
  }
  const paintName = makeNameBackdrop();
  function render() {
    paintName(time);
    const scale = Math.min(canvas.width / 650, canvas.height / 608);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height * 0.48);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const a = pitch;
    camera.position.set(0, 1000 * sin(a), 1000 * cos(a));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    group.rotation.y = yaw + 0.043 * sin(time * 0.55);
    group.position.y = 6 * sin(time * 0.9);
    layers.forEach((mesh, i) => {
      mesh.position.y = (i - 1) * (111 + 6 * sin(time * 1.4));
    });
    cubes.forEach(({ x, y, m, i }) => {
      m.position.set(x + sin(time * 0.64 + i) * 6, -(y + 8 * sin(time * 0.83 + i * 3)) / cos(a), 0);
      m.rotation.set(
        0.08 + i * 0.09,
        -0.72 + 0.22 * sin(time * 0.56 + i),
        -0.12 + cos(time * 0.47 + i) * 0.15,
      );
    });
    scene.updateMatrixWorld();
    backdrop(time);
    glow(0, 200, 220, "#144bff5c", 0.3);
    for (const c of cubes) satellite(c);
    layers.forEach((layer, i) => {
      if (i === 1) glow(0, 30, 300, "#0568ff80", 0.56);
      drawPlate(layer, i, time);
    });
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    if (running && !drag && dt < 0.032) {
      schedule();
      return;
    }
    last = now;
    if (running && !drag) time += dt;
    const dx = desired + offsetX - yaw,
      dy = tilt + offsetY - pitch;
    const ease = reduce.matches || drag ? 1 : 0.25;
    yaw += dx * ease;
    pitch += dy * ease;
    render();
    if ((running && !drag) || abs(dx) + abs(dy) > 0.0005) schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    schedule();
  }
  function setPlay(play) {
    running = play;
    motion.title = play ? "Pause animation" : "Play animation";
    motion.setAttribute("aria-label", motion.title);
    motion.querySelector("path").setAttribute("d", play ? "M8 6v12m8-12v12" : "M8 5L18 12L8 19Z");
    schedule();
  }
  motion.onclick = () => setPlay(!running);
  reduce.addEventListener("change", () => setPlay(!reduce.matches));
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, desired, tilt };
    offsetX = offsetY = 0;
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (drag) {
      desired = drag.desired + (e.clientX - drag.x) * 0.009;
      tilt = clamp(drag.tilt + (e.clientY - drag.y) * 0.004, 0.3, 0.63);
    } else if (running && e.pointerType === "mouse") {
      const r = canvas.getBoundingClientRect();
      offsetX = ((e.clientX - r.left) / r.width - 0.5) * 0.32;
      offsetY = ((e.clientY - r.top) / r.height - 0.5) * 0.07;
    }
    schedule();
  };
  canvas.onpointerleave = () => {
    offsetX = offsetY = 0;
    schedule();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    schedule();
  };
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowLeft") desired -= 0.2;
    else if (e.key === "ArrowRight") desired += 0.2;
    else if (e.key === "ArrowUp") tilt = clamp(tilt + 0.05, 0.3, 0.63);
    else if (e.key === "ArrowDown") tilt = clamp(tilt - 0.05, 0.3, 0.63);
    else if (e.key === "Home") {
      desired = -0.7;
      tilt = 0.51;
    } else return;
    e.preventDefault();
    schedule();
  };
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    schedule();
  }).observe(canvas.closest(".intro"));
  document.addEventListener("visibilitychange", schedule);
  resize();
  setPlay(running);
})();
