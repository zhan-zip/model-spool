/*
 * 模型线轴 —— 交互脚本
 * 功能：时间轴节点动态生成、点击缩放定位、模型列表弹窗、模型详情面板（可上/下一个切换）、
 *      悬浮模型名更换页面背景、上/下一个节点切换、URL 参数直达节点。
 * 数据来源：下方 categories 常量（课程作业为纯前端项目，模型数据写死在本地）。
 * 外链说明：links 中的 URL 均经本机浏览器逐一实测可达（国内网络环境）；
 *           厂商官网仅保留国内可直连的（deepseek.com / chat.qwen.ai），
 *           其余厂商统一指向百度百科词条，避免境外站点打不开报错。
 */

// 六个固定节点：主流大模型厂商，models 为各厂商发布过的代表性模型
const categories = [
  {
    name: 'DeepSeek', desc: '开源性价比之王',
    links: [
      { label: '官方页面 ↗', url: 'https://www.deepseek.com/' },
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/DeepSeek' }
    ],
    models: [
      {
        title: 'DeepSeek V2', image: 'images/ai-1.svg?v=2', date: '2024-05',
        desc: '首个大规模落地的 MLA + MoE 架构模型，把推理成本压低了一个数量级，被社区称为"AI 价格战"的起点。',
        specs: ['MoE 总参 236B', '激活 21B', 'MLA 注意力']
      },
      {
        title: 'DeepSeek V3', image: 'images/ai-2.svg?v=2', date: '2024-12',
        desc: '671B MoE、37B 激活，以极低的训练成本在综合能力上跻身一线，开源模型首次正面比肩闭源旗舰。',
        specs: ['671B / 37B 激活', '128K 上下文', 'FP8 训练']
      },
      {
        title: 'DeepSeek R1', image: 'images/ai-3.svg?v=2', date: '2025-01',
        desc: '纯强化学习驱动的推理模型，思维链公开可见，数学与代码成绩比肩 o1，MIT 协议开源震动全球社区。',
        specs: ['强化学习推理', 'MIT 开源', '思维链可见']
      },
      {
        title: 'DeepSeek V3.1', image: 'images/ai-4.svg?v=2', date: '2025-08',
        desc: '混合推理架构：思考与非思考模式一键切换，工具调用与 Agent 能力补齐。',
        specs: ['混合推理', '128K 上下文', 'Agent 工具调用']
      },
      {
        title: 'DeepSeek V4 Flash', image: 'images/ai-1.svg?v=2', date: '2025-12',
        desc: '课程示例条目：设想中的新一代轻量高速模型，用于展示本页面的信息卡交互。',
        specs: ['示例数据', '课程占位']
      }
    ]
  },
  {
    name: 'Claude', desc: '长文本与对齐的标杆',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/Claude' }
    ],
    models: [
      {
        title: 'Claude 3 Opus', image: 'images/ai-2.svg?v=2', date: '2024-03',
        desc: 'Anthropic 旗舰，长文本理解与细腻写作在发布时是公认标杆。',
        specs: ['200K 上下文', '复杂推理', '多模态']
      },
      {
        title: 'Claude 3.5 Sonnet', image: 'images/ai-4.svg?v=2', date: '2024-06',
        desc: '性价比与编码能力跃升，Artifacts 实时预览让对话直接生成可运行的作品。',
        specs: ['200K 上下文', 'Artifacts', '编码强']
      },
      {
        title: 'Claude 3.7 Sonnet', image: 'images/ai-1.svg?v=2', date: '2025-02',
        desc: '首个混合推理 Claude：标准回答与扩展思考在同一模型内自由切换。',
        specs: ['扩展思考', '混合推理', '编码强']
      },
      {
        title: 'Claude 4', image: 'images/ai-3.svg?v=2', date: '2025-05',
        desc: '长时程智能体任务能力大幅增强，连续数小时的编程与检索不再走样。',
        specs: ['智能体编程', '长时程任务', '200K 上下文']
      }
    ]
  },
  {
    name: 'GPT', desc: '掀开大模型时代序幕',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/GPT-4' },
      { label: 'ChatGPT 百科 ↗', url: 'https://baike.baidu.com/item/ChatGPT' }
    ],
    models: [
      {
        title: 'GPT-3.5', image: 'images/ai-3.svg?v=2', date: '2022-11',
        desc: 'ChatGPT 的载体，两个月一亿用户，生成式 AI 由此进入大众视野。',
        specs: ['RLHF 对话', '175B 级', '现象级出圈']
      },
      {
        title: 'GPT-4', image: 'images/ai-1.svg?v=2', date: '2023-03',
        desc: '考试级能力跃升与图像理解，此后一年仍是长青的基准模型。',
        specs: ['多模态', '32K 上下文', '专业考试级']
      },
      {
        title: 'GPT-4o', image: 'images/ai-2.svg?v=2', date: '2024-05',
        desc: '"o" for omni：文本、语音、视觉端到端原生统一，实时语音对话首次逼近真人节奏。',
        specs: ['全模态原生', '实时语音', '端到端']
      },
      {
        title: 'o1', image: 'images/ai-4.svg?v=2', date: '2024-09',
        desc: '推理时计算范式的开创者：思考越久，答案越准，奥赛与博士级题目大幅跃升。',
        specs: ['CoT 强化学习', '奥赛级推理', '思考时间换准确率']
      }
    ]
  },
  {
    name: 'Gemini', desc: '多模态的原生探索者',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/Gemini' }
    ],
    models: [
      {
        title: 'Gemini 1.0', image: 'images/ai-4.svg?v=2', date: '2023-12',
        desc: '原生多模态三尺寸家族：Ultra / Pro / Nano，从数据中心到手机端一次铺开。',
        specs: ['原生多模态', '三尺寸家族']
      },
      {
        title: 'Gemini 1.5 Pro', image: 'images/ai-2.svg?v=2', date: '2024-02',
        desc: '百万 token 上下文首发，一小时内视频、整库代码都能"大海捞针"。',
        specs: ['1M 上下文', 'MoE 架构', '多模态检索']
      },
      {
        title: 'Gemini 2.0 Flash', image: 'images/ai-3.svg?v=2', date: '2024-12',
        desc: '代理时代的第一步：原生工具调用、实时多模态流式交互。',
        specs: ['原生工具调用', '流式多模态', 'Flash 速度']
      }
    ]
  },
  {
    name: 'Qwen', desc: '通义千问，深耕中文生态',
    links: [
      { label: '官方页面 ↗', url: 'https://chat.qwen.ai/' },
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/%E9%80%9A%E4%B9%89%E5%8D%83%E9%97%AE' }
    ],
    models: [
      {
        title: 'Qwen1.5', image: 'images/ai-2.svg?v=2', date: '2024-02',
        desc: '0.5B-110B 全尺寸矩阵一次开源，为多语言与微调生态铺路。',
        specs: ['全尺寸矩阵', '开源生态']
      },
      {
        title: 'Qwen2', image: 'images/ai-3.svg?v=2', date: '2024-06',
        desc: 'Apache 2.0 协议开源，登顶 Hugging Face 下载榜，中文基座的事实标准。',
        specs: ['Apache 2.0', '0.5B-72B', '下载榜首']
      },
      {
        title: 'Qwen2.5', image: 'images/ai-1.svg?v=2', date: '2024-09',
        desc: '代码与数学专项强化，Qwen2.5-Coder 成为本地编程助手的主力基座。',
        specs: ['Coder / Math 分支', '128K 上下文', '中文强']
      },
      {
        title: 'Qwen3', image: 'images/ai-4.svg?v=2', date: '2025-04',
        desc: '混合思考模式与 MoE 全家桶，思考/非思考一键切换，开源生态再扩容。',
        specs: ['MoE 家族', '混合思考', '119 种语言']
      }
    ]
  },
  {
    name: 'LLaMA', desc: '开源社区的地基',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/LLaMA' }
    ],
    models: [
      {
        title: 'LLaMA 2', image: 'images/ai-3.svg?v=2', date: '2023-07',
        desc: 'Meta 开源转折点：首批可商用的开放权重基座，微调生态自此爆发。',
        specs: ['7B-70B', '可商用', '对话微调版']
      },
      {
        title: 'LLaMA 3', image: 'images/ai-1.svg?v=2', date: '2024-04',
        desc: '15T token 从头重训，8B 与 70B 两档性能直逼上一代旗舰。',
        specs: ['8B / 70B', '15T token', '多语言']
      },
      {
        title: 'LLaMA 3.1', image: 'images/ai-2.svg?v=2', date: '2024-07',
        desc: '405B 开放权重发布，开放阵营第一次拥有正面挑战闭源旗舰的旗舰。',
        specs: ['405B 旗舰', '128K 上下文', '开放权重']
      }
    ]
  }
];

// 扁平化所有模型（详情面板的上/下一个切换按此顺序环绕）
const flatModels = [];
for (const cat of categories) {
  for (const model of cat.models) {
    flatModels.push({
      vendor: cat.name,
      vendorDesc: cat.desc,
      links: cat.links,
      title: model.title,
      image: model.image,
      date: model.date,
      desc: model.desc,
      specs: model.specs
    });
  }
}

// 数据由写死的常量直接填充：节点计数与列表沿用 models 结构
for (const cat of categories) {
  cat.count = cat.models.length;
  cat.articles = cat.models.map((m, i) => ({
    id: i + 1,
    title: m.title,
    firstPicture: m.image,
    flatIndex: flatModels.findIndex(f => f.title === m.title && f.vendor === cat.name)
  }));
}

/* ===== 时间轴常量 ===== */
const BASE_OFFSET = 80;
const UNIT = 30;
const ZOOM_SCALE = 2.1;
const POPUP_WIDTH = 240;
const SIDE_MARGIN_PERCENT = 5;

const nodesContainer = document.getElementById('nodesContainer');
const timelineZoom = document.getElementById('timelineZoom');
const popup = document.getElementById('popup');
const popupTitle = document.getElementById('popupTitle');
const popupList = document.getElementById('popupList');
const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const zoomMask = document.getElementById('zoomMask');

let currentZoomedNode = null;
let isZoomed = false;
let isAnimating = false;

// 连线长度 = 基准长度 + 文章数 × 单位长度
function getNodeOffset(count) {
  return BASE_OFFSET + count * UNIT;
}

/* ===== 动态生成节点 ===== */
function buildNodes() {
  const nodeCount = categories.length;
  const start = SIDE_MARGIN_PERCENT;
  const end = 100 - SIDE_MARGIN_PERCENT;
  const step = (end - start) / (nodeCount - 1);

  const fragment = document.createDocumentFragment();

  categories.forEach((cat, idx) => {
    const offset = getNodeOffset(cat.count);
    const nodeDiv = document.createElement('div');
    nodeDiv.className = 'node';
    nodeDiv.style.left = `${start + idx * step}%`;
    nodeDiv.classList.add(idx % 2 === 0 ? 'above' : 'below');
    const translateY = idx % 2 === 0 ? -offset : offset;
    nodeDiv.style.transform = `translateX(-50%) translateY(${translateY}px)`;

    const dot = document.createElement('div');
    dot.className = 'node-dot';

    const line = document.createElement('div');
    line.className = 'node-line';
    line.style.height = `${offset - 6}px`;

    const info = document.createElement('div');
    info.className = 'node-info';

    const name = document.createElement('div');
    name.className = 'node-name';
    name.textContent = cat.name;

    const desc = document.createElement('div');
    desc.className = 'node-desc';
    desc.textContent = cat.desc || '';

    const count = document.createElement('div');
    count.className = 'node-count';
    count.innerHTML = `发布过 <span class="count-num">${cat.count}</span> 个模型`;

    info.appendChild(name);
    info.appendChild(desc);
    info.appendChild(count);

    nodeDiv.appendChild(dot);
    nodeDiv.appendChild(line);
    nodeDiv.appendChild(info);

    nodeDiv.dataset.name = cat.name;
    nodeDiv.dataset.index = idx;

    nodeDiv.addEventListener('click', (e) => {
      e.stopPropagation();
      zoomToNode(nodeDiv, cat);
    });

    fragment.appendChild(nodeDiv);
  });

  nodesContainer.appendChild(fragment);
}

/* ===== 弹窗 ===== */
function hidePopup() {
  popup.classList.remove('visible');
}

function showPopup(node, cat) {
  const rect = node.getBoundingClientRect();
  let left, top;
  const nodeIndex = parseInt(node.dataset.index);

  if (nodeIndex === 0) {
    const rightSpace = window.innerWidth - rect.right;
    if (rightSpace < POPUP_WIDTH + 20) {
      left = rect.left - POPUP_WIDTH - 12;
    } else {
      left = rect.right + 170;
    }
  } else {
    left = rect.left - POPUP_WIDTH - 35;
    if (left < 10) left = 10;
  }
  top = rect.top;
  if (top + 200 > window.innerHeight) top = window.innerHeight - 210;
  if (top < 10) top = 10;
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;

  popupTitle.textContent = cat.name;

  if (cat.articles.length === 0) {
    popupList.innerHTML = '<li class="empty-tip">这一轴还没有模型</li>';
  } else {
    popupList.innerHTML = cat.articles.map(a =>
      `<li><a href="#" data-flat="${a.flatIndex}" data-image="${a.firstPicture || ''}" title="查看详情">${a.title}</a></li>`
    ).join('');
  }

  popup.classList.remove('visible');
  void popup.offsetWidth;
  popup.classList.add('visible');

  // 悬浮模型名：页面背景渐变为该模型配图；点击打开详情面板
  setTimeout(() => {
    const items = popupList.querySelectorAll('li a');
    items.forEach(item => {
      const imgUrl = item.dataset.image;
      if (imgUrl) {
        item.addEventListener('mouseenter', () => {
          document.body.style.backgroundImage = `url(${imgUrl})`;
          document.body.style.backgroundSize = 'cover';
          document.body.style.backgroundPosition = 'center';
          document.body.style.backgroundBlendMode = 'overlay';
        });
        item.addEventListener('mouseleave', () => {
          document.body.style.backgroundImage = '';
        });
      }
      item.addEventListener('click', (e) => {
        e.preventDefault();
        openDetail(+item.dataset.flat);
      });
    });
  }, 50);
}

/* ===== 缩放定位 ===== */
function updateNavButtons() {
  if (!isZoomed) {
    navPrev.classList.remove('visible');
    navNext.classList.remove('visible');
    return;
  }
  navPrev.classList.add('visible');
  navNext.classList.add('visible');
  const currentIndex = parseInt(currentZoomedNode.dataset.index);
  navPrev.classList.toggle('disabled', currentIndex === 0);
  navNext.classList.toggle('disabled', currentIndex === categories.length - 1);
}

function applyZoomTransform(node) {
  const rect = node.getBoundingClientRect();
  const nodeCenterX = rect.left + rect.width / 2;
  const nodeCenterY = rect.top + rect.height / 2;
  const deltaX = window.innerWidth / 2 - nodeCenterX;
  const deltaY = window.innerHeight / 2 - nodeCenterY;

  let currentTranslateX = 0, currentTranslateY = 0;
  const transform = timelineZoom.style.transform;
  const match = transform.match(/translate\(([^,]+),([^)]+)\)/);
  if (match) {
    currentTranslateX = parseFloat(match[1]);
    currentTranslateY = parseFloat(match[2]);
  }

  const newTranslateX = currentTranslateX + (deltaX / ZOOM_SCALE);
  const newTranslateY = currentTranslateY + (deltaY / ZOOM_SCALE);

  timelineZoom.style.transform = `scale(${ZOOM_SCALE}) translate(${newTranslateX}px, ${newTranslateY}px)`;
}

function zoomToNode(node, cat) {
  if (isAnimating) return;
  if (currentZoomedNode === node && isZoomed) {
    hidePopup();
    showPopup(node, cat);
    return;
  }

  isAnimating = true;
  hidePopup();
  applyZoomTransform(node);
  zoomMask.classList.add('active');

  const onTransitionEnd = () => {
    timelineZoom.removeEventListener('transitionend', onTransitionEnd);
    isZoomed = true;
    currentZoomedNode = node;
    updateNavButtons();
    showPopup(node, cat);
    isAnimating = false;
  };
  timelineZoom.addEventListener('transitionend', onTransitionEnd, { once: true });
  // 兜底：reduced-motion 或异常情况下 transitionend 可能不触发
  setTimeout(() => {
    if (isAnimating) {
      timelineZoom.removeEventListener('transitionend', onTransitionEnd);
      onTransitionEnd();
    }
  }, 500);
}

function resetView() {
  if (isAnimating) return;
  isAnimating = true;
  hidePopup();
  timelineZoom.style.transform = 'scale(1) translate(0, 0)';
  zoomMask.classList.remove('active');
  const onResetEnd = () => {
    timelineZoom.removeEventListener('transitionend', onResetEnd);
    isZoomed = false;
    currentZoomedNode = null;
    navPrev.classList.remove('visible');
    navNext.classList.remove('visible');
    isAnimating = false;
  };
  timelineZoom.addEventListener('transitionend', onResetEnd, { once: true });
  setTimeout(() => {
    if (isAnimating) {
      timelineZoom.removeEventListener('transitionend', onResetEnd);
      onResetEnd();
    }
  }, 500);
}

/* ===== 上一个 / 下一个 ===== */
function goPrev() {
  if (!isZoomed || isAnimating) return;
  const currentIndex = parseInt(currentZoomedNode.dataset.index);
  if (currentIndex <= 0) return;
  const prevNode = document.querySelector(`.node[data-index='${currentIndex - 1}']`);
  if (prevNode) zoomToNode(prevNode, categories[currentIndex - 1]);
}

function goNext() {
  if (!isZoomed || isAnimating) return;
  const currentIndex = parseInt(currentZoomedNode.dataset.index);
  if (currentIndex >= categories.length - 1) return;
  const nextNode = document.querySelector(`.node[data-index='${currentIndex + 1}']`);
  if (nextNode) zoomToNode(nextNode, categories[currentIndex + 1]);
}

// 保留全局点击监听：点空白处退出缩放（遮罩本身已改为点击穿透）
document.addEventListener('click', (e) => {
  const isNode = e.target.closest('.node');
  const isPopup = e.target.closest('.popup');
  const isNavBtn = e.target.closest('.nav-switch');
  const isDetail = e.target.closest('.detail-overlay');
  if (!isNode && !isPopup && !isNavBtn && !isDetail && isZoomed && !isAnimating) {
    resetView();
  }
});

navPrev.addEventListener('click', goPrev);
navNext.addEventListener('click', goNext);

buildNodes();

/* ===== 模型详情面板（B 站风：可"上/下一个模型"切换） ===== */
const detailOverlay = document.getElementById('detailOverlay');
const detailBanner = document.getElementById('detailBanner');
const detailVendor = document.getElementById('detailVendor');
const detailTitle = document.getElementById('detailTitle');
const detailMeta = document.getElementById('detailMeta');
const detailDesc = document.getElementById('detailDesc');
const detailActions = document.getElementById('detailActions');
const detailPos = document.getElementById('detailPos');
const detailPrevBtn = document.getElementById('detailPrev');
const detailNextBtn = document.getElementById('detailNext');
const detailCloseBtn = document.getElementById('detailClose');

let currentDetailIdx = -1;

function openDetail(idx) {
  const n = flatModels.length;
  currentDetailIdx = ((idx % n) + n) % n;
  const m = flatModels[currentDetailIdx];

  // 头图（模型配图铺满横幅）
  detailBanner.style.backgroundImage = `url(${m.image})`;
  detailBanner.style.backgroundSize = 'cover';
  detailBanner.style.backgroundPosition = 'center';

  detailVendor.textContent = `${m.vendor} · ${m.vendorDesc}`;
  detailTitle.textContent = m.title;
  // 元信息 chips：发布日期 + 关键参数
  detailMeta.innerHTML =
    `<span class="chip chip-accent">${m.date}</span>` +
    m.specs.map(s => `<span class="chip">${s}</span>`).join('');
  detailDesc.textContent = m.desc;
  // 外链按钮按厂商数据动态生成（均经实测可达）
  detailActions.innerHTML = m.links.map(l =>
    `<a class="detail-link" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`
  ).join('');
  detailPos.textContent = `${currentDetailIdx + 1} / ${n}`;

  detailOverlay.hidden = false;
  requestAnimationFrame(() => detailOverlay.classList.add('open'));
  document.body.style.overflow = 'hidden';
  detailCloseBtn.focus();
}

function closeDetail() {
  detailOverlay.classList.remove('open');
  setTimeout(() => { detailOverlay.hidden = true; }, 250);
  document.body.style.overflow = '';
}

function stepDetail(delta) {
  if (currentDetailIdx < 0) return;
  openDetail(currentDetailIdx + delta);
}

detailPrevBtn.addEventListener('click', () => stepDetail(-1));
detailNextBtn.addEventListener('click', () => stepDetail(1));
detailCloseBtn.addEventListener('click', closeDetail);
detailOverlay.addEventListener('click', (e) => {
  if (e.target === detailOverlay) closeDetail();
});
document.addEventListener('keydown', (e) => {
  if (detailOverlay.hidden) return;
  if (e.key === 'Escape') closeDetail();
  if (e.key === 'ArrowLeft') stepDetail(-1);
  if (e.key === 'ArrowRight') stepDetail(1);
});

/* ===== URL 参数直达：bobbin.html?type=DeepSeek ===== */
function getUrlParameter(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

document.addEventListener('DOMContentLoaded', function () {
  const typeName = getUrlParameter('type');
  if (typeName) {
    const targetNode = Array.from(document.querySelectorAll('.node')).find(node => {
      return node.querySelector('.node-info')?.innerText.includes(typeName);
    });
    if (targetNode) {
      const targetCat = categories.find(cat => cat.name === typeName);
      if (targetCat) {
        setTimeout(() => {
          zoomToNode(targetNode, targetCat);
        }, 100);
      }
    }
  }
});
