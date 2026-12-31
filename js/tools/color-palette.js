(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-palette"></i> 选一个基础色</div>
            <div class="inline-form">
                <div class="form-row" style="max-width:180px"><label>取色器</label><input class="inp" id="pcolor" type="color" value="#e07a5f" style="height:42px;padding:4px"></div>
                <div class="form-row"><label>HEX 值</label><input class="inp code" id="phex" value="#e07a5f"></div>
            </div>
            <div class="btn-row"><button class="btn" id="peye" style="display:none"><i class="fa-solid fa-eye-dropper"></i> 屏幕取色</button></div>
            <div class="stat-grid" style="margin-top:14px">
                <div class="stat"><div class="v" id="prgb" style="font-size:15px">--</div><div class="k">RGB</div></div>
                <div class="stat"><div class="v" id="phsl" style="font-size:15px">--</div><div class="k">HSL</div></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-swatchbook"></i> 配色方案（点击色块复制）</div>
            <div id="pschemes"></div>
        </div>`);
    function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2; const d = mx - mn;
        if (d) { s = d / (1 - Math.abs(2 * l - 1)); switch (mx) { case r: h = ((g - b) / d) % 6; break; case g: h = (b - r) / d + 2; break; default: h = (r - g) / d + 4; } h *= 60; if (h < 0) h += 360; }
        return [h, s, l]; }
    function hsl2hex(h, s, l) {
        h = ((h % 360) + 360) % 360; s = TB.clamp(s, 0, 1); l = TB.clamp(l, 0, 1);
        const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
        let r, g, b;
        if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
        return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
    }
    function render() {
        let h = TB.val('phex').trim();
        if (!/^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(h)) { TB.val('phex') && TB.toast('HEX 格式不正确'); return; }
        if (!h.startsWith('#')) h = '#' + h;
        document.getElementById('pcolor').value = h.length === 4 ? '#' + h.slice(1).split('').map(c => c + c).join('') : h;
        const [r, g, b] = hex2rgb(h), [hu, s, l] = rgb2hsl(r, g, b);
        TB.text('prgb', `${r}, ${g}, ${b}`);
        TB.text('phsl', `${Math.round(hu)}°, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`);
        const schemes = [
            ['单色明暗', [30, 45, 60, 75, 90].map(v => hsl2hex(hu, s, v / 100))],
            ['互补色', [hsl2hex(hu, s, l), hsl2hex(hu + 180, s, l), hsl2hex(hu, s * .6, .8), hsl2hex(hu + 180, s * .6, .2), hsl2hex(hu, s, .95)]],
            ['类似色', [-40, -20, 0, 20, 40].map(d => hsl2hex(hu + d, s, l))],
            ['三角色', [0, 120, 240].map(d => hsl2hex(hu + d, s, l)).concat([hsl2hex(hu, s, .9), hsl2hex(hu, s, .2)])],
            ['分裂互补', [0, 150, 210].map(d => hsl2hex(hu + d, s, l)).concat([hsl2hex(hu, s, .85), hsl2hex(hu, s, .25)])]
        ];
        TB.html('pschemes', schemes.map(([name, colors]) =>
            `<div class="panel-title" style="margin-top:12px">${name}</div><div class="swatch-row">` +
            colors.map(c => `<div class="sw"><div style="background:${c}" data-c="${c}"></div>${c}</div>`).join('') + '</div>').join(''));
        TB.$$('[data-c]').forEach(el => el.addEventListener('click', () => TB.copy(el.dataset.c)));
    }
    document.getElementById('pcolor').addEventListener('input', e => { TB.setVal('phex', e.target.value.toUpperCase()); render(); });
    document.getElementById('phex').addEventListener('input', render);
    if (window.EyeDropper) {
        const b = document.getElementById('peye'); b.style.display = 'inline-flex';
        b.addEventListener('click', async () => { try { const r = await new EyeDropper().open(); TB.setVal('phex', r.sRGBHex.toUpperCase()); render(); } catch (e) {} });
    }
    render();
})();
