(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-house"></i> 贷款信息</div>
            <div class="inline-form">
                <div class="form-row"><label>贷款金额（万元）</label><input class="inp" id="lamt" type="number" step="any" value="100"></div>
                <div class="form-row"><label>年利率（%）</label><input class="inp" id="lrate" type="number" step="any" value="3.6"></div>
                <div class="form-row"><label>贷款年限</label><input class="inp" id="lyears" type="number" min="1" max="50" value="30"></div>
                <div class="form-row"><label>还款方式</label><select class="sel" id="ltype"><option value="equal">等额本息</option><option value="principal">等额本金</option></select></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-chart-simple"></i> 计算结果</div>
            <div class="stat-grid" id="lstats"></div>
            <div class="panel-title" style="margin-top:18px"><i class="fa-solid fa-table"></i> 前 12 期还款明细</div>
            <div class="scroll-y"><table class="tb-table"><thead><tr><th>期数</th><th>月供</th><th>本金</th><th>利息</th><th>剩余本金</th></tr></thead><tbody id="ltable"></tbody></table></div>
            <div class="btn-row"><button class="btn" id="lall"><i class="fa-solid fa-download"></i> 导出完整还款计划 CSV</button></div>
        </div>`);
    let table = [];
    function calc() {
        const P = TB.num('lamt') * 10000, ar = TB.num('lrate') / 100, n = TB.clamp(Math.floor(TB.num('lyears', 30)), 1, 50) * 12;
        if (P <= 0 || n <= 0) return;
        const r = ar / 12, type = TB.val('ltype');
        let total = 0, interest = 0, firstPay = 0;
        table = [];
        let bal = P;
        for (let i = 1; i <= n; i++) {
            let pay, prin, int = bal * r;
            if (type === 'equal') {
                pay = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
                prin = pay - int;
            } else {
                prin = P / n; pay = prin + int;
            }
            if (i === n) { prin = bal; pay = prin + int; }
            bal = Math.max(0, bal - prin);
            total += pay; interest += int; if (i === 1) firstPay = pay;
            table.push([i, pay, prin, int, bal]);
        }
        const lastPay = table[table.length - 1][1];
        TB.html('lstats', [
            [type === 'equal' ? '每月月供' : '首月月供', TB.fmt(firstPay, 2) + ' 元'],
            [type === 'equal' ? '末月月供' : '末月月供', TB.fmt(lastPay, 2) + ' 元'],
            ['支付利息总额', TB.fmt(interest / 10000, 2) + ' 万'],
            ['本息合计', TB.fmt(total / 10000, 2) + ' 万']
        ].map(([k, v]) => `<div class="stat"><div class="v" style="font-size:18px">${v}</div><div class="k">${k}</div></div>`).join(''));
        TB.html('ltable', table.slice(0, 12).map(row => `<tr><td>${row[0]}</td><td>${TB.fmt(row[1], 2)}</td><td>${TB.fmt(row[2], 2)}</td><td>${TB.fmt(row[3], 2)}</td><td>${TB.fmt(row[4], 2)}</td></tr>`).join(''));
    }
    ['lamt', 'lrate', 'lyears', 'ltype'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    document.getElementById('lall').addEventListener('click', () => {
        const csv = '\ufeff期数,月供,本金,利息,剩余本金\n' + table.map(r => r.map(x => typeof x === 'number' && x !== r[0] ? x.toFixed(2) : x).join(',')).join('\n');
        TB.download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), '还款计划.csv');
    });
    calc();
})();
