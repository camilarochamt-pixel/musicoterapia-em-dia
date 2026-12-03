// Service worker: deixa a página abrir mesmo sem internet.
// - Páginas e feed.json: busca na rede primeiro (pega o resumo novo) e usa a cópia guardada se estiver offline.
// - Demais arquivos (código, fontes, imagens): usa a cópia guardada e só baixa o que ainda não tem.
const CACHE = 'musicoterapia-v1'; // mesmo nome usado em app/+html.tsx

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const ehPagina = req.mode === 'navigate';
  const ehFeed = url.pathname.endsWith('/feed.json');

  if (ehPagina || ehFeed) {
    const chave = ehFeed ? url.origin + url.pathname : req;
    evento.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp.ok) {
            const copia = resp.clone();
            caches.open(CACHE).then((c) => c.put(chave, copia));
          }
          return resp;
        })
        .catch(() =>
          caches
            .match(chave, { ignoreSearch: true })
            .then((r) => r || (ehPagina ? caches.match(self.registration.scope) : undefined))
            .then((r) => r || Response.error()),
        ),
    );
    return;
  }

  evento.respondWith(
    caches.match(req).then(
      (guardado) =>
        guardado ||
        fetch(req).then((resp) => {
          if (resp.ok) {
            const copia = resp.clone();
            caches.open(CACHE).then((c) => c.put(req, copia));
          }
          return resp;
        }),
    ),
  );
});
