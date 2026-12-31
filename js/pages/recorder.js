/* ========== 录音机（IndexedDB 临时存储） ========== */
(function () {
    const root = document.getElementById('page-root');
    root.innerHTML = `
        <div class="panel" style="text-align:center">
            <div class="panel-title" style="justify-content:center"><i class="fa-solid fa-microphone"></i> 在线录音机</div>
            <canvas id="rc_wave" width="600" height="90" style="width:100%;max-width:600px;height:90px;background:var(--bg);border-radius:10px;border:1px solid var(--border)"></canvas>
            <div class="clock-display" id="rc_time" style="font-size:46px;margin-top:12px">00:00.0</div>
            <div class="result-box center" id="rc_state" style="margin-top:6px">准备就绪 · 点击开始录音会请求麦克风权限</div>
            <div class="btn-row" style="justify-content:center;margin-top:16px">
                <button class="btn primary" id="rc_start"><i class="fa-solid fa-circle"></i> 开始录音</button>
                <button class="btn" id="rc_pause"><i class="fa-solid fa-pause"></i> 暂停</button>
                <button class="btn" id="rc_stop"><i class="fa-solid fa-stop"></i> 停止并保存</button>
            </div>
            <div class="btn-row" style="justify-content:center">
                <button class="btn sm" id="rc_import"><i class="fa-solid fa-file-import"></i> 导入本地音频</button>
                <input type="file" id="rc_file" accept="audio/*" style="display:none">
            </div>
            <div class="err" id="rc_err"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list"></i> 临时录音 <span id="rc_count" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span>
                <button class="btn sm" id="rc_clear" style="margin-left:auto"><i class="fa-solid fa-trash"></i> 清空</button></div>
            <div id="rc_list"></div>
            <div class="panel-hint">录音保存在浏览器 IndexedDB 里（临时存储），清除应用数据/缓存会丢失，重要录音请及时下载。</div>
        </div>`;
    let rec = null, chunks = [], stream = null, ac = null, analyser = null, raf = null;
    let t0 = 0, elapsed = 0, paused = false, timer = null;
    const cv = document.getElementById('rc_wave'), cx = cv.getContext('2d');
    function wave() {
        raf = requestAnimationFrame(wave);
        const n = analyser ? analyser.frequencyBinCount : 64;
        const arr = new Uint8Array(n);
        if (analyser) analyser.getByteTimeDomainData(arr); else arr.fill(128);
        cx.clearRect(0, 0, cv.width, cv.height);
        cx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e07a5f';
        cx.lineWidth = 2; cx.beginPath();
        for (let i = 0; i < n; i++) { const x = i * cv.width / n, y = arr[i] / 128 * cv.height / 2; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }
        cx.stroke();
        if (!rec) { cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = 'var(--text-tertiary)'; }
    }
    function showTime() { const s = elapsed / 1000; TB.html('rc_time', TB.pad(Math.floor(s / 60)) + ':' + TB.pad(Math.floor(s % 60)) + '.' + Math.floor(s * 10 % 10)); }
    function stopTimer() { clearInterval(timer); timer = null; }
    async function start() {
        TB.html('rc_err', '');
        if (!navigator.mediaDevices || !window.MediaRecorder) { TB.html('rc_err', '当前环境不支持录音，可用「导入本地音频」功能'); return; }
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio:true });
            rec = new MediaRecorder(stream); chunks = [];
            rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
            rec.onstop = async () => {
                const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
                if (blob.size) await TBDB.put({ id:TBDB.uid(), type:'audio', blob, name:'录音 ' + TB.datetimeStr(new Date()), time:Date.now(), duration:elapsed });
                stream.getTracks().forEach(t => t.stop()); stream = null;
                if (ac) { ac.close(); ac = null; } analyser = null; rec = null;
                elapsed = 0; showTime(); TB.html('rc_state', '已保存，可在下方列表回放');
                drawList();
            };
            try { ac = new (window.AudioContext || window.webkitAudioContext)(); analyser = ac.createAnalyser(); analyser.fftSize = 256; ac.createMediaStreamSource(stream).connect(analyser); } catch (e) {}
            rec.start(200); paused = false; elapsed = 0; t0 = Date.now();
            timer = setInterval(() => { if (!paused) { elapsed = Date.now() - t0; showTime(); } }, 100);
            TB.html('rc_state', '● 录音中…'); wave(); TB.toast('开始录音');
        } catch (e) { TB.html('rc_err', '无法获取麦克风：' + TB.esc(e.message) + '。请检查权限，或使用「导入本地音频」'); }
    }
    function pause() {
        if (!rec || rec.state === 'inactive') return;
        if (rec.state === 'recording') { rec.pause(); paused = true; TB.html('rc_state', '已暂停'); }
        else { rec.resume(); t0 = Date.now() - elapsed; paused = false; TB.html('rc_state', '● 录音中…'); }
    }
    function stop() { if (rec && rec.state !== 'inactive') rec.stop(); stopTimer(); cancelAnimationFrame(raf); cx.clearRect(0, 0, cv.width, cv.height); }
    async function drawList() {
        const list = await TBDB.list('audio');
        TB.html('rc_count', '共 ' + list.length + ' 条');
        TB.html('rc_list', list.length ? list.map(x =>
            '<div class="list-item" style="flex-wrap:wrap"><i class="fa-solid fa-file-audio" style="color:var(--accent)"></i>' +
            '<span class="grow"><b style="font-size:13px">' + TB.esc(x.name) + '</b><br><span style="font-size:11px;color:var(--text-tertiary)">' +
            (x.blob.size / 1024).toFixed(1) + ' KB · ' + (x.duration ? (x.duration / 1000).toFixed(1) + 's' : '导入文件') + '</span></span>' +
            '<audio controls src="' + URL.createObjectURL(x.blob) + '" style="height:32px;max-width:220px"></audio>' +
            '<button class="btn sm" data-dl="' + x.id + '">下载</button><button class="btn sm" data-rm="' + x.id + '" style="color:#d64545">删除</button></div>').join('')
            : '<div class="panel-hint">还没有录音，点上方「开始录音」或导入音频文件</div>');
        TB.$$('[data-dl]').forEach(b => b.addEventListener('click', async () => { const x = list.find(y => y.id === b.dataset.dl); TB.download(x.blob, x.name.replace(/[: ]/g, '-') + (x.blob.type.includes('mp3') ? '.mp3' : x.blob.type.includes('wav') ? '.wav' : '.webm')); }));
        TB.$$('[data-rm]').forEach(b => b.addEventListener('click', async () => { await TBDB.del(b.dataset.rm); drawList(); }));
    }
    document.getElementById('rc_start').addEventListener('click', start);
    document.getElementById('rc_pause').addEventListener('click', pause);
    document.getElementById('rc_stop').addEventListener('click', stop);
    document.getElementById('rc_import').addEventListener('click', () => document.getElementById('rc_file').click());
    document.getElementById('rc_file').addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        await TBDB.put({ id:TBDB.uid(), type:'audio', blob:f, name:f.name, time:Date.now(), duration:0 });
        TB.toast('已导入 ' + f.name); drawList();
    });
    document.getElementById('rc_clear').addEventListener('click', async () => { await TBDB.clear('audio'); drawList(); TB.toast('已清空'); });
    showTime(); drawList();
})();
