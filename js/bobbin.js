// 各系列内按发布时间排列。
const categories = [
  {
    name: 'DeepSeek', desc: '稀疏架构与推理',
    links: [
      { label: '官方页面 ↗', url: 'https://www.deepseek.com/' },
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/DeepSeek' }
    ],
    models: [
      {
        title: 'DeepSeek V2', image: 'images/ai-1.svg', date: '2024-05',
        desc: 'V2 使用 MLA 压缩推理时需要缓存的信息。模型共有 2360 亿个参数，处理每个词元时约有 210 亿个参数参与计算。',
        specs: ['MoE 总参 236B', '激活 21B', 'MLA 注意力']
      },
      {
        title: 'DeepSeek V3', image: 'images/ai-2.svg', date: '2024-12',
        desc: 'V3 沿用了 V2 的混合专家架构。总参数量增加到 6710 亿，每个词元激活约 370 亿个参数。',
        specs: ['671B / 37B 激活', '128K 上下文', 'FP8 训练']
      },
      {
        title: 'DeepSeek R1', image: 'images/ai-3.svg', date: '2025-01',
        desc: 'R1 结合冷启动数据和多阶段强化学习，训练模型解答数学题和编写代码。',
        specs: ['强化学习推理', 'MIT 开源', '思维链可见']
      },
      {
        title: 'DeepSeek V3.1', image: 'images/ai-4.svg', date: '2025-08',
        desc: 'V3.1 把思考和非思考两种模式放在同一个模型里。用户可以按任务选择模式，也可以让模型调用工具。',
        specs: ['混合推理', '128K 上下文', 'Agent 工具调用']
      },
      {
        title: 'DeepSeek V3.2', image: 'images/ai-1.svg', date: '2025-12',
        desc: 'V3.2 引入稀疏注意力机制，减少处理长文本时的计算量。模型在推理过程中也能调用工具。',
        specs: ['稀疏注意力', '工具调用']
      }
    ]
  },
  {
    name: 'Claude', desc: '长文本与编程',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/Claude' }
    ],
    models: [
      {
        title: 'Claude 3 Opus', image: 'images/ai-2.svg', date: '2024-03',
        desc: 'Opus 是 Claude 3 系列中的一款模型，可以结合图片和文字回答问题，例如从图表中提取数据。',
        specs: ['200K 上下文', '复杂推理', '多模态']
      },
      {
        title: 'Claude 3.5 Sonnet', image: 'images/ai-4.svg', date: '2024-06',
        desc: 'Claude 3.5 Sonnet 发布时，Claude 网页端同时推出了 Artifacts 预览功能。用户可以在对话旁查看生成的网页和代码。',
        specs: ['200K 上下文', 'Artifacts', '代码生成']
      },
      {
        title: 'Claude 3.7 Sonnet', image: 'images/ai-1.svg', date: '2025-02',
        desc: '用户可选择直接回答或开启扩展思考，还可以通过 API 设置用于推理的词元预算。',
        specs: ['扩展思考', '混合推理', '代码生成']
      },
      {
        title: 'Claude 4', image: 'images/ai-3.svg', date: '2025-05',
        desc: 'Claude 4 包括 Opus 4 和 Sonnet 4。两款模型都能在推理过程中调用工具，例如检索资料或执行代码。',
        specs: ['智能体编程', '长时程任务', '200K 上下文']
      }
    ]
  },
  {
    name: 'GPT', desc: '对话与通用推理',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/GPT-4' },
      { label: 'ChatGPT 百科 ↗', url: 'https://baike.baidu.com/item/ChatGPT' }
    ],
    models: [
      {
        title: 'GPT-3.5', image: 'images/ai-3.svg', date: '2022-11',
        desc: '最初的 ChatGPT 使用 GPT-3.5 系列模型。模型经过对话微调，能根据上下文回答追问。',
        specs: ['RLHF 对话', '指令微调', '多轮对话']
      },
      {
        title: 'GPT-4', image: 'images/ai-1.svg', date: '2023-03',
        desc: 'GPT-4 可以接收文字和图片，以文字作答。例如，用户可以上传草图，请模型解释图中的布局。',
        specs: ['多模态', '32K 上下文', '图像理解']
      },
      {
        title: 'GPT-4o', image: 'images/ai-2.svg', date: '2024-05',
        desc: 'GPT-4o 中的 o 取自 omni。模型可以处理语音、图像和文字，支持实时语音对话。',
        specs: ['全模态原生', '实时语音', '端到端']
      },
      {
        title: 'o1-preview', image: 'images/ai-4.svg', date: '2024-09',
        desc: 'o1-preview 在给出答案前会花时间推理，适合需要多步求解的数学题和编程题。',
        specs: ['CoT 强化学习', '数学推理', '代码生成']
      }
    ]
  },
  {
    name: 'Gemini', desc: '原生多模态',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/Gemini' }
    ],
    models: [
      {
        title: 'Gemini 1.0', image: 'images/ai-4.svg', date: '2023-12',
        desc: 'Gemini 1.0 分为 Ultra、Pro 和 Nano 三个版本。其中 Nano 面向手机等设备，可在本地运行。',
        specs: ['原生多模态', '三尺寸家族']
      },
      {
        title: 'Gemini 1.5 Pro', image: 'images/ai-2.svg', date: '2024-02',
        desc: 'Gemini 1.5 Pro 支持长上下文。用户可以提交一段视频，再询问某个场景出现的时间。',
        specs: ['1M 上下文', 'MoE 架构', '多模态检索']
      },
      {
        title: 'Gemini 2.0 Flash', image: 'images/ai-3.svg', date: '2024-12',
        desc: 'Gemini 2.0 Flash 支持调用工具。模型可以根据用户的问题发起搜索，或调用代码执行工具完成计算。',
        specs: ['原生工具调用', '流式多模态', '搜索']
      }
    ]
  },
  {
    name: 'Qwen', desc: '中文与多语言',
    links: [
      { label: '官方页面 ↗', url: 'https://chat.qwen.ai/' },
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/%E9%80%9A%E4%B9%89%E5%8D%83%E9%97%AE' }
    ],
    models: [
      {
        title: 'Qwen1.5', image: 'images/ai-2.svg', date: '2024-02',
        desc: 'Qwen1.5 提供多种参数规模的基础模型和对话模型，用户可以按显存容量选择版本。',
        specs: ['多种参数规模', '对话微调']
      },
      {
        title: 'Qwen2', image: 'images/ai-3.svg', date: '2024-06',
        desc: 'Qwen2 同时提供稠密模型和混合专家模型，参数规模从 5 亿到 720 亿不等。不同版本的许可条款有所区别。',
        specs: ['稠密模型', '0.5B-72B', '混合专家']
      },
      {
        title: 'Qwen2.5', image: 'images/ai-1.svg', date: '2024-09',
        desc: '除通用模型外，Qwen2.5 系列还提供面向编程的 Coder 和面向数学推理的 Math 版本。',
        specs: ['Coder / Math 分支', '128K 上下文', '中文处理']
      },
      {
        title: 'Qwen3', image: 'images/ai-4.svg', date: '2025-04',
        desc: 'Qwen3 支持思考和非思考两种模式。处理多步推理问题时可以开启思考，日常问答时可以关闭。',
        specs: ['MoE 家族', '混合思考', '119 种语言']
      }
    ]
  },
  {
    name: 'LLaMA', desc: '开放权重与微调',
    links: [
      { label: '百科词条 ↗', url: 'https://baike.baidu.com/item/LLaMA' }
    ],
    models: [
      {
        title: 'LLaMA 2', image: 'images/ai-3.svg', date: '2023-07',
        desc: 'Meta 发布了 70 亿、130 亿和 700 亿参数的 Llama 2 模型，并提供针对对话任务微调的版本。',
        specs: ['7B-70B', '社区许可', '对话微调版']
      },
      {
        title: 'LLaMA 3', image: 'images/ai-1.svg', date: '2024-04',
        desc: 'Llama 3 首批发布了 80 亿和 700 亿参数两个版本。训练数据超过 15 万亿个词元。',
        specs: ['8B / 70B', '15T token', '多语言']
      },
      {
        title: 'LLaMA 3.1', image: 'images/ai-2.svg', date: '2024-07',
        desc: 'Llama 3.1 增加了 4050 亿参数的版本。该系列支持最长 128K 的上下文，可用于处理长文档。',
        specs: ['405B 参数', '128K 上下文', '开放权重']
      }
    ]
  }
];

const $ = selector => document.querySelector(selector);
const models = categories.flatMap(group => group.models);
const axis = $('#axis');

// 连续翻页时取消上一轮动画，保留按钮焦点。
function stagger(items, direction = 0, delay = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  Array.from(items).forEach((item, i) => {
    const playing = item.getAnimations().find(a => a.id === 'enter');
    playing?.cancel();
    if (playing && direction) return;
    item.animate([
      { opacity: direction ? .35 : 0, translate: direction ? `${direction * 25}px 0` : '0 14px' },
      { opacity: 1, translate: '0 0' }
    ], {
      id: 'enter', duration: direction ? 220 : 310, delay: delay + i * (direction ? 14 : 34),
      easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards'
    });
  });
}

if (axis) {
  setupAtlas();
} else {
  $('#summary').textContent = `收录 ${categories.length} 个系列、${models.length} 款大模型，可按系列查看各版本的特点。`;
  $('#shortcuts').innerHTML = categories.map(group =>
    `<a href="bobbin.html?type=${group.name}">${group.name} <small>${group.models.length} 款</small></a>`
  ).join('');
  stagger($('#shortcuts').children, 0, 110);
}

function setupAtlas() {
  const series = $('#series');
  const detail = $('#detail');
  let groupIndex, modelIndex;

  categories.forEach((group, i) => {
    const button = document.createElement('button');
    button.className = 'node';
    button.style.setProperty('--count', group.models.length);
    button.innerHTML = `<strong>${group.name}</strong>${group.desc}<small>收录 ${group.models.length} 款</small>`;
    button.onclick = () => {
      button.classList.add('selected');
      series.classList.add('from-node');
      showSeries(i);
    };
    axis.append(button);
  });

  // 切换内容时保留原焦点位置，条目变少时选中最后一项。
  function replaceItems(container, items) {
    const focused = [...container.children].indexOf(document.activeElement);
    container.replaceChildren(...items);
    if (focused >= 0) container.children[Math.min(focused, items.length - 1)]?.focus();
  }

  function showSeries(index) {
    const direction = series.open ? Math.sign(index - groupIndex) : 0;
    groupIndex = (index + categories.length) % categories.length;
    const group = categories[groupIndex];
    const node = axis.children[groupIndex];
    const shift = axis.clientWidth / 2 - node.offsetLeft - node.offsetWidth / 2;
    axis.style.transform = `scale(1.5) translateX(${shift}px)`;
    $('#seriesTitle').textContent = group.name;
    $('#intro').textContent = group.desc;
    replaceItems($('#models'), group.models.map(model => {
      const row = document.createElement('button');
      row.innerHTML = `<time>${model.date}</time> ${model.title}<span>→</span>`;
      row.onclick = () => showDetail(models.indexOf(model));
      return row;
    }));
    series.style.backgroundImage = `url(${group.models[0].image})`;
    if (!series.open) series.showModal();
    stagger(series.querySelectorAll('h2, #intro, #models button'), direction,
      !direction && series.classList.contains('from-node') ? 220 : 0);
  }

  function showDetail(index) {
    const direction = detail.open ? Math.sign(index - modelIndex) : 0;
    modelIndex = (index + models.length) % models.length;
    const model = models[modelIndex];
    const group = categories.find(item => item.models.includes(model));
    detail.style.backgroundImage = `url(${model.image})`;
    $('#vendor').textContent = group.name + '　/　' + model.date;
    $('#title').textContent = model.title;
    $('#specs').innerHTML = model.specs.map(text => `<span>${text}</span>`).join('');
    $('#description').textContent = model.desc;
    replaceItems($('#links'), group.links.map(link => {
      const anchor = document.createElement('a');
      anchor.href = link.url;
      anchor.textContent = link.label;
      anchor.target = '_blank';
      anchor.rel = 'noopener';
      return anchor;
    }));
    $('#position').textContent = `${modelIndex + 1} / ${models.length}`;
    if (!detail.open) detail.showModal();
    stagger(detail.querySelectorAll('p, h2, #specs, #links'), direction);
  }

  function bindDialog(dialog, step) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    };
    const [prev, next] = dialog.querySelectorAll('.steps button');
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    dialog.onkeydown = event => {
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    };
  }

  series.onclose = () => {
    axis.style.transform = '';
    axis.querySelector('.selected')?.classList.remove('selected');
    series.classList.remove('from-node');
  };
  bindDialog(series, delta => showSeries(groupIndex + delta));
  bindDialog(detail, delta => showDetail(modelIndex + delta));
  const type = new URLSearchParams(location.search).get('type');
  const index = categories.findIndex(group => group.name === type);
  if (index >= 0) showSeries(index);
  else stagger(axis.children);
}
