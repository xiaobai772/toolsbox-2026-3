(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="pmode">
                <button class="active" data-m="p1">X 的 Y%</button>
                <button data-m="p2">X 是 Y 的百分之几</button>
                <button data-m="p3">X 增加/减少 Y%</button>
                <button data-m="p4">A 到 B 的变化率</button>
            </div>
            <div class="inline-form" style="margin-top:16px" id="pfields"></div>
            <div class="btn-row" id="psign" style="display:none"><button class="btn sm" data-s="1" id="padd">增加 +</button><button class="btn sm" data-s="-1" id="psub">减少 −</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-percent"></i> 计算结果</div>
            <div class="result-box big" id="pres">--</div>
            <div class="result-box" id="pdetail" style="margin-top:12px"></div>
        </div>`);
    let mode = 'p1', sign = 1;
    function fields() {
        const F = {
            p1: [['a', '数值 X'], ['b', '百分比 Y (%)', '20']],
            p2: [['a', '数值 X'], ['b', '总值 Y', '200']],
            p3: [['a', '原数值 X'], ['b', '百分比 Y (%)', '20']],
            p4: [['a', '原值 A'], ['b', '新值 B']]
        };
        const vals = { p1: ['200', '20'], p2: ['50', '200'], p3: ['100', '20'], p4: ['100', '130'] };
        TB.html('pfields', F[mode].map(([id, label, v], i) => `<div class="form-row"><label>${label}</label><input class="inp" id="p${id}" type="number" step="any" value="${vals[mode][i]}"></div>`).join(''));
        document.getElementById('psign').style.display = mode === 'p3' ? 'flex' : 'none';
        ['pa', 'pb'].forEach(id => document.getElementById(id).addEventListener('input', calc));
        calc();
    }
    function calc() {
        const a = TB.num('pa'), b = TB.num('pb');
        let r = 0, detail = '';
        if (mode === 'p1') { r = a * b / 100; detail = `${a} × ${b}% = ${TB.fmt(r, 4)}`; }
        else if (mode === 'p2') { r = b ? a / b * 100 : 0; detail = `${a} ÷ ${b} × 100% = ${TB.fmt(r, 4)}%`; }
        else if (mode === 'p3') { r = a * (1 + sign * b / 100); detail = `${a} ${sign > 0 ? '增加' : '减少'} ${b}% = ${TB.fmt(r, 4)}（差额 ${TB.fmt(sign * (r - a), 4)}）`; }
        else { r = a ? (b - a) / a * 100 : 0; detail = `(${b} − ${a}) ÷ ${a} × 100% = ${TB.fmt(r, 4)}%（${r >= 0 ? '增长' : '下降'}）`; }
        TB.html('pres', TB.fmt(r, 4) + (mode === 'p1' || mode === 'p3' || mode === 'p4' ? (mode === 'p4' || mode === 'p2' ? '%' : '') : '%'));
        TB.html('pdetail', TB.esc(detail));
    }
    document.getElementById('pmode').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        mode = b.dataset.m; TB.$$('#pmode button').forEach(x => x.classList.toggle('active', x === b)); fields();
    });
    document.getElementById('psign').addEventListener('click', e => {
        const b = e.target.closest('[data-s]'); if (!b) return;
        sign = Number(b.dataset.s);
        document.getElementById('padd').className = 'btn sm' + (sign > 0 ? ' primary' : '');
        document.getElementById('psub').className = 'btn sm' + (sign < 0 ? ' primary' : '');
        calc();
    });
    document.getElementById('padd').className = 'btn sm primary';
    fields();
})();
