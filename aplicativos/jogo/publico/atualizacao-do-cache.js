// Carregado pelo service worker. Solta, uma única vez, quem ficou preso na versão que guardava todas as artes.
const MARCA_DA_MIGRACAO = 'paralaxe-migracao-1'
let precisaMigrar = false

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.has(MARCA_DA_MIGRACAO).then((feita) => {
    // Sem versão anterior ativa é a primeira visita: não há o que recarregar.
    precisaMigrar = !feita && Boolean(self.registration.active)
  }))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    await caches.open(MARCA_DA_MIGRACAO)
    if (!precisaMigrar) return
    await self.clients.claim()
    const abas = await self.clients.matchAll({ type: 'window' })
    // Sem await: a navegação só termina depois que esta ativação acabar.
    for (const aba of abas) aba.navigate(aba.url).catch(() => {})
  })())
})
