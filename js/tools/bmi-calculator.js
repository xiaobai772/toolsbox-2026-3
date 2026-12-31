(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-heart-pulse"></i> 输入身体数据</div>
            <div class="inline-form">
                <div class="form-row"><label>身高（cm）</label><input class="inp" id="bh" type="number" min="50" max="250" step="0.1" value="170"></div>
                <div class="form-row"><label>体重（kg）</label><input class="inp" id="bw" type="number" min="10" max="350" step="0.1" value="65"></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-chart-simple"></i> 计算结果</div>
            <div class="result-box big" id="bmiVal">--</div>
            <div class="result-box center" id="bmiTag" style="margin-top:12px;font-size:16px;font-weight:600">--</div>
            <div class="stat-grid" style="margin-top:14px">
                <div class="stat"><div class="v" id="bmiLow">--</div><div class="k">健康体重下限 (kg)</div></div>
                <div class="stat"><div class="v" id="bmiHigh">--</div><div class="k">健康体重上限 (kg)</div></div>
                <div class="stat"><div class="v" id="bmiIdeal">--</div><div class="k">建议体重 (kg, BMI 21.5)</div></div>
            </div>
            <div class="panel-hint">参考标准（中国成人）：偏瘦 &lt;18.5，正常 18.5–23.9，超重 24–27.9，肥胖 ≥28。结果仅供日常参考。</div>
        </div>`);
    function calc() {
        const h = TB.num('bh') / 100, w = TB.num('bw');
        if (h <= 0 || w <= 0) { TB.html('bmiVal', '--'); TB.html('bmiTag', '请输入有效数据'); return; }
        const bmi = w / (h * h);
        let tag, color;
        if (bmi < 18.5) { tag = '偏瘦 · 注意营养均衡'; color = '#4a9ead'; }
        else if (bmi < 24) { tag = '正常 · 保持得不错'; color = '#2a9d6f'; }
        else if (bmi < 28) { tag = '超重 · 建议适当运动'; color = '#f2a154'; }
        else { tag = '肥胖 · 建议关注健康'; color = '#d64545'; }
        TB.html('bmiVal', TB.fmt(bmi, 2));
        const el = document.getElementById('bmiTag'); el.textContent = tag; el.style.color = color;
        TB.text('bmiLow', TB.fmt(18.5 * h * h, 1));
        TB.text('bmiHigh', TB.fmt(23.9 * h * h, 1));
        TB.text('bmiIdeal', TB.fmt(21.5 * h * h, 1));
    }
    ['bh', 'bw'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
})();
