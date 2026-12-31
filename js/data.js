/* ========== 分类与工具元数据（全站共用） ========== */
const CATEGORIES = {
    daily:   { name: '日常工具', icon: 'fa-solid fa-sun', color: '#e07a5f' },
    text:    { name: '文本处理', icon: 'fa-solid fa-font', color: '#4a9ead' },
    image:   { name: '图片工具', icon: 'fa-solid fa-image', color: '#81b29a' },
    dev:     { name: '开发工具', icon: 'fa-solid fa-code', color: '#6c5ce7' },
    finance: { name: '计算工具', icon: 'fa-solid fa-calculator', color: '#f2a154' },
    edu:     { name: '教育学习', icon: 'fa-solid fa-graduation-cap', color: '#e85d75' },
    fun:     { name: '生活娱乐', icon: 'fa-solid fa-gamepad', color: '#00b894' }
};
const CAT_ORDER = ['daily', 'text', 'image', 'dev', 'finance', 'edu', 'fun'];

/* slug 同时对应 tools/<slug>.html 与 js/tools/<slug>.js */
const TOOLS = [
    // ---- 日常工具 (8) ----
    { slug: 'bmi-calculator',    name: 'BMI 计算器',   desc: '计算身体质量指数',       icon: 'fa-solid fa-heart-pulse', cat: 'daily' },
    { slug: 'timer',             name: '计时器',       desc: '在线倒计时与秒表',       icon: 'fa-solid fa-stopwatch', cat: 'daily' },
    { slug: 'qrcode-generator',  name: '二维码生成',   desc: '文本/链接转二维码',      icon: 'fa-solid fa-qrcode', cat: 'daily' },
    { slug: 'unit-converter',    name: '单位换算',     desc: '长度/重量/温度等',       icon: 'fa-solid fa-right-left', cat: 'daily' },
    { slug: 'date-calculator',   name: '日期计算',     desc: '计算两日期间隔天数',     icon: 'fa-solid fa-calendar-days', cat: 'daily' },
    { slug: 'random-number',     name: '随机数生成',   desc: '自定义范围随机数',       icon: 'fa-solid fa-shuffle', cat: 'daily' },
    { slug: 'password-generator',name: '密码生成器',   desc: '生成安全随机密码',       icon: 'fa-solid fa-key', cat: 'daily' },
    { slug: 'e-signature',       name: '电子签名',     desc: '网红甩尾签 · 4 书法字体 · 笔写动画',     icon: 'fa-solid fa-signature', cat: 'daily' },

    // ---- 文本处理 (7) ----
    { slug: 'word-count',        name: '字数统计',     desc: '实时统计字符与段落',     icon: 'fa-solid fa-font', cat: 'text' },
    { slug: 'text-diff',         name: '文本对比',     desc: '逐行比较两段文本差异',   icon: 'fa-solid fa-code-compare', cat: 'text' },
    { slug: 'case-converter',    name: '大小写转换',   desc: '全角半角/大小写互转',   icon: 'fa-solid fa-text-height', cat: 'text' },
    { slug: 'markdown-editor',   name: 'Markdown 编辑',desc: '实时预览 Markdown',     icon: 'fa-brands fa-markdown', cat: 'text' },
    { slug: 'regex-tester',      name: '正则测试器',   desc: '在线正则匹配与调试',     icon: 'fa-solid fa-asterisk', cat: 'text' },
    { slug: 'base64-encode',     name: 'Base64 编解码',desc: '文本与 Base64 互转',    icon: 'fa-solid fa-file-code', cat: 'text' },
    { slug: 'unicode-converter', name: 'Unicode 转换', desc: 'Unicode 与中文互转',    icon: 'fa-solid fa-language', cat: 'text' },

    // ---- 图片工具 (7) ----
    { slug: 'clip-studio',       name: '剪辑工坊',     desc: '图片/音频/视频剪辑与音画合成', icon: 'fa-solid fa-scissors', cat: 'image' },
    { slug: 'image-compress',    name: '图片压缩',     desc: '体积上限 · 视频/GIF 解析与表情包', icon: 'fa-solid fa-compress', cat: 'image' },
    { slug: 'image-convert',     name: '格式转换',     desc: 'JPG / PNG / WebP',      icon: 'fa-solid fa-rotate', cat: 'image' },
    { slug: 'color-palette',     name: '调色板',       desc: '取色、配色方案生成',     icon: 'fa-solid fa-palette', cat: 'image' },
    { slug: 'image-crop',        name: '图片裁剪',     desc: '在线裁剪调整尺寸',       icon: 'fa-solid fa-crop-simple', cat: 'image' },
    { slug: 'image-filter',      name: '滤镜效果',     desc: '给图片添加风格滤镜',     icon: 'fa-solid fa-wand-magic-sparkles', cat: 'image' },
    { slug: 'image-watermark',   name: '图片加水印',   desc: '添加文字水印并导出',     icon: 'fa-solid fa-stamp', cat: 'image' },
    { slug: 'svg-editor',        name: 'SVG 编辑器',   desc: '在线编辑 SVG 矢量图',    icon: 'fa-solid fa-pen-nib', cat: 'image' },

    // ---- 开发工具 (8) ----
    { slug: 'json-formatter',    name: 'JSON 格式化',  desc: 'JSON 美化与压缩',       icon: 'fa-solid fa-brackets-curly', cat: 'dev' },
    { slug: 'html-preview',      name: 'HTML 预览',    desc: '实时运行 HTML/CSS/JS',  icon: 'fa-brands fa-html5', cat: 'dev' },
    { slug: 'url-encode',        name: 'URL 编解码',   desc: 'URL Encode / Decode',   icon: 'fa-solid fa-link', cat: 'dev' },
    { slug: 'uuid-generator',    name: 'UUID 生成',    desc: '生成唯一标识符',         icon: 'fa-solid fa-fingerprint', cat: 'dev' },
    { slug: 'hash-calculator',   name: 'Hash 计算',    desc: 'MD5 / SHA1 / SHA256',   icon: 'fa-solid fa-hashtag', cat: 'dev' },
    { slug: 'cron-parser',       name: 'cron 表达式',  desc: '解析与生成定时任务',     icon: 'fa-solid fa-clock-rotate-left', cat: 'dev' },
    { slug: 'timestamp-convert', name: '时间戳转换',   desc: '时间戳与日期互转',       icon: 'fa-solid fa-clock', cat: 'dev' },
    { slug: 'code-diff',         name: '代码对比',     desc: '在线 Diff 代码差异',     icon: 'fa-solid fa-code-compare', cat: 'dev' },

    // ---- 计算工具 (7) ----
    { slug: 'scientific-calc',   name: '科学计算器',   desc: '清除/删除键 · 角度弧度 · 三角函数', icon: 'fa-solid fa-calculator', cat: 'finance' },
    { slug: 'currency-converter',name: '汇率换算',     desc: '多币种汇率换算',         icon: 'fa-solid fa-coins', cat: 'finance' },
    { slug: 'loan-calculator',   name: '贷款计算器',   desc: '房贷/车贷月供计算',      icon: 'fa-solid fa-house', cat: 'finance' },
    { slug: 'percentage-calc',   name: '百分比计算',   desc: '增减率、占比等',         icon: 'fa-solid fa-percent', cat: 'finance' },
    { slug: 'compound-interest', name: '复利计算器',   desc: '投资收益复利计算',       icon: 'fa-solid fa-chart-line', cat: 'finance' },
    { slug: 'base-converter',    name: '进制转换',     desc: '二/八/十/十六进制互转', icon: 'fa-solid fa-arrow-right-arrow-left', cat: 'finance' },
    { slug: 'age-calculator',    name: '年龄计算器',   desc: '精确到天的年龄计算',     icon: 'fa-solid fa-cake-candles', cat: 'finance' },

    // ---- 教育学习 (7) ----
    { slug: 'dictionary',        name: '英汉词典',     desc: '快速查单词释义',         icon: 'fa-solid fa-book', cat: 'edu' },
    { slug: 'periodic-table',    name: '元素周期表',   desc: '交互式化学元素表',       icon: 'fa-solid fa-atom', cat: 'edu' },
    { slug: 'math-formulas',     name: '数学公式',     desc: '常用数学公式速查',       icon: 'fa-solid fa-square-root-variable', cat: 'edu' },
    { slug: 'ascii-table',       name: 'ASCII 表',     desc: '完整 ASCII 码对照表',    icon: 'fa-solid fa-table-cells', cat: 'edu' },
    { slug: 'color-codes',       name: '颜色代码表',   desc: '常用颜色 HEX 对照',      icon: 'fa-solid fa-droplet', cat: 'edu' },
    { slug: 'keyboard-test',     name: '键盘测试',     desc: '检测键盘按键是否正常',   icon: 'fa-solid fa-keyboard', cat: 'edu' },
    { slug: 'typing-test',       name: '打字测速',     desc: '测试中英文打字速度',     icon: 'fa-solid fa-gauge-high', cat: 'edu' },

    // ---- 生活娱乐 (6) ----
    { slug: 'daily-quote',       name: '每日一言',     desc: '随机获取一句名言',       icon: 'fa-solid fa-quote-left', cat: 'fun' },
    { slug: 'roll-dice',         name: '掷骰子',       desc: '模拟掷骰子',             icon: 'fa-solid fa-dice', cat: 'fun' },
    { slug: 'decision-wheel',    name: '决定转盘',     desc: '帮你做选择的转盘',       icon: 'fa-solid fa-dharmachakra', cat: 'fun' },
    { slug: 'random-pick',       name: '抽签工具',     desc: '在线随机抽签',           icon: 'fa-solid fa-wand-magic', cat: 'fun' },
    { slug: 'pomodoro',          name: '番茄钟',       desc: '25 分钟专注工作法',      icon: 'fa-solid fa-bell', cat: 'fun' },
    { slug: 'habit-tracker',     name: '习惯打卡',     desc: '每日习惯追踪记录',       icon: 'fa-solid fa-check-double', cat: 'fun' }
];

const TOOL_BY_SLUG = Object.fromEntries(TOOLS.map(t => [t.slug, t]));
function toolPage(slug) { return 'tools/' + slug + '.html'; }
