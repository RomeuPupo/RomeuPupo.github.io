// Funcionamento offline do Jogo das Garrafas Coloridas.
// Ao mudar qualquer arquivo do jogo, aumente o número da versão abaixo.
const VERSAO = 'garrafas-v18';
const ARQUIVOS = [
  './', 'index.html', 'privacidade.html', 'manifest.webmanifest',
  'icons/icone-192.png', 'icons/icone-512.png', 'icons/icone-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-64.png',
  'fonts/baloo2.woff2', 'fonts/nunito.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin && !e.request.url.includes('/fonts/')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(salvo => {
      const rede = fetch(e.request).then(resp => {
        if (resp && (resp.ok || resp.type === 'opaque')) {
          const copia = resp.clone();
          caches.open(VERSAO).then(c => c.put(e.request, copia));
        }
        return resp;
      }).catch(() => salvo || caches.match('index.html'));
      return salvo || rede;
    })
  );
});
