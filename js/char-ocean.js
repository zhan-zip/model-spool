/*
 * 字符海洋背景 —— Canvas 2D 动画
 * 鱼形参数（halfWidth 曲线、鳍三角、分区字符梯度 :;t%SX8#@、行波摆尾）移植自
 * jiezi1234/character-ocean（其引擎改编自 stackedlol/ascii-sharks），经作者确认用于课程作业。
 * 巡游路径、群游模拟、波浪场、涟漪与页面集成为本项目独立实现。
 *
 * 结构：字符波浪场铺"水" + 主鲨摆尾 + 小鲨群游（强排斥保持间距）+ 鼠标涟漪。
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
  const SCHOOL_SIZE = 5;
  const PERCEPTION = 150;
  const SEP_DIST = 130;       // 大间距：群内每条鲨保持身位
  const MAX_SPEED = 55;
  const pods = [];

  function initPods() {
    const centers = [
      { x: W * 0.68, y: H * 0.64 },
    ];
    const kinds = ['classic'];
    for (let p = 0; p < centers.length; p++) {
      const pod = [];
      for (let i = 0; i < SCHOOL_SIZE; i++) {
        const angle = Math.PI + (Math.random() - 0.5) * 0.8;
        pod.push({
          kind: kinds[p], len: 110 + Math.random() * 30,
          x: centers[p].x + (i - 2) * W * 0.065,
          y: centers[p].y + (i % 2) * H * 0.06 - (i - 2) * H * 0.025,
          vx: Math.cos(angle) * MAX_SPEED,
          vy: Math.sin(angle) * MAX_SPEED,
          angle: angle, speed: MAX_SPEED, turn: 0,
          phase: Math.random() * Math.PI * 2,
          id: p * 100 + i,
        });
      }
      pods.push(pod);
    }
  }

  function flock(b, pod, dt) {
    let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
    for (const other of pod) {
      if (other === b) continue;
      const dx = other.x - b.x, dy = other.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist > PERCEPTION) continue;
      ax += other.vx; ay += other.vy;
      cx += other.x; cy += other.y;
      if (dist < SEP_DIST && dist > 0.01) {
        const f = (SEP_DIST - dist) / SEP_DIST;
        sx -= (dx / dist) * f * 2.6;
        sy -= (dy / dist) * f * 2.6;
      }
      n++;
    }
    if (n === 0) return;
    const aliX = ax / n - b.vx, aliY = ay / n - b.vy;
    const cohX = cx / n - b.x, cohY = cy / n - b.y;
    b.vx += (aliX * 0.45 + cohX * 0.18 + sx * 7) * dt;
    b.vy += (aliY * 0.45 + cohY * 0.18 + sy * 7) * dt;
  }

  function steerBounds(b, dt) {
    const margin = 100, turn = 110;
    if (b.x < W * 0.52) b.vx += turn * dt;
    if (b.x > W - margin) b.vx -= turn * dt;
    if (b.y < H * 0.24) b.vy += turn * dt;
    if (b.y > H * 0.71) b.vy -= turn * dt;
  }

  // 鼠标靠近时驱散
  function applyMouse(b, dt) {
    if (!mouse.active) return;
    const dx = b.x - mouse.x, dy = b.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 160 && dist > 0.01) {
      const push = (160 - dist) / 160 * 240;
      b.vx += (dx / dist) * push * dt;
      b.vy += (dy / dist) * push * dt;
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
    if (e.pointerType === 'touch') return;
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

  function sampleFish(px, py, sh, time) {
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

  function drawFish(sh, time) {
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

    // 分桶：key = glyph + accent + alphaIdx + depthIdx → 收集格子坐标
    const buckets = {};
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const px = gx * FISH_CELL + FISH_CELL / 2, py = gy * FISH_CELL + FISH_CELL / 2;
        if (!sampleFish(px, py, sh, time)) continue;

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
        const key = glyph + code + alphaIdx + depthIdx;
        (buckets[key] || (buckets[key] = [])).push(px, py);
      }
    }

    for (const key in buckets) {
      const glyph = key[0];
      const code = key[1];
      const alphaIdx = +key[2];
      const dIdx = +key[3];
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
  function stepSim(dt, time) {
    for (const pod of pods) {
      for (const b of pod) {
        flock(b, pod, dt);
        steerBounds(b, dt);
        applyMouse(b, dt);
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > MAX_SPEED * 1.8) {
          b.vx = b.vx / sp * MAX_SPEED * 1.8;
          b.vy = b.vy / sp * MAX_SPEED * 1.8;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle = Math.atan2(b.vy, b.vx);
        b.phase += dt * 6;
      }
    }
    stepRipples(dt);
  }

  function render(time) {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawWaves(time);
    ctx.font = 'bold 12px "Courier New", monospace';
    shark.len = Math.min(W * 0.46, H * 1.05);
    shark.x = W * (0.48 + 0.015 * Math.sin(time * 0.55));
    shark.y = H * (0.46 + 0.026 * Math.sin(time * 0.7));
    shark.angle = Math.PI - 0.18 + 0.04 * Math.sin(time);
    shark.phase = time * 2.3;
    drawFish(shark, time);
    ctx.font = 'bold 10px "Courier New", monospace';
    for (const pod of pods) {
      for (const b of pod) drawFish(b, time);
    }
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
    stepSim(dt, time);
    render(time);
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
  initPods();
  refresh();
  reducedMotion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('toggle', refresh, true);
  window.addEventListener('resize', refresh);
})();
