(function () {
    const TEXTS = [
        '开箱即用的在线工具箱，无需安装，打开浏览器即可使用。坚持练习打字，速度会慢慢提升。',
        'The quick brown fox jumps over the lazy dog. Practice typing every day and you will get faster.',
        '生活里最实用的小工具，往往藏在最简单的页面里。保持专注，把手放在键盘上，开始这一分钟的练习吧。'
    ];
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-gauge-high"></i> 打字测速</div>
            <div class="result-box" id="ttarget" style="font-size:16px;line-height:2"></div>
            <div class="form-row" style="margin-top:14px"><label>在此输入（开始输入即自动计时）</label>
                <textarea class="ta" id="ttinput" style="min-height:110px" placeholder="点击后开始输入上方文本..."></textarea></div>
            <div class="btn-row"><button class="btn" id="ttchange"><i class="fa-solid fa-shuffle"></i> 换一段文本</button>
                <button class="btn" id="ttreset"><i class="fa-solid fa-rotate-left"></i> 重新开始</button></div>
        </div>
        <div class="panel">
            <div class="stat-grid" id="ttstats"></div>
            <div class="notice" id="ttmsg" style="margin-top:12px"></div>
        </div>`);
    let idx = 0, start = null, done = false, timer = null;
    const text = () => TEXTS[idx];
    function drawTarget() {
        const inp = TB.val('ttinput'), t = text();
        TB.html('ttarget', Array.from(t).map((c, i) => {
            if (i < inp.length) return `<span style="color:${inp[i] === c ? '#2a9d6f' : '#d64545'};${inp[i] === c ? '' : 'text-decoration:underline wavy'}">${TB.esc(c)}</span>`;
            return i === inp.length ? `<span style="background:var(--accent-bg);border-radius:2px">${TB.esc(c)}</span>` : TB.esc(c);
        }).join(''));
    }
    function stats() {
        const inp = TB.val('ttinput'), t = text();
        const secs = start ? Math.max((Date.now() - start) / 1000, 1) : 0;
        let correct = 0;
        for (let i = 0; i < inp.length; i++) if (inp[i] === t[i]) correct++;
        const wpm = start ? (correct / 5) / (secs / 60) : 0;
        const acc = inp.length ? correct / inp.length * 100 : 100;
        TB.html('ttstats', [
            [start ? secs.toFixed(1) + ' s' : '0.0 s', '用时'], [wpm.toFixed(0), 'WPM 每分钟词数'],
            [acc.toFixed(1) + '%', '准确率'], [`${inp.length}/${t.length}`, '已输入字符']
        ].map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join(''));
        return { inp, t, correct, wpm, acc };
    }
    function finish() {
        if (done) return;
        done = true; clearInterval(timer);
        const s = stats();
        TB.html('ttmsg', `完成！速度 <b>${s.wpm.toFixed(0)} WPM</b>，准确率 <b>${s.acc.toFixed(1)}%</b>，正确字符 ${s.correct} 个。点击「重新开始」再练一次。`);
    }
    function reset(change) {
        clearInterval(timer); start = null; done = false;
        if (change) idx = (idx + 1) % TEXTS.length;
        TB.setVal('ttinput', ''); TB.html('ttmsg', '点击输入框开始打字，计时自动启动；输入完最后一个字符自动结束。');
        drawTarget(); stats();
    }
    document.getElementById('ttinput').addEventListener('input', () => {
        if (start === null) { start = Date.now(); timer = setInterval(() => { stats(); if (!done && Date.now() - start > 120000) finish(); }, 500); }
        if (done) return;
        drawTarget(); stats();
        if (TB.val('ttinput').length >= text().length) finish();
    });
    document.getElementById('ttchange').addEventListener('click', () => reset(true));
    document.getElementById('ttreset').addEventListener('click', () => reset(false));
    reset(false);
})();
