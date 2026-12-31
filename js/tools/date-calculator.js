(function () {
    const today = TB.dateStr(new Date());
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-calendar-days"></i> 日期间隔</div>
            <div class="inline-form">
                <div class="form-row"><label>开始日期</label><input class="inp" id="d1" type="date" value="${today}"></div>
                <div class="form-row"><label>结束日期</label><input class="inp" id="d2" type="date" value="${today}"></div>
            </div>
            <div class="stat-grid" style="margin-top:16px">
                <div class="stat"><div class="v" id="ddays">0</div><div class="k">相差天数</div></div>
                <div class="stat"><div class="v" id="dweeks">0</div><div class="k">约合周数</div></div>
                <div class="stat"><div class="v" id="dmonths">0</div><div class="k">约合月数</div></div>
                <div class="stat"><div class="v" id="dinc">1</div><div class="k">含首尾天数</div></div>
            </div>
            <div class="result-box" id="dspan" style="margin-top:14px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-arrows-spin"></i> 日期推算</div>
            <div class="inline-form">
                <div class="form-row"><label>基准日期</label><input class="inp" id="d3" type="date" value="${today}"></div>
                <div class="form-row"><label>天数（负数为往前）</label><input class="inp" id="dn" type="number" value="100"></div>
            </div>
            <div class="result-box big" id="dresult" style="margin-top:14px">--</div>
            <div class="panel-hint" id="dweek"></div>
        </div>`);
    const W = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
    function parse(id) { const v = TB.val(id); return v ? new Date(v + 'T00:00:00') : null; }
    function calc() {
        const a = parse('d1'), b = parse('d2');
        if (a && b) {
            const days = Math.round((b - a) / 86400000);
            TB.text('ddays', Math.abs(days));
            TB.text('dweeks', TB.fmt(Math.abs(days) / 7, 1));
            TB.text('dmonths', TB.fmt(Math.abs(days) / 30.4375, 1));
            TB.text('dinc', Math.abs(days) + 1);
            TB.html('dspan', `${TB.dateStr(a)} ${W[a.getDay()]} → ${TB.dateStr(b)} ${W[b.getDay()]}，${days >= 0 ? '之后' : '之前'} <b>${Math.abs(days)}</b> 天`);
        }
        const c = parse('d3');
        if (c) {
            const r = new Date(c.getTime() + TB.num('dn') * 86400000);
            TB.html('dresult', TB.dateStr(r));
            TB.html('dweek', `${W[r.getDay()]} · 该日期为 ${r.getFullYear()} 年第 ${Math.ceil((r - new Date(r.getFullYear(), 0, 1)) / 86400000) + 1} 天`);
        }
    }
    ['d1', 'd2', 'd3', 'dn'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
})();
