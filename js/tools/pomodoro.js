(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="pmphase"><button class="active" data-p="work">专注</button><button data-p="short">短休息</button><button data-p="long">长休息</button></div>
            <div class="clock-display" id="pclock" style="margin-top:18px">25:00</div>
            <div class="result-box center" id="pmsg" style="margin-top:10px">准备开始一个专注时段吧</div>
            <div class="btn-row" style="justify-content:center;margin-top:18px">
                <button class="btn primary" id="pstart"><i class="fa-solid fa-play"></i> 开始</button>
                <button class="btn" id="ppause"><i class="fa-solid fa-pause"></i> 暂停</button>
                <button class="btn" id="preset"><i class="fa-solid fa-rotate-left"></i> 重置</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-gear"></i> 时长设置（分钟）</div>
            <div class="inline-form">
                <div class="form-row"><label>专注</label><input class="inp" id="pw" type="number" min="1" max="180" value="25"></div>
                <div class="form-row"><label>短休息</label><input class="inp" id="ps" type="number" min="1" max="60" value="5"></div>
                <div class="form-row"><label>长休息</label><input class="inp" id="pl" type="number" min="1" max="120" value="15"></div>
            </div>
            <div class="stat-grid" style="margin-top:14px"><div class="stat"><div class="v" id="prounds">0</div><div class="k">今日完成轮数</div></div>
                <div class="stat"><div class="v" id="pminutes">0</div><div class="k">今日专注分钟</div></div></div>
            <div class="panel-hint">每完成 4 个专注时段进入一次长休息；切换阶段会播放提示音，统计保存在本机。</div>
        </div>`);
    let phase = 'work', left = 25 * 60, running = false, timer = null, endAt = 0;
    const key = () => 'toolbox-pomo-' + TB.dateStr(new Date());
    function stat() { return TB.load(key(), { rounds: 0, minutes: 0 }); }
    function addStat() {
        const s = stat();
        if (phase === 'work') { s.rounds++; s.minutes += TB.clamp(Math.floor(TB.num('pw', 25)), 1, 180); TB.save(key(), s); }
        TB.text('prounds', s.rounds); TB.text('pminutes', s.minutes);
    }
    function mins() { return phase === 'work' ? TB.num('pw', 25) : phase === 'short' ? TB.num('ps', 5) : TB.num('pl', 15); }
    function show() {
        const m = Math.floor(left / 60), s = left % 60;
        TB.html('pclock', TB.pad(m) + ':' + TB.pad(s));
        document.title = (running ? TB.pad(m) + ':' + TB.pad(s) + ' · ' : '') + '番茄钟 — 工具盒子';
    }
    function beep() {
        try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain();
            o.connect(g); g.connect(ac.destination); o.frequency.value = 660; g.gain.value = .12; o.start();
            setTimeout(() => { o.frequency.value = 880; }, 180);
            g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .7); o.stop(ac.currentTime + .7); } catch (e) {}
    }
    function next() {
        beep();
        if (phase === 'work') { addStat(); const s = stat(); phase = s.rounds % 4 === 0 ? 'long' : 'short'; TB.html('pmsg', '专注完成！休息一下～'); }
        else { phase = 'work'; TB.html('pmsg', '休息结束，开始下一轮专注吧'); }
        TB.$$('#pmphase button').forEach(b => b.classList.toggle('active', b.dataset.p === phase));
        setPhase(phase, true);
    }
    function tick() {
        left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
        show();
        if (left <= 0) { clearInterval(timer); running = false; next(); }
    }
    function start() {
        if (running) return;
        running = true; endAt = Date.now() + left * 1000;
        timer = setInterval(tick, 250);
        TB.html('pmsg', phase === 'work' ? '专注中，保持节奏…' : '休息中，放松一下…');
    }
    function pause() { running = false; clearInterval(timer); TB.html('pmsg', '已暂停'); }
    function setPhase(p, autoStart) {
        phase = p; running = false; clearInterval(timer);
        left = Math.round(TB.clamp(mins(), 1, 180) * 60);
        show();
        if (autoStart) start(); else TB.html('pmsg', '准备好了就开始吧');
    }
    document.getElementById('pstart').addEventListener('click', start);
    document.getElementById('ppause').addEventListener('click', pause);
    document.getElementById('preset').addEventListener('click', () => setPhase(phase, false));
    document.getElementById('pmphase').addEventListener('click', e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        TB.$$('#pmphase button').forEach(x => x.classList.toggle('active', x === b));
        setPhase(b.dataset.p, false);
    });
    ['pw', 'ps', 'pl'].forEach(id => document.getElementById(id).addEventListener('change', () => { if (!running) setPhase(phase, false); }));
    const s = stat(); TB.text('prounds', s.rounds); TB.text('pminutes', s.minutes);
    show();
})();
