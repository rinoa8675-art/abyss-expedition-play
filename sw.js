// 오프라인 실행 + 빠른 다시 열기. 문서는 네트워크 우선(업데이트가 바로 보이게), 빌드 파일은 한 번만, 모델은 받아 둔 것을 먼저 쓰고 뒤에서 새 것 확인
const CACHE = 'abyss-expedition-v3'; // 같은 주소(github.io)를 쓰는 다른 게임의 캐시는 건드리지 않는다
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('abyss-expedition-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const pull = async (r, c) => { const res = await fetch(r); if (res.ok) await c.put(r, res.clone()); return res; };
// 새 빌드 파일이 들어오면 같은 종류의 옛 파일을 지운다
const prune = async (c, url) => { const ext = url.split('.').pop(); for (const k of await c.keys()) if (k.url.includes('/assets/index-') && k.url !== url && k.url.endsWith('.' + ext)) await c.delete(k); };
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(CACHE), p = new URL(r.url).pathname;
    if (p.includes('/assets/')) { const m = await c.match(r); if (m) return m; const res = await pull(r, c); if (res.ok && p.includes('/assets/index-')) await prune(c, r.url); return res; }
    if (p.includes('/models/')) { const m = await c.match(r); if (!m) return pull(r, c); e.waitUntil(pull(r, c).catch(() => {})); return m; }
    try { return await pull(r, c); } catch (err) { const m = (await c.match(r)) || (await caches.match('./')); if (m) return m; throw err; } })());
});
