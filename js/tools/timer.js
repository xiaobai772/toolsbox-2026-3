(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="tmode">
                <button class="active" data-mode="down">倒计时</button><button data-mode="up">秒表</button>
            </div>
            <div id="downCfg" style="margin-top:16px">
                <div class="inline-form">
                    <div class="form-row"><label>时</label><input class="inp" id="th" type="number" min="0" max="99" value="0"></div>
                    <div class="form-row"><label>分</label><input class="inp" id="tm" type="number" min="0" max="59" value="5"></div>
                    <div class="form-row"><label>秒</label><input class="inp" id="ts" type="number" min="0" max="59" value="0"></div>
                </div>
            </div>
        </div>
        <div class="panel">
            <div class="clock-display" id="clock">00:05:00</div>
            <div class="btn-row" style="justify-content:center;margin-top:18px">
                <button class="btn primary" id="tStart"><i class="fa-solid fa-play"></i> 开始</button>
                <button class="btn" id="tPause"><i class="fa-solid fa-pause"></i> 暂停</button>
                <button class="btn" id="tReset"><i class="fa-solid fa-rotate-left"></i> 重置</button>
                <button class="btn" id="tLap" style="display:none"><i class="fa-solid fa-flag"></i> 计次</button>
            </div>
            <div id="laps" style="margin-top:14px"></div>
        </div>`);
    let mode = 'down', running = false, timer = null, remaining = 300000, elapsed = 0, last = 0, laps = [];
    function fmt(ms) {
        ms = Math.max(0, ms);
        const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, cs = Math.floor(ms / 10) % 100;
        return TB.pad(h) + ':' + TB.pad(m) + ':' + TB.pad(s) + (mode === 'up' ? '<span style="font-size:.5em">.' + TB.pad(cs) + '</span>' : '');
    }
    function show() { document.getElementById('clock').innerHTML = fmt(mode === 'down' ? remaining : elapsed); }
    function tick() {
        const now = Date.now(), d = now - last; last = now;
        if (mode === 'down') {
            remaining -= d;
            if (remaining <= 0) { remaining = 0; show(); stop(); TB.toast('倒计时结束！'); beep(); return; }
        } else elapsed += d;
        show();
    }
    function start() { if (running) return; if (mode === 'down' && remaining <= 0) reset(); running = true; last = Date.now(); timer = setInterval(tick, 33); }
    function stop() { running = false; clearInterval(timer); timer = null; }
    function reset() {
        stop();
        if (mode === 'down') remaining = ((TB.num('th') * 3600) + (TB.num('tm') * 60) + TB.num('ts')) * 1000;
        else { elapsed = 0; laps = []; TB.html('laps', ''); }
        show();
    }
    function beep() {
        try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain();
            o.connect(g); g.connect(ac.destination); o.frequency.value = 880; g.gain.value = .15; o.start();
            g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .8); o.stop(ac.currentTime + .8); } catch (e) {}
    }
    document.getElementById('tStart').addEventListener('click', start);
    document.getElementById('tPause').addEventListener('click', stop);
    document.getElementById('tReset').addEventListener('click', reset);
    document.getElementById('tLap').addEventListener('click', () => {
        laps.unshift(elapsed);
        TB.html('laps', laps.slice(0, 20).map((v, i) => `<div class="kv"><span>第 ${laps.length - i} 次</span><span>${fmt(v).replace(/<[^>]+>/g, '')}</span></div>`).join(''));
    });
    document.getElementById('tmode').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        mode = b.dataset.mode;
        TB.$$('#tmode button').forEach(x => x.classList.toggle('active', x === b));
        document.getElementById('downCfg').style.display = mode === 'down' ? 'block' : 'none';
        document.getElementById('tLap').style.display = mode === 'up' ? 'inline-flex' : 'none';
        reset();
    });
    ['th', 'tm', 'ts'].forEach(id => document.getElementById(id).addEventListener('input', () => { if (!running) reset(); }));
    show();
})();
