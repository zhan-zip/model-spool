// 本站收录的代表性模型，按系列和发布时间排列。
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
        desc: '首个大规模落地的 MLA + MoE 架构模型，把推理成本压低了一个数量级，被社区称为"AI 价格战"的起点。',
        specs: ['MoE 总参 236B', '激活 21B', 'MLA 注意力']
      },
      {
        title: 'DeepSeek V3', image: 'images/ai-2.svg', date: '2024-12',
        desc: '671B MoE、37B 激活，以极低的训练成本在综合能力上跻身一线，开源模型首次正面比肩闭源旗舰。',
        specs: ['671B / 37B 激活', '128K 上下文', 'FP8 训练']
      },
      {
        title: 'DeepSeek R1', image: 'images/ai-3.svg', date: '2025-01',
        desc: '通过冷启动数据和多阶段强化学习训练，重点提升数学推理与代码能力。',
        specs: ['强化学习推理', 'MIT 开源', '思维链可见']
      },
      {
        title: 'DeepSeek V3.1', image: 'images/ai-4.svg', date: '2025-08',
        desc: '混合推理架构：思考与非思考模式一键切换，工具调用与 Agent 能力补齐。',
        specs: ['混合推理', '128K 上下文', 'Agent 工具调用']
      },
      {
        title: 'DeepSeek V3.2', image: 'images/ai-1.svg', date: '2025-12',
        desc: '引入稀疏注意力机制，减少长文本处理中的计算量，支持在思考模式下调用工具。',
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
        desc: 'Anthropic 旗舰，长文本理解与细腻写作在发布时是公认标杆。',
        specs: ['200K 上下文', '复杂推理', '多模态']
      },
      {
        title: 'Claude 3.5 Sonnet', image: 'images/ai-4.svg', date: '2024-06',
        desc: '性价比与编码能力跃升，Artifacts 实时预览让对话直接生成可运行的作品。',
        specs: ['200K 上下文', 'Artifacts', '编码强']
      },
      {
        title: 'Claude 3.7 Sonnet', image: 'images/ai-1.svg', date: '2025-02',
        desc: '首个混合推理 Claude：标准回答与扩展思考在同一模型内自由切换。',
        specs: ['扩展思考', '混合推理', '编码强']
      },
      {
        title: 'Claude 4', image: 'images/ai-3.svg', date: '2025-05',
        desc: '长时程智能体任务能力大幅增强，连续数小时的编程与检索不再走样。',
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
        desc: 'ChatGPT 的载体，两个月一亿用户，生成式 AI 由此进入大众视野。',
        specs: ['RLHF 对话', '指令微调', '现象级出圈']
      },
      {
        title: 'GPT-4', image: 'images/ai-1.svg', date: '2023-03',
        desc: '考试级能力跃升与图像理解，此后一年仍是长青的基准模型。',
        specs: ['多模态', '32K 上下文', '专业考试级']
      },
      {
        title: 'GPT-4o', image: 'images/ai-2.svg', date: '2024-05',
        desc: '"o" for omni：文本、语音、视觉端到端原生统一，实时语音对话首次逼近真人节奏。',
        specs: ['全模态原生', '实时语音', '端到端']
      },
      {
        title: 'o1-preview', image: 'images/ai-4.svg', date: '2024-09',
        desc: '推理时计算范式的开创者：思考越久，答案越准，奥赛与博士级题目大幅跃升。',
        specs: ['CoT 强化学习', '奥赛级推理', '思考时间换准确率']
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
        desc: '原生多模态三尺寸家族：Ultra / Pro / Nano，从数据中心到手机端一次铺开。',
        specs: ['原生多模态', '三尺寸家族']
      },
      {
        title: 'Gemini 1.5 Pro', image: 'images/ai-2.svg', date: '2024-02',
        desc: '百万 token 上下文首发，一小时内视频、整库代码都能"大海捞针"。',
        specs: ['1M 上下文', 'MoE 架构', '多模态检索']
      },
      {
        title: 'Gemini 2.0 Flash', image: 'images/ai-3.svg', date: '2024-12',
        desc: '代理时代的第一步：原生工具调用、实时多模态流式交互。',
        specs: ['原生工具调用', '流式多模态', 'Flash 速度']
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
        desc: '0.5B-110B 全尺寸矩阵一次开源，为多语言与微调生态铺路。',
        specs: ['全尺寸矩阵', '开源生态']
      },
      {
        title: 'Qwen2', image: 'images/ai-3.svg', date: '2024-06',
        desc: 'Apache 2.0 协议开源，登顶 Hugging Face 下载榜，中文基座的事实标准。',
        specs: ['Apache 2.0', '0.5B-72B', '下载榜首']
      },
      {
        title: 'Qwen2.5', image: 'images/ai-1.svg', date: '2024-09',
        desc: '代码与数学专项强化，Qwen2.5-Coder 成为本地编程助手的主力基座。',
        specs: ['Coder / Math 分支', '128K 上下文', '中文强']
      },
      {
        title: 'Qwen3', image: 'images/ai-4.svg', date: '2025-04',
        desc: '混合思考模式与 MoE 全家桶，思考/非思考一键切换，开源生态再扩容。',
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
        desc: 'Meta 开源转折点：首批可商用的开放权重基座，微调生态自此爆发。',
        specs: ['7B-70B', '可商用', '对话微调版']
      },
      {
        title: 'LLaMA 3', image: 'images/ai-1.svg', date: '2024-04',
        desc: '15T token 从头重训，8B 与 70B 两档性能直逼上一代旗舰。',
        specs: ['8B / 70B', '15T token', '多语言']
      },
      {
        title: 'LLaMA 3.1', image: 'images/ai-2.svg', date: '2024-07',
        desc: '405B 开放权重发布，开放阵营第一次拥有正面挑战闭源旗舰的旗舰。',
        specs: ['405B 旗舰', '128K 上下文', '开放权重']
      }
    ]
  }
];

const $ = selector => document.querySelector(selector);
const models = categories.flatMap(group => group.models);
const axis = $('#axis');

if (axis) {
  setupAtlas();
} else {
  $('#summary').textContent = `沿着一根线，读懂 ${categories.length} 个系列、${models.length} 款大模型的演进。`;
  $('#shortcuts').innerHTML = categories.map(group =>
    `<a href="bobbin.html?type=${group.name}">${group.name} <small>${group.models.length} 款</small></a>`
  ).join('');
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

  function showSeries(index) {
    groupIndex = (index + categories.length) % categories.length;
    const group = categories[groupIndex];
    const node = axis.children[groupIndex];
    const shift = axis.clientWidth / 2 - node.offsetLeft - node.offsetWidth / 2;
    axis.style.transform = `scale(1.5) translateX(${shift}px)`;
    $('#seriesTitle').textContent = group.name;
    $('#intro').textContent = group.desc;
    $('#models').replaceChildren();
    for (const model of group.models) {
      const row = document.createElement('button');
      row.innerHTML = `<time>${model.date}</time> ${model.title}<span>→</span>`;
      row.onmouseenter = row.onfocus = () => series.style.backgroundImage = `url(${model.image})`;
      row.onclick = () => showDetail(models.indexOf(model));
      $('#models').append(row);
    }
    series.style.backgroundImage = `url(${group.models[0].image})`;
    if (!series.open) series.showModal();
  }

  function showDetail(index) {
    modelIndex = (index + models.length) % models.length;
    const model = models[modelIndex];
    const group = categories.find(item => item.models.includes(model));
    detail.style.backgroundImage = `url(${model.image})`;
    $('#vendor').textContent = group.name + '　/　' + model.date;
    $('#title').textContent = model.title;
    $('#specs').innerHTML = model.specs.map(text => `<span>${text}</span>`).join('');
    $('#description').textContent = model.desc;
    $('#links').innerHTML = group.links.map(link =>
      `<a href="${link.url}" target="_blank" rel="noopener">${link.label}</a>`
    ).join('');
    $('#position').textContent = `${modelIndex + 1} / ${models.length}`;
    if (!detail.open) detail.showModal();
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
}
