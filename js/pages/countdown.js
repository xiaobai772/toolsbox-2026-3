/* ========== 跨年倒计时（完整页） ==========
 * 复用 community.js 的 TBNYE：本机时区、整秒对齐、自动跨年
 */
(function () {
    const N = window.TBNYE;
    const root = document.getElementById('page-root');
    if (!N || !root) return;

    root.innerHTML = `
        <div class="nye-hero" id="nyeHero">
            <div class="nye-confetti" id="nyeConf"></div>
            <div class="kicker" id="nyeKicker"></div>
            <h2 id="nyeTitle"></h2>
            <div class="target" id="nyeTarget"></div>
            <div class="nye-big" id="nyeBig"></div>
            <div class="live" id="nyeLive"></div>
            <div class="nye-progress">
                <div class="track"><div id="nyeFill" style="width:0%"></div></div>
                <div class="lbl"><span id="nyePL"></span><span id="nyePR"></span></div>
            </div>
        </div>
        <div class="nye-facts" id="nyeFacts"></div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-circle-info"></i> <span id="nyeAbout"></span></div>
            <div class="panel-hint" id="nyeHint"></div>
        </div>`;

    const $ = id => document.getElementById(id);
    let lastHappy = null;

    function render(now) {
        const q = N.parts(now), t = N.target(now), happy = N.justCrossed(now);
        $('nyeHero').classList.toggle('happy', happy);
        if (happy !== lastHappy) { N.confetti(happy ? $('nyeConf') : null); if (!happy) $('nyeConf').innerHTML = ''; lastHappy = happy; }
        $('nyeKicker').textContent = N.L('距离 ' + t.getFullYear() + ' 年还有', 'COUNTDOWN TO ' + t.getFullYear());
        $('nyeTitle').textContent = happy ? N.L('🎉 ' + now.getFullYear() + ' 新年快乐！', '🎉 Happy New Year ' + now.getFullYear() + '!')
                                         : N.L('跨年倒计时', 'New Year Countdown');
        $('nyeTarget').textContent = N.L('目标时刻：' + N.dateStr(t) + '（' + N.tz() + ' · ' + N.offset() + '）',
                                        'Target: ' + N.dateStr(t) + ' (' + N.tz() + ' · ' + N.offset() + ')');
        const units = [
            [N.pad(q.days, q.days > 99 ? 3 : 2), N.L('天', 'DAYS')],
            [N.pad(q.hours), N.L('时', 'HOURS')],
            [N.pad(q.mins), N.L('分', 'MINUTES')],
            [N.pad(q.secs), N.L('秒', 'SECONDS')]
        ];
        $('nyeBig').innerHTML = units.map(u => '<div class="nye-unit"><b>' + u[0] + '</b><span>' + u[1] + '</span></div>').join('');
        $('nyeLive').textContent = N.L('本机现在 ' + N.dateStr(now) + ' · 剩余 ' + q.sec.toLocaleString() + ' 秒',
                                      'Local time ' + N.dateStr(now) + ' · ' + q.sec.toLocaleString() + ' seconds left');
        const pg = N.yearProgress(now);
        $('nyeFill').style.width = pg.toFixed(3) + '%';
        $('nyePL').textContent = now.getFullYear() + ' ' + N.L('年已过', 'elapsed');
        $('nyePR').textContent = pg.toFixed(3) + '%';
        $('nyeFacts').innerHTML = [
            [N.L('本机时间', 'Local time'), N.dateStr(now), N.L('跟随设备时钟，精确到秒，刷新即校准', 'Follows your device clock, re-synced on refresh')],
            [N.L('目标时刻', 'Target time'), N.dateStr(t), N.L('每年 1 月 1 日 00:00:00，本机时区', 'Jan 1, 00:00:00 in your local timezone')],
            [N.L('时区 / 偏移', 'Timezone / offset'), N.tz() + ' · ' + N.offset(), N.L('由浏览器 IANA 时区库解析，自动处理夏令时', 'From the browser IANA timezone database, DST-aware')],
            [N.L('剩余总秒数', 'Total seconds left'), q.sec.toLocaleString(), N.L('跨年瞬间自动切换为下一年的倒计时', 'Rolls over to next year automatically at midnight')]
        ].map(x => '<div class="nye-fact"><label>' + x[0] + '</label><b>' + x[1] + '</b><small>' + x[2] + '</small></div>').join('');
        $('nyeAbout').textContent = N.L('时间是怎么算的', 'How the time is computed');
        $('nyeHint').textContent = N.L(
            '目标取「下一个 1 月 1 日 00:00:00」的本机本地时间，不写死年份；每秒按 Date.now() 重算并对齐整秒边界，不会有定时器累积误差。跨年那一刻显示庆祝动画，随后自动切到 ' + (t.getFullYear() + 1) + ' 年的倒计时。修改设备时间后刷新页面即可重新校准。',
            'The target is the next Jan 1 at 00:00:00 in your local timezone — no hard-coded year. Every tick recomputes from Date.now() aligned to the second boundary, so there is no timer drift. At midnight a celebration plays, then it rolls over to ' + (t.getFullYear() + 1) + '. Change your device clock and refresh to re-sync.'
        );
    }
    N.tick(render);
})();
