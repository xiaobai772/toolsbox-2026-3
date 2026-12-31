(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-chart-line"></i> 投资参数</div>
            <div class="inline-form">
                <div class="form-row"><label>初始本金（元）</label><input class="inp" id="cp" type="number" step="any" value="10000"></div>
                <div class="form-row"><label>年利率（%）</label><input class="inp" id="cr" type="number" step="any" value="5"></div>
                <div class="form-row"><label>投资年限</label><input class="inp" id="cy" type="number" min="1" max="100" value="10"></div>
                <div class="form-row"><label>每年复利次数</label><select class="sel" id="cn"><option value="1">1 次 / 年</option><option value="2">2 次</option><option value="4">4 次（季度）</option><option value="12" selected>12 次（月）</option><option value="365">365 次（日）</option></select></div>
                <div class="form-row"><label>每月定投（元）</label><input class="inp" id="cm" type="number" step="any" value="0"></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-sack-dollar"></i> 计算结果</div>
            <div class="stat-grid" id="cstats"></div>
            <div class="panel-title" style="margin-top:18px"><i class="fa-solid fa-table"></i> 逐年明细</div>
            <div class="scroll-y"><table class="tb-table"><thead><tr><th>年</th><th>累计投入</th><th>期末金额</th><th>累计收益</th></tr></thead><tbody id="ctable"></tbody></table></div>
            <div class="panel-hint">按期末定投、复利计息估算，未考虑税费与波动，仅供学习参考。</div>
        </div>`);
    function calc() {
        const P = TB.num('cp'), ar = TB.num('cr') / 100, Y = TB.clamp(Math.floor(TB.num('cy', 10)), 1, 100);
        const n = TB.num('cn', 12), m = TB.num('cm');
        const rate = ar / n, periods = Y * n, add = m * 12 / n, rows = [];
        let bal = P, invested = P;
        for (let i = 1; i <= periods; i++) {
            bal = bal * (1 + rate) + add;
            invested += add;
            if (i % n === 0) rows.push([i / n, invested, bal, bal - invested]);
        }
        TB.html('cstats', [
            ['期末总金额', TB.fmt(bal, 2) + ' 元'], ['累计投入', TB.fmt(invested, 2) + ' 元'],
            ['累计收益', TB.fmt(bal - invested, 2) + ' 元'], ['总收益率', TB.fmt(invested ? (bal - invested) / invested * 100 : 0, 2) + '%']
        ].map(([k, v]) => `<div class="stat"><div class="v" style="font-size:17px">${v}</div><div class="k">${k}</div></div>`).join(''));
        TB.html('ctable', rows.map(r => `<tr><td>${r[0]}</td><td>${TB.fmt(r[1], 2)}</td><td>${TB.fmt(r[2], 2)}</td><td style="color:${r[3] >= 0 ? '#2a9d6f' : '#d64545'}">${TB.fmt(r[3], 2)}</td></tr>`).join(''));
    }
    ['cp', 'cr', 'cy', 'cn', 'cm'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
})();
