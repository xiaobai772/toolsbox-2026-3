/* ========== AI 对话：密钥 / 模型 / 深度思考 / 智能搜索 / 图片 / 话题管理 ========== */
(function () {
    const PROVIDERS = [
        { id:'openai', name:'OpenAI', base:'https://api.openai.com/v1', models:['gpt-4o','gpt-4o-mini','gpt-4.1','gpt-4.1-mini','o3-mini'] },
        { id:'deepseek', name:'DeepSeek', base:'https://api.deepseek.com/v1', models:['deepseek-chat','deepseek-reasoner'] },
        { id:'moonshot', name:'Moonshot 月之暗面', base:'https://api.moonshot.cn/v1', models:['moonshot-v1-8k','moonshot-v1-32k','kimi-k2-0711-preview'] },
        { id:'qwen', name:'阿里云百炼（通义）', base:'https://dashscope.aliyuncs.com/compatible-mode/v1', models:['qwen-plus','qwen-max','qwen-turbo','qwen-vl-plus','qwq-plus'] },
        { id:'zhipu', name:'智谱 GLM', base:'https://open.bigmodel.cn/api/paas/v4', models:['glm-4-plus','glm-4-flash','glm-4v-plus'] },
        { id:'openrouter', name:'OpenRouter', base:'https://openrouter.ai/api/v1', models:['openai/gpt-4o','anthropic/claude-3.7-sonnet','deepseek/deepseek-r1','google/gemini-2.0-flash-001','qwen/qwen-2.5-72b-instruct'] },
        { id:'silicon', name:'硅基流动', base:'https://api.siliconflow.cn/v1', models:['deepseek-ai/DeepSeek-V3','deepseek-ai/DeepSeek-R1','Qwen/Qwen2.5-VL-72B-Instruct'] },
        { id:'ollama', name:'Ollama 本地', base:'http://localhost:11434/v1', models:['qwen2.5','llama3.2','deepseek-r1'] },
        { id:'custom', name:'自定义（OpenAI 兼容）', base:'', models:[] }
    ];
    const MODEL_LABEL = {
        'deepseek-chat':'DeepSeek-V3 通用对话（deepseek-chat）',
        'deepseek-reasoner':'DeepSeek-R1 深度思考（deepseek-reasoner）',
        'gpt-4o':'OpenAI GPT-4o 多模态','gpt-4o-mini':'OpenAI GPT-4o-mini 轻量',
        'gpt-4.1':'OpenAI GPT-4.1','gpt-4.1-mini':'OpenAI GPT-4.1-mini','o3-mini':'OpenAI o3-mini 推理',
        'moonshot-v1-8k':'Kimi moonshot-v1-8k','moonshot-v1-32k':'Kimi moonshot-v1-32k','kimi-k2-0711-preview':'Kimi K2 预览',
        'qwen-plus':'通义千问 qwen-plus','qwen-max':'通义千问 qwen-max','qwen-turbo':'通义千问 qwen-turbo',
        'qwen-vl-plus':'通义千问 VL 视觉版','qwq-plus':'通义 QwQ 推理',
        'glm-4-plus':'智谱 GLM-4-Plus','glm-4-flash':'智谱 GLM-4-Flash','glm-4v-plus':'智谱 GLM-4V 视觉版',
        'openai/gpt-4o':'OpenRouter · GPT-4o','anthropic/claude-3.7-sonnet':'OpenRouter · Claude 3.7 Sonnet',
        'deepseek/deepseek-r1':'OpenRouter · DeepSeek-R1','google/gemini-2.0-flash-001':'OpenRouter · Gemini 2.0 Flash',
        'qwen/qwen-2.5-72b-instruct':'OpenRouter · Qwen2.5-72B',
        'deepseek-ai/DeepSeek-V3':'硅基流动 · DeepSeek-V3','deepseek-ai/DeepSeek-R1':'硅基流动 · DeepSeek-R1',
        'Qwen/Qwen2.5-VL-72B-Instruct':'硅基流动 · Qwen2.5-VL 视觉版',
        'qwen2.5':'Ollama qwen2.5','llama3.2':'Ollama llama3.2','deepseek-r1':'Ollama DeepSeek-R1'
    };
    const SKEY = 'toolbox-ai-settings', TKEY = 'toolbox-ai-topics';
    let settings = TB.load(SKEY, { provider:'deepseek', base:'https://api.deepseek.com/v1', key:'', model:'deepseek-chat', customModel:'', temp:0.7, think:false, search:false });
    let topics = TB.load(TKEY, []), curId = null, images = [], busy = false, controller = null, lastError = '', testing = false;
    const root = document.getElementById('page-root');

    root.innerHTML = `
        <div class="chat-layout">
            <div class="chat-side">
                <h3><span><i class="fa-solid fa-layer-group"></i> 话题管理</span><button class="btn sm" id="ac_new"><i class="fa-solid fa-plus"></i> 新建</button></h3>
                <div class="chat-topics" id="ac_topics"></div>
                <div class="chat-settings">
                    <h3 style="margin-bottom:10px"><span><i class="fa-solid fa-gear"></i> 设置</span><button class="btn sm" id="ac_cfg">展开/收起</button></h3>
                    <div id="ac_cfgbody">
                        <div class="form-row"><label>服务商预设</label><select class="sel" id="ac_provider"></select></div>
                        <div class="form-row"><label>API Base URL</label><input class="inp code" id="ac_base" style="font-size:11px"></div>
                        <div class="form-row"><label>模型选择</label><select class="sel" id="ac_model"></select></div>
                        <div class="form-row"><label>自定义模型 ID（选填，优先于上面）</label><input class="inp code" id="ac_custom" placeholder="例如 gpt-4o-mini 或本地模型名"></div>
                        <div class="form-row"><label>API 密钥（仅存本机）</label>
                            <div style="display:flex;gap:6px"><input class="inp code" id="ac_key" type="password" placeholder="sk-..."><button class="btn sm" id="ac_eye" title="显示/隐藏"><i class="fa-solid fa-eye"></i></button></div></div>
                        <div class="form-row"><label>温度 <span id="ac_tempv">0.7</span></label><input type="range" id="ac_temp" min="0" max="2" step="0.1" value="0.7" style="width:100%;accent-color:var(--accent)"></div>
                        <div class="btn-row"><button class="btn sm primary" id="ac_save"><i class="fa-solid fa-check"></i> 保存设置</button><button class="btn sm" id="ac_test"><i class="fa-solid fa-plug-circle-check"></i> 测试连接</button><button class="btn sm" id="ac_clearkey">清除密钥</button></div>
                        <div class="ac-status" id="ac_status"></div>
                        <div class="panel-hint" id="ac_tip"></div>
                    </div>
                </div>
            </div>
            <div class="chat-main">
                <div class="chat-bar">
                    <span class="title" id="ac_title">新话题</span>
                    <span class="tag" id="ac_mode">演示模式</span>
                    <button class="btn sm" id="ac_test2" title="测试密钥与模型是否可用"><i class="fa-solid fa-plug-circle-check"></i> 测试连接</button>
                    <button class="btn sm" id="ac_thinkall"><i class="fa-solid fa-chevron-up"></i> 收起思考</button>
                    <button class="btn sm" id="ac_wipe">清空当前话题</button>
                </div>
                <div class="chat-demo-banner" id="ac_demo_banner">
                    <i class="fa-solid fa-circle-info"></i>
                    <div class="d-txt" id="ac_banner_txt"><b>当前是演示模式</b>：回复由本机模拟生成，不会调用真实模型。填入 API 密钥后即可使用 DeepSeek 等真实模型。</div>
                    <button class="btn sm primary" id="ac_gocfg"><i class="fa-solid fa-key"></i> 去配置密钥</button>
                </div>
                <div class="chat-msgs" id="ac_msgs"></div>
                <div class="chat-input">
                    <div class="chat-opts">
                        <button class="chk" id="ac_think"><i class="fa-solid fa-brain"></i> 深度思考</button>
                        <button class="chk" id="ac_search"><i class="fa-solid fa-globe"></i> 智能搜索</button>
                        <button class="btn sm" id="ac_img"><i class="fa-solid fa-image"></i> 上传图片</button>
                        <input type="file" id="ac_file" accept="image/*" multiple style="display:none">
                        <div class="model-pick"><label><i class="fa-solid fa-robot"></i> 模型</label>
                            <select class="sel" id="ac_model_quick"></select></div>
                        <div class="quick-group">
                            <span class="q-label">快速搜索（选搜索引擎，<b>不是模型</b>）</span>
                            <button class="btn sm" id="ac_quick"><i class="fa-solid fa-magnifying-glass"></i> 快速搜索</button>
                            <select class="sel" id="ac_engine"><option value="bing">Bing</option><option value="baidu">百度</option><option value="google">Google</option><option value="zhihu">知乎</option><option value="github">GitHub</option></select>
                        </div>
                        <button class="mini-status" id="ac_mode_mini" title="点击查看连接状态"></button>
                        <span style="font-size:11px;color:var(--text-tertiary)" id="ac_modeltag" hidden></span>
                    </div>
                    <div class="chat-previews" id="ac_previews"></div>
                    <div class="chat-box">
                        <textarea id="ac_input" placeholder="输入消息…（Ctrl/⌘ + Enter 发送，未配置密钥时为演示模式）"></textarea>
                        <button class="btn primary" id="ac_send"><i class="fa-solid fa-paper-plane"></i> 发送</button>
                        <button class="btn" id="ac_stop" style="display:none"><i class="fa-solid fa-stop"></i> 停止</button>
                    </div>
                    <div class="panel-hint" id="ac_hint">未配置 API 密钥时自动进入演示模式，可完整体验话题、思考、搜索、图片等功能。</div>
                </div>
            </div>
        </div>`;

    /* ---------- 设置 ---------- */
    function fillProviders() {
        TB.html('ac_provider', PROVIDERS.map(p => '<option value="' + p.id + '">' + p.name + '</option>').join(''));
        TB.setVal('ac_provider', settings.provider);
        fillModels();
    }
    function fillModels() {
        const p = PROVIDERS.find(x => x.id === TB.val('ac_provider')) || PROVIDERS[0];
        const list = p.models.length ? p.models : (settings.customModel ? [settings.customModel] : ['（在下方填写自定义模型 ID）']);
        const html = list.map(m => '<option value="' + TB.esc(m) + '">' + TB.esc(MODEL_LABEL[m] || m) + '</option>').join('');
        TB.html('ac_model', html); TB.html('ac_model_quick', html);
        if (settings.model && p.models.includes(settings.model)) { TB.setVal('ac_model', settings.model); TB.setVal('ac_model_quick', settings.model); }
        if (p.base) TB.setVal('ac_base', p.base);
    }
    function syncSettings() {
        TB.setVal('ac_base', settings.base); TB.setVal('ac_key', settings.key);
        TB.setVal('ac_custom', settings.customModel); TB.setVal('ac_temp', settings.temp);
        TB.text('ac_tempv', String(settings.temp));
        document.getElementById('ac_think').classList.toggle('on', !!settings.think);
        document.getElementById('ac_search').classList.toggle('on', !!settings.search);
        updateMode();
    }
    function model() { return settings.customModel.trim() || settings.model || 'deepseek-chat'; }
    function updateMode() {
        const demo = !settings.key.trim();
        const err = lastError;
        const badge = document.getElementById('ac_mode');
        badge.className = 'tag' + (demo ? ' tag-warn' : err ? ' tag-err' : ' tag-ok');
        TB.html('ac_mode', demo ? '⚠️ 演示模式 · 未填密钥' : err ? '⚠️ 连接失败 · 已回退演示' : '✅ 已连接 · ' + model());
        TB.html('ac_modeltag', '模型：' + model());
        const mini = document.getElementById('ac_mode_mini');
        mini.className = 'mini-status' + (demo ? ' warn' : err ? ' err' : ' ok');
        mini.innerHTML = demo ? '⚠️ 演示（未填密钥）' : err ? '⚠️ 调用失败 · 点我看原因' : '✅ 已连接 · ' + TB.esc(model());
        const banner = document.getElementById('ac_demo_banner');
        banner.style.display = (demo || err) ? 'flex' : 'none';
        if (demo) TB.html('ac_banner_txt', '<b>当前是演示模式</b>：还没检测到 API 密钥，回复是本机模拟的，不是 DeepSeek 回的。输入框旁的「模型」下拉可选 DeepSeek；「快速搜索」那个下拉只是搜索引擎。选服务商 ≠ 配置完成，必须填入 sk- 开头的密钥并点「保存设置」。');
        else if (err) TB.html('ac_banner_txt', '<b>已填密钥，但真实调用失败</b>：' + TB.esc(err.slice(0, 160)) + ' 因此自动回退演示模式。可点「测试连接」查看详细原因。');
        const p = PROVIDERS.find(x => x.id === settings.provider);
        TB.html('ac_status', [
            ['密钥', settings.key.trim() ? '✅ 已保存（' + settings.key.trim().slice(0, 5) + '…）' : '❌ 未填写'],
            ['服务商', (p ? p.name : settings.provider)],
            ['模型', model()],
            ['接口', settings.base || '未填写'],
            ['连接状态', demo ? '演示模式（不联网）' : err ? '❌ 失败：' + TB.esc(err.slice(0, 90)) : '✅ 待验证 / 已连接']
        ].map(([k, v]) => '<div><span>' + k + '</span><span>' + v + '</span></div>').join(''));
        TB.html('ac_tip', demo ? '当前为演示模式：回复由本地模拟生成，不会发起网络请求。密钥可在 platform.deepseek.com 的「API keys」中创建，填入后点「保存设置」，再点「测试连接」确认。' :
            '密钥仅保存在本机 localStorage。file:// 或 APK 的 WebView 里若被跨域(CORS)拦截，会自动回退演示；点「测试连接」可看到具体原因。');
    }
    function friendlyError(e) {
        const m = String(e && e.message || e);
        if (/Failed to fetch|NetworkError|Load failed|TypeError/i.test(m)) return 'CORS / 网络拦截：当前是 file:// 或 APK WebView，浏览器拦住了跨域请求（最常见于 WebCatX 打包的 APK）。需要允许跨域的环境或中转代理。';
        if (/401|403|invalid.*api.*key|authentication/i.test(m)) return 'HTTP 401/403：密钥无效或没有权限，请检查 API Key 是否复制完整、账户是否有余额。';
        if (/404/.test(m)) return 'HTTP 404：接口地址不对，检查 API Base URL 是否以 /v1 结尾。';
        if (/429/.test(m)) return 'HTTP 429：请求太频繁或额度用尽。';
        if (/5\d\d/.test(m)) return '服务端错误（5xx）：服务商暂时不可用，稍后再试。';
        return m.slice(0, 160);
    }
    async function testConnection() {
        if (testing) return;
        if (!settings.key.trim()) { lastError = ''; updateMode(); TB.toast('请先填入 API 密钥并保存'); document.getElementById('ac_gocfg').click(); return; }
        testing = true;
        TB.html('ac_test', '<i class="fa-solid fa-spinner fa-spin"></i> 测试中');
        TB.html('ac_test2', '<i class="fa-solid fa-spinner fa-spin"></i> 测试中');
        try {
            const res = await fetch(settings.base.replace(/\/$/, '') + '/chat/completions', {
                method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + settings.key.trim() },
                body:JSON.stringify({ model:model(), messages:[{ role:'user', content:'hi' }], max_tokens:5, stream:false })
            });
            if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 120));
            lastError = ''; updateMode(); TB.toast('✅ 连接成功：' + model() + ' 可用');
        } catch (e) {
            lastError = friendlyError(e); updateMode();
            TB.modal('连接测试结果', '<div class="notice err">' + TB.esc(lastError) + '</div>' +
                '<div class="panel-hint" style="margin-top:10px">当前配置：' + TB.esc(settings.base) + ' · ' + TB.esc(model()) + '</div>' +
                '<div class="panel-hint">在 WebCatX 打包的 APK 里，最常见的就是 CORS 拦截。这不代表密钥错了，而是 WebView 不允许直接跨域请求 API；页面会自动回退到演示模式，界面上会显示这条原因。</div>');
        } finally {
            testing = false;
            TB.html('ac_test', '<i class="fa-solid fa-plug-circle-check"></i> 测试连接');
            TB.html('ac_test2', '<i class="fa-solid fa-plug-circle-check"></i> 测试连接');
        }
    }
    function saveSettings() {
        settings.provider = TB.val('ac_provider');
        settings.base = TB.val('ac_base').trim().replace(/\/$/, '');
        settings.model = TB.val('ac_model');
        settings.customModel = TB.val('ac_custom').trim();
        settings.key = TB.val('ac_key').trim();
        settings.temp = TB.num('ac_temp', 0.7);
        TB.setVal('ac_model_quick', settings.model);
        TB.save(SKEY, settings); updateMode(); TB.toast('设置已保存');
    }
    document.getElementById('ac_provider').addEventListener('change', fillModels);
    // 输入区「模型」下拉：与设置区完全联动，选完立即保存
    document.getElementById('ac_model_quick').addEventListener('change', e => {
        settings.model = e.target.value;
        settings.customModel = ''; TB.setVal('ac_custom', '');
        TB.setVal('ac_model', settings.model);
        TB.save(SKEY, settings); lastError = ''; updateMode();
        TB.toast('已切换到 ' + (MODEL_LABEL[settings.model] || settings.model));
    });
    document.getElementById('ac_mode_mini').addEventListener('click', () => {
        if (settings.key.trim()) testConnection();
        else document.getElementById('ac_gocfg').click();
    });
    document.getElementById('ac_test').addEventListener('click', testConnection);
    document.getElementById('ac_test2').addEventListener('click', testConnection);
    // 密钥输入后自动保存，避免「填了但没点保存」
    document.getElementById('ac_key').addEventListener('change', () => {
        settings.key = TB.val('ac_key').trim(); TB.save(SKEY, settings); lastError = ''; updateMode();
        if (settings.key) TB.toast('密钥已自动保存，点「测试连接」验证');
    });
    document.getElementById('ac_save').addEventListener('click', saveSettings);
    document.getElementById('ac_clearkey').addEventListener('click', () => { settings.key = ''; TB.setVal('ac_key', ''); TB.save(SKEY, settings); updateMode(); TB.toast('密钥已清除'); });
    document.getElementById('ac_eye').addEventListener('click', () => { const k = document.getElementById('ac_key'); k.type = k.type === 'password' ? 'text' : 'password'; });
    document.getElementById('ac_temp').addEventListener('input', e => { TB.text('ac_tempv', e.target.value); settings.temp = Number(e.target.value); });
    document.getElementById('ac_cfg').addEventListener('click', () => { const b = document.getElementById('ac_cfgbody'); b.style.display = b.style.display === 'none' ? 'block' : 'none'; });
    document.getElementById('ac_gocfg').addEventListener('click', () => {
        document.getElementById('ac_cfgbody').style.display = 'block';
        const side = document.querySelector('.chat-side');
        side.scrollIntoView({ behavior:'smooth', block:'start' });
        const k = document.getElementById('ac_key');
        setTimeout(() => { k.focus(); k.scrollIntoView({ behavior:'smooth', block:'center' }); }, 350);
        TB.toast('选服务商 → 填密钥 → 选模型 → 保存');
    });

    /* ---------- 话题 ---------- */
    function cur() { return topics.find(t => t.id === curId); }
    function newTopic() {
        const t = { id:(window.TBDB && window.TBDB.uid()) || String(Date.now()) + Math.random().toString(36).slice(2), title:'新话题', time:Date.now(), msgs:[] };
        topics.unshift(t); curId = t.id; saveTopics(); drawTopics(); drawMsgs();
    }
    function saveTopics() { TB.save(TKEY, topics); if (window.TBProfile) TBProfile.render(); }
    function drawTopics() {
        TB.html('ac_topics', topics.length ? topics.map(t =>
            '<div class="topic' + (t.id === curId ? ' active' : '') + '" data-id="' + t.id + '"><i class="fa-regular fa-comment-dots"></i><span class="t">' + TB.esc(t.title) + '</span>' +
            '<span class="op" data-ren="' + t.id + '" title="重命名"><i class="fa-solid fa-pen"></i></span><span class="op" data-del="' + t.id + '" title="删除"><i class="fa-solid fa-xmark"></i></span></div>').join('')
            : '<div class="panel-hint">还没有话题，点「新建」开始</div>');
        const t = cur(); TB.html('ac_title', t ? t.title : '新话题');
    }
    document.getElementById('ac_new').addEventListener('click', newTopic);
    document.getElementById('ac_topics').addEventListener('click', e => {
        const ren = e.target.closest('[data-ren]'), del = e.target.closest('[data-del]'), item = e.target.closest('.topic');
        if (ren) { const t = topics.find(x => x.id === ren.dataset.ren); const v = prompt('重命名话题', t.title); if (v && v.trim()) { t.title = v.trim(); saveTopics(); drawTopics(); } return; }
        if (del) { topics = topics.filter(x => x.id !== del.dataset.del); if (curId === del.dataset.del) curId = topics[0] ? topics[0].id : null; saveTopics(); drawTopics(); drawMsgs(); return; }
        if (item) { curId = item.dataset.id; drawTopics(); drawMsgs(); }
    });

    /* ---------- 消息渲染 ---------- */
    function md(s) { try { return typeof marked !== 'undefined' ? marked.parse(s || '') : TB.esc(s || '').replace(/\n/g, '<br>'); } catch (e) { return TB.esc(s || ''); } }
    function msgHtml(m, idx) {
        const isU = m.role === 'user';
        const av = isU ? ((window.TBProfile && TBProfile.get().avatar) ? '<img src="' + TBProfile.get().avatar + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : (window.TBProfile ? TB.esc(TBProfile.get().emoji || '我') : '我')) : '<i class="fa-solid fa-robot"></i>';
        const imgs = (m.images && m.images.length) ? '<div class="msg-imgs">' + m.images.map(u => '<img src="' + u + '" data-zoom="' + u + '">').join('') + '</div>' : '';
        const think = m.reasoning ? '<details class="think" open><summary><i class="fa-solid fa-brain"></i> 深度思考 · 点击展开/缩回 <span style="font-weight:400;color:var(--text-tertiary)">' + (m.thinkSec ? m.thinkSec + 's' : '') + '</span><i class="fa-solid fa-chevron-down chev"></i></summary><div class="think-body">' + TB.esc(m.reasoning) + '</div></details>' : '';
        return '<div class="msg ' + (isU ? 'user' : 'ai') + '" data-mi="' + idx + '"><div class="av">' + av + '</div><div class="body">' +
            '<div class="who">' + (isU ? (window.TBProfile ? TB.esc(TBProfile.get().nick) : '我') : 'AI · ' + TB.esc(m.model || model())) + '<span>' + (m.time ? TB.datetimeStr(new Date(m.time)).slice(5) : '') + '</span><button data-copy="' + idx + '">复制</button></div>' +
            (isU ? '<div class="bubble">' + imgs + TB.esc(m.content).replace(/\n/g, '<br>') + '</div>' : '<div class="bubble">' + imgs + think + '<div class="mdpart">' + md(m.content) + '</div></div>') + '</div></div>';
    }
    function drawMsgs() {
        const t = cur(), box = document.getElementById('ac_msgs');
        if (!t || !t.msgs.length) { TB.html('ac_msgs', '<div class="chat-empty"><i class="fa-solid fa-comments"></i>开始一段新对话吧<br>支持深度思考、智能搜索、图片上传与话题管理</div>'); return; }
        TB.html('ac_msgs', t.msgs.map(msgHtml).join(''));
        box.scrollTop = box.scrollHeight;
    }
    document.getElementById('ac_msgs').addEventListener('click', e => {
        const c = e.target.closest('[data-copy]');
        if (c) { const m = cur().msgs[+c.dataset.copy]; TB.copy(m.content); return; }
        const z = e.target.closest('[data-zoom]');
        if (z) TB.modal('图片预览', '<div style="text-align:center"><img src="' + z.dataset.zoom + '" style="max-width:100%;max-height:65vh;border-radius:8px"></div>');
    });
    document.getElementById('ac_thinkall').addEventListener('click', () => {
        const ds = TB.$$('#ac_msgs .think');
        const anyOpen = ds.some(d => d.open);
        ds.forEach(d => d.open = !anyOpen);
        document.getElementById('ac_thinkall').innerHTML = '<i class="fa-solid fa-chevron-' + (anyOpen ? 'down' : 'up') + '"></i> ' + (anyOpen ? '展开思考' : '收起思考');
    });
    document.getElementById('ac_wipe').addEventListener('click', () => { const t = cur(); if (t) { t.msgs = []; saveTopics(); drawMsgs(); TB.toast('已清空当前话题'); } });

    /* ---------- 图片 ---------- */
    function drawPreviews() {
        TB.html('ac_previews', images.map((u, i) => '<div class="pv"><img src="' + u + '"><button data-rm="' + i + '">×</button></div>').join(''));
        TB.$$('[data-rm]').forEach(b => b.addEventListener('click', () => { images.splice(+b.dataset.rm, 1); drawPreviews(); }));
    }
    document.getElementById('ac_img').addEventListener('click', () => document.getElementById('ac_file').click());
    document.getElementById('ac_file').addEventListener('change', e => {
        Array.from(e.target.files).slice(0, 6).forEach(f => {
            if (!f.type.startsWith('image/')) return;
            const r = new FileReader(); r.onload = () => { images.push(String(r.result)); drawPreviews(); }; r.readAsDataURL(f);
        });
        e.target.value = '';
    });

    /* ---------- 智能搜索 ---------- */
    const ENG = { bing:'https://www.bing.com/search?q=', baidu:'https://www.baidu.com/s?wd=', google:'https://www.google.com/search?q=', zhihu:'https://www.zhihu.com/search?type=content&q=', github:'https://github.com/search?q=' };
    document.getElementById('ac_quick').addEventListener('click', () => {
        const q = TB.val('ac_input').trim();
        if (!q) { TB.toast('先在输入框写点搜索关键词'); return; }
        window.open(ENG[TB.val('ac_engine')] + encodeURIComponent(q), '_blank', 'noopener');
        TB.toast('已打开 ' + TB.val('ac_engine') + ' 搜索');
    });

    /* ---------- 深度思考 / 智能搜索开关 ---------- */
    function toggleOpt(id, key) {
        document.getElementById(id).addEventListener('click', () => {
            settings[key] = !settings[key]; TB.save(SKEY, settings);
            document.getElementById(id).classList.toggle('on', settings[key]);
            TB.toast((key === 'think' ? '深度思考' : '智能搜索') + (settings[key] ? '已开启' : '已关闭'));
        });
    }
    toggleOpt('ac_think', 'think'); toggleOpt('ac_search', 'search');

    /* ---------- 发送 ---------- */
    function setBusy(v) {
        busy = v;
        document.getElementById('ac_send').style.display = v ? 'none' : 'inline-flex';
        document.getElementById('ac_stop').style.display = v ? 'inline-flex' : 'none';
    }
    /* ---------- English demo replies (used when interface language is English) ---------- */
    function demoAnswerEn(q, hasImg, d) {
        const low = q.toLowerCase();
        const tail = '\n\n---\n\n💡 **Demo mode** (no API key detected): the reply above was simulated on this device, not by a model.\n\n**Two dropdowns, two jobs**: the "Model" selector picks DeepSeek and other models; the Bing / Baidu / Google list next to "Quick Search" is only a search-engine picker. Once a key is saved and "Test connection" passes, ' + model() + ' will answer for real.';
        const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        let a = '';
        if (/你是谁|你叫什么|叫什么名字|自我介绍|什么模型|哪个模型|你是什么|who are you|your identity/i.test(q)) {
            a = "I'm the **AI chat assistant** inside ToolBox Community 🙂\n\n" +
                '- Default model: **deepseek-chat** (DeepSeek V3, general chat)\n' +
                '- Switch to **deepseek-reasoner** (R1, deep thinking) for a built-in chain of thought\n' +
                '- Or use OpenAI, Qwen, Zhipu, OpenRouter, SiliconFlow, Ollama and more\n\n' +
                "No API key is configured yet, so this line was written by the local demo logic rather than a real model. Add a key and I'll answer with the model you picked.";
        } else if (/^(你好|您好|hi|hello|hey|嗨|哈喽|在吗|在么|早上好|晚上好|下午好)[\s!！~。,.？?]*$/i.test(q)) {
            a = "Hi there 👋 I'm the ToolBox Community AI assistant.\n\nTry asking me:\n- \"Who are you\" — model and identity\n- \"Write a JS debounce function\" — some code\n- \"1+2*3\" — quick math\n- \"What time is it\" — your device time\n\nYou can also turn on Deep Thinking to expand/collapse the reasoning block, upload images, or start a new topic.";
        } else if (/代码|写个|写一段|函数|bug|报错|python|javascript|js\b|html|css|正则|算法|code|function|debounce|regex/i.test(q)) {
            const isPy = /python/i.test(q);
            a = 'About "' + q.slice(0, 40) + '" — here is a ready-to-use example:\n\n' +
                (isPy
                ? '```python\ndef debounce_idea(fn, delay=0.3):\n    import time\n    last = [0]\n    def wrapper(*args, **kwargs):\n        now = time.time()\n        if now - last[0] >= delay:\n            last[0] = now\n            return fn(*args, **kwargs)\n    return wrapper\n```'
                : '```js\nfunction debounce(fn, delay = 300) {\n  let timer = null;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  };\n}\n// usage: input.oninput = debounce(e => console.log(e.target.value), 300);\n```') +
                '\nIdea: merge repeated triggers into the last one with a timer, clearing the previous timer on every call.';
        } else if (/^\s*[-+*/().\d\s^%]+[=＝]?\s*$/.test(q) && /[+\-*/^]/.test(q)) {
            const expr = q.replace(/[=＝]/g, '').replace(/\^/g, '**').trim();
            let val = 'could not be evaluated (invalid expression)';
            try { const f = new Function('"use strict";return (' + expr + ')'); const v = f(); if (typeof v === 'number' && isFinite(v)) val = String(Math.round(v * 1e8) / 1e8); } catch (e) {}
            a = 'Expression: `' + TB.esc(expr) + '`\n\nResult ≈ **' + val + '**\n\n(Demo mode computed this with local JS; a real model would show the full derivation.)';
        } else if (/几点|现在时间|今天|日期|星期|几号|calendar|日历|time|date/i.test(q)) {
            a = 'Local time on your device: **' + TB.datetimeStr(d) + '**, ' + WD[d.getDay()] + '.\n\nThis is read from your device, not fetched online. For a month view, week numbers, holidays and date differences use "Calendar" in the sidebar; to compare two cities use "World Clock".';
        } else if (/翻译|英文|英语|translate|什么意思|meaning/i.test(q)) {
            a = 'About "' + q.slice(0, 40) + '":\n\nDemo mode has no built-in translation model, so here is a general approach:\n1. Identify the source and target languages\n2. Keep proper nouns, numbers and formatting\n3. Adjust the tone for context, then back-translate to verify\n\nUse "Quick Search" above for a direct lookup, or add a key to let a real model translate.';
        } else if (/天气|新闻|今天热搜|最新|股价|实时|weather|news|latest|stock/i.test(q)) {
            a = '"' + q.slice(0, 40) + '" needs **real-time information**.\n\nDemo mode is offline, so there is no real answer. You can:\n- Tap "Quick Search" above to search Bing / Baidu / Google\n- Turn on "Smart Search" (enables online retrieval for real calls)\n- Add an API key and let the model answer with sources';
        } else if (hasImg) {
            a = 'Received ' + hasImg + ' image(s) 🖼\n\nDemo mode has no vision model, so it cannot actually read the image, but the full send path is preserved: images are submitted alongside the message to a vision-capable model (e.g. gpt-4o, qwen-vl-plus, glm-4v-plus).\n\nConfigure a key and switch to a vision model to get real image understanding.';
        } else {
            a = 'You said: **"' + q.slice(0, 80) + '"**\n\nLet me break this down with the demo logic:\n\n' +
                '1. **Intent**: ' + (/吗|？|\?|怎么|如何|为什么|什么|how|why|what/i.test(q) ? 'looks like a question — needs an explanation or steps' : 'more like a statement or instruction — a bulleted reply fits') + '\n' +
                '2. **Key point**: ' + (q.length > 30 ? 'long input, worth summarizing in bullets first' : 'short and clear, so give the conclusion then details') + '\n' +
                '3. **Next step**: for a precise answer, configure an API key to connect a real model\n\n' +
                (settings.search ? '(Smart Search is on: online retrieval would be enabled for real calls; "Quick Search" jumps straight to a search engine.)\n' : '') +
                'Every reply now **changes with your input** — no more fixed template.';
        }
        return a + tail;
    }
    function demoThinkEn(text, hasImg) {
        const q = (text || '').slice(0, 60);
        return 'Received input: "' + q + '"\n' +
               '1. Classify intent: identity / greeting / code / math / time / translation / real-time / image / general\n' +
               '2. Match a branch, decide reply structure and whether extra tools are needed\n' +
               (hasImg ? '3. ' + hasImg + ' image(s) detected → vision-model explanation branch\n' : '') +
               (settings.search ? '3. Smart Search is on → mark online retrieval as needed\n' : '') +
               '4. Check API key → missing → generate locally and explain how to connect a real model\n' +
               '5. Compose Markdown with bullets, bold text and code blocks';
    }

    /* ---------- 演示模式：按输入内容生成不同回复（本机模拟，不联网） ---------- */
    function demoAnswer(text, hasImg) {
        const q = (text || '').trim(), low = q.toLowerCase();
        if (window.TBI18N && TBI18N.lang === 'en') return demoAnswerEn(q, hasImg, new Date());
        const tail = '\n\n---\n\n💡 当前为**演示模式**（未检测到可用密钥），以上回复是本机按你的输入模拟生成的，不是模型回的。\n\n**两个下拉别搞混**：输入区「模型」选的是 DeepSeek 等模型；「快速搜索」旁那个 Bing/百度/Google 列表只是搜索引擎。填入密钥并点「测试连接」成功后，才会由 ' + model() + ' 真实回答。';
        const W = ['日','一','二','三','四','五','六'];
        const d = new Date();
        let a = '';
        if (/你是谁|你叫什么|叫什么名字|自我介绍|什么模型|哪个模型|你是什么|who are you|你的身份/i.test(q)) {
            a = '我是**工具盒子社区**里的 AI 对话助手 🙂\n\n' +
                '- 默认配置的模型是 **deepseek-chat**（DeepSeek V3 通用对话）\n' +
                '- 模型下拉里可以切到 **deepseek-reasoner**（R1 深度思考），它会自带思维链\n' +
                '- 也能换 OpenAI、通义、智谱、OpenRouter、硅基流动、Ollama 等服务商\n\n' +
                '不过现在还没填 API 密钥，所以这一句是本地演示逻辑写的，不是模型真的在说话。填好密钥后，我就能按真实模型回答你了。';
        } else if (/^(你好|您好|hi|hello|嗨|哈喽|在吗|在么|早上好|晚上好|下午好)[\s!！~。,.？?]*$/i.test(q)) {
            a = '你好呀 👋 我是工具盒子社区的 AI 助手。\n\n可以试着问我：\n- 「你是谁」——看看模型和身份\n- 「写个 JS 防抖函数」——来一段代码\n- 「1+2*3 等于几」——简单计算\n- 「现在几点」——本机时间\n\n也可以开「深度思考」看思考区块展开/缩回，或上传图片、新建话题。';
        } else if (/代码|写个|写一段|函数|bug|报错|python|javascript|js\b|html|css|正则|算法/i.test(q)) {
            const isPy = /python/i.test(q);
            a = '你问的是「' + q.slice(0, 40) + '」相关的代码问题。给你一个可直接用的小例子：\n\n' +
                (isPy
                ? '```python\ndef debounce_idea(fn, delay=0.3):\n    import time\n    last = [0]\n    def wrapper(*args, **kwargs):\n        now = time.time()\n        if now - last[0] >= delay:\n            last[0] = now\n            return fn(*args, **kwargs)\n    return wrapper\n```'
                : '```js\nfunction debounce(fn, delay = 300) {\n  let timer = null;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  };\n}\n// 用法：input.oninput = debounce(e => console.log(e.target.value), 300);\n```') +
                '\n思路：把多次连续触发合并成最后一次，用定时器做延迟执行，每次触发先清掉上一次的定时器。';
        } else if (/^\s*[-+*/().\d\s^%]+[=＝]?\s*$/.test(q) && /[+\-*/^]/.test(q)) {
            const expr = q.replace(/[=＝]/g, '').replace(/\^/g, '**').trim();
            let val = '算不出来（表达式可能不合法）';
            try { const f = new Function('"use strict";return (' + expr + ')'); const v = f(); if (typeof v === 'number' && isFinite(v)) val = String(Math.round(v * 1e8) / 1e8); } catch (e) {}
            a = '算式：`' + TB.esc(expr) + '`\n\n结果 ≈ **' + val + '**\n\n（演示模式用本机 JS 算的，真实模型会给出完整推导过程。）';
        } else if (/几点|现在时间|今天|日期|星期|几号|calendar|日历/i.test(q)) {
            a = '本机现在是 **' + TB.datetimeStr(d) + '**，星期' + W[d.getDay()] + '。\n\n这是从你设备读取的时间，不是联网查的。想看月历、年内周数、节日和两日期相差天数，可以用侧栏的「日历查询」工具；想对比两国时间用「世界钟」。';
        } else if (/翻译|英文|英语|translate|什么意思/i.test(q)) {
            a = '关于「' + q.slice(0, 40) + '」：\n\n演示模式没有内置翻译模型，这里给出的是通用处理思路：\n1. 先判断源语言与目标语言\n2. 保留专有名词、数字与格式\n3. 按语境调整语气，再做一遍回译校验\n\n想直接查，可以点上方「快速搜索」用搜索引擎，或填入密钥让真实模型翻译。';
        } else if (/天气|新闻|今天热搜|最新|股价|实时/i.test(q)) {
            a = '「' + q.slice(0, 40) + '」属于需要**实时信息**的问题。\n\n演示模式不联网，无法给出真实结果。你可以：\n- 点上方「快速搜索」，用 Bing / 百度 / Google 直接查\n- 开启「智能搜索」（真实调用时会启用模型的联网检索能力）\n- 填好密钥后由真实模型回答并标注来源';
        } else if (hasImg) {
            a = '收到你上传的 ' + hasImg + ' 张图片 🖼\n\n演示模式没有视觉模型，所以没法真的识别图片内容，但完整保留了发送链路：图片会随消息一起提交给支持视觉的模型（例如 gpt-4o、qwen-vl-plus、glm-4v-plus）。\n\n配置好密钥并把模型切到视觉模型后，就能真正「看图说话」了。';
        } else {
            a = '你刚才说：**「' + q.slice(0, 80) + '」**\n\n我先按演示逻辑拆一下这个请求：\n\n1. **意图**：' + (/吗|？|\?|怎么|如何|为什么|什么/.test(q) ? '看起来是一个提问，需要给出解释或做法' : '更像陈述或指令，适合给出要点式回应') + '\n2. **关键点**：' + (q.length > 30 ? '内容较长，适合分点归纳再展开' : '表述简洁，可以直接给结论再补充细节') + '\n3. **下一步**：需要更准确的答案，请配置密钥让真实模型接入\n\n' + (settings.search ? '（智能搜索已开启：真实调用时会启用联网检索；也可以点「快速搜索」直接跳搜索引擎。）\n' : '') +
                '现在每条回复都会**根据你的输入变化**，不再是固定模板啦。';
        }
        return a + tail;
    }
    function demoThink(text, hasImg) {
        if (window.TBI18N && TBI18N.lang === 'en') return demoThinkEn(text, hasImg);
        const q = (text || '').slice(0, 60);
        return '收到输入：「' + q + '」\n' +
               '1. 先做意图分类：身份 / 问候 / 代码 / 计算 / 时间 / 翻译 / 实时信息 / 图片 / 通用\n' +
               '2. 匹配到对应分支，决定回复结构与是否需要额外工具\n' +
               (hasImg ? '3. 检测到 ' + hasImg + ' 张图片，走视觉模型说明分支\n' : '') +
               (settings.search ? '3. 智能搜索已开启，标记需要联网检索能力\n' : '') +
               '4. 检查密钥状态 → 未配置 → 走本机演示生成，并在结尾提示如何接入真实模型\n' +
               '5. 组织成分点、带代码块/加粗的 Markdown 输出';
    }
    async function demoReply(text, ai, hasImg) {
        const answer = demoAnswer(text, hasImg);
        if (settings.think) {
            ai.reasoning = demoThink(text, hasImg); ai.content = ''; drawMsgs();
            await new Promise(r => setTimeout(r, 420));
            ai.thinkSec = '0.' + (4 + Math.floor(Math.random() * 5)); drawMsgs();
        }
        const chars = Array.from(answer);
        for (let i = 0; i < chars.length; i += 3) {
            ai.content += chars.slice(i, i + 3).join('');
            drawMsgs(); await new Promise(r => setTimeout(r, 14));
        }
    }
    async function realReply(text, ai, imgs) {
        const p = PROVIDERS.find(x => x.id === settings.provider);
        let m = model();
        if (settings.search && settings.provider === 'openrouter' && !m.includes(':online')) m += ':online';
        const msgs = (cur().msgs.slice(0, -1)).map(x => {
            if (x.images && x.images.length) return { role:'user', content:[{ type:'text', text:x.content }].concat(x.images.map(u => ({ type:'image_url', image_url:{ url:u } }))) };
            return { role:x.role, content:x.content };
        });
        const out = imgs.length ? [{ type:'text', text }, ...imgs.map(u => ({ type:'image_url', image_url:{ url:u } }))] : text;
        msgs.push({ role:'user', content:out });
        if (settings.search && settings.provider !== 'openrouter') msgs.unshift({ role:'system', content:'你具备联网搜索能力，请尽可能依据最新信息回答，并标注信息来源。' });
        const body = { model:m, messages:msgs, temperature:settings.temp, stream:true };
        if (settings.think) {
            if (settings.provider === 'openrouter') body.reasoning = { effort:'medium' };
            else if (settings.provider === 'silicon' || settings.provider === 'qwen') body.enable_thinking = true;
        }
        const url = settings.base.replace(/\/$/, '') + '/chat/completions';
        controller = new AbortController();
        const res = await fetch(url, { method:'POST', signal:controller.signal,
            headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + settings.key.trim() },
            body:JSON.stringify(body) });
        if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 160));
        const reader = res.body.getReader(), dec = new TextDecoder();
        let buf = '', t0 = Date.now();
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream:true });
            const chunks = buf.split('\n'); buf = chunks.pop();
            for (const line of chunks) {
                const s = line.trim();
                if (!s.startsWith('data:')) continue;
                const d = s.slice(5).trim();
                if (d === '[DONE]') continue;
                try {
                    const j = JSON.parse(d), dl = (j.choices && j.choices[0] && (j.choices[0].delta || j.choices[0].message)) || {};
                    const r = dl.reasoning_content || dl.reasoning || dl.thinking || '';
                    const c = dl.content || '';
                    if (r) { ai.reasoning = (ai.reasoning || '') + r; ai.thinkSec = ((Date.now() - t0) / 1000).toFixed(1); }
                    if (c) ai.content += c;
                    if (r || c) drawMsgs();
                } catch (e) {}
            }
        }
        if (!ai.content && !ai.reasoning) ai.content = '（模型没有返回内容，请检查模型 ID 与密钥是否正确）';
    }
    async function send() {
        if (busy) return;
        const text = TB.val('ac_input').trim();
        if (!text && !images.length) { TB.toast('请输入消息或上传图片'); return; }
        if (!curId) newTopic();
        const t = cur();
        if (t.msgs.length === 0) t.title = (text || '图片对话').slice(0, 18);
        const imgs = images.slice();
        t.msgs.push({ role:'user', content:text, images:imgs, time:Date.now() });
        const ai = { role:'assistant', content:'', reasoning:'', model:model(), time:Date.now() };
        t.msgs.push(ai);
        saveTopics(); drawTopics(); drawMsgs();
        TB.setVal('ac_input', ''); images = []; drawPreviews();
        setBusy(true);
        const box = document.getElementById('ac_msgs');
        try {
            if (!settings.key.trim()) await demoReply(text || '请描述这张图片', ai, imgs.length);
            else {
                try { await realReply(text || '请描述这张图片', ai, imgs); }
                catch (e) {
                    lastError = friendlyError(e); updateMode();
                    ai.content = '⚠️ **真实请求失败**：' + TB.esc(lastError) + '\n\n已自动回退演示模式。可点顶部「测试连接」查看详情。\n\n---\n\n';
                    const saved = ai.content;
                    await demoReply(text || '图片', ai, imgs.length);
                    ai.content = saved + ai.content;
                    TB.html('ac_hint', '请求失败原因：' + TB.esc(lastError.slice(0, 120)) + '。把项目放到允许跨域的环境或换用支持 CORS 的服务商即可真实调用。');
                }
            }
        } finally {
            ai.time = Date.now(); saveTopics(); setBusy(false); drawMsgs(); box.scrollTop = box.scrollHeight;
        }
    }
    document.getElementById('ac_send').addEventListener('click', send);
    document.getElementById('ac_stop').addEventListener('click', () => { if (controller) controller.abort(); setBusy(false); TB.toast('已停止生成'); });
    document.getElementById('ac_input').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } });

    /* ---------- 初始化 ---------- */
    fillProviders(); syncSettings();
    if (!topics.length) newTopic(); else { curId = topics[0].id; drawTopics(); drawMsgs(); }
})();
