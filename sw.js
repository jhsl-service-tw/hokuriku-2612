// オフライン用キャッシュ。内容を更新したら VERSION を変える
const VERSION = "v17";
const CORE = ["./", "index.html", "manifest.json", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png",
  "assets/scenes/wc/day1.jpg", "assets/scenes/wc/day2.jpg", "assets/scenes/wc/day3.jpg",
  "assets/scenes/wc/day4.jpg", "assets/scenes/wc/day5.jpg", "assets/scenes/wc/day6.jpg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Firebase・天気APIはネット優先（キャッシュしない）
  if (/firestore|googleapis\.com\/identitytoolkit|securetoken|open-meteo/.test(u.href)) return;
  if (u.origin === location.origin) {
    // 自分のファイル：ネット優先、だめならキャッシュ
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
  } else {
    // フォント・Firebase SDK：キャッシュ優先
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return res; })));
  }
});
