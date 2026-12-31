/* ========== 剪辑工坊：图片 / 音频 / 视频 / 音画合成 ========== */
(function () {
    const $ = id => document.getElementById(id);
    const kb = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
    const sec = s => { s = Math.max(0, s || 0); return (Math.floor(s / 60)) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + '.' + String(Math.floor(s * 10 % 10)); };
    const clampI = (v, a, b, d) => { const n = parseInt(v, 10); return isNaN(n) ? d : Math.min(b, Math.max(a, n)); };

    /* ---------- 文件槽：统一从独立媒体库选择 ---------- */
    const SLOTS = {}, SLOTKEY = 'toolbox-clip-slots';   // slot -> {id,type,name,...}
    function pick(slot, type, multi) {
        const ret = 'tools/clip-studio.html';
        location.href = '../media-picker.html?pick=1&type=' + type + '&slot=' + slot +
            (multi ? '&multi=1' : '') + '&return=' + encodeURIComponent(ret);
    }
    function slotHtml(slot, label, type, icon, tip) {
        return `<div class="cs-slot" id="slot_${slot}">
            <div class="ic" id="ic_${slot}"><i class="${icon}"></i></div>
            <div class="tx"><b id="nm_${slot}">尚未选择${label}</b><span id="sb_${slot}">${tip}</span></div>
            <button class="btn sm primary" data-pick="${slot}" data-type="${type}"><i class="fa-solid fa-photo-film"></i> 从媒体库选择</button>
            <button class="btn sm" data-import="${slot}" data-type="${type}"><i class="fa-solid fa-file-import"></i> 导入新文件</button>
        </div><input type="file" id="fi_${slot}" style="display:none">`;
    }
    function setSlot(slot, info) {
        SLOTS[slot] = info;
        const map = TB.load(SLOTKEY, {}); map[slot] = info.id; TB.save(SLOTKEY, map);
        const el = $('slot_' + slot);
        el.classList.add('has');
        $('nm_' + slot).textContent = info.name;
        $('sb_' + slot).textContent = ({ photo:'图片', video:'视频', audio:'音频' }[info.type] || '文件') + ' · ' + kb(info.size || 0) +
            (info.w ? ' · ' + info.w + '×' + info.h : '') + (info.duration ? ' · ' + sec(info.duration) : '');
        $('ic_' + slot).innerHTML = info.thumb ? '<img src="' + info.thumb + '">' : '<i class="fa-solid ' + (info.type === 'audio' ? 'fa-music' : info.type === 'video' ? 'fa-film' : 'fa-image') + '"></i>';
    }

    TB.mount(`
        <div class="panel cs-tabs">
            <div class="seg" id="cs_modes">
                <button class="active" data-m="image"><i class="fa-solid fa-image"></i> 图片剪辑</button>
                <button data-m="audio"><i class="fa-solid fa-music"></i> 音频剪辑</button>
                <button data-m="video"><i class="fa-solid fa-film"></i> 视频剪辑</button>
                <button data-m="mix"><i class="fa-solid fa-photo-film"></i> 音画合成</button>
            </div>
            <div class="panel-hint" style="margin-top:10px">所有文件都从「<b>独立媒体库</b>」选取（侧栏「媒体库」可管理），不会调用系统相册；媒体库里有分类栏，含<b>音频</b>分类。</div>
        </div>

        <!-- 图片剪辑 -->
        <div id="m_image">
            <div class="panel">${slotHtml('img', '图片', 'photo', 'fa-solid fa-image', '选一张图片进行裁剪、旋转与导出')}</div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-crop-simple"></i> 裁剪与变换</div>
                <div class="inline-form">
                    <div class="form-row"><label>起始 X (px)</label><input class="inp" id="cx" type="number" value="0" min="0"></div>
                    <div class="form-row"><label>起始 Y (px)</label><input class="inp" id="cy" type="number" value="0" min="0"></div>
                    <div class="form-row"><label>裁剪宽度 (px)</label><input class="inp" id="cw" type="number" value="0" min="0"></div>
                    <div class="form-row"><label>裁剪高度 (px)</label><input class="inp" id="ch" type="number" value="0" min="0"></div>
                    <div class="form-row"><label>旋转</label><select class="sel" id="crot"><option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></div>
                    <div class="form-row"><label>输出格式</label><select class="sel" id="cfmt"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="cgo"><i class="fa-solid fa-wand-magic-sparkles"></i> 生成剪辑结果</button>
                    <button class="btn" id="creset">重置参数</button></div>
                <div class="cs-out" id="cout"></div>
            </div>
        </div>

        <!-- 音频剪辑 -->
        <div id="m_audio" hidden>
            <div class="panel">${slotHtml('aud', '音频', 'audio', 'fa-solid fa-music', '支持录音机录的音或导入的 mp3 / wav / m4a')}</div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-wave-square"></i> 波形与截取区间</div>
                <canvas class="cs-wave" id="awave" width="800" height="80"></canvas>
                <div class="cs-range-row"><span>起点</span><input type="range" id="astart" min="0" max="1000" value="0"><b id="astartv">0.0s</b></div>
                <div class="cs-range-row"><span>终点</span><input type="range" id="aend" min="0" max="1000" value="1000"><b id="aendv">0.0s</b></div>
                <div class="inline-form" style="margin-top:12px">
                    <div class="form-row"><label>音量增益 <span id="againv">100%</span></label><input type="range" id="again" min="0" max="300" value="100" style="width:100%;accent-color:var(--accent);margin-top:10px"></div>
                    <div class="form-row"><label>淡入淡出 (ms)</label><input class="inp" id="afade" type="number" value="0" min="0" max="3000"></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="aplay"><i class="fa-solid fa-play"></i> 试听片段</button>
                    <button class="btn" id="astop"><i class="fa-solid fa-stop"></i> 停止</button>
                    <button class="btn primary" id="awav"><i class="fa-solid fa-download"></i> 导出 WAV 片段</button>
                    <button class="btn" id="asave"><i class="fa-solid fa-floppy-disk"></i> 存回媒体库</button></div>
                <div class="cs-out" id="aout"></div>
                <div class="panel-hint">用 Web Audio 解码后在本机截取，导出的 WAV 为 16-bit PCM；不支持解码的格式会提示。</div>
            </div>
        </div>

        <!-- 视频剪辑 -->
        <div id="m_video" hidden>
            <div class="panel">${slotHtml('vid', '视频', 'video', 'fa-solid fa-film', '选一段视频，按时间区间抽帧导出 GIF')}</div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-timeline"></i> 区间与时间线</div>
                <div class="cs-range-row"><span>起点</span><input type="range" id="vstart" min="0" max="1000" value="0"><b id="vstartv">0.0s</b></div>
                <div class="cs-range-row"><span>终点</span><input type="range" id="vend" min="0" max="1000" value="1000"><b id="vendv">0.0s</b></div>
                <div class="inline-form" style="margin-top:12px">
                    <div class="form-row"><label>抽取帧数 (2~40)</label><input class="inp" id="vn" type="number" value="10" min="2" max="40"></div>
                    <div class="form-row"><label>输出宽度 (px)</label><input class="inp" id="vw" type="number" value="240" min="16" max="640"></div>
                    <div class="form-row"><label>每帧时长 (ms)</label><input class="inp" id="vd" type="number" value="100" min="20" max="2000"></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="vframes"><i class="fa-solid fa-film"></i> 预览区间帧</button>
                    <button class="btn primary" id="vgif"><i class="fa-solid fa-download"></i> 导出区间 GIF</button>
                    <button class="btn" id="vframe"><i class="fa-solid fa-image"></i> 导出当前帧 PNG</button>
                    <button class="btn" id="vstore"><i class="fa-solid fa-floppy-disk"></i> GIF 存回媒体库</button></div>
                <div class="cs-timeline" id="vtl"></div>
                <div class="cs-out" id="vout"></div>
                <div class="panel-hint">视频由浏览器本地解码，按区间 seek 抽帧，再用内置 GIF 编码器导出无声片段；含音频的合成请用「音画合成」。</div>
            </div>
        </div>

        <!-- 音画合成 -->
        <div id="m_mix" hidden>
            <div class="panel">${slotHtml('miximg', '图片', 'photo', 'fa-solid fa-image', '作为画面的图片')}
                 ${slotHtml('mixaud', '音频', 'audio', 'fa-solid fa-music', '作为音轨的音频（可选，也可只做图片动效）')}</div>
            <div class="panel">
                <div class="panel-title"><i class="fa-solid fa-layer-group"></i> 合成设置</div>
                <div class="inline-form">
                    <div class="form-row"><label>画面时长 (秒)</label><input class="inp" id="xdur" type="number" value="5" min="1" max="30"></div>
                    <div class="form-row"><label>帧率 (fps)</label><input class="inp" id="xfps" type="number" value="12" min="2" max="30"></div>
                    <div class="form-row"><label>动效</label><select class="sel" id="xfx"><option value="ken">缓慢缩放 (Ken Burns)</option><option value="pan">左右平移</option><option value="static">静止画面</option></select></div>
                    <div class="form-row"><label>输出尺寸</label><select class="sel" id="xsize"><option value="480x360">480×360</option><option value="640x480">640×480</option><option value="360x360">360×360 方形</option></select></div>
                </div>
                <div class="btn-row"><button class="btn primary" id="xwebm"><i class="fa-solid fa-video"></i> 合成视频 WebM（带音频）</button>
                    <button class="btn" id="xpreview"><i class="fa-solid fa-eye"></i> 预览首帧</button>
                    <button class="btn" id="xgif"><i class="fa-solid fa-face-laugh"></i> 降级导出 GIF（无声）</button></div>
                <div class="cs-out" id="xout"></div>
                <div class="panel-hint">带音频合成使用 canvas.captureStream + Web Audio + MediaRecorder，全在本机完成；若当前 WebView 不支持录制，会自动降级为 GIF 并说明原因。</div>
            </div>
        </div>`);

    /* ---------- 模式切换 ---------- */
    $('cs_modes').addEventListener('click', e => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        TB.$$('#cs_modes button').forEach(x => x.classList.toggle('active', x === b));
        ['image','audio','video','mix'].forEach(m => $('m_' + m).hidden = m !== b.dataset.m);
    });
    document.addEventListener('click', e => {
        const p = e.target.closest('[data-pick]'), i = e.target.closest('[data-import]');
        if (p) { pick(p.dataset.pick, p.dataset.type, false); return; }
        if (i) { $('fi_' + i.dataset.import).click(); return; }
    });
    // 导入新文件兜底（仅用于往媒体库加文件，随后仍走独立页面选择）
    ['img','aud','vid','miximg','mixaud'].forEach(slot => {
        const fi = $('fi_' + slot);
        fi.addEventListener('change', async e => {
            const f = e.target.files[0]; if (!f) return;
            const type = slot === 'aud' || slot === 'mixaud' ? 'audio' : slot === 'vid' ? 'video' : 'photo';
            const u = URL.createObjectURL(f);
            let thumb = '', w = 0, h = 0, duration = 0;
            if (type === 'photo') {
                const im = new Image(); im.src = u;
                await new Promise(r => { im.onload = r; im.onerror = r; });
                w = im.width; h = im.height;
                const c = document.createElement('canvas'), s = Math.min(1, 200 / Math.max(w, h));
                c.width = Math.max(1, w * s); c.height = Math.max(1, h * s);
                c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); thumb = c.toDataURL('image/jpeg', .75);
            }
            URL.revokeObjectURL(u);
            const id = TBDB.uid();
            await TBDB.put({ id, type, blob:f, name:f.name, time:Date.now(), size:f.size, thumb, w, h, duration });
            TB.toast('已导入媒体库，正在选中…');
            const x = (await TBDB.list()).find(y => y.id === id);
            applyPick(slot, x);
            e.target.value = '';
        });
    });

    /* ---------- 接收独立媒体库的回传 ---------- */
    async function applyPick(slot, info) {
        setSlot(slot, info);
        const x = (await TBDB.list()).find(y => y.id === info.id);
        if (!x) return;
        if (slot === 'img') { imgEl = await loadImg(x.blob); const p = await TBDB.list(); resetCrop(); }
        if (slot === 'aud') loadAudio(x.blob);
        if (slot === 'vid') loadVideo(x.blob);
        if (slot === 'miximg') mixImg = await loadImg(x.blob);
        if (slot === 'mixaud') mixAud = x.blob;
    }
    /* 回跳后恢复所有已选槽位（文件仍在媒体库里，按 id 取回） */
    async function restoreSlots() {
        const map = TB.load(SLOTKEY, {});
        for (const [slot, id] of Object.entries(map)) {
            if (SLOTS[slot]) continue;                 // 避免重复加载
            const x = (await TBDB.list()).find(y => y.id === id);
            if (x) await applyPick(slot, x);
        }
    }
    (function consume() {
        let raw = null;
        try { raw = localStorage.getItem('toolbox-picker-result'); } catch (e) {}
        if (!raw) return;
        localStorage.removeItem('toolbox-picker-result');
        try {
            const r = JSON.parse(raw);
            if (Date.now() - r.time > 60000 || !r.items || !r.items.length) return;
            // 切到对应模式，让用户看到选中的文件
            const mode = ({ img:'image', aud:'audio', vid:'video', miximg:'mix', mixaud:'mix' })[r.slot] || 'image';
            const b = document.querySelector('#cs_modes [data-m="' + mode + '"]');
            if (b) b.click();
            const map = TB.load(SLOTKEY, {}); map[r.slot] = r.items[0].id; TB.save(SLOTKEY, map);
            if (r.items.length > 1) TB.toast('已选中首个文件（单选槽位）');
        } catch (e) {}
    })();
    restoreSlots();

    async function loadImg(blob) {
        return new Promise(res => { const im = new Image(), u = URL.createObjectURL(blob); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => res(null); im.src = u; });
    }

    /* ================= 图片剪辑 ================= */
    let imgEl = null, lastImgUrl = '';
    function resetCrop() {
        if (!imgEl) return;
        TB.setVal('cx', 0); TB.setVal('cy', 0); TB.setVal('cw', imgEl.width); TB.setVal('ch', imgEl.height);
        TB.setVal('crot', 0);
    }
    async function doCrop() {
        if (!imgEl) { TB.toast('请先从媒体库选择图片'); return; }
        const x = clampI(TB.val('cx'), 0, imgEl.width, 0), y = clampI(TB.val('cy'), 0, imgEl.height, 0);
        const w = clampI(TB.val('cw'), 1, imgEl.width, imgEl.width), h = clampI(TB.val('ch'), 1, imgEl.height, imgEl.height);
        const rot = +TB.val('crot');
        const sw = Math.min(w, imgEl.width - x), sh = Math.min(h, imgEl.height - y);
        const c = document.createElement('canvas');
        const swap = rot === 90 || rot === 270;
        c.width = swap ? sh : sw; c.height = swap ? sw : sh;
        const ctx = c.getContext('2d');
        ctx.save();
        if (rot === 90) { ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); }
        else if (rot === 180) { ctx.translate(c.width, c.height); ctx.rotate(Math.PI); }
        else if (rot === 270) { ctx.translate(0, c.height); ctx.rotate(-Math.PI / 2); }
        ctx.drawImage(imgEl, x, y, sw, sh, 0, 0, sw, sh);
        ctx.restore();
        const fmt = TB.val('cfmt');
        if (fmt === 'image/jpeg') { /* 白底已在源图，透明处补白 */ }
        let u;
        try { u = c.toDataURL(fmt, .92); } catch (e) { u = c.toDataURL('image/png'); }
        lastImgUrl = u;
        const ext = { 'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp' }[fmt];
        TB.html('cout', '<div class="panel-title"><i class="fa-solid fa-check"></i> 剪辑结果 ' + c.width + '×' + c.height + '</div>' +
            '<img src="' + u + '" style="max-width:100%;max-height:340px;border-radius:10px"><div class="btn-row">' +
            '<a class="btn primary" href="' + u + '" download="剪辑-' + Date.now() + '.' + ext + '"><i class="fa-solid fa-download"></i> 下载</a>' +
            '<button class="btn" id="csave"><i class="fa-solid fa-floppy-disk"></i> 存回媒体库</button></div>');
        $('csave').addEventListener('click', async () => {
            const blob = await (await fetch(u)).blob();
            await TBDB.put({ id:TBDB.uid(), type:'photo', blob, thumb:u, name:'剪辑-' + Date.now() + '.' + ext, time:Date.now(), size:blob.size, w:c.width, h:c.height, duration:0 });
            TB.toast('已存回媒体库（图片分类）');
        });
    }
    $('cgo').addEventListener('click', doCrop);
    $('creset').addEventListener('click', () => { resetCrop(); TB.toast('参数已重置'); });

    /* ================= 音频剪辑 ================= */
    let audioBuf = null, audioSrc = null, audioCtx = null, lastWavBlob = null;
    const AC = window.AudioContext || window.webkitAudioContext;
    async function loadAudio(blob) {
        if (!AC) { TB.html('aout', '<div class="err">当前环境不支持 Web Audio 解码</div>'); return; }
        try {
            const buf = await blob.arrayBuffer();
            const ac = new AC();
            audioBuf = await new Promise((res, rej) => ac.decodeAudioData(buf, res, rej));
            ac.close();
            TB.setVal('astart', 0); TB.setVal('aend', 1000);
            syncAudioLabels(); drawWave();
            TB.html('aout', '<div class="notice">✅ 已解码：' + audioBuf.duration.toFixed(2) + 's · ' + audioBuf.sampleRate + ' Hz · ' + audioBuf.numberOfChannels + ' 声道</div>');
        } catch (e) { TB.html('aout', '<div class="err">音频解码失败：' + TB.esc(e.message) + '（该格式浏览器可能不支持）</div>'); }
    }
    function bounds() {
        const d = audioBuf ? audioBuf.duration : 0;
        let a = +TB.val('astart') / 1000 * d, b = +TB.val('aend') / 1000 * d;
        if (a > b) [a, b] = [b, a];
        return [a, Math.max(a + .01, b)];
    }
    function syncAudioLabels() { const [a, b] = bounds(); TB.text('astartv', a.toFixed(1) + 's'); TB.text('aendv', b.toFixed(1) + 's'); }
    function drawWave() {
        const cv = $('awave'), cx = cv.getContext('2d');
        cx.clearRect(0, 0, cv.width, cv.height);
        if (!audioBuf) { cx.fillStyle = 'var(--text-tertiary)'; cx.font = '14px sans-serif'; cx.textAlign = 'center'; cx.fillText('选择音频后显示波形', cv.width / 2, 46); return; }
        const d = audioBuf.getChannelData(0), W = cv.width, H = cv.height, step = Math.max(1, Math.floor(d.length / W));
        cx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e07a5f';
        cx.beginPath();
        for (let x = 0; x < W; x++) {
            let mx = 0;
            for (let i = x * step; i < (x + 1) * step && i < d.length; i++) mx = Math.max(mx, Math.abs(d[i]));
            cx.moveTo(x + .5, H / 2 - mx * H / 2 * .9); cx.lineTo(x + .5, H / 2 + mx * H / 2 * .9);
        }
        cx.stroke();
        const [a, b] = bounds(), t = audioBuf.duration;
        cx.fillStyle = 'rgba(224,122,95,.13)';
        cx.fillRect(a / t * W, 0, (b - a) / t * W, H);
        cx.strokeStyle = '#00b894'; cx.lineWidth = 2;
        [a, b].forEach(v => { cx.beginPath(); cx.moveTo(v / t * W, 0); cx.lineTo(v / t * W, H); cx.stroke(); });
    }
    ['astart','aend'].forEach(id => $(id).addEventListener('input', () => { syncAudioLabels(); drawWave(); }));
    $('again').addEventListener('input', e => TB.text('againv', e.target.value + '%'));
    function sliceBuffer() {
        const [a, b] = bounds(), sr = audioBuf.sampleRate, ch = audioBuf.numberOfChannels;
        const len = Math.max(1, Math.round((b - a) * sr));
        const ac = new AC(), out = ac.createBuffer(ch, len, sr);
        const gain = +TB.val('again') / 100, fade = clampI(TB.val('afade'), 0, 3000, 0) / 1000 * sr;
        for (let c = 0; c < ch; c++) {
            const src = audioBuf.getChannelData(c), dst = out.getChannelData(c), off = Math.round(a * sr);
            for (let i = 0; i < len; i++) {
                let v = (src[off + i] || 0) * gain;
                if (fade > 0 && i < fade) v *= i / fade;
                if (fade > 0 && i > len - fade) v *= (len - i) / fade;
                dst[i] = Math.max(-1, Math.min(1, v));
            }
        }
        return out;
    }
    function encodeWav(buf) {
        const ch = buf.numberOfChannels, sr = buf.sampleRate, len = buf.length, data = new DataView(new ArrayBuffer(44 + len * ch * 2));
        const str = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
        str(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
        data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
        data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true);
        data.setUint16(34, 16, true); str(36, 'data'); data.setUint32(40, len * ch * 2, true);
        let o = 44;
        for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) {
            const v = Math.max(-1, Math.min(1, buf.getChannelData(c)[i]));
            data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7FFF, true); o += 2;
        }
        return new Blob([data.buffer], { type:'audio/wav' });
    }
    $('aplay').addEventListener('click', () => {
        if (!audioBuf) { TB.toast('请先选择音频'); return; }
        $('astop').click();
        audioCtx = new AC(); audioSrc = audioCtx.createBufferSource();
        audioSrc.buffer = sliceBuffer(); audioSrc.connect(audioCtx.destination); audioSrc.start();
        audioSrc.onended = () => { audioCtx && audioCtx.close(); audioCtx = null; };
        TB.toast('正在试听截取片段');
    });
    $('astop').addEventListener('click', () => { if (audioSrc) { try { audioSrc.stop(); } catch (e) {} audioSrc = null; } if (audioCtx) { audioCtx.close(); audioCtx = null; } });
    $('awav').addEventListener('click', () => {
        if (!audioBuf) { TB.toast('请先选择音频'); return; }
        const blob = encodeWav(sliceBuffer()); lastWavBlob = blob;
        const u = URL.createObjectURL(blob);
        const nm = '剪辑片段-' + Date.now() + '.wav';
        TB.html('aout', '<div class="notice">✅ 已导出 ' + kb(blob.size) + ' WAV 片段（' + (sliceBuffer().length / audioBuf.sampleRate).toFixed(2) + 's）</div>' +
            '<audio controls src="' + u + '" style="width:100%"></audio><div class="btn-row"><a class="btn primary" href="' + u + '" download="' + nm + '"><i class="fa-solid fa-download"></i> 下载 WAV</a></div>');
    });
    $('asave').addEventListener('click', async () => {
        if (!lastWavBlob) { TB.toast('请先导出 WAV 片段'); return; }
        const nm = '剪辑片段-' + Date.now() + '.wav';
        await TBDB.put({ id:TBDB.uid(), type:'audio', blob:lastWavBlob, name:nm, time:Date.now(), size:lastWavBlob.size, duration:lastWavBlob.size / (audioBuf.sampleRate * 4), w:0, h:0 });
        TB.toast('已存回媒体库（音频分类）');
    });

    /* ================= 视频剪辑 ================= */
    let vidEl = null, vidDur = 0, frameList = [], lastGifBlob = null;
    async function loadVideo(blob) {
        const u = URL.createObjectURL(blob);
        const v = document.createElement('video'); v.preload = 'auto'; v.muted = true; v.playsInline = true;
        v.src = u;
        try {
            await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('视频解码失败')); setTimeout(() => rej(new Error('读取超时')), 10000); });
            vidEl = v; vidDur = v.duration || 0;
            TB.setVal('vstart', 0); TB.setVal('vend', 1000); syncVideoLabels();
            TB.html('vout', '<div class="notice">✅ 视频已载入：' + (v.videoWidth + '×' + v.videoHeight) + ' · ' + vidDur.toFixed(2) + 's</div>');
            await grabFrames(true);
        } catch (e) { TB.html('vout', '<div class="err">载入失败：' + TB.esc(e.message) + '</div>'); }
    }
    function syncVideoLabels() {
        const a = +TB.val('vstart') / 1000 * vidDur, b = Math.max(a, +TB.val('vend') / 1000 * vidDur);
        TB.text('vstartv', a.toFixed(1) + 's'); TB.text('vendv', b.toFixed(1) + 's');
    }
    ['vstart','vend'].forEach(id => $(id).addEventListener('input', syncVideoLabels));
    function seekFrame(t) {
        return new Promise(res => {
            const v = vidEl; let done = false;
            const fn = () => {
                if (done) return; done = true; v.removeEventListener('seeked', fn);
                const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
                c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); res(c);
            };
            v.addEventListener('seeked', fn);
            v.currentTime = Math.min(Math.max(0, t), Math.max(0, vidDur - .02));
            setTimeout(fn, 2500);
        });
    }
    function scaled(c, w) {
        const h = Math.max(1, Math.round(w * c.height / c.width)), o = document.createElement('canvas');
        o.width = w; o.height = h; o.getContext('2d').drawImage(c, 0, 0, w, h); return o;
    }
    async function grabFrames(previewOnly) {
        if (!vidEl) { TB.toast('请先选择视频'); return []; }
        const a = +TB.val('vstart') / 1000 * vidDur, b = Math.max(a, +TB.val('vend') / 1000 * vidDur);
        const n = clampI(TB.val('vn'), 2, 40, 10), w = clampI(TB.val('vw'), 16, 640, 240);
        frameList = [];
        for (let i = 0; i < n; i++) {
            const c = await seekFrame(a + (b - a) * i / (n - 1));
            frameList.push(scaled(c, w));
        }
        TB.html('vtl', frameList.map((c, i) => '<img src="' + c.toDataURL('image/jpeg', .7) + '" class="' + (i === 0 ? 'on' : '') + '" data-tf="' + i + '" title="第 ' + (i + 1) + ' 帧">').join(''));
        if (previewOnly) return frameList;
        return frameList;
    }
    $('vtl').addEventListener('click', e => {
        const el = e.target.closest('[data-tf]'); if (!el) return;
        TB.$$('[data-tf]').forEach(x => x.classList.toggle('on', x === el));
    });
    $('vframes').addEventListener('click', () => grabFrames(true));
    $('vgif').addEventListener('click', async () => {
        if (!vidEl) { TB.toast('请先选择视频'); return; }
        const frames = await grabFrames(false);
        const delay = clampI(TB.val('vd'), 20, 2000, 100);
        const arr = TBGif.encode(frames.map(c => ({ data:c.getContext('2d').getImageData(0, 0, c.width, c.height).data, delay })),
            { width:frames[0].width, height:frames[0].height });
        lastGifBlob = new Blob([arr], { type:'image/gif' });
        const u = URL.createObjectURL(lastGifBlob), nm = '视频片段-' + Date.now() + '.gif';
        TB.html('vout', '<div class="notice">✅ 已导出 ' + frames.length + ' 帧 GIF · ' + kb(lastGifBlob.size) + '</div>' +
            '<img src="' + u + '" style="max-width:240px"><div class="btn-row"><a class="btn primary" href="' + u + '" download="' + nm + '"><i class="fa-solid fa-download"></i> 下载 GIF</a></div>');
        TB.toast('区间 GIF 已生成');
    });
    $('vframe').addEventListener('click', () => {
        if (!frameList.length) { TB.toast('请先预览区间帧'); return; }
        const on = document.querySelector('#vtl .on'), i = on ? +on.dataset.tf : 0;
        TB.download(frameList[i].toDataURL('image/png'), '剪辑帧-' + (i + 1) + '.png');
    });
    $('vstore').addEventListener('click', async () => {
        if (!lastGifBlob) { TB.toast('请先导出区间 GIF'); return; }
        const nm = '视频片段-' + Date.now() + '.gif';
        await TBDB.put({ id:TBDB.uid(), type:'photo', blob:lastGifBlob, name:nm, time:Date.now(), size:lastGifBlob.size, w:0, h:0, duration:0 });
        TB.toast('GIF 已存回媒体库');
    });

    /* ================= 音画合成 ================= */
    let mixImg = null, mixAud = null, recording = null, lastMixBlob = null;
    function drawMixFrame(c, p, w, h) {
        const ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
        if (!mixImg) return;
        const fx = TB.val('xfx');
        let s = 1, dx = 0, dy = 0;
        if (fx === 'ken') s = 1 + .18 * p;
        if (fx === 'pan') dx = (p - .5) * w * .18;
        const base = Math.min(w / mixImg.width, h / mixImg.height) * s;
        const iw = mixImg.width * base, ih = mixImg.height * base;
        ctx.drawImage(mixImg, (w - iw) / 2 + dx, (h - ih) / 2 + dy, iw, ih);
    }
    $('xpreview').addEventListener('click', () => {
        const [w, h] = TB.val('xsize').split('x').map(Number);
        const c = document.createElement('canvas'); c.width = w; c.height = h; drawMixFrame(c, 0, w, h);
        TB.html('xout', '<div class="notice">首帧预览</div><img src="' + c.toDataURL('image/jpeg') + '" style="max-width:100%">');
    });
    async function mixFrames(dur, fps, w, h) {
        const total = Math.max(2, Math.round(dur * fps)), out = [];
        for (let i = 0; i < total; i++) {
            const c = document.createElement('canvas'); c.width = w; c.height = h;
            drawMixFrame(c, i / (total - 1), w, h); out.push(c);
        }
        return out;
    }
    $('xgif').addEventListener('click', async () => {
        if (!mixImg) { TB.toast('请先选择图片'); return; }
        const dur = clampI(TB.val('xdur'), 1, 30, 5), fps = Math.min(20, clampI(TB.val('xfps'), 2, 30, 12));
        const [w, h] = TB.val('xsize').split('x').map(Number);
        const frames = await mixFrames(dur, fps, w, h);
        const arr = TBGif.encode(frames.map(c => ({ data:c.getContext('2d').getImageData(0, 0, w, h).data, delay:Math.round(1000 / fps) })), { width:w, height:h });
        const blob = new Blob([arr], { type:'image/gif' }), u = URL.createObjectURL(blob);
        TB.html('xout', '<div class="notice">✅ GIF 降级导出（无声）· ' + kb(blob.size) + ' · ' + frames.length + ' 帧</div>' +
            '<img src="' + u + '" style="max-width:260px"><div class="btn-row"><a class="btn primary" href="' + u + '" download="音画合成-' + Date.now() + '.gif"><i class="fa-solid fa-download"></i> 下载 GIF</a></div>');
    });
    $('xwebm').addEventListener('click', async () => {
        if (!mixImg) { TB.toast('请先从媒体库选择图片'); return; }
        if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
            TB.toast('当前环境不支持录制，已自动改用 GIF'); $('xgif').click(); return;
        }
        const dur = clampI(TB.val('xdur'), 1, 30, 5), fps = clampI(TB.val('xfps'), 2, 30, 12);
        const [w, h] = TB.val('xsize').split('x').map(Number);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        drawMixFrame(c, 0, w, h);
        const stream = c.captureStream(fps);
        let ac = null;
        try {
            if (mixAud && AC) {
                ac = new AC();
                const arr = await mixAud.arrayBuffer();
                const ab = await new Promise((res, rej) => ac.decodeAudioData(arr, res, rej));
                const src = ac.createBufferSource(); src.buffer = ab; src.loop = true;
                const dest = ac.createMediaStreamDestination(); src.connect(dest);
                dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
                src.start();
            }
            const mime = ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
            const rec = new MediaRecorder(stream, mime ? { mimeType:mime } : undefined);
            const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
            const fin = new Promise(res => { rec.onstop = res; });
            rec.start(200);
            const t0 = performance.now();
            await new Promise(resolve => {
                function tick() {
                    const p = Math.min(1, (performance.now() - t0) / (dur * 1000));
                    drawMixFrame(c, p, w, h);
                    TB.html('xout', '<div class="notice">录制中… ' + Math.round(p * 100) + '%</div><img src="' + c.toDataURL('image/jpeg', .6) + '" style="max-width:100%">');
                    if (p < 1) requestAnimationFrame(tick); else resolve();
                }
                requestAnimationFrame(tick);
            });
            rec.stop(); await fin;
            stream.getTracks().forEach(t => t.stop()); if (ac) ac.close();
            lastMixBlob = new Blob(chunks, { type:'video/webm' });
            if (lastMixBlob.size < 100) throw new Error('录制结果为空（WebView 可能禁用了 canvas 录制）');
            const u = URL.createObjectURL(lastMixBlob), nm = '音画合成-' + Date.now() + '.webm';
            TB.html('xout', '<div class="notice">✅ 合成完成 · ' + kb(lastMixBlob.size) + ' · ' + dur + 's' + (mixAud ? '（含音频）' : '（无声）') + '</div>' +
                '<video src="' + u + '" controls style="max-width:100%"></video><div class="btn-row">' +
                '<a class="btn primary" href="' + u + '" download="' + nm + '"><i class="fa-solid fa-download"></i> 下载 WebM</a>' +
                '<button class="btn" id="xstore"><i class="fa-solid fa-floppy-disk"></i> 存回媒体库</button></div>');
            $('xstore').addEventListener('click', async () => {
                await TBDB.put({ id:TBDB.uid(), type:'video', blob:lastMixBlob, name:nm, time:Date.now(), size:lastMixBlob.size, duration:dur, w, h });
                TB.toast('已存回媒体库（视频分类）');
            });
        } catch (e) {
            stream.getTracks().forEach(t => t.stop()); if (ac) ac.close();
            TB.html('xout', '<div class="err">录制失败：' + TB.esc(e.message) + '，已自动降级为 GIF（无声）。</div>');
            $('xgif').click();
        }
    });
})();
