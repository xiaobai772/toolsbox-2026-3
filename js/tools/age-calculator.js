(function () {
    const today = TB.dateStr(new Date());
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-cake-candles"></i> 出生信息</div>
            <div class="inline-form">
                <div class="form-row"><label>出生日期</label><input class="inp" id="abirth" type="date" value="1995-06-15" max="${today}"></div>
                <div class="form-row"><label>计算截止日期</label><input class="inp" id="aend" type="date" value="${today}"></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-hourglass-half"></i> 年龄结果</div>
            <div class="result-box big" id="amain">--</div>
            <div class="stat-grid" style="margin-top:14px" id="astats"></div>
            <div class="notice" id="anote" style="margin-top:14px"></div>
        </div>`);
    const ANIMALS = ['猴','鸡','狗','猪','鼠','牛','虎','兔','龙','蛇','马','羊'];
    function calc() {
        const b = new Date(TB.val('abirth') + 'T00:00:00'), e = new Date(TB.val('aend') + 'T00:00:00');
        if (isNaN(b) || isNaN(e)) return;
        if (e < b) { TB.html('amain', '截止日期早于出生日期'); TB.html('astats', ''); return; }
        let y = e.getFullYear() - b.getFullYear(), m = e.getMonth() - b.getMonth(), d = e.getDate() - b.getDate();
        if (d < 0) { m--; const pm = new Date(e.getFullYear(), e.getMonth(), 0); d += pm.getDate(); }
        if (m < 0) { y--; m += 12; }
        const days = Math.round((e - b) / 86400000);
        let next = new Date(e.getFullYear(), b.getMonth(), b.getDate());
        if (next <= e) next = new Date(e.getFullYear() + 1, b.getMonth(), b.getDate());
        const left = Math.round((next - e) / 86400000);
        TB.html('amain', `${y} 岁 ${m} 个月 ${d} 天`);
        TB.html('astats', [
            ['总天数', TB.fmt(days, 0)], ['约合周数', TB.fmt(days / 7, 0)], ['约合月数', TB.fmt(days / 30.4375, 1)],
            ['约合小时', TB.fmt(days * 24, 0)], ['下次生日还有', left + ' 天'], ['生肖', ANIMALS[b.getFullYear() % 12]]
        ].map(([k, v]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join(''));
        TB.html('anote', `出生：${TB.val('abirth')} ｜ 截止：${TB.val('aend')} ｜ 下次生日：${TB.dateStr(next)}（星期${'日一二三四五六'[next.getDay()]}）`);
    }
    ['abirth', 'aend'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
})();
