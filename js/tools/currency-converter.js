(function () {
    const REF = { CNY: 1, USD: 0.1385, EUR: 0.1282, JPY: 21.6, HKD: 1.078, GBP: 0.1088, KRW: 195.5,
                  AUD: 0.212, CAD: 0.1905, SGD: 0.185, CHF: 0.1195, THB: 4.82, MYR: 0.613, TWD: 4.45,
                  INR: 11.7, RUB: 11.4, NZD: 0.232, BRL: 0.75, VND: 3500 };
    const NAMES = { CNY:'人民币', USD:'美元', EUR:'欧元', JPY:'日元', HKD:'港币', GBP:'英镑', KRW:'韩元',
                    AUD:'澳元', CAD:'加元', SGD:'新元', CHF:'瑞郎', THB:'泰铢', MYR:'马币', TWD:'新台币',
                    INR:'印度卢比', RUB:'俄罗斯卢布', NZD:'新西兰元', BRL:'巴西雷亚尔', VND:'越南盾' };
    let rates = Object.assign({}, REF), source = '内置参考汇率（约 2025 年水平，仅供估算）', custom = null;
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-coins"></i> 汇率换算</div>
            <div class="inline-form">
                <div class="form-row"><label>金额</label><input class="inp" id="camount" type="number" step="any" value="100"></div>
                <div class="form-row"><label>从</label><select class="sel" id="cfrom"></select></div>
                <div class="form-row"><label>到</label><select class="sel" id="cto"></select></div>
            </div>
            <div class="btn-row"><button class="btn" id="cswap"><i class="fa-solid fa-right-left"></i> 交换货币</button>
                <button class="btn" id="cfetch"><i class="fa-solid fa-rotate"></i> 尝试获取在线汇率</button></div>
            <div class="notice" id="csource" style="margin-top:12px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-equals"></i> 换算结果</div>
            <div class="result-box big" id="cres">--</div>
            <div class="form-row" style="margin-top:14px"><label>手动修正汇率：1 <span id="crlabel"></span> = ? <span id="crlabel2"></span></label>
                <input class="inp" id="crate" type="number" step="any"></div>
            <div class="btn-row"><button class="btn" id="capply"><i class="fa-solid fa-check"></i> 应用自定义汇率</button>
                <button class="btn" id="creset"><i class="fa-solid fa-rotate-left"></i> 恢复默认</button></div>
            <div class="panel-hint">离线时自动使用内置参考汇率；可手动修正为银行实时牌价后计算，结果仅供估算，不构成交易依据。</div>
        </div>`);
    const keys = Object.keys(REF);
    const opts = keys.map(k => `<option value="${k}">${k} · ${NAMES[k]}</option>`).join('');
    TB.html('cfrom', opts); TB.html('cto', opts);
    document.getElementById('cfrom').value = 'CNY'; document.getElementById('cto').value = 'USD';
    function rate(a, b) { return custom !== null && a === TB.val('cfrom') && b === TB.val('cto') ? custom : rates[b] / rates[a]; }
    function calc() {
        const a = TB.val('cfrom'), b = TB.val('cto'), v = TB.num('camount');
        const r = rate(a, b);
        TB.html('cres', TB.fmt(v * r, 4) + ' ' + b);
        TB.html('crlabel', a); TB.html('crlabel2', b);
        if (document.activeElement !== document.getElementById('crate')) TB.setVal('crate', Number(r.toPrecision(8)));
        TB.html('csource', `汇率来源：${TB.esc(source)} ｜ 1 ${a} = ${TB.fmt(r, 6)} ${b}`);
    }
    async function fetchRates() {
        TB.toast('正在尝试获取在线汇率...');
        try {
            const res = await fetch('https://api.frankfurter.app/latest?from=CNY', { cache: 'no-store' });
            const d = await res.json();
            if (d && d.rates) {
                Object.keys(d.rates).forEach(k => { if (REF[k]) rates[k] = d.rates[k]; });
                rates.CNY = 1; custom = null;
                source = '在线汇率 frankfurter.app（基准日 ' + d.date + '，欧洲央行数据，不含全部币种）';
                calc(); TB.toast('已更新在线汇率');
                return;
            }
        } catch (e) {}
        try {
            const res = await fetch('https://open.er-api.com/v6/latest/CNY');
            const d = await res.json();
            if (d && d.rates) {
                Object.keys(REF).forEach(k => { if (d.rates[k]) rates[k] = d.rates[k]; });
                rates.CNY = 1; custom = null; source = '在线汇率 open.er-api.com';
                calc(); TB.toast('已更新在线汇率'); return;
            }
        } catch (e) {}
        TB.toast('网络不可用，继续使用参考汇率');
    }
    ['camount', 'cfrom', 'cto'].forEach(id => document.getElementById(id).addEventListener('input', () => { custom = null; calc(); }));
    document.getElementById('cswap').addEventListener('click', () => {
        const f = document.getElementById('cfrom'), t = document.getElementById('cto');
        const i = f.value; f.value = t.value; t.value = i; custom = null; calc();
    });
    document.getElementById('cfetch').addEventListener('click', fetchRates);
    document.getElementById('capply').addEventListener('click', () => {
        const r = TB.num('crate'); if (r <= 0) { TB.toast('汇率必须大于 0'); return; }
        custom = r; TB.toast('已应用自定义汇率'); calc();
    });
    document.getElementById('creset').addEventListener('click', () => { rates = Object.assign({}, REF); custom = null; source = '内置参考汇率（约 2025 年水平，仅供估算）'; calc(); });
    calc();
})();
