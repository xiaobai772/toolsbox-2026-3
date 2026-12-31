/* ========== 图片压缩 & 视频解析 ========== */
(function () {
    TB.mount(`
        <div class="seg" id="mc_modes" style="margin-bottom:14px">
            <button class="active" data-mode="image"><i class="fa-solid fa-compress"></i> 图片压缩</button>
            <button data-mode="video"><i class="fa-solid fa-film"></i> 视频解析 / 表情包 GIF</button>
        </div>

        <!-- ============ 图片压缩 ============ -->
        <div id="mc_image">
            <div class="panel">
                <div class="drop-zone" id="izone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里（JPG / PNG / WebP / GIF）</div>
                <input type="file" id="ifile" accept="image/*" style="display:none">
                <div class="inline-form" style="margin-top:14px">
                    <div class="form-row"><label>压缩质量：<b id="iqv">70</b>% <span style="font-weight:400;color:var(--text-tertiary)">（0 ~ 100，能拉多少是多少）</span></label>
                        <input type="range" id="iq" min="0" max="100" value="70" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
                    <div class="form-row"><label>输出格式</label><select class="sel" id="ifmt"><option value="image/jpeg">JPEG（体积最小）</option><option value="image/webp">WebP</option><option value="image/png">PNG（无损）</option></select></div>
                    <div class="form-row"><label>最大边长 (px) <span style="font-weight:400;color:var(--text-tertiary)">1 ~ 20000</span></label><input class="inp" id="imax" type="number" value="1600" min="1" max="20000"></div>
                </div>
                <div class="panel-title" style="margin-top:16px"><i class="fa-solid fa-arrows-down-to-line"></i> 体积上限（可小到几 B）</div>
                <div class="inline-form">
                    <div class="form-row"><label>启用上限</label><select class="sel" id="ilimitOn"><option value="0">不限制</option><option value="1">启用，压到指定大小以内</option></select></div>
                    <div class="form-row"><label>上限数值（允许 1 B 起）</label><input class="inp" id="ilimit" type="number" value="1024" min="1" step="1"></div>
                    <div class="form-row"><label>单位</label><select class="sel" id="ilimitUnit"><option value="1">B（字节）</option><option value="1024">KB</option><option value="1048576">MB</option></select></div>
                    <div class="form-row"><label>达标方式（决定会不会动尺寸）</label><select class="sel" id="ilimitMode">
                        <option value="auto">自动：先调质量，再缩小尺寸</option>
                        <option value="quality">仅调质量：严格保留上方设定的最大边长</option>
                        <option value="size">仅缩尺寸：质量保持滑块值</option>
                    </select></div>
                </div>
                <div class="btn-row">
                    <button class="btn" id="iextreme"><i class="fa-solid fa-bolt"></i> 一键极限压缩（1×1 + 质量 0）</button>
                    <button class="btn" id="ilimitOff"><i class="fa-solid fa-ban"></i> 关闭体积上限</button>
                </div>
                <div class="ilimit-state" id="ilimitInfo">启用上限后会自动二分质量并逐步缩小尺寸，尽力压到目标以内；格式文件头有最小体积，达不到时会显示最小可达值。</div>
                <div class="panel-hint">「最大边长」输入框永远不会被程序改写；自动缩小尺寸时，下面会明确列出「你设定多少 → 实际输出多少」。若上限被格式最小体积卡住，可直接点「关闭体积上限」恢复尺寸控制权。</div>
            </div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-compress"></i> 压缩预览</div>
                <div class="canvas-wrap" id="ipreview"><span style="color:var(--text-tertiary)">尚未选择图片</span></div>
                <div class="stat-grid" style="margin-top:14px">
                    <div class="stat"><div class="v" id="iorig">--</div><div class="k">原文件大小</div></div>
                    <div class="stat"><div class="v" id="inew">--</div><div class="k">压缩后大小</div></div>
                    <div class="stat"><div class="v" id="iratio">--</div><div class="k">缩小比例</div></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="idown"><i class="fa-solid fa-download"></i> 下载压缩图片</button></div>
                <div class="panel-hint">全部在浏览器本地完成，图片不会上传服务器。PNG 为无损格式，质量滑块对其无效，只能靠缩小尺寸逼近体积上限。</div>
            </div>
        </div>

        <!-- ============ 视频解析 ============ -->
        <div id="mc_video" hidden>
            <div class="panel">
                <div class="drop-zone" id="vzone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择视频或 GIF 动图，或拖到这里（MP4 / WebM / MOV / GIF）</div>
                <input type="file" id="vfile" accept="video/*,image/gif" style="display:none">
                <div class="stat-grid" style="margin-top:14px" id="vinfo"></div>
                <div id="vplayer" style="margin-top:12px;text-align:center"></div>
                <div class="form-row" style="margin-top:12px" id="vseekrow" hidden><label>时间轴选帧：<span id="vtime">0.00s</span></label>
                    <input type="range" id="vseek" min="0" max="1000" value="0" style="width:100%;accent-color:var(--accent);margin-top:10px"></div>
                <div class="panel-hint" id="vmsg">上传视频或 GIF 后，可以抽帧、导出单帧图片，或生成表情包 GIF。</div>
            </div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-photo-film"></i> 抽帧 / 表情包生成</div>
                <div class="inline-form">
                    <div class="form-row"><label>抽取帧数（2 ~ 40）</label><input class="inp" id="vn" type="number" value="10" min="2" max="40"></div>
                    <div class="form-row"><label>输出宽度 (px)</label><input class="inp" id="vw" type="number" value="240" min="16" max="640"></div>
                    <div class="form-row"><label>每帧时长 (ms)</label><input class="inp" id="vd" type="number" value="100" min="20" max="2000"></div>
                </div>
                <div class="btn-row">
                    <button class="btn primary" id="vmkgif"><i class="fa-solid fa-face-laugh-squint"></i> 生成表情包 GIF</button>
                    <button class="btn" id="vframe"><i class="fa-solid fa-image"></i> 下载当前帧</button>
                    <button class="btn" id="vtocomp"><i class="fa-solid fa-arrow-right-arrow-left"></i> 当前帧送入压缩</button>
                </div>
                <div class="result-box" id="vresult" style="display:none"></div>
                <div class="panel-title" style="margin-top:18px"><i class="fa-solid fa-grip"></i> 帧预览（点击选中）</div>
                <div id="vframes" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:8px;min-height:60px"></div>
                <div class="panel-hint">视频用浏览器解码后逐帧 seek 截图；GIF 会在本地拆出全部帧。生成的 GIF 用内置编码器量化为 256 色，全程不上传。</div>
            </div>
        </div>`);

    const $ = id => document.getElementById(id);
    const kb = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
    const clampInt = (v, a, b, d) => { const n = parseInt(v, 10); return isNaN(n) ? d : Math.min(b, Math.max(a, n)); };

    /* ================= 模式切换 ================= */
    $('mc_modes').addEventListener('click', e => {
        const b = e.target.closest('[data-mode]'); if (!b) return;
        TB.$$('#mc_modes button').forEach(x => x.classList.toggle('active', x === b));
        $('mc_image').hidden = b.dataset.mode !== 'image';
        $('mc_video').hidden = b.dataset.mode !== 'video';
    });

    /* ================= 图片压缩 ================= */
    let img = null, name = 'image', origSize = 0, dataUrl = '', busyDraw = false;

    function canvasFrom(imgEl, side) {
        const scale = Math.min(1, side / Math.max(imgEl.width, imgEl.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(imgEl.width * scale));
        c.height = Math.max(1, Math.round(imgEl.height * scale));
        const ctx = c.getContext('2d');
        if (TB.val('ifmt') === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(imgEl, 0, 0, c.width, c.height);
        return c;
    }
    function encodeCanvas(c, q) {
        const fmt = TB.val('ifmt');
        try { return c.toDataURL(fmt, q); }
        catch (e) { return c.toDataURL('image/jpeg', q); }
    }
    function dataSize(u) { return Math.round((u.length - u.indexOf(',') - 1) * 3 / 4); }
    function render(c, url) {
        dataUrl = url;
        const size = dataSize(url);
        TB.html('ipreview', '<img src="' + url + '" alt="压缩预览" style="max-height:400px;max-width:100%">');
        TB.text('iorig', kb(origSize)); TB.text('inew', kb(size));
        TB.text('iratio', origSize ? Math.max(0, Math.round((1 - size / origSize) * 100)) + '%' : '--');
    }
    function limitBytes() {
        if (TB.val('ilimitOn') !== '1') return 0;
        return Math.max(1, Math.floor(clampInt(TB.val('ilimit'), 1, 1e9, 1024) * Number(TB.val('ilimitUnit'))));
    }
    /* 体积上限：按「达标方式」决定能否动尺寸；输入框绝不回写 */
    function bisectQuality(c, q, lim) {
        let lo = 0, hi = q, best = null, bestQ = 0;
        for (let i = 0; i < 14; i++) {
            const mid = (lo + hi) / 2, u = encodeCanvas(c, mid);
            if (dataSize(u) <= lim) { best = u; bestQ = mid; lo = mid; } else hi = mid;
        }
        return { url:best, q:bestQ };
    }
    function stateHtml(rows, tone) {
        TB.html('ilimitInfo', '<div class="ils-tone ' + tone + '">' + rows.map(([k, v]) =>
            '<div><span>' + TB.esc(k) + '</span><b>' + v + '</b></div>').join('') + '</div>');
    }
    function drawWithLimit() {
        if (!img) return;
        const lim = limitBytes(), fmt = TB.val('ifmt'), mode = TB.val('ilimitMode');
        const side = clampInt(TB.val('imax'), 1, 20000, 1600);
        const q = clampInt(TB.val('iq'), 0, 100, 70) / 100;
        const c = canvasFrom(img, side);
        const base = encodeCanvas(c, q);

        if (!lim) {
            render(c, base);
            stateHtml([['体积上限', '未启用'], ['你设定的最大边长', side + ' px'], ['实际输出尺寸', c.width + '×' + c.height]], 'ok');
            return;
        }
        if (dataSize(base) <= lim) {
            render(c, base);
            stateHtml([['目标上限', kb(lim)], ['你设定的最大边长', side + ' px'], ['实际输出尺寸', c.width + '×' + c.height], ['结果', '✅ 原设定就达标，未额外缩放']], 'ok');
            return;
        }

        let best = null, bestQ = q, bestSide = side;
        // 仅调质量：绝不缩小尺寸
        if (mode === 'quality') {
            const r = fmt === 'image/png' ? { url:null, q } : bisectQuality(c, q, lim);
            if (r.url) { best = r.url; bestQ = r.q; }
        }
        // 仅缩尺寸：质量固定
        else if (mode === 'size') {
            let s = side;
            for (let i = 0; i < 60 && !best; i++) {
                s = Math.max(1, Math.round(s * 0.78));
                const c2 = canvasFrom(img, s), u = encodeCanvas(c2, q);
                if (dataSize(u) <= lim) { best = u; bestQ = q; bestSide = s; break; }
                if (s === 1) break;
            }
        }
        // 自动：先二分质量，仍不达标才逐步缩小尺寸
        else {
            if (fmt !== 'image/png') {
                const r = bisectQuality(c, q, lim);
                if (r.url) { best = r.url; bestQ = r.q; }
            }
            let s = side;
            for (let step = 0; step < 60 && !best; step++) {
                s = Math.max(1, Math.round(s * 0.78));
                const c2 = canvasFrom(img, s), low = encodeCanvas(c2, 0);
                if (dataSize(low) <= lim) { best = low; bestQ = 0; bestSide = s; break; }
                if (fmt !== 'image/png') {
                    const r = bisectQuality(c2, q, lim);
                    if (r.url) { best = r.url; bestQ = r.q; bestSide = s; break; }
                }
                if (s === 1) break;
            }
        }

        if (best) {
            const cc = canvasFrom(img, bestSide);
            render(cc, best);
            const rows = [['目标上限', kb(lim)], ['你设定的最大边长', side + ' px'], ['实际输出尺寸', cc.width + '×' + cc.height],
                          ['输出质量', Math.round(bestQ * 100) + '%'], ['结果', '✅ ' + kb(dataSize(best)) + ' 达标']];
            if (bestSide !== side) rows.push(['说明', '为达标自动缩小了尺寸（输入框保持 ' + side + ' px，不会被改写）']);
            stateHtml(rows, 'ok');
        } else {
            // 达不到：给出该模式下能做到的最小输出，但严格尊重「仅调质量」的尺寸设定
            const minSide = mode === 'quality' ? side : 1;
            const c2 = canvasFrom(img, minSide), u = encodeCanvas(c2, fmt === 'image/png' ? q : 0);
            render(c2, u);
            const minSize = dataSize(u);
            stateHtml([['目标上限', kb(lim)], ['你设定的最大边长', side + ' px'], ['实际输出尺寸', c2.width + '×' + c2.height],
                       ['理论最小可达', kb(minSize)], ['结果', '⚠️ 未达标：格式文件头决定了不可能压到 ' + kb(lim)]], 'warn');
        }
    }
    function draw() { if (!img || busyDraw) return; busyDraw = true; setTimeout(() => { busyDraw = false; drawWithLimit(); }, 0); }
    function loadImageFile(f) {
        if (!f || !f.type.startsWith('image/')) { TB.toast('请选择图片文件'); return; }
        origSize = f.size; name = f.name.replace(/\.[^.]+$/, '') || 'image';
        const im = new Image(), url = URL.createObjectURL(f);
        im.onload = () => { img = im; URL.revokeObjectURL(url); draw(); };
        im.onerror = () => { TB.toast('图片读取失败，GIF 动图请到「视频解析」模式'); URL.revokeObjectURL(url); };
        im.src = url;
    }
    function loadCanvasAsImage(c) {
        const im = new Image();
        im.onload = () => { img = im; origSize = dataSize(c.toDataURL('image/png')); name = 'frame'; draw(); };
        im.src = c.toDataURL('image/png');
    }
    const zone = $('izone'), fi = $('ifile');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => loadImageFile(e.target.files[0]));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); loadImageFile(e.dataTransfer.files[0]); });
    ['iq', 'ifmt', 'imax', 'ilimitOn', 'ilimit', 'ilimitUnit', 'ilimitMode'].forEach(id => $(id).addEventListener('input', () => { if (id === 'iq') TB.text('iqv', TB.val('iq')); draw(); }));
    $('ilimitOff').addEventListener('click', () => {
        TB.setVal('ilimitOn', '0'); draw();
        TB.toast('体积上限已关闭，最大边长重新生效');
    });
    $('iextreme').addEventListener('click', () => {
        if (!img) { TB.toast('请先选择图片'); return; }
        TB.setVal('imax', 1); TB.setVal('iq', 0); TB.text('iqv', '0'); TB.setVal('ilimitOn', 0); draw();
        TB.toast('最大边长已设为 1px、质量 0（可手动改回输入框）');
    });
    $('idown').addEventListener('click', () => {
        if (!dataUrl) { TB.toast('请先选择图片'); return; }
        const ext = { 'image/jpeg':'jpg', 'image/webp':'webp', 'image/png':'png' }[TB.val('ifmt')];
        TB.download(dataUrl, name + '-compressed.' + ext);
    });

    /* ================= 视频 / GIF 解析 ================= */
    let media = null;               // { kind:'video'|'gif', ... }
    let frameCanvases = [], activeFrame = 0;

    function infoHtml(rows) {
        if (typeof rows[0] === 'string') { const paired = []; for (let i = 0; i < rows.length; i += 2) paired.push([rows[i], rows[i + 1]]); rows = paired; }
        TB.html('vinfo', rows.map(([v, k]) => '<div class="stat"><div class="v" style="font-size:17px">' + TB.esc(String(v)) + '</div><div class="k">' + TB.esc(k) + '</div></div>').join(''));
    }
    function showFrames(list) {
        frameCanvases = list; activeFrame = 0;
        TB.html('vframes', list.map((c, i) =>
            '<div data-f="' + i + '" style="cursor:pointer;border:2px solid ' + (i === 0 ? 'var(--accent)' : 'var(--border)') + ';border-radius:8px;overflow:hidden;background:var(--bg)">' +
            '<img src="' + c.toDataURL('image/jpeg', .7) + '" style="width:100%;aspect-ratio:1;object-fit:cover;display:block"><div style="font-size:10px;text-align:center;padding:3px;color:var(--text-secondary)">#' + (i + 1) + '</div></div>').join(''));
        TB.$$('[data-f]').forEach(el => el.addEventListener('click', () => {
            activeFrame = +el.dataset.f;
            TB.$$('[data-f]').forEach(x => x.style.borderColor = x === el ? 'var(--accent)' : 'var(--border)');
            TB.toast('已选中第 ' + (activeFrame + 1) + ' 帧');
        }));
    }
    function resetMedia() { media = null; frameCanvases = []; $('vplayer').innerHTML = ''; $('vseekrow').hidden = true; $('vframes').innerHTML = ''; $('vresult').style.display = 'none'; }

    async function loadVideo(f) {
        resetMedia();
        const v = document.createElement('video');
        v.preload = 'auto'; v.muted = true; v.playsInline = true; v.controls = true;
        v.style.cssText = 'max-width:100%;max-height:300px;border-radius:10px;background:#000';
        v.src = URL.createObjectURL(f);
        $('vplayer').appendChild(v);
        TB.html('vmsg', '正在读取视频信息…');
        await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('视频解码失败（该格式浏览器可能不支持）')); setTimeout(() => rej(new Error('读取视频超时')), 12000); });
        media = { kind:'video', video:v, duration:v.duration, width:v.videoWidth, height:v.videoHeight, name:f.name, size:f.size };
        infoHtml([kb(f.size), '文件大小', (v.videoWidth + '×' + v.videoHeight), '分辨率', v.duration.toFixed(2) + 's', '时长', f.name.split('.').pop().toUpperCase(), '格式']);
        $('vseekrow').hidden = false; $('vseek').max = 1000; $('vseek').value = 0;
        TB.html('vmsg', '拖动时间轴选帧，或点「生成表情包 GIF」自动抽帧。');
        await seekTo(0);
    }
    function seekTo(t) {
        return new Promise(res => {
            const v = media.video;
            let finished = false;
            const done = () => {
                if (finished) return; finished = true;
                v.removeEventListener('seeked', done);
                const c = document.createElement('canvas');
                c.width = v.videoWidth; c.height = v.videoHeight;
                c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
                TB.text('vtime', t.toFixed(2) + 's');
                showFrames([c]);
                res(c);
            };
            v.addEventListener('seeked', done);
            v.currentTime = Math.min(Math.max(0, t), Math.max(0, v.duration - .01));
            setTimeout(() => { if (v.currentTime === t) done(); }, 2500);
        });
    }
    async function loadGif(f) {
        resetMedia();
        TB.html('vmsg', '正在本地拆帧，请稍候…');
        await new Promise(r => setTimeout(r, 30));
        const buf = await f.arrayBuffer();
        const g = TBGif.decode(buf);
        if (!g.frames.length) throw new Error('没有解析到 GIF 帧');
        media = { kind:'gif', gif:g, name:f.name, size:f.size };
        infoHtml([kb(f.size), '文件大小', g.width + '×' + g.height, '分辨率', g.frames.length + ' 帧', '帧数', (g.frames.reduce((a, x) => a + x.delay, 0) / 1000).toFixed(2) + 's', '总时长']);
        const list = g.frames.map(fr => {
            const c = document.createElement('canvas'); c.width = g.width; c.height = g.height;
            const id = c.getContext('2d').createImageData(g.width, g.height);
            id.data.set(fr.data); c.getContext('2d').putImageData(id, 0, 0);
            return c;
        });
        showFrames(list.slice(0, 40));
        TB.html('vmsg', '已拆出 ' + g.frames.length + ' 帧（预览最多 40 帧），可生成压缩版表情包 GIF 或导出单帧。');
        $('vframes').dataset.gif = '1';
    }
    const vzone = $('vzone'), vf = $('vfile');
    vzone.addEventListener('click', () => vf.click());
    vf.addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        try {
            if (f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(f.name)) await loadVideo(f);
            else await loadGif(f);
        } catch (err) { TB.html('vmsg', '❌ ' + TB.esc(err.message)); TB.toast('解析失败：' + err.message); }
        e.target.value = '';
    });
    vzone.addEventListener('dragover', e => { e.preventDefault(); vzone.classList.add('drag'); });
    vzone.addEventListener('dragleave', () => vzone.classList.remove('drag'));
    vzone.addEventListener('drop', async e => {
        e.preventDefault(); vzone.classList.remove('drag');
        const f = e.dataTransfer.files[0]; if (!f) return;
        try {
            if (f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(f.name)) await loadVideo(f);
            else await loadGif(f);
        } catch (err) { TB.html('vmsg', '❌ ' + TB.esc(err.message)); TB.toast('解析失败：' + err.message); }
    });
    let seekTimer;
    $('vseek').addEventListener('input', e => {
        if (!media || media.kind !== 'video') return;
        clearTimeout(seekTimer);
        const t = Number(e.target.value) / 1000 * media.duration;
        seekTimer = setTimeout(() => seekTo(t), 60);
    });

    function resizedFrame(src, w) {
        const h = Math.max(1, Math.round(w * src.height / src.width));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(src, 0, 0, w, h);
        return c;
    }
    async function collectFrames() {
        const n = clampInt(TB.val('vn'), 2, 40, 10), w = clampInt(TB.val('vw'), 16, 640, 240);
        const out = [];
        if (media.kind === 'gif') {
            const all = media.gif.frames;
            for (let i = 0; i < n; i++) {
                const idx = Math.round(i * (all.length - 1) / (n - 1));
                const src = frameCanvases[idx] || (() => { const c = document.createElement('canvas'); c.width = media.gif.width; c.height = media.gif.height; const id = c.getContext('2d').createImageData(c.width, c.height); id.data.set(all[idx].data); c.getContext('2d').putImageData(id, 0, 0); return c; })();
                out.push(resizedFrame(src, w));
            }
        } else {
            for (let i = 0; i < n; i++) {
                const t = media.duration * i / (n - 1);
                TB.html('vresult', '抽帧中 ' + (i + 1) + ' / ' + n + ' …'); $('vresult').style.display = 'block';
                const c = await seekTo(Math.min(t, Math.max(0, media.duration - .02)));
                out.push(resizedFrame(c, w));
                await new Promise(r => setTimeout(r, 10));
            }
        }
        return out;
    }
    $('vmkgif').addEventListener('click', async () => {
        if (!media) { TB.toast('请先上传视频或 GIF'); return; }
        const btn = $('vmkgif'); btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 生成中…';
        try {
            const frames = await collectFrames();
            const delay = clampInt(TB.val('vd'), 20, 2000, 100);
            const arr = TBGif.encode(frames.map(c => ({ data:c.getContext('2d').getImageData(0, 0, c.width, c.height).data, delay })), { width:frames[0].width, height:frames[0].height });
            const blob = new Blob([arr], { type:'image/gif' });
            const url = URL.createObjectURL(blob);
            showFrames(frames);
            const nm = (media.name || 'sticker').replace(/\.[^.]+$/, '');
            TB.html('vresult', '✅ 已生成 ' + frames.length + ' 帧表情包：<b>' + kb(blob.size) + '</b>（原文件 ' + kb(media.size) + '，' + frames[0].width + '×' + frames[0].height + '）<br>' +
                '<img src="' + url + '" style="max-width:180px;max-height:180px;border-radius:8px;margin-top:8px"><br>' +
                '<a class="btn primary sm" href="' + url + '" download="' + TB.esc(nm) + '-表情包.gif" style="margin-top:8px"><i class="fa-solid fa-download"></i> 下载 GIF</a>');
            $('vresult').style.display = 'block';
            TB.toast('表情包已生成');
        } catch (e) { TB.html('vresult', '❌ 生成失败：' + TB.esc(e.message)); $('vresult').style.display = 'block'; }
        finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-face-laugh-squint"></i> 生成表情包 GIF'; }
    });
    $('vframe').addEventListener('click', () => {
        if (!frameCanvases.length) { TB.toast('请先上传并抽帧'); return; }
        const c = frameCanvases[activeFrame];
        TB.download(c.toDataURL('image/png'), 'frame-' + (activeFrame + 1) + '.png');
    });
    $('vtocomp').addEventListener('click', () => {
        if (!frameCanvases.length) { TB.toast('请先上传并抽帧'); return; }
        const c = frameCanvases[activeFrame];
        TB.$$('#mc_modes button').forEach(x => x.classList.toggle('active', x.dataset.mode === 'image'));
        $('mc_image').hidden = false; $('mc_video').hidden = true;
        loadCanvasAsImage(c);
        TB.toast('当前帧已送入图片压缩');
        window.scrollTo({ top:0, behavior:'smooth' });
    });
})();
