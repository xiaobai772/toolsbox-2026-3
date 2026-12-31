(function () {
    const now = Date.now();
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clock"></i> 当前时间戳（实时）</div>
            <div class="stat-grid">
                <div class="stat"><div class="v" id="tsec" style="font-size:18px">--</div><div class="k">秒级 (10 位)</div></div>
                <div class="stat"><div class="v" id="tms" style="font-size:18px">--</div><div class="k">毫秒级 (13 位)</div></div>
            </div>
            <div class="result-box center" id="tnow" style="margin-top:12px"></div>
            <div class="btn-row"><button class="btn" id="tcopy"><i class="fa-solid fa-copy"></i> 复制毫秒时间戳</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-arrow-right"></i> 时间戳 → 日期</div>
            <div class="inline-form">
                <div class="form-row"><label>时间戳（秒或毫秒自动识别）</label><input class="inp code" id="tin" value="${now}"></div>
                <div class="form-row" style="max-width:160px"><label>显示时区</label><select class="sel" id="ttz"><option value="local">本地时间</option><option value="utc">UTC</option></select></div>
            </div>
            <div class="result-box" id="tout" style="margin-top:12px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-arrow-left"></i> 日期 → 时间戳</div>
            <div class="inline-form">
                <div class="form-row"><label>日期时间</label><input class="inp" id="tdate" type="datetime-local" value="${TB.dateStr(new Date())}T${TB.pad(new Date().getHours())}:${TB.pad(new Date().getMinutes())}"></div>
            </div>
            <div class="result-box" id="tdout" style="margin-top:12px"></div>
            <div class="btn-row"><button class="btn" id="tdcopy"><i class="fa-solid fa-copy"></i> 复制秒级时间戳</button></div>
        </div>`);
    let current = Date.now();
    function tickClock() {
        current = Date.now();
        TB.text('tsec', Math.floor(current / 1000)); TB.text('tms', current);
        TB.text('tnow', '本地：' + TB.datetimeStr(new Date(current)) + ' ｜ UTC：' + new Date(current).toUTCString());
    }
    function toDate() {
        let v = TB.val('tin').trim();
        if (!/^-?\d+$/.test(v)) { TB.html('tout', '<span class="err">请输入纯数字时间戳</span>'); return; }
        let n = Number(v); if (Math.abs(n) < 1e11) n *= 1000;
        const d = new Date(n);
        if (isNaN(d)) { TB.html('tout', '<span class="err">时间戳超出有效范围</span>'); return; }
        TB.html('tout', `<b>${TB.val('ttz') === 'utc' ? d.toUTCString() : TB.datetimeStr(d)}</b><br><span style="color:var(--text-tertiary);font-size:12px">星期${'日一二三四五六'[d.getDay()]} · ISO ${d.toISOString()} · 秒级 ${Math.floor(n / 1000)}</span>`);
    }
    function toTs() {
        const d = new Date(TB.val('tdate'));
        if (isNaN(d)) { TB.html('tdout', '<span class="err">日期格式无效</span>'); return; }
        TB.html('tdout', `秒级：<b>${Math.floor(d.getTime() / 1000)}</b><br>毫秒级：<b>${d.getTime()}</b><br><span style="font-size:12px;color:var(--text-tertiary)">UTC：${d.toISOString()}</span>`);
    }
    document.getElementById('tin').addEventListener('input', toDate);
    document.getElementById('ttz').addEventListener('change', toDate);
    document.getElementById('tdate').addEventListener('input', toTs);
    document.getElementById('tcopy').addEventListener('click', () => TB.copy(String(current)));
    document.getElementById('tdcopy').addEventListener('click', () => TB.copy(String(Math.floor(new Date(TB.val('tdate')).getTime() / 1000))));
    setInterval(tickClock, 1000);
    tickClock(); toDate(); toTs();
})();
