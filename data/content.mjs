// Content for the home page: News, Publications, Awards and Projects.
//
// Edit this file, then run   node tools/build.mjs   — it rewrites the matching
// blocks of index.html (between the "GENERATED" comments) so the page stays plain,
// crawler-friendly static HTML. Every text is an { en, zh } pair and the build
// fails loudly if one side is missing, so the two languages can no longer drift.
// A pair may also carry a third text, `de` (German). It is optional: without it
// the German page shows the English, and the build prints a reminder.
//
// Texts are HTML: write &amp; for "&", and you may use <em>…</em> and
// <a href="…" target="_blank">…</a> inside them. <em> is for the name of a
// journal or conference: it is set in the italic display face. Use it only for
// names in Latin letters, never around Chinese text.

// ---- News ---------------------------------------------------------------
// Newest first. `date` is 'YYYY-MM'; the English and Chinese date labels are
// derived from it. The first NEWS_VISIBLE items are always shown, the rest sit
// behind the "Show earlier updates" button.
//
// What counts as news: someone else recognised the work (acceptance, talk,
// admission, award), or there is something readers can open now (preprint,
// code, demo). Submissions, starting a project or a job, and site changes do not.
export const NEWS_VISIBLE = 3;

export const news = [
  {
    date: "2026-09",
    text: {
      en: "Admitted to the academic master’s program at Shaanxi Normal University (starting Sep 2027), advised by Prof. Fei Hao.",
      zh: "获得陕西师范大学学术型硕士录取资格，2027 年 9 月入学，导师为郝飞教授。",
      de: "Zulassung zum forschungsorientierten Masterstudiengang an der Shaanxi Normal University (Beginn: Sept. 2027), betreut von Prof. Fei Hao."
    }
  },
  {
    date: "2026-09",
    text: {
      en: "Released an interactive <a href=\"lattice.html\">concept lattice demo</a>: enter a formal context and see its classical and three-way concept lattices drawn live.",
      zh: "上线交互式<a href=\"lattice.html\">概念格演示</a>：输入一个形式背景，即可实时画出它的经典概念格与三支概念格。",
      de: "Eine interaktive <a href=\"lattice.html\">Begriffsverband-Demo</a> ist online: Einen formalen Kontext eingeben und seinen klassischen sowie seinen Drei-Wege-Begriffsverband live zeichnen lassen."
    }
  },
];

// ---- Publications -------------------------------------------------------
// One card per paper. `status` is one of:
//   'in-preparation' | 'under-review' | 'preprint' | 'published'
// Papers that are 'in-preparation' are not part of the main list: the build
// puts them below it, under their own small heading "Manuscripts in
// Preparation" (wherever they sit in this array).
// `authors` (optional) lists everyone in the order of the paper, written as in
// the paper (the same on every language page). AUTHOR_SELF is shown in bold.
// `meta` (optional) is the short line next to the status, usually the venue.
// Wrap the journal or conference name in <em>…</em> (see the top of this file).
//
// `links` holds the buttons under each card. Fill them in once the paper is out:
//   pdf, arxiv, code   a URL
//   data               a URL of the released data (a dataset record, a repository)
//   bibtex             the BibTeX entry itself (the button copies it to the clipboard)
// Only the links you have filled in are shown. Set SHOW_PLACEHOLDER_LINKS to
// true to show the empty ones too, as quiet "coming soon" placeholders.
export const SHOW_PLACEHOLDER_LINKS = false;
export const AUTHOR_SELF = "Tejing Wang";

export const publications = [
  {
    status: "under-review",
    title: {
      en: "Neuro-Symbolic Agentic AI: A Survey on Planning, Memory, and Verification",
      zh: "神经符号智能体：规划、记忆与验证综述",
      de: "Neuro-Symbolic Agentic AI: A Survey on Planning, Memory, and Verification"
    },
    authors: ["Tejing Wang", "Fei Hao"],
    meta: {
      en: "<em>ACM Computing Surveys</em>",
      zh: "<em>ACM Computing Surveys</em>",
      de: "<em>ACM Computing Surveys</em>"
    },
    links: { data: "https://github.com/dank666/NeSy-Database" }
  },
  {
    status: "under-review",
    title: {
      en: "When Is Voting Enough? Fusing the Judgements of Large Language Models on Single and Set-Valued Answers",
      zh: "何时投票就够了？融合大语言模型在单一答案与集合型答案上的判断",
      de: "When Is Voting Enough? Fusing the Judgements of Large Language Models on Single and Set-Valued Answers"
    },
    authors: ["Tejing Wang"],
    meta: {
      en: "<em>Information Sciences</em>",
      zh: "<em>Information Sciences</em>",
      de: "<em>Information Sciences</em>"
    },
    links: { data: "https://doi.org/10.5281/zenodo.23759875" }
  },
  {
    status: "under-review",
    title: {
      en: "Leveraging Large Language Model and Three-Way Concept Analysis for Automated Geography Multiple-Choice Question Answering",
      zh: "融合大语言模型与三支概念分析的地理多选题自动解答",
      de: "Leveraging Large Language Model and Three-Way Concept Analysis for Automated Geography Multiple-Choice Question Answering"
    },
    authors: ["Tejing Wang", "Yongzheng Li", "Fei Hao", "Jianjun Qi", "Ting Qian"],
    meta: {
      en: "<em>Applied Soft Computing</em>",
      zh: "<em>Applied Soft Computing</em>",
      de: "<em>Applied Soft Computing</em>"
    },
    links: { code: "https://github.com/dank666/GeoMCQ-3WCA" }
  },
];

// ---- Awards ---------------------------------------------------------------
// One card per group. Put the strongest items first.
export const awards = [
  {
    // Only the first `visible` items show by default; the rest sit behind a
    // "Show more" button. Keep the strongest first.
    visible: 3,
    title: {
      en: "Competitions",
      zh: "竞赛获奖",
      de: "Wettbewerbe"
    },
    items: [
      {
        en: "National First Prize, China Robot and Artificial Intelligence Competition (2025)",
        zh: "中国机器人及人工智能大赛 · 国家级一等奖（2025）",
        de: "Nationaler erster Preis, China Robot and Artificial Intelligence Competition (2025)"
      },
      {
        en: "National First Prize, Geography Teaching AI Innovation Achievement Competition (2025)",
        zh: "地理教学人工智能创新成果评比 · 国家级一等奖（2025）",
        de: "Nationaler erster Preis, Geography Teaching AI Innovation Achievement Competition (2025)"
      },
      {
        en: "National Third Prize, Global Campus Artificial Intelligence Algorithm Elite Competition (2025)",
        zh: "全球校园人工智能算法精英大赛 · 国家级三等奖（2025）",
        de: "Nationaler dritter Preis, Global Campus Artificial Intelligence Algorithm Elite Competition (2025)"
      },
      {
        en: "Provincial First Prize (Shaanxi), China Robot and Artificial Intelligence Competition (2025)",
        zh: "中国机器人及人工智能大赛（陕西赛区）· 省级一等奖（2025）",
        de: "Erster Preis auf Provinzebene (Shaanxi), China Robot and Artificial Intelligence Competition (2025)"
      },
      {
        en: "Provincial Second Prize (Shaanxi), Global Campus Artificial Intelligence Algorithm Elite Competition (2025)",
        zh: "全球校园人工智能算法精英大赛（陕西赛区）· 省级二等奖（2025）",
        de: "Zweiter Preis auf Provinzebene (Shaanxi), Global Campus Artificial Intelligence Algorithm Elite Competition (2025)"
      },
      {
        en: "Second Prize, Information Security and Adversarial Technology Competition, Northwest Region (2025)",
        zh: "信息安全与对抗技术竞赛（西北赛区）· 二等奖（2025）",
        de: "Zweiter Preis, Information Security and Adversarial Technology Competition, Region Nordwest (2025)"
      },
      {
        en: "Third Prize, China Collegiate Computing Design Competition, Northwest Region (2024)",
        zh: "中国计算机设计大赛（西北地区赛）· 三等奖（2024）",
        de: "Dritter Preis, China Collegiate Computing Design Competition, Region Nordwest (2024)"
      },
    ]
  },
  {
    title: {
      en: "Software Copyrights",
      zh: "软件著作权",
      de: "Software-Urheberrechte"
    },
    items: [
      {
        en: "“Weather Teaching Assistant Platform” (Reg. No. 16269380)",
        zh: "《气象教学助手平台》（登记号：16269380）",
        de: "„Weather Teaching Assistant Platform“ (Reg.-Nr. 16269380)"
      },
      {
        en: "“Deep Learning-Based Face Recognition Classroom Attendance System” (Reg. No. 16202857)",
        zh: "《基于深度学习的人脸识别课堂签到系统》（登记号：16202857）",
        de: "„Deep Learning-Based Face Recognition Classroom Attendance System“ (Reg.-Nr. 16202857)"
      },
    ]
  },
];

// ---- Projects ---------------------------------------------------------------
// Each project card can have:
//   tagline    a short line under the title (role, status, advisor)
//   figure     a small schematic: { type: 'flow', steps: [{ label, title }], caption }
//                             or   { type: 'scope', title, items: [...], caption }
//                             or   { type: 'image', src, alt, width, height, caption }  (your own figure)
//   links      [{ label, href }]
//   gallery    screenshots: [{ src, alt, width, height }]
export const projects = [
  {
    title: {
      en: "Geography Question Answering with LLMs and Three-Way Concept Analysis",
      zh: "基于大语言模型与三支概念分析的地理试题自动解答系统",
      de: "Beantwortung von Geographiefragen mit großen Sprachmodellen und Drei-Wege-Begriffsanalyse"
    },
    tagline: {
      en: "Research assistantship at Shaanxi Normal University · since Jun 2025",
      zh: "陕西师范大学科研助理 · 2025 年 6 月起",
      de: "Forschungshilfskraft an der Shaanxi Normal University · seit Juni 2025"
    },
    description: {
      en: "A large language model supplies the judgements and three-way concept analysis makes the decision, with a dictionary of 7,685 entries built from the national geography curriculum standard as the model’s reference. Because the answer is computed from the judgements, every answer can be traced back to them. On multiple-choice questions it is more accurate than the same models answering directly (80.6–94.0% against 71.0–85.0%).",
      zh: "由大语言模型给出判断，由三支概念分析作出决定；模型判断时参照一部依据《普通高中地理课程标准》构建的词典（7,685 个词条）。答案是从这些判断中计算出来的，因此每个答案都能追溯到它的依据。在多选题上，它比同一模型直接作答更准确（80.6%–94.0%，直接作答为 71.0%–85.0%）。",
      de: "Ein großes Sprachmodell liefert die Urteile, die Drei-Wege-Begriffsanalyse trifft die Entscheidung; als Referenz dient dem Modell ein Wörterbuch mit 7.685 Einträgen, das aus dem nationalen Lehrplan für Geographie aufgebaut wurde. Da die Antwort aus den Urteilen berechnet wird, lässt sich jede Antwort auf sie zurückführen. Bei Mehrfachauswahlfragen ist das System genauer als dieselben Modelle bei direkter Beantwortung (80,6–94,0 % gegenüber 71,0–85,0 %)."
    },
    figure: {
      type: "flow",
      steps: [
        {
          label: { en: "LLM", zh: "大语言模型", de: "LLM" },
          title: { en: "States the conditions a correct answer must meet", zh: "写出正确答案须满足的条件", de: "Nennt die Bedingungen für eine richtige Antwort" }
        },
        {
          label: { en: "LLM + dictionary", zh: "大语言模型 + 课标词典", de: "LLM + Wörterbuch" },
          title: { en: "Judges each option: satisfied, violated or undetermined", zh: "判断每个选项：满足、违反或无法确定", de: "Beurteilt jede Option: erfüllt, verletzt oder offen" }
        },
        {
          label: { en: "Formal structure", zh: "形式结构", de: "Formale Struktur" },
          title: { en: "Takes the answer from the three-way concepts", zh: "从三支概念中得出答案", de: "Entnimmt die Antwort den Drei-Wege-Begriffen" }
        }
      ],
      caption: {
        en: "The model judges, the formal structure decides. Questions the three-way regions leave open go to a second stage.",
        zh: "模型负责判断，形式结构负责决定。三支区域无法确定的题目交给第二阶段处理。",
        de: "Das Modell urteilt, die formale Struktur entscheidet. Fragen, die die Drei-Wege-Bereiche offenlassen, gehen in eine zweite Stufe."
      }
    },
    links: [
      { label: { en: "Code and data on GitHub →", zh: "GitHub 上的代码和数据 →", de: "Code und Daten auf GitHub →" }, href: "https://github.com/dank666/GeoMCQ-3WCA" }
    ]
  },
  {
    title: {
      en: "NextScience — AI Research Platform for Early-Career Scientists",
      zh: "NextScience —— 面向早期科研人员的 AI 研究平台",
      de: "NextScience – KI-Forschungsplattform für Nachwuchsforschende"
    },
    description: {
      en: "An AI-powered academic research platform built solo (Next.js, Supabase, DeepSeek API), featuring an AI Reader for paper summarization, a Literature Map for visualizing citation networks (Semantic Scholar + OpenAlex + React Flow), and Nova, an AI research mentor for personalized research planning. No longer actively maintained, but still live at <a href=\"https://www.nextscience.space\" target=\"_blank\" rel=\"noopener\">nextscience.space</a>.",
      zh: "独立设计与开发的 AI 学术研究平台（技术栈：Next.js、Supabase、DeepSeek API），核心功能包括论文智能摘要的 AI Reader、基于 Semantic Scholar 与 OpenAlex 数据构建的文献关系图谱（React Flow 可视化），以及提供个性化科研规划的 AI 导师 Nova。目前已停止运营维护，但网站仍可正常访问：<a href=\"https://www.nextscience.space\" target=\"_blank\" rel=\"noopener\">nextscience.space</a>。",
      de: "Eine im Alleingang entwickelte KI-gestützte Plattform für akademische Forschung (Next.js, Supabase, DeepSeek API) mit einem AI Reader zur Zusammenfassung von Artikeln, einer Literature Map zur Visualisierung von Zitationsnetzwerken (Semantic Scholar + OpenAlex + React Flow) und Nova, einem KI-Mentor für die persönliche Forschungsplanung. Wird nicht mehr aktiv gepflegt, ist aber weiterhin erreichbar unter <a href=\"https://www.nextscience.space\" target=\"_blank\" rel=\"noopener\">nextscience.space</a>."
    },
    gallery: [
      { src: "images/nextscience-home-feed.webp", width: 1280, height: 690, alt: "NextScience home feed" },
      { src: "images/nextscience-literature-map.webp", width: 1280, height: 693, alt: "NextScience literature map" },
    ]
  },
  {
    title: {
      en: "Embodied Cell — Early-Stage Exploration",
      zh: "具身细胞——早期探索",
      de: "Embodied Cell – Erkundung in einer frühen Phase"
    },
    tagline: {
      en: "Research assistantship at Xidian University · Mar – Sep 2026",
      zh: "西安电子科技大学科研助理 · 2026 年 3 月至 9 月",
      de: "Forschungshilfskraft an der Xidian University · März – Sept. 2026"
    },
    description: {
      en: "An exploratory project on embodied, environment-reactive systems: an ESP32-based physical prototype (light, force and time-of-flight sensors driving RGBW LEDs), paired with a Unity digital-twin simulation of fungal hyphal networks and synthetic cells.",
      zh: "一个关于具身、能对环境作出反应的系统的探索性项目：基于 ESP32 的实体原型（光敏、压力和飞行时间传感器驱动 RGBW LED 灯带），配合用 Unity 搭建的数字孪生仿真（模拟真菌菌丝网络与合成细胞）。",
      de: "Ein exploratives Projekt zu verkörperten, umgebungsreaktiven Systemen: ein ESP32-Prototyp (Licht-, Kraft- und Time-of-Flight-Sensoren steuern RGBW-LEDs) und ein digitaler Zwilling in Unity, der Pilzhyphen-Netzwerke und synthetische Zellen simuliert."
    }
  },
];
