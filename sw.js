// Alterar a versão a cada publicação, inclusive quando mudar só o HTML.
const release = '2.0.1-beta.2';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  if (event.data === 'version') event.source?.postMessage({release});
});
self.addEventListener('fetch', event => {
  const request = event.request;
  // Nenhum armazenamento, replay ou interceptação do Supabase.
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request, {cache:'no-store'}).catch(() => {
    if (request.mode !== 'navigate') return Response.error();
    return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Ficha Viva • Sem conexão</title>
    <body style="font:17px system-ui;background:#f7f3ec;color:#57202d;margin:12vh 9vw">
    <h1>Sem conexão</h1><p>O Ficha Viva precisa de internet. Nenhum lançamento será enviado automaticamente.</p>
    <a href="" style="color:#155649">Tentar novamente</a></body></html>`,
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  }));
});
