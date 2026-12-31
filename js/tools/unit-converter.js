(function () {
    const DATA = {
        length: { label: '长度', units: { '米 (m)': 1, '千米 (km)': 1000, '厘米 (cm)': .01, '毫米 (mm)': .001, '微米 (μm)': 1e-6, '英寸 (in)': .0254, '英尺 (ft)': .3048, '码 (yd)': .9144, '英里 (mi)': 1609.344, '海里 (nmi)': 1852, '市里': 500, '市尺': 1 / 3 } },
        weight: { label: '重量', units: { '千克 (kg)': 1, '克 (g)': .001, '毫克 (mg)': 1e-6, '吨 (t)': 1000, '磅 (lb)': .45359237, '盎司 (oz)': .0283495231, '市斤': .5, '市两': .05, '克拉 (ct)': .0002 } },
        area:   { label: '面积', units: { '平方米 (m²)': 1, '平方千米 (km²)': 1e6, '平方厘米 (cm²)': 1e-4, '公顷 (ha)': 1e4, '亩': 666.6667, '平方英尺 (ft²)': .09290304, '英亩 (acre)': 4046.8564 } },
        volume: { label: '体积', units: { '升 (L)': 1, '毫升 (mL)': .001, '立方米 (m³)': 1000, '立方厘米 (cc)': .001, '美制加仑 (gal)': 3.7854118, '英制加仑 (gal)': 4.54609, '美制杯 (cup)': .2365882, '立方英尺 (ft³)': 28.31685 } },
        speed:  { label: '速度', units: { '米/秒 (m/s)': 1, '千米/时 (km/h)': 1 / 3.6, '英里/时 (mph)': .44704, '节 (kn)': .5144444, '马赫 (Ma)': 340.3 } },
        time:   { label: '时间', units: { '秒 (s)': 1, '毫秒 (ms)': .001, '分钟 (min)': 60, '小时 (h)': 3600, '天 (d)': 86400, '周 (w)': 604800, '月 (30d)': 2592000, '年 (365d)': 31536000 } },
        data:   { label: '数据存储', units: { '字节 (B)': 1, 'KB (1000)': 1e3, 'MB (1000)': 1e6, 'GB (1000)': 1e9, 'TB (1000)': 1e12, 'KiB (1024)': 1024, 'MiB (1024)': 1048576, 'GiB (1024)': 1073741824, 'bit': .125 } },
        pressure:{ label: '压强', units: { '帕 (Pa)': 1, '千帕 (kPa)': 1000, '兆帕 (MPa)': 1e6, '巴 (bar)': 1e5, '标准大气压 (atm)': 101325, 'mmHg': 133.322, 'psi': 6894.757 } }
    };
    const TEMP = { '摄氏度 (°C)': 'c', '华氏度 (°F)': 'f', '开尔文 (K)': 'k' };
    TB.mount(`
        <div class="panel">
            <div class="seg" id="ucats"></div>
            <div class="inline-form" style="margin-top:16px">
                <div class="form-row"><label>数值</label><input class="inp" id="uval" type="number" step="any" value="1"></div>
                <div class="form-row"><label>从</label><select class="sel" id="ufrom"></select></div>
                <div class="form-row"><label>到</label><select class="sel" id="uto"></select></div>
            </div>
            <div class="btn-row"><button class="btn" id="uswap"><i class="fa-solid fa-right-left"></i> 交换单位</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-equals"></i> 换算结果</div>
            <div class="result-box big" id="ures">--</div>
            <div class="panel-hint" id="uhint"></div>
        </div>`);
    let cat = 'length';
    const keys = Object.keys(DATA).concat(['temperature']);
    TB.html('ucats', keys.map(k => `<button data-k="${k}" class="${k === cat ? 'active' : ''}">${k === 'temperature' ? '温度' : DATA[k].label}</button>`).join(''));
    function units() { return cat === 'temperature' ? Object.keys(TEMP) : Object.keys(DATA[cat].units); }
    function fillUnits() {
        const u = units(), opts = u.map((x, i) => `<option value="${x}">${x}</option>`).join('');
        TB.html('ufrom', opts); TB.html('uto', opts);
        document.getElementById('uto').selectedIndex = Math.min(1, u.length - 1);
    }
    function toC(v, t) { return t === 'c' ? v : t === 'f' ? (v - 32) * 5 / 9 : v - 273.15; }
    function fromC(v, t) { return t === 'c' ? v : t === 'f' ? v * 9 / 5 + 32 : v + 273.15; }
    function calc() {
        const v = TB.num('uval'), a = TB.val('ufrom'), b = TB.val('uto');
        let r;
        if (cat === 'temperature') r = fromC(toC(v, TEMP[a]), TEMP[b]);
        else r = v * DATA[cat].units[a] / DATA[cat].units[b];
        TB.html('ures', TB.fmt(r, 6));
        TB.html('uhint', `${TB.fmt(v, 6)} ${a} = ${TB.fmt(r, 6)} ${b}`);
    }
    document.getElementById('ucats').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        cat = b.dataset.k;
        TB.$$('#ucats button').forEach(x => x.classList.toggle('active', x === b));
        fillUnits(); calc();
    });
    document.getElementById('uswap').addEventListener('click', () => {
        const f = document.getElementById('ufrom'), t = document.getElementById('uto');
        const i = f.selectedIndex; f.selectedIndex = t.selectedIndex; t.selectedIndex = i; calc();
    });
    ['uval', 'ufrom', 'uto'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    fillUnits(); calc();
})();
