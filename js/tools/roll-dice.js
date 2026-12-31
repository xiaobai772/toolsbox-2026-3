(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-dice"></i> 掷骰子设置</div>
            <div class="inline-form">
                <div class="form-row"><label>骰子面数</label><select class="sel" id="dsides"><option value="4">D4 (4 面)</option><option value="6" selected>D6 (6 面)</option><option value="8">D8</option><option value="10">D10</option><option value="12">D12</option><option value="20">D20</option><option value="100">D100</option></select></div>
                <div class="form-row"><label>一次掷几个</label><input class="inp" id="dn" type="number" min="1" max="20" value="1"></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="droll"><i class="fa-solid fa-rotate"></i> 掷骰子</button></div>
        </div>
        <div class="panel" style="text-align:center">
            <div id="dout" class="dice" style="font-size:24px;color:var(--text-tertiary);min-height:100px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap">点击「掷骰子」</div>
            <div class="result-box big" id="dsum" style="margin-top:10px">--</div>
            <div class="panel-title" style="margin-top:20px;justify-content:center"><i class="fa-solid fa-clock-rotate-left"></i> 历史记录</div>
            <div id="dhist" style="text-align:left"></div>
        </div>`);
    let hist = [];
    function roll() {
        const sides = TB.num('dsides', 6), n = TB.clamp(Math.floor(TB.num('dn', 1)), 1, 20);
        const vals = Array.from({ length: n }, () => TB.randomInt(1, sides));
        const sum = vals.reduce((a, b) => a + b, 0);
        const box = document.getElementById('dout');
        box.innerHTML = vals.map(v => `<span style="display:inline-flex;width:64px;height:64px;background:var(--surface);border:2px solid var(--accent);border-radius:14px;align-items:center;justify-content:center;font-size:26px;font-weight:700;color:var(--accent);box-shadow:var(--shadow-md)">${v}</span>`).join('');
        box.style.transform = 'scale(.9)';
        setTimeout(() => { box.style.transition = 'transform .2s ease'; box.style.transform = 'scale(1)'; }, 20);
        TB.html('dsum', n > 1 ? `合计 ${sum}` : String(sum));
        hist.unshift(`${n}D${sides}：${vals.join(' + ')}${n > 1 ? ' = ' + sum : ''}`);
        hist = hist.slice(0, 10);
        TB.html('dhist', hist.map(h => `<div class="list-item"><span class="grow">${TB.esc(h)}</span></div>`).join(''));
    }
    document.getElementById('droll').addEventListener('click', roll);
    roll();
})();
