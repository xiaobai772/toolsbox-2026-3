/* ========== 轻量 GIF 编解码器（纯 JS，无依赖） ==========
 * TBGif.encode(frames, opts) -> Uint8Array (GIF89a)
 *   frames: [{ data: Uint8ClampedArray(RGBA), delay: ms }]，尺寸统一为 opts.width/height
 * TBGif.decode(ArrayBuffer|Uint8Array) -> { width, height, frames:[{ delay, data:Uint8ClampedArray(RGBA) }] }
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.TBGif = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* ---------- 固定 256 色全局调色板：0=透明，1..216=6x6x6 色立方，217..255=灰阶 ---------- */
    function palette() {
        const p = new Uint8Array(256 * 3);
        for (let r = 0; r < 6; r++) for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++) {
            const i = 1 + (r * 36 + g * 6 + b);
            p[i * 3] = Math.round(r * 255 / 5); p[i * 3 + 1] = Math.round(g * 255 / 5); p[i * 3 + 2] = Math.round(b * 255 / 5);
        }
        for (let k = 217; k < 256; k++) { const v = Math.round((k - 217) * 255 / 38); p[k * 3] = p[k * 3 + 1] = p[k * 3 + 2] = v; }
        return p;
    }
    const PAL = palette();
    function quantize(data, out) {
        for (let i = 0, j = 0; i < data.length; i += 4, j++) {
            const a = data[i + 3];
            if (a < 96) { out[j] = 0; continue; }
            const r = data[i], g = data[i + 1], b = data[i + 2];
            out[j] = 1 + (Math.round(r * 5 / 255) * 36 + Math.round(g * 5 / 255) * 6 + Math.round(b * 5 / 255));
        }
        return out;
    }

    /* ---------- 字节输出 ---------- */
    function Writer() { this.buf = []; }
    Writer.prototype.byte = function (b) { this.buf.push(b & 255); };
    Writer.prototype.u16 = function (n) { this.buf.push(n & 255, (n >> 8) & 255); };
    Writer.prototype.bytes = function (arr) { for (let i = 0; i < arr.length; i++) this.buf.push(arr[i] & 255); };
    Writer.prototype.ascii = function (s) { for (let i = 0; i < s.length; i++) this.buf.push(s.charCodeAt(i)); };
    Writer.prototype.blocks = function (arr) {
        for (let i = 0; i < arr.length; i += 255) {
            const n = Math.min(255, arr.length - i);
            this.buf.push(n);
            for (let j = 0; j < n; j++) this.buf.push(arr[i + j]);
        }
        this.buf.push(0);
    };
    Writer.prototype.result = function () { return new Uint8Array(this.buf); };

    /* ---------- LZW 压缩（bit 流 LSB-first） ---------- */
    function BitWriter() { this.bytes = []; this.acc = 0; this.bits = 0; }
    BitWriter.prototype.write = function (code, size) {
        this.acc |= code << this.bits; this.bits += size;
        while (this.bits >= 8) { this.bytes.push(this.acc & 255); this.acc >>>= 8; this.bits -= 8; }
    };
    BitWriter.prototype.flush = function () { if (this.bits > 0) this.bytes.push(this.acc & 255); return new Uint8Array(this.bytes); };

    function lzwEncode(indices, minCodeSize) {
        const clear = 1 << minCodeSize, eoi = clear + 1, MAX = 4096;
        const bw = new BitWriter();
        let codeSize = minCodeSize + 1, next = eoi + 1;
        let dict = new Map();
        bw.write(clear, codeSize);
        let prefix = indices[0];
        for (let i = 1; i < indices.length; i++) {
            const c = indices[i], key = prefix * 256 + c;
            if (dict.has(key)) { prefix = dict.get(key); continue; }
            bw.write(prefix, codeSize);
            if (next < MAX) {
                dict.set(key, next++);
                // 解码端字典添加滞后一条，故编码端晚一条升位才能与标准解码器同步
                if (next === (1 << codeSize) + 1 && codeSize < 12) codeSize++;
            } else { bw.write(clear, codeSize); dict = new Map(); next = eoi + 1; codeSize = minCodeSize + 1; }
            prefix = c;
        }
        if (prefix !== undefined) bw.write(prefix, codeSize);
        bw.write(eoi, codeSize);
        return bw.flush();
    }

    function lzwDecode(data, minCodeSize, pixelCount) {
        const clear = 1 << minCodeSize, eoi = clear + 1;
        const out = new Uint8Array(pixelCount);
        let pos = 0, acc = 0, bits = 0, codeSize = minCodeSize + 1, next = eoi + 1;
        let dict = [], prev = null, oi = 0;
        const reset = () => { dict = []; for (let i = 0; i < clear; i++) dict[i] = [i]; next = eoi + 1; codeSize = minCodeSize + 1; prev = null; };
        function read() {
            while (bits < codeSize) { if (pos >= data.length) return -1; acc |= data[pos++] << bits; bits += 8; }
            const c = acc & ((1 << codeSize) - 1); acc >>>= codeSize; bits -= codeSize; return c;
        }
        reset();
        let guard = 0;
        while (oi < pixelCount && guard++ < pixelCount * 4 + 1000) {
            const code = read();
            if (code < 0 || code === eoi) break;
            if (code === clear) { reset(); continue; }
            let entry;
            if (dict[code]) entry = dict[code];
            else if (code === next && prev) entry = prev.concat([prev[0]]);
            else break;
            for (let k = 0; k < entry.length && oi < pixelCount; k++) out[oi++] = entry[k];
            if (prev) {
                dict[next++] = prev.concat([entry[0]]);
                if (next === (1 << codeSize) && codeSize < 12) codeSize++;
            }
            prev = entry;
        }
        return out;
    }

    /* ---------- 编码 ---------- */
    function encode(frames, opts) {
        opts = opts || {};
        const w = Math.max(1, opts.width | 0), h = Math.max(1, opts.height | 0), n = frames.length;
        if (!n) throw new Error('没有可编码的帧');
        const o = new Writer();
        o.ascii('GIF89a'); o.u16(w); o.u16(h); o.byte(0xF7); o.byte(0); o.byte(0);
        o.bytes(PAL);
        // 循环播放扩展
        o.byte(0x21); o.byte(0xFF); o.byte(0x0B); o.ascii('NETSCAPE2.0'); o.byte(3); o.byte(1); o.u16(opts.loop === 0 ? 0 : (opts.loop || 0)); o.byte(0);
        const idx = new Uint8Array(w * h);
        for (let f = 0; f < n; f++) {
            const fr = frames[f];
            const delay = Math.max(2, Math.round((fr.delay == null ? 100 : fr.delay) / 10));
            o.byte(0x21); o.byte(0xF9); o.byte(4); o.byte(0x09); o.u16(delay); o.byte(0); o.byte(0);
            o.byte(0x2C); o.u16(0); o.u16(0); o.u16(w); o.u16(h); o.byte(0);
            o.byte(8);
            quantize(fr.data, idx);
            o.blocks(lzwEncode(idx, 8));
        }
        o.byte(0x3B);
        return o.result();
    }

    /* ---------- 解码 ---------- */
    function decode(input) {
        const u = input instanceof Uint8Array ? input : new Uint8Array(input);
        let p = 0;
        const byte = () => u[p++], u16 = () => { const v = u[p] | (u[p + 1] << 8); p += 2; return v; };
        const sig = String.fromCharCode(u[0], u[1], u[2], u[3], u[4], u[5]); p = 6;
        if (sig !== 'GIF89a' && sig !== 'GIF87a') throw new Error('不是合法的 GIF 文件');
        const W = u16(), H = u16(), packed = byte(), bg = byte(); byte();
        let gct = null;
        if (packed & 0x80) { const sz = 2 << (packed & 7); gct = new Uint8Array(sz * 3); for (let i = 0; i < gct.length; i++) gct[i] = byte(); }
        const canvas = new Uint8ClampedArray(W * H * 4);
        const frames = [];
        let gce = { delay:10, trans:0, transFlag:0, disposal:0 }, snapshot = null;
        function skipBlocks() { while (true) { const n = byte(); if (!n) break; p += n; } }
        function collect() {
            const parts = []; let total = 0;
            while (true) { const n = byte(); if (!n) break; parts.push(u.subarray(p, p + n)); p += n; total += n; }
            const d = new Uint8Array(total); let k = 0;
            parts.forEach(x => { d.set(x, k); k += x.length; });
            return d;
        }
        let guard = 0;
        while (p < u.length && guard++ < 100000) {
            const b = byte();
            if (b === 0x21) {
                const label = byte();
                if (label === 0xF9) { const sz = byte(); const pk = byte(); const d = u16(); const ti = byte(); byte(); gce = { delay:d, trans:ti, transFlag:pk & 1, disposal:(pk >> 2) & 7 }; }
                else skipBlocks();
            } else if (b === 0x2C) {
                const left = u16(), top = u16(), iw = u16(), ih = u16(), pk = byte();
                let table = gct;
                if (pk & 0x80) { const sz = 2 << (pk & 7); table = new Uint8Array(sz * 3); for (let i = 0; i < table.length; i++) table[i] = byte(); }
                const interlace = !!(pk & 0x40);
                const mcs = byte(), lzw = collect();
                const idx = lzwDecode(lzw, mcs, iw * ih);
                if (gce.disposal === 3) snapshot = canvas.slice();
                const rows = [];
                if (interlace) { const st = [[0,8],[4,8],[2,4],[1,2]]; st.forEach(([s, step]) => { for (let y = s; y < ih; y += step) rows.push(y); }); }
                else for (let y = 0; y < ih; y++) rows.push(y);
                for (let ri = 0; ri < rows.length; ri++) {
                    const y = rows[ri], sy = top + y;
                    if (sy < 0 || sy >= H) continue;
                    for (let x = 0; x < iw; x++) {
                        const sx = left + x; if (sx < 0 || sx >= W) continue;
                        const ci = idx[y * iw + x];
                        if (gce.transFlag && ci === gce.trans) continue;
                        const o = (sy * W + sx) * 4, t = ci * 3;
                        canvas[o] = table[t]; canvas[o + 1] = table[t + 1]; canvas[o + 2] = table[t + 2]; canvas[o + 3] = 255;
                    }
                }
                frames.push({ delay:gce.delay * 10, data:canvas.slice() });
                if (gce.disposal === 2) for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) { const o = ((top + y) * W + left + x) * 4; if (o >= 0 && o < canvas.length) canvas[o] = canvas[o + 1] = canvas[o + 2] = canvas[o + 3] = 0; }
                else if (gce.disposal === 3 && snapshot) { canvas.set(snapshot); snapshot = null; }
                gce = { delay:10, trans:0, transFlag:0, disposal:0 };
            } else if (b === 0x3B) break;
            else break;
        }
        return { width:W, height:H, frames };
    }

    return { encode, decode, palette:PAL };
});
