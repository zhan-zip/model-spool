/*
 * 字符海洋背景 —— Canvas 2D 动画
 * 鱼形参数（halfWidth 曲线、鳍三角、分区字符梯度 :;t%SX8#@、行波摆尾）移植自
 * jiezi1234/character-ocean（其引擎改编自 stackedlol/ascii-sharks），经作者确认用于课程作业。
 * 巡游路径、群游模拟、波浪场、涟漪与页面集成为本项目独立实现。
 *
 * 结构：字符波浪场铺"水" + 分层巡游 + 小鲨群游+ 鼠标涟漪。
 * 性能：O(1) 解析采样（脊柱行波近似为解析偏移）+ 分桶批绘；限帧 30fps；切页暂停。
 * 无障碍：prefers-reduced-motion 时只渲染一帧静帧。
 */
(function () {
  const canvas = document.getElementById('oceanCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  /* ===== 配置（颜色与页面 token 同源的灰蓝色系） ===== */
  const WAVE_CELL = 30;                  // 波场网格边长（px）
  const FISH_CELL = 8;                  // 鱼层网格边长（px）
  const DT_STEP = 1 / 30;                // 模拟步长（30fps）
  const DT_MAX = 0.1;                    // 单帧时间上限，防切页后跳变
  const INK = '64, 78, 91';              // 页面文字灰蓝（用于波场/涟漪）
  const FISH_INK = '4, 38, 61';         // 鱼身墨蓝（比页面主色深一档，与网页内容区分）
  const FISH_EDGE = '11, 78, 105';      // 鱼轮廓描边：强调蓝
  const ACCENT = '157, 76, 38';         // 暖棕点缀（虎纹斑纹色）

  // 移植自 character-ocean 的字符梯度
  const SKIN_RAMP = ':;t%SX8#@';
  const FIN_GLYPHS = '%XtS';
  const RIDGE_GLYPHS = '@8%';
  const EDGE_HEAVY = ':;';
  const EDGE_LIGHT = '.,`\'';
  const MARK_GLYPHS = '#%@';
  const FISH_ALPHAS = [0.62, 0.76, 0.88, 0.95, 1.0];   // 全线再加深一档：铅字实墨
  const ALPHA_LEVELS = FISH_ALPHAS.length;

  /* ===== 画布尺寸 ===== */
  let wCols = 0, wRows = 0, fCols = 0, fRows = 0, W = 0, H = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wCols = Math.ceil(W / WAVE_CELL);
    wRows = Math.ceil(H / WAVE_CELL);
    fCols = Math.ceil(W / FISH_CELL);
    fRows = Math.ceil(H / FISH_CELL);
  }

  /* ===== 工具（移植自 character-ocean math.ts 同名函数） ===== */
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  /* ===== 鱼形参数（移植自 character-ocean SHAPES，s: 0 吻部 → 1 尾） ===== */
  function classicHalfWidth(s) {
    if (s < 0.13) return 0.09 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.95);
    if (s < 0.3) return 0.09 + 0.016 * smoothstep(0.13, 0.3, s);
    if (s < 0.84) return 0.019 + 0.087 * Math.pow(1 - (s - 0.3) / 0.54, 1.25);
    const k = (s - 0.84) / 0.16;
    return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
  }

  const SHAPES = {
    classic: {
      halfWidth: classicHalfWidth,
      pectoral: [0.15, 0.43, 0.55, 0.26], falcate: true,
      pelvic: [0.57, 0.65, 0.69, 0.085], caudal: 0.085,
      dorsal: [0.33, 0.47], secondDorsal: [0.71, 0.76],
      eye: [0.1, 0.14], gills: [0.19, 0.29],
    },
    tiger: {
      halfWidth: function (s) {
        if (s < 0.13) return 0.1 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.45);
        if (s < 0.3) return 0.1 + 0.014 * smoothstep(0.13, 0.3, s);
        if (s < 0.84) return 0.019 + 0.095 * Math.pow(1 - (s - 0.3) / 0.54, 1.2);
        const k = (s - 0.84) / 0.16;
        return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
      },
      pectoral: [0.15, 0.42, 0.53, 0.25], falcate: true,
      pelvic: [0.57, 0.65, 0.69, 0.085], caudal: 0.095,
      dorsal: [0.33, 0.46], secondDorsal: [0.71, 0.75],
      eye: [0.08, 0.12], gills: [0.19, 0.28],
    },
  };

  // FLAG 分区
  const F_BODY = 1, F_FIN = 3, F_RIDGE = 4, F_EYE = 5, F_MARK = 6, F_EDGE = 8;

  const shark = { kind: 'tiger', speed: 55 };
  const atlas = !!document.querySelector('.atlas');
  // 每条航线按屏宽设置体长、起点和游速，鱼尾完全离屏后再循环。
  const routes = [
    { size: .25, start: .89, level: .21, drift: .028 },
    { size: .23, start: .42, level: .76, drift: -.035 },
    { size: .23, start: 1.05, level: .76, drift: -.035 },
    { size: .25, start: .32, level: .24, drift: .028 }
  ];
  const school = Array.from({ length: 8 }, (_, i) => ({
    kind: 'classic', offset: i * .107, lane: (i % 3 - 1) * .028, drift: 0
  }));

  function swim(fish, x, y, vx, vy, phase) {
    fish.x = x;
    fish.y = y;
    fish.angle = Math.atan2(vy, vx);
    fish.phase = phase;
    fish.speed = 55;
  }

  // 用沿鱼身的包围框预留尾摆和鱼鳍的空间。横向靠近时渐进分离，较大的鱼让得少。
  const fishes = [routes[0], routes[3], shark, ...school, routes[1], routes[2]];
  function separate(dt) {
    for (const fish of fishes) {
      fish.cx = fish.x - Math.cos(fish.angle) * fish.len * .5;
      fish.cy = fish.y - Math.sin(fish.angle) * fish.len * .5;
      fish.radius = fish.len * .267 + 4;
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < fishes.length; i++) {
        const a = fishes[i];
        for (let j = i + 1; j < fishes.length; j++) {
          const b = fishes[j];
          const gap = Math.abs(a.cx - b.cx) - (a.len + b.len) * .5;
          if (gap > W * .12 || (a.offset !== undefined && b.offset !== undefined && gap > 12)) continue;
          const push = (a.radius + b.radius - (b.cy - a.cy)) * (1 - smoothstep(0, W * .12, gap));
          if (push <= 0) continue;
          const share = b.len / (a.len + b.len);
          a.cy -= push * share;
          b.cy += push * (1 - share);
        }
      }
    }
    for (const fish of fishes) {
      // 用短时间平滑消除方向改变时的跳动，离屏循环后重新定位。
      if (dt && Math.abs(fish.x - fish.lastX) < W / 2) {
        fish.cy = fish.lastY + (fish.cy - fish.lastY) * (1 - Math.exp(-6 * dt));
      }
      fish.lastX = fish.x;
      fish.lastY = fish.cy;
      fish.y = fish.cy + Math.sin(fish.angle) * fish.len * .5;
    }
  }

  function moveSchool(time, dt) {
    const speed = W * .065;
    for (const fish of school) {
      fish.len = Math.min(145, W * (.071 + fish.offset * .013));
      const x = W * (1.12 - (time * .065 + .88 - fish.offset) % 1.28);
      const phase = time * .65 - fish.offset * 8;
      const y = H * (.62 + fish.lane + .033 * Math.sin(phase));
      // 邻近鼠标时只向侧面缓慢让行，不反向倒游。
      const distance = Math.hypot(x - mouse.x, y - mouse.y);
      const avoid = mouse.active ? 65 * (1 - smoothstep(0, 155, distance)) : 0;
      const target = (fish.lane < 0 ? -1 : 1) * avoid;
      const vy = clamp((target - fish.drift) * 1.5, -speed * .35, speed * .35);
      fish.drift += vy * dt;
      swim(fish, x, y + fish.drift, -speed, H * .02145 * Math.cos(phase) + vy, time * 5 + fish.offset * 12);
    }
  }

  /* ===== 鼠标与涟漪 ===== */
  const mouse = { x: 0, y: 0, active: false };
  const ripples = [];

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  }, { passive: true });
  window.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('blur', function () { mouse.active = false; });

  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.target.closest('.node, dialog') || reducedMotion.matches) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 0, strength: 1 });
    if (ripples.length > 4) ripples.shift();
  }, { passive: true });

  function stepRipples(dt) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 220 * dt;
      rp.strength -= dt * 0.8;
      if (rp.strength <= 0) ripples.splice(i, 1);
    }
  }

  /* ===== 波浪场 ===== */
  function waveValue(px, py, time) {
    const v = Math.sin(px * 0.011 + time * 0.5) * 0.5
            + Math.sin(py * 0.013 - time * 0.32) * 0.3
            + Math.sin((px + py) * 0.006 + time * 0.22) * 0.2;
    return (v + 1) / 2;
  }

  /* ===== 鱼形采样（移植自 character-ocean sampleShark 分区逻辑）
     解析投影 O(1)：行波偏移近似为法向解析函数（非逐段脊柱） ===== */

  const hit = { flag: 0, shade: 0 };

  function sampleFish(px, py, sh) {
    const shape = SHAPES[sh.kind];
    const L = sh.len;
    // 局部坐标沿体轴由吻部指向尾部
    const cos = Math.cos(sh.angle), sin = Math.sin(sh.angle);
    const dx = px - sh.x, dy = py - sh.y;
    const lx = -(dx * cos + dy * sin);       // 头在行进方向，向尾部为正
    if (lx < 0 || lx > L) return false;
    const ly0 = -dx * sin + dy * cos;

    // 行波：法向解析偏移（移植 character-ocean 行波公式）
    const s0 = clamp(lx / (L * 0.93), 0, 1);
    const amp = L * 0.05 * (0.1 + 0.9 * Math.pow(s0, 1.8)) * clamp(sh.speed / 60, 0.5, 1.4);
    const off = amp * Math.sin(sh.phase - s0 * 5.2);
    const a = Math.abs(ly0 - off);
    const side = ly0 - off >= 0 ? 1 : -1;
    const s = clamp(lx / L, 0, 1);

    const w = shape.halfWidth(s) * L;

    if (a <= w) {
      const across = a / (w || 1);
      // 光照从左上：法向（垂直于体轴）乘所在侧符号
      const nx = -Math.sin(sh.angle) * side, ny = Math.cos(sh.angle) * side;
      const facing = (-nx * 0.6 - ny * 0.8) * across;
      let shade = 0.58 - across * across * 0.42 + facing * 0.26;
      let flag = F_BODY;
      if (s > shape.dorsal[0] && s < shape.dorsal[1] && across < 0.3) {
        flag = F_RIDGE; shade = 1;
      } else if (s > shape.secondDorsal[0] && s < shape.secondDorsal[1] && across < 0.4) {
        shade = Math.max(shade, 0.82);
      } else if (shape.eye && s > shape.eye[0] && s < shape.eye[1] && across > 0.6) {
        flag = F_EYE; shade = 0;
      } else if (across > 0.88) {
        // 轮廓描边：紧贴边缘一圈用强调蓝，勾出清晰外形
        hit.flag = F_EDGE; hit.shade = 0.55;
        return true;
      } else if (s > shape.gills[0] && s < shape.gills[1] && across > 0.58) {
        if (Math.floor(((s - shape.gills[0]) / (shape.gills[1] - shape.gills[0])) * 5) % 2 === 0) shade *= 0.45;
      } else if (s < 0.05) {
        shade = Math.max(shade, 0.7);  // 苍白吻尖
      } else if (sh.kind === 'tiger' && s > 0.2 && s < 0.9 && across < 0.85) {
        // 虎纹：波动竖条
        const wobble = 0.35 * Math.sin(a * 25 / L + s * 5);
        const bar = Math.sin(s * Math.PI * 2 * 9 + wobble);
        if (bar > 0.65 - 0.5 * smoothstep(0.2, 0.42, s) + 0.4 * smoothstep(0.8, 0.9, s)) flag = F_MARK;
      }
      hit.flag = flag; hit.shade = shade;
      return true;
    }

    // 胸鳍（镰刀形凹后缘）
    const tip = L * shape.pectoral[3];
    const p = shape.pectoral;
    if (
      inTriangle(lx, a, L * p[0], 0, L * p[1], 0, L * p[2], tip) &&
      !(shape.falcate && inTriangle(lx, a, L * p[1], 0, L * (p[1] + (p[2] - p[1]) * 0.33), tip * 0.55, L * p[2], tip))
    ) {
      hit.flag = F_FIN;
      hit.shade = 0.38 + 0.22 * (1 - clamp(a / tip, 0, 1));
      return true;
    }
    // 腹鳍 + 分叉尾鳍
    const v = shape.pelvic;
    if (
      inTriangle(lx, a, L * v[0], 0, L * v[1], 0, L * v[2], L * v[3]) ||
      (shape.caudal > 0 && inTriangle(lx, a, L * 0.86, 0, L * 0.95, 0, L, L * shape.caudal))
    ) {
      hit.flag = F_FIN;
      hit.shade = 0.36;
      return true;
    }
    return false;
  }

  /* ===== 绘制（分桶批绘：同字符同档一次 setFillStyle）
     深度分 5 档：屏幕上方（远）的鱼淡、下方（近）的鱼深，重叠时可区分 ===== */
  const DEPTH_LEVELS = 5;
  const DEPTH_STYLES = (function () {
    const all = SKIN_RAMP + FIN_GLYPHS + RIDGE_GLYPHS + EDGE_HEAVY + EDGE_LIGHT + MARK_GLYPHS;
    const levels = [];
    for (let d = 0; d < DEPTH_LEVELS; d++) {
      const mul = 0.72 + d * 0.07;  // 保留远近层次
      const ink = {}, edge = {}, acc = {};
      for (const g of all) {
        if (ink[g]) continue;
        ink[g] = FISH_ALPHAS.map(function (a) { return 'rgba(' + FISH_INK + ',' + (a * mul).toFixed(2) + ')'; });
        edge[g] = FISH_ALPHAS.map(function (a) { return 'rgba(' + FISH_EDGE + ',' + (a * mul).toFixed(2) + ')'; });
        acc[g] = FISH_ALPHAS.map(function (a) { return 'rgba(' + ACCENT + ',' + (a * mul).toFixed(2) + ')'; });
      }
      levels.push({ ink: ink, edge: edge, acc: acc });
    }
    return levels;
  })();

  function drawWaves(time) {
    ctx.font = '15px "Courier New", monospace';
    const threshold = 0.38;
    // 氛围底纹：极浅三档，若有若无，不抢鱼
    const waveAlphas = [0.07, 0.09, 0.11];
    for (let gy = 0; gy < wRows; gy++) {
      const py = gy * WAVE_CELL + WAVE_CELL / 2;
      for (let gx = 0; gx < wCols; gx++) {
        const px = gx * WAVE_CELL + WAVE_CELL / 2;
        const v = waveValue(px, py, time);
        if (v < threshold) continue;
        const idx = Math.min(2, Math.floor((v - threshold) / (1 - threshold) * 3));
        ctx.fillStyle = 'rgba(' + INK + ',' + waveAlphas[idx] + ')';
        ctx.fillText(SKIN_RAMP[idx], px, py);
      }
    }
  }

  function drawFish(sh) {
    const L = sh.len;
    const cos = Math.cos(sh.angle), sin = Math.sin(sh.angle);

    // 头在行进方向前端：包围盒中心 = 头 + 向后 L/2
    const cx = sh.x - cos * L * 0.45, cy = sh.y - sin * L * 0.45;
    const r = L * 0.65;
    const gx0 = Math.max(0, Math.floor((cx - r) / FISH_CELL)), gx1 = Math.min(fCols - 1, Math.ceil((cx + r) / FISH_CELL));
    const gy0 = Math.max(0, Math.floor((cy - r) / FISH_CELL)), gy1 = Math.min(fRows - 1, Math.ceil((cy + r) / FISH_CELL));

    // 深度档：屏幕下方（近处）的鱼更深
    const depthIdx = sh === shark ? DEPTH_LEVELS - 1 : clamp(Math.floor((sh.y / H) * DEPTH_LEVELS), 0, DEPTH_LEVELS - 1);
    const depthStyles = DEPTH_STYLES[depthIdx];

    // 分桶：key = glyph + accent + alphaIdx → 收集格子坐标
    const buckets = {};
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const px = gx * FISH_CELL + FISH_CELL / 2, py = gy * FISH_CELL + FISH_CELL / 2;
        if (!sampleFish(px, py, sh)) continue;

        let glyph, alphaIdx, code = 'N';
        switch (hit.flag) {
          case F_BODY:
            glyph = SKIN_RAMP[clamp(Math.floor((1 - hit.shade) * SKIN_RAMP.length), 0, SKIN_RAMP.length - 1)];
            alphaIdx = clamp(Math.floor(hit.shade * ALPHA_LEVELS), 0, ALPHA_LEVELS - 1);
            break;
          case F_RIDGE:
            glyph = RIDGE_GLYPHS[Math.min(2, Math.floor(hit.shade * 3))];
            alphaIdx = ALPHA_LEVELS - 1;
            break;
          case F_EYE:
            glyph = '@';
            alphaIdx = ALPHA_LEVELS - 1;
            break;
          case F_EDGE:
            glyph = '%';
            alphaIdx = ALPHA_LEVELS - 1;
            code = 'E';
            break;
          case F_FIN:
            glyph = FIN_GLYPHS[Math.min(3, Math.floor(hit.shade * 4))];
            alphaIdx = 2;
            break;
          case F_MARK:
            glyph = MARK_GLYPHS[Math.min(2, Math.floor(hit.shade * 3))];
            alphaIdx = ALPHA_LEVELS - 1;
            code = 'A';
            break;
          default:
            glyph = EDGE_HEAVY[0];
            alphaIdx = 1;
        }
        const key = glyph + code + alphaIdx;
        (buckets[key] || (buckets[key] = [])).push(px, py);
      }
    }

    for (const key in buckets) {
      const glyph = key[0];
      const code = key[1];
      const alphaIdx = +key[2];
      const table = code === 'A' ? depthStyles.acc : code === 'E' ? depthStyles.edge : depthStyles.ink;
      ctx.fillStyle = table[glyph][alphaIdx];
      const cells = buckets[key];
      for (let i = 0; i < cells.length; i += 2) {
        ctx.fillText(glyph, cells[i], cells[i + 1]);
      }
    }
  }

  function drawRipples() {
    const band = 14;
    for (const rp of ripples) {
      const gx0 = Math.floor((rp.x - rp.r - band) / FISH_CELL), gx1 = Math.ceil((rp.x + rp.r + band) / FISH_CELL);
      const gy0 = Math.floor((rp.y - rp.r - band) / FISH_CELL), gy1 = Math.ceil((rp.y + rp.r + band) / FISH_CELL);
      for (let gy = Math.max(0, gy0); gy <= Math.min(fRows - 1, gy1); gy++) {
        for (let gx = Math.max(0, gx0); gx <= Math.min(fCols - 1, gx1); gx++) {
          const px = gx * FISH_CELL + FISH_CELL / 2, py = gy * FISH_CELL + FISH_CELL / 2;
          const dist = Math.hypot(px - rp.x, py - rp.y);
          const edge = Math.abs(dist - rp.r);
          if (edge > band) continue;
          const glyph = SKIN_RAMP[Math.min(SKIN_RAMP.length - 1, Math.floor(waveValue(px, py, 0) * SKIN_RAMP.length))];
          const a = Math.min(0.85, FISH_ALPHAS[1] + (1 - edge / band) * rp.strength * 0.5);
          ctx.fillStyle = 'rgba(' + INK + ',' + a.toFixed(2) + ')';
          ctx.fillText(glyph, px, py);
        }
      }
    }
  }

  /* ===== 模拟与渲染 ===== */
  function render(time, dt = 0) {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawWaves(time);

    for (const fish of routes) {
      fish.kind = 'classic';
      fish.len = Math.min(fish.size * W, H * .33);
      const span = W + fish.len + 20;
      const vx = fish.drift * W;
      const travel = ((fish.start * W + vx * time) % span + span) % span;
      const x = travel - (vx < 0 ? fish.len : 0) - 10;
      const phase = time * .36 + fish.start * 9;
      swim(fish, x, H * (fish.level + .024 * Math.sin(phase)), vx, H * .00864 * Math.cos(phase), time * 3 + fish.start * 8);
    }

    shark.len = Math.min(W * 0.46, H * .65);
    shark.x = W * (0.48 + 0.015 * Math.sin(time * 0.55));
    shark.y = H * (0.47 + 0.026 * Math.sin(time * 0.7));
    shark.angle = Math.PI - 0.12 + 0.04 * Math.sin(time);
    shark.phase = time * 2.3;
    moveSchool(time, dt);
    separate(dt);

    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.globalAlpha = atlas ? .95 : .65;
    routes.forEach(drawFish);
    ctx.globalAlpha = 1;
    school.forEach(drawFish);
    ctx.font = 'bold 12px "Courier New", monospace';
    drawFish(shark);
    drawRipples();
  }

  // 只在达到绘制间隔时更新，避免高刷屏重复绘制同一帧。
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, time = 0, frameId;

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, DT_MAX);
    if (dt < DT_STEP - 0.001) return;
    last = now;
    time += dt;
    stepRipples(dt);
    render(time, dt);
  }

  function refresh() {
    cancelAnimationFrame(frameId);
    if (document.hidden) return;
    if (W !== innerWidth || H !== innerHeight) resize();
    render(time);
    if (document.querySelector('dialog[open]')) return;
    last = performance.now();
    if (!reducedMotion.matches) frameId = requestAnimationFrame(frame);
  }

  resize();
  refresh();
  reducedMotion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('toggle', refresh, true);
  window.addEventListener('resize', refresh);
})();
