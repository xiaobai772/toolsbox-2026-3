(function () {
    const CTRL = ['NUL 空字符','SOH 标题开始','STX 正文开始','ETX 正文结束','EOT 传输结束','ENQ 询问','ACK 确认','BEL 响铃','BS 退格','HT 水平制表','LF 换行','VT 垂直制表','FF 换页','CR 回车','SO 移出','SI 移入','DLE 转义','DC1 设备控制1','DC2','DC3','DC4','NAK 否认','SYN 同步','ETB 块结束','CAN 取消','EM 介质结束','SUB 替换','ESC 转义','FS 文件分隔','GS 组分隔','RS 记录分隔','US 单元分隔'];
    TB.mount(`
        <div class="panel">
            <div class="inline-form">
                <div class="form-row" style="flex:2"><label>搜索（十进制 / 十六进制 / 字符 / 说明）</label><input class="inp" id="asq" placeholder="例如 65、41、A、换行"></div>
                <div class="form-row"><label>筛选</label><select class="sel" id="asf"><option value="all">全部 128 个</option><option value="ctrl">控制字符 0-31,127</option><option value="digit">数字 0-9</option><option value="alpha">英文字母</option><option value="print">可打印字符</option></select></div>
            </div>
            <div class="panel-hint" id="asinfo"></div>
        </div>
        <div class="panel"><div class="scroll-y" style="max-height:560px"><table class="tb-table"><thead><tr><th>十进制</th><th>十六进制</th><th>字符</th><th>说明</th></tr></thead><tbody id="asout"></tbody></table></div>
        <div class="btn-row"><button class="btn" id="asdown"><i class="fa-solid fa-download"></i> 导出 CSV</button></div></div>`);
    let rows = [];
    function draw() {
        const q = TB.val('asq').trim().toLowerCase(), f = TB.val('asf');
        rows = [];
        for (let i = 0; i < 128; i++) {
            const ch = String.fromCharCode(i);
            const note = i < 32 ? CTRL[i] : i === 127 ? 'DEL 删除' : i === 32 ? '空格' : ch;
            let ok = f === 'all' || (f === 'ctrl' && (i < 32 || i === 127)) || (f === 'digit' && i >= 48 && i <= 57) ||
                     (f === 'alpha' && /[A-Za-z]/.test(ch)) || (f === 'print' && i >= 32 && i < 127);
            if (q) ok = ok && (String(i).includes(q) || i.toString(16).toLowerCase().includes(q) || ch.toLowerCase() === q || String(note).toLowerCase().includes(q));
            if (ok) rows.push([i, i.toString(16).toUpperCase().padStart(2, '0'), i >= 32 && i !== 127 ? ch : '', note]);
        }
        TB.html('asout', rows.map(r => `<tr><td>${r[0]}</td><td>0x${r[1]}</td><td><code>${TB.esc(r[2])}</code></td><td>${TB.esc(String(r[3]))}</td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-tertiary)">无匹配结果</td></tr>');
        TB.html('asinfo', `当前显示 ${rows.length} / 128 条 ASCII 码记录`);
    }
    document.getElementById('asq').addEventListener('input', draw);
    document.getElementById('asf').addEventListener('change', draw);
    document.getElementById('asdown').addEventListener('click', () => {
        const csv = '\ufeff十进制,十六进制,字符,说明\n' + rows.map(r => [r[0], '0x' + r[1], '"' + String(r[2]).replace(/"/g, '""') + '"', '"' + String(r[3]) + '"'].join(',')).join('\n');
        TB.download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'ascii-table.csv');
    });
    draw();
})();
