/* ========== 世界钟 · 两国时间对比 ========== */
(function () {
    const CITIES = [
        ['北京','Asia/Shanghai','🇨🇳','中国'],['上海','Asia/Shanghai','🇨🇳','中国'],['香港','Asia/Hong_Kong','🇭🇰','中国'],
        ['台北','Asia/Taipei','🇹🇼','中国'],['东京','Asia/Tokyo','🇯🇵','日本'],['首尔','Asia/Seoul','🇰🇷','韩国'],
        ['新加坡','Asia/Singapore','🇸🇬','新加坡'],['曼谷','Asia/Bangkok','🇹🇭','泰国'],['新德里','Asia/Kolkata','🇮🇳','印度'],
        ['迪拜','Asia/Dubai','🇦🇪','阿联酋'],['莫斯科','Europe/Moscow','🇷🇺','俄罗斯'],['伊斯坦布尔','Europe/Istanbul','🇹🇷','土耳其'],
        ['伦敦','Europe/London','🇬🇧','英国'],['巴黎','Europe/Paris','🇫🇷','法国'],['柏林','Europe/Berlin','🇩🇪','德国'],
        ['罗马','Europe/Rome','🇮🇹','意大利'],['马德里','Europe/Madrid','🇪🇸','西班牙'],['纽约','America/New_York','🇺🇸','美国'],
        ['洛杉矶','America/Los_Angeles','🇺🇸','美国'],['芝加哥','America/Chicago','🇺🇸','美国'],['多伦多','America/Toronto','🇨🇦','加拿大'],
        ['温哥华','America/Vancouver','🇨🇦','加拿大'],['墨西哥城','America/Mexico_City','🇲🇽','墨西哥'],['圣保罗','America/Sao_Paulo','🇧🇷','巴西'],
        ['悉尼','Australia/Sydney','🇦🇺','澳大利亚'],['墨尔本','Australia/Melbourne','🇦🇺','澳大利亚'],['奥克兰','Pacific/Auckland','🇳🇿','新西兰'],
        ['开罗','Africa/Cairo','🇪🇬','埃及'],['约翰内斯堡','Africa/Johannesburg','🇿🇦','南非'],['UTC','UTC','🌐','协调世界时']
    ];
    const find = k => CITIES.find(c => c[0] === k) || CITIES[0];
    const opt = () => CITIES.map(c => '<option value="' + c[0] + '">' + c[2] + ' ' + c[0] + ' · ' + c[3] + '</option>').join('');
    let mine = TB.load('toolbox-worldclocks', ['北京','东京','伦敦','纽约']);
    const root = document.getElementById('page-root');
    root.innerHTML = `
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clock"></i> 此刻 · 本机时间</div>
            <div class="clock-display" id="wc_local" style="font-size:clamp(32px,7vw,56px)">--:--:--</div>
            <div class="result-box center" id="wc_localdate" style="margin-top:8px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-code-compare"></i> 两国 / 两城市时间对比</div>
            <div class="inline-form">
                <div class="form-row"><label>城市 A</label><select class="sel" id="wc_a">${opt()}</select></div>
                <div class="form-row"><label>城市 B</label><select class="sel" id="wc_b">${opt()}</select></div>
            </div>
            <div class="two-col" style="margin-top:14px">
                <div class="stat" style="text-align:center"><div class="v" id="wc_ta" style="font-size:26px">--</div><div class="k" id="wc_na">--</div><div class="panel-hint" id="wc_da"></div></div>
                <div class="stat" style="text-align:center"><div class="v" id="wc_tb" style="font-size:26px">--</div><div class="k" id="wc_nb">--</div><div class="panel-hint" id="wc_db"></div></div>
            </div>
            <div class="result-box center" id="wc_gap" style="margin-top:14px;font-size:16px"></div>
            <div class="panel-title" style="margin-top:18px"><i class="fa-solid fa-arrows-left-right"></i> 24 小时对照（蓝色 = 当地 9:00–18:00 工作时段）</div>
            <div id="wc_bars" style="margin-top:8px"></div>
            <div class="notice" id="wc_overlap"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-earth-asia"></i> 我的世界钟 <button class="btn sm" id="wc_add"><i class="fa-solid fa-plus"></i> 添加城市</button></div>
            <div class="inline-form" style="margin-bottom:12px"><div class="form-row"><label>选择要添加的城市</label><select class="sel" id="wc_pick">${opt()}</select></div></div>
            <div class="stat-grid" id="wc_list"></div>
            <div class="panel-hint">时间基于浏览器 IANA 时区数据库，自动处理夏令时；数据保存在本机。</div>
        </div>`;
    document.getElementById('wc_a').value = '北京'; document.getElementById('wc_b').value = '纽约';
    function parts(tz, d) {
        const f = new Intl.DateTimeFormat('en-US', { timeZone:tz, hour12:false, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', weekday:'short' });
        const o = Object.fromEntries(f.formatToParts(d).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
        return { h:o.hour === '24' ? '00' : o.hour, m:o.minute, s:o.second, date:o.year + '-' + o.month + '-' + o.day, week:o.weekday, hour:+o.hour };
    }
    function offsetHours(tz, d) {
        const s = new Intl.DateTimeFormat('en-US', { timeZone:tz, timeZoneName:'shortOffset' }).formatToParts(d).find(x => x.type === 'timeZoneName');
        const m = (s ? s.value : 'GMT').match(/GMT([+-])(\d+)(?::(\d+))?/);
        return m ? (m[1] === '-' ? -1 : 1) * (+m[2] + (+(m[3] || 0)) / 60) : 0;
    }
    function tick() {
        const d = new Date();
        TB.html('wc_local', TB.datetimeStr(d).slice(11));
        TB.html('wc_localdate', TB.dateStr(d) + ' 星期' + '日一二三四五六'[d.getDay()] + ' · ' + Intl.DateTimeFormat().resolvedOptions().timeZone);
        const A = find(TB.val('wc_a')), B = find(TB.val('wc_b'));
        const a = parts(A[1], d), b = parts(B[1], d);
        TB.html('wc_ta', a.h + ':' + a.m + ':' + a.s); TB.html('wc_tb', b.h + ':' + b.m + ':' + b.s);
        TB.html('wc_na', A[2] + ' ' + A[0] + ' · ' + A[3]); TB.html('wc_nb', B[2] + ' ' + B[0] + ' · ' + B[3]);
        TB.html('wc_da', a.date + ' ' + a.week + ' · UTC' + (offsetHours(A[1], d) >= 0 ? '+' : '') + offsetHours(A[1], d));
        TB.html('wc_db', b.date + ' ' + b.week + ' · UTC' + (offsetHours(B[1], d) >= 0 ? '+' : '') + offsetHours(B[1], d));
        const gap = offsetHours(B[1], d) - offsetHours(A[1], d);
        TB.html('wc_gap', '<b>' + A[0] + '</b> 与 <b>' + B[0] + '</b> 时差 <b style="color:var(--accent)">' + (gap >= 0 ? '+' : '') + gap + ' 小时</b>（' + (gap >= 0 ? B[0] + ' 更早进入新的一天' : A[0] + ' 更早进入新的一天') + '）');
        const bar = (tz, name) => {
            let cells = '';
            for (let i = 0; i < 24; i++) {
                const localHour = (i + offsetHours(tz, d) - offsetHours('UTC', d) + 24) % 24;
                const work = localHour >= 9 && localHour < 18;
                cells += '<div title="' + i + ':00 UTC → 当地 ' + localHour + ':00" style="flex:1;height:22px;border-right:1px solid var(--surface);background:' + (work ? '#4a9ead' : 'var(--bg-secondary)') + ';font-size:9px;color:' + (work ? '#fff' : 'var(--text-tertiary)') + ';text-align:center;line-height:22px">' + (i % 3 === 0 ? localHour : '') + '</div>';
            }
            return '<div style="font-size:12px;color:var(--text-secondary);margin:6px 0 2px">' + name + '</div><div style="display:flex;border-radius:6px;overflow:hidden;border:1px solid var(--border)">' + cells + '</div>';
        };
        TB.html('wc_bars', bar(A[1], A[2] + ' ' + A[0]) + bar(B[1], B[2] + ' ' + B[0]));
        // 重叠工作时段（以 UTC 小时遍历）
        let ov = [];
        for (let i = 0; i < 24; i++) {
            const ha = (i + offsetHours(A[1], d) + 24) % 24, hb = (i + offsetHours(B[1], d) + 24) % 24;
            if (ha >= 9 && ha < 18 && hb >= 9 && hb < 18) ov.push(i);
        }
        TB.html('wc_overlap', ov.length ? '两地共同工作时段（UTC）：' + TB.pad(ov[0]) + ':00–' + TB.pad(ov[ov.length - 1] + 1) + ':00，共 ' + ov.length + ' 小时；换算成 ' + A[0] + ' 时间约 ' + TB.pad((ov[0] + offsetHours(A[1], d) + 24) % 24) + ':00–' + TB.pad((ov[ov.length - 1] + 1 + offsetHours(A[1], d) + 24) % 24) + ':00。' : '两地工作时间没有重叠，约会议建议错开到一方非工作时段。');
        TB.html('wc_list', mine.map(k => {
            const c = find(k), p = parts(c[1], d);
            return '<div class="stat" style="position:relative"><div class="v" style="font-size:20px">' + p.h + ':' + p.m + '</div><div class="k">' + c[2] + ' ' + c[0] + '</div>' +
                '<div class="panel-hint" style="font-size:10px">' + p.date.slice(5) + ' UTC' + (offsetHours(c[1], d) >= 0 ? '+' : '') + offsetHours(c[1], d) + '</div>' +
                '<button class="btn sm" data-del="' + TB.esc(k) + '" style="position:absolute;top:4px;right:4px;padding:2px 6px;font-size:10px">×</button></div>';
        }).join('') || '<div class="panel-hint">还没有添加城市</div>');
        TB.$$('[data-del]').forEach(b => b.addEventListener('click', () => { mine = mine.filter(x => x !== b.dataset.del); TB.save('toolbox-worldclocks', mine); tick(); }));
    }
    ['wc_a', 'wc_b'].forEach(id => document.getElementById(id).addEventListener('change', tick));
    document.getElementById('wc_add').addEventListener('click', () => {
        const k = TB.val('wc_pick');
        if (!mine.includes(k)) { mine.push(k); TB.save('toolbox-worldclocks', mine); TB.toast('已添加 ' + k); tick(); }
        else TB.toast('该城市已在列表中');
    });
    tick(); setInterval(tick, 1000);
})();
