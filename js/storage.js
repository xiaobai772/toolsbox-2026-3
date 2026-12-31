/* ========== IndexedDB 临时存储（录音 / 相册），file:// 受限时自动降级内存 ========== */
window.TBDB = (function () {
    const NAME = 'toolbox-media', VER = 1;
    let dbp = null, mem = [], degraded = false;
    function db() {
        if (dbp) return dbp;
        dbp = new Promise((res, rej) => {
            let r;
            try { r = indexedDB.open(NAME, VER); } catch (e) { return rej(e); }
            r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('items')) { const s = d.createObjectStore('items', { keyPath:'id' }); s.createIndex('type','type'); } };
            r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
            setTimeout(() => rej(new Error('indexeddb timeout')), 3000);
        });
        return dbp;
    }
    function fallback() { degraded = true; }
    async function put(item) {
        try { const d = await db(); return await new Promise((res, rej) => { const t = d.transaction('items','readwrite'); t.objectStore('items').put(item); t.oncomplete = () => res(item); t.onerror = () => rej(t.error); }); }
        catch (e) { fallback(); mem = mem.filter(x => x.id !== item.id); mem.unshift(item); return item; }
    }
    async function list(type) {
        if (degraded) return mem.filter(x => !type || x.type === type).sort((a,b) => b.time - a.time);
        try { const d = await db(); return await new Promise((res, rej) => { const t = d.transaction('items','readonly'), ix = t.objectStore('items').index('type'), q = ix.getAll(type ? IDBKeyRange.only(type) : undefined); q.onsuccess = () => res((q.result || []).sort((a,b) => b.time - a.time)); q.onerror = () => rej(q.error); }); }
        catch (e) { fallback(); return mem.filter(x => !type || x.type === type); }
    }
    async function del(id) {
        if (degraded) { mem = mem.filter(x => x.id !== id); return; }
        try { const d = await db(); await new Promise((res, rej) => { const t = d.transaction('items','readwrite'); t.objectStore('items').delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
        catch (e) { fallback(); mem = mem.filter(x => x.id !== id); }
    }
    async function clear(type) { const l = await list(type); await Promise.all(l.map(x => del(x.id))); if (degraded) mem = type ? mem.filter(x => x.type !== type) : []; }
    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const isDegraded = () => degraded;
    return { put, list, del, clear, uid, isDegraded };
})();
