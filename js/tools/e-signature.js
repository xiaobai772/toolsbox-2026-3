/* ========== 电子签名 ==========
 * 经典风格：系统字体几何变形（12 种）
 * 艺术连笔签：内联开源书法字体（刘建毛草 / 志莽行书 / 马善政行楷 / Great Vibes 花体）
 *             真实手写连笔字形 + 一笔从左到右的书写动画 + 收笔长尾
 * 手写模式：原手写板
 */
(async function () {
    const $ = id => document.getElementById(id);
    const W = 1000, H = 360;
    const FONT_SERIF = "'Noto Serif CJK SC','Songti SC','STSong','SimSun',serif";
    const FONT_SANS  = "'Noto Sans CJK SC','MiSans','PingFang SC','Microsoft YaHei',sans-serif";
    const FONT_HEI   = "'WenQuanYi Micro Hei','Droid Sans Fallback','Noto Sans CJK SC',sans-serif";
    const clampI = (v, a, b, d) => { const n = parseInt(v, 10); return isNaN(n) ? d : Math.min(b, Math.max(a, n)); };

    const STYLES = [
        { id:'xingkai', n:'行楷清雅', d:'衬线微斜 · 舒展', font:FONT_SERIF, weight:600, skew:-0.10, size:1.00, gap:1.06, wave:2.5, jitter:0.012, boost:0, dry:0, tail:0 },
        { id:'xingcao', n:'潇洒行草', d:'大倾斜 · 连笔飞动', font:FONT_SERIF, weight:700, skew:-0.30, size:1.08, gap:0.86, wave:8, jitter:0.055, boost:1, dry:.12, tail:1 },
        { id:'kaishu',  n:'端正楷书', d:'方正工整 · 稳重', font:FONT_SERIF, weight:700, skew:0, size:0.96, gap:1.12, wave:0, jitter:0, boost:1, dry:0, tail:0 },
        { id:'hardpen', n:'商务硬笔', d:'细笔画 · 利落', font:FONT_SANS, weight:400, skew:-0.08, size:0.94, gap:1.04, wave:1.5, jitter:0.008, boost:0, dry:0, tail:0 },
        { id:'star',    n:'明星艺术签', d:'首字放大 · 长尾', font:FONT_SERIF, weight:700, skew:-0.24, size:1.06, gap:0.92, wave:6, jitter:0.04, boost:1, dry:.06, tail:2 },
        { id:'maobi',   n:'复古毛笔', d:'浓墨飞白 · 苍劲', font:FONT_SERIF, weight:900, skew:-0.06, size:1.04, gap:1.00, wave:4, jitter:0.03, boost:3, dry:.30, tail:0 },
        { id:'round',   n:'圆润手写', d:'柔和波浪 · 亲和', font:FONT_SANS, weight:600, skew:-0.05, size:0.98, gap:1.08, wave:6, jitter:0.02, boost:1, dry:0, tail:0 },
        { id:'steel',   n:'纤细钢笔', d:'极细 · 微斜', font:FONT_SANS, weight:300, skew:-0.14, size:0.96, gap:1.10, wave:2, jitter:0.006, boost:0, dry:0, tail:0 },
        { id:'seal',    n:'金石印意', d:'粗衬线 · 斑驳', font:FONT_SERIF, weight:900, skew:0, size:0.94, gap:1.02, wave:2, jitter:0.02, boost:2, dry:.22, tail:0 },
        { id:'lianxie', n:'一笔连写', d:'负字距 · 贯穿线', font:FONT_SANS, weight:500, skew:-0.20, size:1.02, gap:0.78, wave:5, jitter:0.035, boost:0, dry:0, tail:2 },
        { id:'gufeng',  n:'古风瘦金', d:'细衬线 · 修长', font:FONT_SERIF, weight:400, skew:-0.04, size:1.02, gap:1.14, wave:1, jitter:0.01, boost:0, dry:0, tail:0 },
        { id:'qingkuai',n:'轻快圆体', d:'黑体倾斜 · 活泼', font:FONT_HEI, weight:700, skew:-0.16, size:1.00, gap:1.02, wave:4, jitter:0.025, boost:1, dry:0, tail:1 }
    ];
    /* 真正的书法字体签：不再是印刷体变形 */
    const LATIN_FONTS = [
        { f:'AlexBrush',            n:'Alex Brush · 流畅连笔' },
        { f:'Allura',               n:'Allura · 优雅花体' },
        { f:'Italianno',            n:'Italianno · 细笔连绵' },
        { f:'PinyonScript',         n:'Pinyon Script · 古典花体' },
        { f:'GreatVibes',           n:'Great Vibes · 明星签' },
        { f:'Parisienne',           n:'Parisienne · 轻快手写' },
        { f:'MrDeHaviland',         n:'Mr De Haviland · 纤细' },
        { f:'BilboSwashCaps',       n:'Bilbo Swash · 大写花饰' },
        { f:'HerrVonMuellerhoff',   n:'Herr Von · 古典斜体' }
    ];
    const STAR_STYLES = [
        { id:'sstar', n:'一笔草签',   d:'刘建毛草 · 草书连笔', font:'LiuJianMaoCao', latin:'AlexBrush',           skew:-0.12, size:1.12, wave:5, jitter:.05, lian:1, grass:.40, tail:1.45 },
        { id:'dragon',n:'行草飞动',   d:'志莽行书 · 潇洒笔势', font:'ZhiMangXing',   latin:'Allura',              skew:-0.16, size:1.08, wave:7, jitter:.06, lian:1, grass:.80, tail:1.30 },
        { id:'feibai',n:'行楷艺术签', d:'马善政 · 端正带锋',   font:'MaShanZheng',   latin:'Italianno',           skew:-0.06, size:1.04, wave:3, jitter:.02, lian:1, grass:.70, tail:0.90 },
        { id:'huati', n:'中英花体签', d:'Great Vibes · 花体签', font:'MaShanZheng',   latin:'PinyonScript',        skew:-0.10, size:1.02, wave:4, jitter:.03, lian:1, grass:.45, tail:1.20 }
    ];
    /* 用户提供的「网红连笔签名·甩尾版」四款字体 + Calligrapher 风格甩尾 */
    const NET_STYLES = [
        { id:'n_zhi',  n:'行书·志莽', d:'志莽行书 · 网红签',  font:'ZhiMangXing',   skewExtra:.32, stretch:.94, net:1 },
        { id:'n_liu',  n:'草书·刘建', d:'刘建毛草 · 一笔草',  font:'LiuJianMaoCao', skewExtra:.40, stretch:.90, net:1 },
        { id:'n_ma',   n:'毛笔·马善政', d:'马善政 · 端正带锋', font:'MaShanZheng',   skewExtra:.24, stretch:1.00, net:1 },
        { id:'n_long', n:'手写·龙藏', d:'龙藏 · 清新手写',    font:'LongCang',      skewExtra:.18, stretch:1.02, net:1 }
    ];
    const ALL_STYLES = STYLES.concat(STAR_STYLES, NET_STYLES);
    const SWATCHES = [
        { c:'#1e1e1e', n:'墨黑' }, { c:'#1b3a6b', n:'藏蓝' }, { c:'#8a2f24', n:'朱红' },
        { c:'#2f5d50', n:'松绿' }, { c:'#7a5c1e', n:'鎏金' }, { c:'#4a2f6b', n:'紫毫' }
    ];

    TB.mount(`
        <div class="seg sg-modes" id="sg_modes">
            <button class="active" data-m="auto"><i class="fa-solid fa-wand-magic-sparkles"></i> 自动生成签名</button>
            <button data-m="hand"><i class="fa-solid fa-pen-nib"></i> 手写签名</button>
        </div>
        <div id="sg_auto">
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-keyboard"></i> 输入签名内容</div>
                <div class="inline-form">
                    <div class="form-row"><label>要写的名字 / 文字（1 ~ 12 字）</label>
                        <input class="inp" id="sg_text" maxlength="12" placeholder="例如：张三" value=""></div>
                    <div class="form-row"><label>墨迹颜色</label>
                        <div class="sg-swatches" id="sg_sw"></div>
                        <input type="color" id="sg_color" value="#1e1e1e" style="height:32px;width:56px;padding:2px"></div>
                </div>
            </div>

            <div class="panel" style="margin-top:14px">
                <div class="panel-title"><i class="fa-solid fa-palette"></i> 选择风格
                    <div class="seg" id="sg_group" style="margin-left:auto">
                        <button class="active" data-g="classic">经典风格 12</button>
                        <button data-g="star"><i class="fa-solid fa-star"></i> 艺术连笔签 4</button>
                        <button data-g="net"><i class="fa-solid fa-fire"></i> 网红甩尾签 4</button>
                    </div></div>
                <div class="sg-grid" id="sg_styles"></div>
                <div class="panel" id="sg_staropt" style="margin-top:12px;background:var(--bg)" hidden>
                    <div class="panel-title"><i class="fa-solid fa-star" style="color:var(--accent)"></i> 艺术签版式</div>
                    <div class="inline-form">
                        <div class="form-row"><label>英文 / 拼音连笔花体（输入拉丁字母时自动生效）</label><select class="sel" id="sg_latin">
                            ${LATIN_FONTS.map((x,i)=>'<option value="'+x.f+'"'+(i===0?' selected':'')+'>'+x.n+'</option>').join('')}
                        </select></div>
                        <div class="form-row"><label>副标题（选填）</label><input class="inp" id="sg_sub" maxlength="24" placeholder="例如：Li Ming / Signature" value=""></div>
                        <div class="form-row"><label>版式</label><select class="sel" id="sg_layout">
                            <option value="underline" selected>签名下划线（正规签版式）</option>
                            <option value="classic">收笔回锋长尾</option>
                            <option value="none">极简：不加装饰</option>
                        </select></div>
                        <div class="form-row"><label>连笔流畅度：<b id="sg_silkV">70</b>%</label><input type="range" id="sg_silk" min="0" max="100" value="70" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>连笔程度：<b id="sg_grassV">55</b>% <span style="font-weight:400;color:var(--text-tertiary)">（越高字距越紧、越一笔连绵）</span></label><input type="range" id="sg_grass" min="0" max="100" value="55" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>字形端正度：<b id="sg_keepV">80</b>% <span style="font-weight:400;color:var(--text-tertiary)">（越高越端正认得出）</span></label><input type="range" id="sg_keep" min="0" max="100" value="80" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                    </div>
                    <div class="panel-hint" id="sg_detect">艺术连笔签使用<b>真正的手写连笔字体</b>整串渲染：中文走开源书法字体（刘建毛草 / 志莽行书 / 马善政），英文 / 拼音走 9 款英文连笔花体（Alex Brush / Allura / Italianno…），字母之间由字体自带连接笔画，整词一笔连贯。字体已内联，离线可用。</div>
                </div>
                <div class="panel" id="sg_netopt" style="margin-top:12px;background:var(--bg)" hidden>
                    <div class="panel-title"><i class="fa-solid fa-fire" style="color:var(--accent)"></i> 网红甩尾签参数</div>
                    <div class="inline-form">
                        <div class="form-row"><label>↗️ 倾斜：<b id="sg_nskewV">-12</b>°</label><input type="range" id="sg_nskew" min="-28" max="15" value="-12" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>🔗 字间距：<b id="sg_nspaceV">-22</b>%</label><input type="range" id="sg_nspace" min="-40" max="10" value="-22" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>🌊 连笔强度：<b id="sg_nlinkV">75</b>%</label><input type="range" id="sg_nlink" min="0" max="100" value="75" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>🎭 错落：<b id="sg_nstagV">中</b></label><input type="range" id="sg_nstag" min="0" max="18" value="7" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                        <div class="form-row"><label>💫 甩尾长度：<b id="sg_nswashV">100</b>%</label><input type="range" id="sg_nswash" min="30" max="180" value="100" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                    </div>
                    <div class="panel-hint">网红甩尾签使用你给的 4 款 Google Fonts 书法字体（志莽行书 / 刘建毛草 / 马善政 / <b>龙藏</b>），四款<b>全部已内联进本地 CSS</b>，不依赖 fonts.googleapis.com，离线可用。渲染含笔锋变化、字距压缩、连笔飞白弧与三层甩尾 swash。</div>
                </div>
                <div class="inline-form" style="margin-top:14px">
                    <div class="form-row"><label>字号：<b id="sg_sizev">100</b>%</label><input type="range" id="sg_size" min="60" max="140" value="100" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                    <div class="form-row"><label>书写动画时长：<b id="sg_speedv">3.0</b> 秒</label><input type="range" id="sg_speed" min="10" max="100" value="30" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="sg_gen"><i class="fa-solid fa-pen-fancy"></i> 生成签名（播放笔写动画）</button></div>
            </div>

            <div class="panel" style="margin-top:14px">
                <div class="panel-title"><i class="fa-solid fa-feather"></i> 笔写动画预览
                    <span style="margin-left:auto;font-size:11px;font-weight:400;color:var(--text-tertiary)" id="sg_styleName"></span></div>
                <div class="sg-paper">
                    <div class="sg-empty" id="sg_empty">填好名字、选个风格，点「生成签名」看它一笔一笔写出来 ✍️</div>
                    <canvas id="sg_ink" width="${W}" height="${H}"></canvas>
                    <canvas id="sg_pen" width="${W}" height="${H}"></canvas>
                </div>
                <div class="sg-progress"><div id="sg_bar"></div></div>
                <div class="sg-status" id="sg_status"><span>等待生成</span></div>
                <div class="btn-row">
                    <button class="btn" id="sg_replay"><i class="fa-solid fa-rotate-right"></i> 重播动画</button>
                    <button class="btn" id="sg_skip"><i class="fa-solid fa-forward"></i> 跳过动画</button>
                    <button class="btn primary" id="sg_dl"><i class="fa-solid fa-download"></i> 保存 PNG（透明底）</button>
                    <button class="btn" id="sg_dlw"><i class="fa-solid fa-file-image"></i> 保存 PNG（白底）</button>
                    <button class="btn" id="sg_store"><i class="fa-solid fa-floppy-disk"></i> 存回媒体库</button>
                </div>
                <div class="panel-hint">全程本机渲染，不上传；保存的图片可直接插入文档。</div>
            </div>
        </div>

        <div id="sg_hand" hidden>
            <div class="panel sg-hand">
                <div class="panel-title"><i class="fa-solid fa-signature"></i> 手写签名区（鼠标 / 触屏均可）</div>
                <div class="canvas-wrap" style="padding:0"><canvas id="sig" width="800" height="300" style="width:100%;height:300px;touch-action:none;cursor:crosshair"></canvas></div>
                <div class="inline-form" style="margin-top:14px">
                    <div class="form-row"><label>笔迹颜色</label><input class="inp" id="scolor" type="color" value="#1e1e1e" style="height:42px;padding:4px"></div>
                    <div class="form-row"><label>笔宽：<b id="swV">4</b> px</label><input type="range" id="sw" min="1" max="16" value="4" style="width:100%;accent-color:var(--accent);margin-top:14px"></div>
                </div>
                <div class="btn-row">
                    <button class="btn" id="sclear"><i class="fa-solid fa-eraser"></i> 清空</button>
                    <button class="btn" id="sundo"><i class="fa-solid fa-rotate-left"></i> 撤销一笔</button>
                    <button class="btn primary" id="sdown"><i class="fa-solid fa-download"></i> 导出 PNG（透明底）</button>
                    <button class="btn" id="sdownw"><i class="fa-solid fa-file-image"></i> 导出 PNG（白底）</button>
                </div>
                <div class="panel-hint">导出的图片可直接插入文档；签名数据仅在本机浏览器处理。</div>
            </div>
        </div>`);

    /* ================= 字体就绪 ================= */
    async function ensureFonts() {
        try {
            await Promise.all(['LiuJianMaoCao','ZhiMangXing','MaShanZheng','LongCang','GreatVibes']
                .concat(LATIN_FONTS.map(x => x.f))
                .map(n => document.fonts.load('64px "' + n + '"')));
        } catch (e) {}
    }
    await ensureFonts();

    /* ================= 模式 / 风格 / 颜色 ================= */
    $('sg_modes').addEventListener('click', e => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        TB.$$('#sg_modes button').forEach(x => x.classList.toggle('active', x === b));
        $('sg_auto').hidden = b.dataset.m !== 'auto';
        $('sg_hand').hidden = b.dataset.m !== 'hand';
    });
    let styleId = 'xingkai', inkColor = '#1e1e1e', group = 'classic';
    const style = () => ALL_STYLES.find(s => s.id === styleId) || STYLES[0];
    const currentStyles = () => group === 'star' ? STAR_STYLES : (group === 'net' ? NET_STYLES : STYLES);
    function drawStyles() {
        $('sg_styles').innerHTML = currentStyles().map(s =>
            `<div class="sg-style${s.id === styleId ? ' active' : ''}" data-s="${s.id}">
                <span class="ck"><i class="fa-solid fa-check"></i></span>
                <canvas width="240" height="70" data-prev="${s.id}"></canvas>
                <div class="nm">${s.n}</div><div class="ds">${s.d}</div></div>`).join('');
        $('sg_styleName').textContent = '当前风格：' + style().n;
        $('sg_staropt').hidden = group !== 'star';
        $('sg_netopt').hidden = group !== 'net';
        requestAnimationFrame(renderPreviews);
    }
    $('sg_group').addEventListener('click', e => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        group = b.dataset.g;
        TB.$$('#sg_group button').forEach(x => x.classList.toggle('active', x === b));
        styleId = currentStyles()[0].id; syncSliders(); drawStyles(); updateDetect();
        TB.toast(group === 'net' ? '已切换到网红甩尾签（4 款书法字体 + 三层甩尾）'
            : group === 'star' ? '已切换到艺术连笔签（真实书法字体）' : '已切换到经典风格');
    });
    function syncSliders() {
        const st = style();
        if (st.grass != null) { $('sg_grass').value = Math.round(st.grass * 100); TB.text('sg_grassV', String(Math.round(st.grass * 100))); }
    }
    function renderPreviews() {
        const text = ($('sg_text').value || '签名').trim();
        TB.$$('[data-prev]').forEach(cv => {
            const s = ALL_STYLES.find(x => x.id === cv.dataset.prev), cx = cv.getContext('2d');
            if (s.net) drawNetLayer(cx, cv.width, cv.height, text.slice(0, 6), s, inkColor,
                { size:1, skew:-12, spacing:-.22, link:.75, stagger:7, swash:.9, preview:true });
            else if (s.lian) drawArtLayer(cx, cv.width, cv.height, text.slice(0, 6), s, inkColor, 1,
                { sub:'', layout:'classic', silk:.7, keep:.8, grass:(+$('sg_grass').value/100), latin:$('sg_latin').value, preview:true, tailK:.5 });
            else drawGlyphLayer(cx, cv.width, cv.height, text.slice(0, 6), s, inkColor, 1, false);
        });
    }
    $('sg_sw').innerHTML = SWATCHES.map(x => `<button class="sg-sw${x.c === inkColor ? ' active' : ''}" data-c="${x.c}" title="${x.n}" style="background:${x.c}"></button>`).join('');
    $('sg_styles').addEventListener('click', e => {
        const el = e.target.closest('[data-s]'); if (!el) return;
        styleId = el.dataset.s; syncSliders();
        TB.$$('.sg-style').forEach(x => x.classList.toggle('active', x === el));
        $('sg_styleName').textContent = '当前风格：' + style().n;
        renderPreviews();
    });
    $('sg_sw').addEventListener('click', e => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        inkColor = b.dataset.c; $('sg_color').value = inkColor;
        TB.$$('.sg-sw').forEach(x => x.classList.toggle('active', x === b)); renderPreviews();
    });
    $('sg_color').addEventListener('input', e => {
        inkColor = e.target.value;
        TB.$$('.sg-sw').forEach(x => x.classList.toggle('active', x.dataset.c === inkColor)); renderPreviews();
    });
    function updateDetect() {
        if (group === 'net') { $('sg_detect').textContent = ''; return; }
        const t = ($('sg_text').value || '').trim();
        const cjk = hasCJK(t);
        $('sg_detect').innerHTML = cjk
            ? '已识别为<b>中文姓名</b> → 使用开源中文书法字体（' + TB.esc(style().font) + '）整串渲染，笔势连贯、字形有锋；字体内联，离线可用。想试英文连笔效果，可把输入框换成拼音或英文名。'
            : '已识别为<b>英文 / 拼音</b> → 使用「' + TB.esc((LATIN_FONTS.find(x => x.f === $('sg_latin').value) || {}).n || $('sg_latin').value) + '」连笔花体，字母之间由字体自带连接笔画，整词一笔连贯；换字体可即时对比。';
    }
    let prevTimer;
    $('sg_text').addEventListener('input', () => { updateDetect(); clearTimeout(prevTimer); prevTimer = setTimeout(renderPreviews, 180); });
    $('sg_latin').addEventListener('change', () => { updateDetect(); renderPreviews(); });
    ['sg_nskew','sg_nspace','sg_nlink','sg_nstag','sg_nswash'].forEach(id => $(id).addEventListener('input', () => {
        if (group !== 'net') return;
        clearTimeout(prevTimer); prevTimer = setTimeout(renderPreviews, 180);
    }));
    const VAL_IDS = { sg_size:'sg_sizev', sg_speed:'sg_speedv', sg_silk:'sg_silkV', sg_grass:'sg_grassV', sg_keep:'sg_keepV',
                      sg_nskew:'sg_nskewV', sg_nspace:'sg_nspaceV', sg_nlink:'sg_nlinkV', sg_nswash:'sg_nswashV' };
    Object.keys(VAL_IDS).forEach(id => $(id).addEventListener('input', e => {
        const v = e.target.value;
        TB.text(VAL_IDS[id], id === 'sg_speed' ? (v / 10).toFixed(1) : (id === 'sg_nspace' || id === 'sg_nskew' ? v : v));
    }));
    $('sg_nstag').addEventListener('input', e => { const v = +e.target.value; TB.text('sg_nstagV', v < 5 ? '小' : v < 11 ? '中' : '大'); });

    /* ================= 经典风格：几何变形字形 ================= */
    function drawGlyphLayer(ctx, w, h, text, s, color, extraScale, withDecor) {
        ctx.clearRect(0, 0, w, h);
        if (!text) return { boxes:[] };
        const chars = Array.from(text), n = chars.length;
        const fs = Math.max(12, Math.min(h * 0.62 * s.size * extraScale, (w * 0.86) / (n * s.gap * 0.92)));
        const adv = fs * s.gap, totalW = adv * (n - 1) + fs, x0 = (w - totalW) / 2, cy = h / 2;
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `${s.weight} ${fs}px ${s.font}`;
        ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const boxes = [];
        chars.forEach((ch, i) => {
            const cxx = x0 + adv * i + fs / 2;
            const big = (s.id === 'star' && i === 0) ? 1.22 : 1;
            const rot = Math.sin(i * 12.9898 + s.jitter * 100) * s.jitter + s.skew * 0.35;
            const yo = Math.sin(i * 2.1 + s.wave) * s.wave * (fs / 150);
            ctx.save(); ctx.translate(cxx, cy + yo); ctx.transform(1, 0, s.skew, 1, 0, 0); ctx.rotate(rot); ctx.scale(big, 1);
            if (s.boost) { ctx.lineWidth = fs * 0.012 * s.boost; ctx.strokeText(ch, 0, 0); }
            ctx.fillText(ch, 0, 0); ctx.restore();
            boxes.push({ x:cxx - fs * big / 2, y:cy - fs * 0.62, w:fs * big, h:fs * 1.24, cx:cxx, cy:cy + yo });
        });
        ctx.restore();
        if (s.wave > 0 && withDecor) {
            const cp = document.createElement('canvas'); cp.width = w; cp.height = h;
            cp.getContext('2d').drawImage(ctx.canvas, 0, 0); ctx.clearRect(0, 0, w, h);
            const amp = s.wave * fs / 150;
            for (let x = 0; x < w; x += 2) ctx.drawImage(cp, x, 0, 2, h, x, Math.sin(x / 34 + 1) * amp, 2, h);
        }
        if (s.dry > 0 && withDecor) {
            ctx.save(); ctx.globalCompositeOperation = 'destination-out';
            let r = s.id.length * 97 + n * 13;
            const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
            for (let i = 0; i < Math.round(160 * s.dry); i++) {
                const x = x0 + rnd() * totalW, y = cy - fs * .55 + rnd() * fs * 1.1;
                ctx.globalAlpha = .5 + rnd() * .5;
                ctx.beginPath(); ctx.ellipse(x, y, 1 + rnd() * 3, .5 + rnd() * 1.2, rnd(), 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        }
        if (s.tail && withDecor) {
            ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(1.5, fs * (s.tail === 2 ? .022 : .016)); ctx.globalAlpha = .82;
            const y = cy + fs * .52; ctx.beginPath();
            if (s.tail === 2) {
                ctx.moveTo(x0 - fs * .1, y);
                for (let x = x0; x <= x0 + totalW + fs * .5; x += 6) ctx.lineTo(x, y + Math.sin(x / 26) * fs * .035);
            } else {
                ctx.moveTo(x0 + totalW * .55, cy + fs * .48);
                ctx.quadraticCurveTo(x0 + totalW + fs * .25, cy + fs * .62, x0 + totalW + fs * .55, cy + fs * .30);
            }
            ctx.stroke(); ctx.restore();
        }
        return { boxes, fs, x0, totalW, cy };
    }
    function buildPath(meta, fs) {
        const pts = [];
        if (!meta.boxes || !meta.boxes.length) return { pts, lens:[], total:0, brush:8 };
        const brush = fs * 0.19;
        meta.boxes.forEach((b, bi) => {
            const L = b.x + b.w * .06, R = b.x + b.w * .94, T = b.y + b.h * .10, B = b.y + b.h * .90;
            const dirs = [[[L,T],[R,T]], [[R,T],[R,B]], [[L,T],[R,B]], [[R,T],[L,B]],
                          [[L,B],[R,B]], [[(L+R)/2,T],[(L+R)/2,B]], [[L,(T+B)/2],[R,(T+B)/2]]];
            dirs.forEach(([a, c], di) => {
                const seg = (bi * 7 + di) % 2 ? [a, c] : [c, a];
                if (!pts.length) pts.push({ x:seg[0][0], y:seg[0][1] });
                else pts.push({ x:seg[0][0], y:seg[0][1] });
                pts.push({ x:seg[1][0], y:seg[1][1] });
            });
        });
        const lens = []; let total = 0;
        for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y); lens.push(total); }
        return { pts, lens, total, brush };
    }

    /* ================= 艺术连笔签：真实书法字体 ================= */
    function bezPts(a, b, bulge, steps) {
        const o = [], dx = b.x-a.x, dy = b.y-a.y, len = Math.max(1, Math.hypot(dx,dy));
        const off = Math.min(len * bulge * .16, 26);
        const cx = (a.x+b.x)/2 - dy/len * off, cy = (a.y+b.y)/2 + dx/len * off;
        for (let i = 1; i <= steps; i++) {
            const t = i/steps, u = 1-t;
            o.push({ x:u*u*a.x + 2*u*t*cx + t*t*b.x, y:u*u*a.y + 2*u*t*cy + t*t*b.y });
        }
        return o;
    }
    function artOptsNormalize(o) {
        return {
            sub:(o && o.sub) || '', layout:(o && o.layout) || 'classic',
            silk:o && o.silk != null ? o.silk : .7,
            keep:o && o.keep != null ? o.keep : .8,
            grass:o && o.grass != null ? o.grass : .55,
            latin:(o && o.latin) || 'AlexBrush',
            preview:!!(o && o.preview), tailK:(o && o.tailK) || 1
        };
    }
    const hasCJK = t => /[\u3400-\u9fff\uf900-\ufaff]/.test(t);

    /* 整串一次性渲染：让字体的连笔/上下文替代字形生效，绝不逐字拆开 */
    function drawArtLayer(ctx, w, h, text, s, color, extraScale, opts) {
        const o = artOptsNormalize(opts);
        ctx.clearRect(0, 0, w, h);
        if (!text) return { fs:40, x0:0, totalW:0, cy:h/2, s, o, latin:false };
        const cjk = hasCJK(text);
        const fam = cjk ? s.font : (o.latin || s.latin || 'AlexBrush');
        const preview = o.preview;
        const skew = s.skew * (1.15 - o.keep * .55) * (.70 + o.grass * .60);
        const maxW = w * (preview ? .90 : .86);
        let fs = Math.min(h * (cjk ? .62 : .58) * s.size * extraScale, maxW);
        ctx.save();
        ctx.font = `${fs}px "${fam}", ${cjk ? FONT_SERIF : 'cursive'}`;
        let tw = ctx.measureText(text).width;
        if (tw > maxW) { fs *= maxW / tw; ctx.font = `${fs}px "${fam}", ${cjk ? FONT_SERIF : 'cursive'}`; tw = ctx.measureText(text).width; }
        tw *= 1 + Math.abs(skew) * .25;
        const x0 = (w - tw) / 2, cy = h * (preview ? .50 : .46);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillStyle = color; ctx.strokeStyle = color;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.translate(x0, cy); ctx.transform(1, 0, skew, 1, 0, 0);
        // 轻微描边让笔锋饱满；不做逐字旋转、不破坏字内连笔
        ctx.lineWidth = fs * (.004 + .006 * (1 - o.keep));
        ctx.globalAlpha = .97;
        ctx.strokeText(text, 0, 0);
        ctx.fillText(text, 0, 0);
        ctx.restore();
        // 副标题：花体英文小字
        let sub = o.sub.trim();
        if (sub) {
            ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = .78;
            ctx.font = `${Math.max(12, fs * .16)}px "${o.latin}", Georgia, serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(sub, w / 2, cy + fs * .60); ctx.restore();
        }
        return { fs, x0, totalW:tw, cy, star:true, layout:o.layout, s, o, latin:!cjk };
    }
    /* 收笔一笔：正规签名常见的下划线 swoosh（从字底左侧扫到右侧上扬） */
    function buildArtTail(meta) {
        const { fs, x0, totalW, cy, s, o } = meta;
        let a, b, k;
        if (o.layout === 'underline') {
            a = { x:Math.max(10, x0 - fs*.10), y:cy + fs*.66 };
            b = { x:Math.min(W-10, x0 + totalW + fs*.42), y:cy + fs*.54 };
            k = .36;
        } else if (o.layout === 'none') {
            a = { x:Math.min(W-24, x0 + totalW*.95), y:cy + fs*.34 };
            b = { x:Math.min(W-12, x0 + totalW + fs*.18), y:cy + fs*.40 };
            k = .10;
        } else {  // classic：收笔回锋长尾
            a = { x:Math.min(W-24, x0 + totalW*.92), y:cy + fs*.40 };
            b = { x:Math.min(W-10, x0 + totalW + fs*(s.tail||1)*o.tailK*.85), y:cy + fs*.52 };
            k = .42;
        }
        const pts = [a].concat(bezPts(a, b, .30 + o.silk*.14, 26));
        if (o.layout === 'classic') {
            const back = { x:b.x - fs*.16, y:b.y - fs*.18 };
            pts.push(...bezPts(b, back, .46, 7));
        }
        const lens = []; let total = 0;
        for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y); lens.push(total); }
        return { pts, lens, total, brush:Math.max(1.4, fs*.014*(.5 + o.silk)), k };
    }
    /* 双线版式时补一条更细的短下划线 */
    function buildArtDecor(meta) {
        const { fs, x0, totalW, cy, o } = meta, out = [];
        if (o.layout === 'underline') {
            const a = { x:Math.max(10, x0 + fs*.12), y:cy + fs*.74 };
            const b = { x:Math.min(W-10, x0 + totalW + fs*.10), y:cy + fs*.70 };
            out.push(bezPts(a, b, .06, 18));
        }
        return out;
    }

    /* ========== 网红甩尾签：逐字笔锋 + 连笔飞白弧 + 三层甩尾 swash ========== */
    function cubic(a, b, c, d, steps) {
        const o = [];
        for (let i = 1; i <= steps; i++) {
            const t = i / steps, u = 1 - t;
            o.push({ x:u*u*u*a.x + 3*u*u*t*b.x + 3*u*t*t*c.x + t*t*t*d.x,
                     y:u*u*u*a.y + 3*u*u*t*b.y + 3*u*t*t*c.y + t*t*t*d.y });
        }
        return o;
    }
    function drawNetLayer(ctx, w, h, text, s, color, opts) {
        const o = opts || {};
        const sizeFactor = o.size == null ? 1 : o.size;
        const skewDeg = o.skew == null ? -12 : o.skew;
        const spacingPct = o.spacing == null ? -.22 : o.spacing;
        const linkStrength = o.link == null ? .75 : o.link;
        const staggerPx = o.stagger == null ? 7 : o.stagger;
        const swashScale = o.swash == null ? 1 : o.swash;
        const preview = !!o.preview;
        ctx.clearRect(0, 0, w, h);
        if (!text) return { fs:40, x0:0, totalW:0, cy:h/2, swashLen:0 };

        const chars = Array.from(text), n = chars.length;
        const fam = `"${s.font}", ${FONT_SERIF}`;
        const baseSize = Math.min(h * .38, h * .39) * sizeFactor;   // 原版 125/320 ≈ .39
        ctx.save(); ctx.font = `400 ${baseSize}px ${fam}`;
        const charWidths = chars.map(c => ctx.measureText(c).width);
        ctx.restore();
        const spacingPx = baseSize * spacingPct;
        let totalWidth = 0;
        charWidths.forEach((cw, i) => { totalWidth += cw; if (i < n - 1) totalWidth += spacingPx; });
        const maxWidth = w * .80;
        const autoScale = totalWidth > maxWidth ? maxWidth / totalWidth : 1;
        const fontSize = baseSize * autoScale;
        const actualSpacing = spacingPx * autoScale;
        const actualTotalWidth = totalWidth * autoScale;
        const startX = (w - actualTotalWidth) / 2 - w * .06;
        const baseY = h * .58;
        const totalSkew = (skewDeg / 180 * Math.PI) + s.skewExtra * .14;
        const positions = [];
        let cursorX = startX;
        for (let i = 0; i < n; i++) {
            const cw = charWidths[i] * autoScale;
            let yOff = 0;
            if (n > 1 && staggerPx > 0) {
                const ratio = i / (n - 1);
                yOff = Math.sin(ratio * Math.PI) * staggerPx * (i % 2 === 0 ? -1 : 1);
            }
            positions.push({ char:chars[i], x:cursorX, y:baseY + yOff, w:cw });
            cursorX += cw + actualSpacing;
        }

        /* 逐字渲染：倾斜 + 横向压缩，保留书法字体笔锋 */
        ctx.save();
        ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 4; ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 2;
        positions.forEach(p => {
            ctx.save();
            const cx = p.x + p.w / 2, cy = p.y;
            ctx.translate(cx, cy);
            ctx.transform(1, 0, Math.tan(totalSkew), 1, 0, 0);
            ctx.scale(s.stretch, 1);
            ctx.translate(-cx, -cy);
            ctx.font = `400 ${fontSize}px ${fam}`;
            ctx.fillText(p.char, p.x, p.y);
            ctx.restore();
        });
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
        ctx.restore();

        /* 连笔飞白弧：接笔 + 字距收紧 */
        if (linkStrength > .1 && n > 1) {
            ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const gapThreshold = fontSize * .32;
            for (let i = 0; i < n - 1; i++) {
                const cur = positions[i], next = positions[i+1];
                const curEndX = cur.x + cur.w * .85, curEndY = cur.y - fontSize * .02;
                const nextStartX = next.x + next.w * .10, nextStartY = next.y - fontSize * .02;
                const gap = nextStartX - curEndX;
                if (gap > gapThreshold) continue;
                const arcHeight = fontSize * (.20 + .18 * linkStrength);
                const ctrlX = (curEndX + nextStartX) / 2;
                const ctrlY = Math.min(curEndY, nextStartY) - arcHeight;
                ctx.lineWidth = Math.max(1.8, fontSize * .028 * linkStrength);
                ctx.globalAlpha = .5 + .4 * linkStrength;
                ctx.beginPath(); ctx.moveTo(curEndX, curEndY);
                ctx.quadraticCurveTo(ctrlX, ctrlY, nextStartX, nextStartY); ctx.stroke();
                if (linkStrength > .55) {
                    ctx.beginPath();
                    ctx.moveTo(curEndX + fontSize*.015, curEndY + fontSize*.025);
                    ctx.quadraticCurveTo(ctrlX + fontSize*.02, ctrlY + fontSize*.02, nextStartX - fontSize*.01, nextStartY + fontSize*.015);
                    ctx.lineWidth = Math.max(.8, fontSize*.010); ctx.globalAlpha = .22*linkStrength; ctx.stroke();
                }
            }
            ctx.globalAlpha = 1; ctx.restore();
        }

        /* 三层甩尾 swash + 回锋点（Calligrapher 2.0 Signature 标志） */
        const lastP = positions[n-1];
        const endX = lastP.x + lastP.w, endY = lastP.y;
        const sx = endX - fontSize*.05, sy = endY + fontSize*.08;
        const swashLen = fontSize * 2.2 * swashScale * (preview ? .55 : 1);
        const c1 = { x:sx + swashLen*.3,  y:sy + fontSize*.15 };
        const c2 = { x:sx + swashLen*.7,  y:sy + fontSize*.55 };
        const c3 = { x:sx + swashLen,     y:sy + fontSize*.25 };
        ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,c3.x,c3.y);
        ctx.lineWidth = Math.max(2, fontSize*.032); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx + fontSize*.02, sy + fontSize*.03);
        ctx.bezierCurveTo(sx + swashLen*.32, sy + fontSize*.22, sx + swashLen*.72, sy + fontSize*.62, sx + swashLen*1.02, sy + fontSize*.32);
        ctx.lineWidth = Math.max(1, fontSize*.014); ctx.globalAlpha = .5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx - fontSize*.01, sy - fontSize*.02);
        ctx.bezierCurveTo(sx + swashLen*.28, sy + fontSize*.10, sx + swashLen*.68, sy + fontSize*.48, sx + swashLen*.95, sy + fontSize*.18);
        ctx.lineWidth = Math.max(.6, fontSize*.007); ctx.globalAlpha = .28; ctx.stroke();
        ctx.globalAlpha = 1; ctx.restore();
        ctx.save(); ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(sx + swashLen*.98, sy + fontSize*.26, fontSize*.025, 0, Math.PI*2); ctx.fill();
        ctx.restore();

        const swashPts = [{ x:sx, y:sy }].concat(cubic({ x:sx, y:sy }, c1, c2, c3, 28));
        return { fs:fontSize, x0:startX, totalW:actualTotalWidth, cy:baseY, swashLen,
                 swashPts, positions, net:true };
    }
    function pointAt(pi, dist) {
        const { pts, lens } = pi;
        if (!pts || !pts.length) return { x:0, y:0 };
        if (dist <= 0) return pts[0];
        for (let i = 1; i < pts.length; i++) {
            const d0 = i === 1 ? 0 : lens[i-2], d1 = lens[i-1];
            if (d1 >= dist) {
                const t = Math.max(0, Math.min(1, (dist-d0)/Math.max(.001,d1-d0)));
                return { x:pts[i-1].x + (pts[i].x-pts[i-1].x)*t, y:pts[i-1].y + (pts[i].y-pts[i-1].y)*t };
            }
        }
        return pts[pts.length-1];
    }
    function tailPath(pts) {
        const lens = []; let total = 0;
        for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y); lens.push(total); }
        return { pts, lens, total, brush:2 };
    }

    /* ================= 动画 / 复合 ================= */
    const ink = $('sg_ink'), ictx = ink.getContext('2d');
    const pen = $('sg_pen'), pctx = pen.getContext('2d');
    const layer = document.createElement('canvas'); layer.width = W; layer.height = H;
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const tailCv = document.createElement('canvas'); tailCv.width = W; tailCv.height = H;
    let pathInfo = null, artMeta = null, decorPaths = [], raf = 0, animating = false, drawnIdx = 0, netMode = false;

    function drawPen(x, y) {
        pctx.clearRect(0, 0, W, H);
        const g = pctx.createRadialGradient(x, y, 0, x, y, 16);
        g.addColorStop(0, 'rgba(224,122,95,.55)'); g.addColorStop(1, 'rgba(224,122,95,0)');
        pctx.fillStyle = g; pctx.beginPath(); pctx.arc(x, y, 16, 0, Math.PI * 2); pctx.fill();
        pctx.save(); pctx.translate(x, y); pctx.rotate(-0.7);
        pctx.fillStyle = '#2b2b2b';
        if (pctx.roundRect) { pctx.beginPath(); pctx.roundRect(-3, -46, 6, 44, 2); pctx.fill(); }
        else pctx.fillRect(-3, -46, 6, 44);
        pctx.fillStyle = '#e07a5f'; pctx.fillRect(-3.5, -12, 7, 6);
        pctx.fillStyle = '#1e1e1e'; pctx.beginPath(); pctx.moveTo(-3, -4); pctx.lineTo(3, -4); pctx.lineTo(0, 6); pctx.closePath(); pctx.fill();
        pctx.restore();
    }
    function clearStage() {
        ictx.clearRect(0, 0, W, H); pctx.clearRect(0, 0, W, H);
        mask.getContext('2d').clearRect(0, 0, W, H);
        tailCv.getContext('2d').clearRect(0, 0, W, H);
        drawnIdx = 0;
    }
    function revealMask(x) {
        const m = mask.getContext('2d'); m.clearRect(0, 0, W, H);
        m.fillStyle = '#000'; m.fillRect(0, 0, Math.min(W, Math.max(0, x - 24)), H);
        const g = m.createLinearGradient(Math.max(0, x-24), 0, Math.min(W, x+6), 0);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        m.fillStyle = g; m.fillRect(Math.max(0, x-24), 0, 30, H);
    }
    function composite() {
        ictx.clearRect(0, 0, W, H);
        ictx.globalCompositeOperation = 'source-over';
        ictx.drawImage(layer, 0, 0);
        ictx.globalCompositeOperation = 'destination-in';
        ictx.drawImage(mask, 0, 0);
        ictx.globalCompositeOperation = 'source-over';
        ictx.drawImage(tailCv, 0, 0);
    }
    function drawTailTo(dist) {
        if (!pathInfo || !pathInfo.pts.length) return pathInfo.pts[0] || { x:0, y:0 };
        const { pts, lens, brush } = pathInfo, t = tailCv.getContext('2d');
        t.strokeStyle = inkColor; t.lineWidth = brush; t.lineCap = 'round'; t.lineJoin = 'round';
        let last = pts[0];
        for (let i = drawnIdx + 1; i < pts.length; i++) {
            const d0 = i === 1 ? 0 : lens[i-2], d1 = lens[i-1];
            if (d0 > dist) break;
            const q = Math.max(0, Math.min(1, (dist - d0) / Math.max(.001, d1 - d0)));
            const a = pts[i-1], b = { x:a.x + (pts[i].x-a.x)*q, y:a.y + (pts[i].y-a.y)*q };
            t.beginPath(); t.moveTo(a.x, a.y); t.lineTo(b.x, b.y); t.stroke();
            last = b; if (q >= 1) drawnIdx = i; else break;
        }
        return last;
    }
    function drawDecor() {
        const t = tailCv.getContext('2d');
        t.save(); t.strokeStyle = inkColor; t.globalAlpha = .55; t.lineWidth = Math.max(1.2, (artMeta ? artMeta.fs : 100) * .010);
        t.lineCap = 'round'; t.lineJoin = 'round';
        decorPaths.forEach(pp => { if (pp.length > 1) { t.beginPath(); t.moveTo(pp[0].x, pp[0].y); pp.slice(1).forEach(p => t.lineTo(p.x, p.y)); t.stroke(); } });
        t.restore();
    }
    function frameAt(dist) {   // 经典风格：米字格路径揭示
        const { pts, lens, brush } = pathInfo, m = mask.getContext('2d');
        m.strokeStyle = '#000'; m.lineWidth = brush; m.lineCap = 'round'; m.lineJoin = 'round';
        let last = pts[0];
        for (let i = drawnIdx + 1; i < pts.length; i++) {
            const d0 = i === 1 ? 0 : lens[i-2], d1 = lens[i-1];
            if (d0 > dist) break;
            const q = Math.max(0, Math.min(1, (dist - d0) / Math.max(.001, d1 - d0)));
            const a = pts[i-1], b = { x:a.x + (pts[i].x-a.x)*q, y:a.y + (pts[i].y-a.y)*q };
            m.beginPath(); m.moveTo(a.x, a.y); m.lineTo(b.x, b.y); m.stroke();
            last = b; if (q >= 1) drawnIdx = i; else break;
        }
        return last;
    }
    function setStatus(html) { $('sg_status').innerHTML = html; }
    function stopAnim() { cancelAnimationFrame(raf); animating = false; pctx.clearRect(0, 0, W, H); }

    function play() {
        if (!pathInfo) { TB.toast('请先生成签名'); return; }
        stopAnim(); clearStage();
        const dur = (+$('sg_speed').value / 10) * 1000, t0 = performance.now();
        const isArt = !!artMeta;
        animating = true; $('sg_empty').style.display = 'none';
        setStatus('<b class="run">✍️ 正在书写…</b><span>' + style().n + '</span>');
        function tick(now) {
            const p = Math.min(1, (now - t0) / dur);
            const eased = p < .5 ? 2*p*p : 1 - Math.pow(-2*p+2, 2)/2;
            let pos;
            if (isArt) {
                const glyphPart = netMode ? .78 : .80;
                if (p < glyphPart) {
                    const q = p / glyphPart;
                    const span = netMode ? (artMeta.totalW + artMeta.swashLen + 30) : (artMeta.totalW + 30);
                    const x = artMeta.x0 - 18 + span * q;
                    revealMask(x); composite();
                    pos = netMode ? { x, y:artMeta.cy + artMeta.fs*.08 }
                                  : { x, y:artMeta.cy + Math.sin(x/34+1) * (artMeta.s.wave * artMeta.fs / 220) };
                } else {
                    revealMask(W);
                    const q = (p - glyphPart) / (1 - glyphPart);
                    if (netMode) { pos = pointAt(pathInfo, q * pathInfo.total); composite(); }
                    else { pos = drawTailTo(q * pathInfo.total); composite(); }
                }
            } else {
                pos = frameAt(eased * pathInfo.total); composite();
            }
            drawPen(pos.x, pos.y);
            $('sg_bar').style.width = (p * 100) + '%';
            if (p < 1) raf = requestAnimationFrame(tick); else finish();
        }
        raf = requestAnimationFrame(tick);
    }
    function finish() {
        stopAnim();
        if (artMeta) {
            revealMask(W);
            tailCv.getContext('2d').clearRect(0, 0, W, H);
            if (!netMode) { drawnIdx = 0; drawTailTo(pathInfo.total); drawDecor(); }
        } else {
            const m = mask.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
        }
        composite();
        $('sg_bar').style.width = '100%';
        setStatus('<b class="ok">✅ 生成完成</b><span>风格：' + style().n + '</span><span>可重播、保存 PNG 或存回媒体库</span>');
    }

    /* ================= 生成 / 保存 ================= */
    function generate() {
        const text = ($('sg_text').value || '').trim();
        if (!text) { TB.toast('请输入要写的名字或文字'); $('sg_text').focus(); return; }
        stopAnim(); clearStage();
        const s = style(), scale = +$('sg_size').value / 100;
        const lctx = layer.getContext('2d'); lctx.clearRect(0, 0, W, H);
        netMode = !!s.net;
        if (netMode) {
            artMeta = drawNetLayer(lctx, W, H, text, s, inkColor, {
                size:(+$('sg_size').value/100), skew:(+$('sg_nskew').value), spacing:(+$('sg_nspace').value/100),
                link:(+$('sg_nlink').value/100), stagger:(+$('sg_nstag').value), swash:(+$('sg_nswash').value/100)
            });
            pathInfo = tailPath(artMeta.swashPts);
            decorPaths = [];
        } else if (s.lian) {
            const opts = { sub:$('sg_sub').value, layout:$('sg_layout').value,
                           silk:(+$('sg_silk').value / 100), keep:(+$('sg_keep').value / 100),
                           grass:(+$('sg_grass').value / 100), latin:$('sg_latin').value };
            artMeta = drawArtLayer(lctx, W, H, text, s, inkColor, scale, opts);
            pathInfo = buildArtTail(artMeta);
            decorPaths = buildArtDecor(artMeta);
        } else {
            artMeta = null; decorPaths = [];
            const meta = drawGlyphLayer(lctx, W, H, text, s, inkColor, scale, true);
            pathInfo = buildPath(meta, meta.fs * scale);
        }
        $('sg_empty').style.display = 'none'; $('sg_bar').style.width = '0%';
        play();
    }
    $('sg_gen').addEventListener('click', generate);
    $('sg_replay').addEventListener('click', play);
    $('sg_skip').addEventListener('click', () => { if (pathInfo) finish(); else TB.toast('请先生成签名'); });
    $('sg_text').addEventListener('keydown', e => { if (e.key === 'Enter') generate(); });

    function exportPng(white) {
        if (!pathInfo) { TB.toast('请先生成签名'); return; }
        finish();
        const out = document.createElement('canvas'); out.width = W; out.height = H;
        const o = out.getContext('2d');
        if (white) { o.fillStyle = '#fff'; o.fillRect(0, 0, W, H); }
        o.drawImage(ink, 0, 0);
        TB.canvasDownload(out, '签名-' + ($('sg_text').value || 'image').trim().slice(0, 12) + '-' + Date.now() + '.png');
    }
    $('sg_dl').addEventListener('click', () => exportPng(false));
    $('sg_dlw').addEventListener('click', () => exportPng(true));
    $('sg_store').addEventListener('click', async () => {
        if (!pathInfo) { TB.toast('请先生成签名'); return; }
        finish();
        const blob = await new Promise(r => ink.toBlob(r, 'image/png'));
        if (!blob) { TB.toast('导出失败'); return; }
        const nm = '签名-' + ($('sg_text').value || 'image').trim().slice(0, 12) + '-' + Date.now() + '.png';
        await TBDB.put({ id:TBDB.uid(), type:'photo', blob, name:nm, time:Date.now(), size:blob.size,
            thumb:ink.toDataURL('image/jpeg', .7), w:W, h:H, duration:0 });
        TB.toast('已存回媒体库（图片分类）');
    });

    /* ================= 手写模式 ================= */
    const c = $('sig'), ctx = c.getContext('2d');
    let strokes = [], cur = null, drawing = false;
    function redraw() {
        ctx.clearRect(0, 0, c.width, c.height);
        (cur ? strokes.concat([cur]) : strokes).forEach(s => {
            if (s.pts.length < 2) return;
            ctx.strokeStyle = s.color; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(s.pts[0].x, s.pts[0].y);
            s.pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y)); ctx.stroke();
        });
    }
    function pos(e) { const r = c.getBoundingClientRect(); return { x:(e.clientX-r.left)*c.width/r.width, y:(e.clientY-r.top)*c.height/r.height }; }
    c.addEventListener('pointerdown', e => { drawing = true; c.setPointerCapture(e.pointerId); cur = { color:TB.val('scolor'), w:TB.num('sw', 4), pts:[pos(e)] }; });
    c.addEventListener('pointermove', e => { if (drawing && cur) { cur.pts.push(pos(e)); redraw(); } });
    c.addEventListener('pointerup', () => { if (cur) strokes.push(cur); cur = null; drawing = false; });
    c.addEventListener('pointercancel', () => { cur = null; drawing = false; });
    $('sw').addEventListener('input', e => TB.text('swV', e.target.value));
    $('sclear').addEventListener('click', () => { strokes = []; cur = null; redraw(); });
    $('sundo').addEventListener('click', () => { strokes.pop(); redraw(); });
    function exportHand(white) {
        if (!strokes.length) { TB.toast('请先手写签名'); return; }
        const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
        const o = out.getContext('2d');
        if (white) { o.fillStyle = '#fff'; o.fillRect(0, 0, out.width, out.height); }
        o.drawImage(c, 0, 0);
        TB.canvasDownload(out, 'signature-' + Date.now() + '.png');
    }
    $('sdown').addEventListener('click', () => exportHand(false));
    $('sdownw').addEventListener('click', () => exportHand(true));

    /* ================= 初始化 ================= */
    const prof = window.TBProfile ? TBProfile.get() : null;
    $('sg_text').value = (prof && prof.nick && prof.nick !== '工具达人') ? prof.nick.slice(0, 12) : '张三';
    drawStyles(); updateDetect();
})();
