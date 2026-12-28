/**
 * @file Configuração de desenvolvimento, compilação e aplicativo web instalável.
 * O Vite serve publico na raiz da URL e gera o pacote final em dist.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

/** Prepara arquivos derivados antes de servir ou compilar (inclusive ao abrir pelo .bat). */
const animacoes = {
  name: 'preparar-animacoes-dos-oficios',
  buildStart() {
    execFileSync(process.execPath, ['ferramentas/arte/prepararAnimacoesDeOficios.mjs'], {
      cwd: fileURLToPath(new URL('../../', import.meta.url)),
      stdio: 'inherit',
    })
  },
  configureServer() {
    execFileSync(process.execPath, ['ferramentas/arte/prepararAnimacoesDeOficios.mjs'], {
      cwd: fileURLToPath(new URL('../../', import.meta.url)),
      stdio: 'inherit',
    })
  },
}

/** Usa no preview os mesmos cabeçalhos da publicação, para que os testes no navegador exercitem a CSP real. */
const cabecalhosDaPublicacao = Object.fromEntries(
  readFileSync(new URL('./publico/_headers', import.meta.url), 'utf8').split('\n')
    .flatMap((linha) => {
      const partes = /^ {2}([\w-]+): (.+)$/.exec(linha)
      return partes ? [[partes[1], partes[2]]] : []
    }),
)

export default defineConfig({
  // Recursos desta pasta são copiados sem transformação: /arte/... aponta para publico/arte/....
  publicDir: 'publico',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./fonte', import.meta.url)),
    },
  },
  // Desenvolvimento e preview acessíveis apenas na própria máquina.
  // Não expor o servidor na LAN por padrão.
  server: {
    host: '127.0.0.1',
  },
  preview: {
    host: '127.0.0.1',
    headers: cabecalhosDaPublicacao,
  },
  plugins: [animacoes, react(), VitePWA({
    // O jogo nunca recarrega sozinho no meio da partida: EstadoDoJogoWeb avisa e o jogador escolhe.
    registerType: 'prompt',
    // Metadados usados pelo navegador ao instalar o jogo e criar seu atalho.
    manifest: {
      id: '/',
      name: 'Paralaxe',
      short_name: 'Paralaxe',
      description: 'RPG de progressão automática e fantasia sombria. Colete, produza e prepare sua próxima expedição.',
      lang: 'pt-BR',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#10130f',
      theme_color: '#171d14',
      icons: [
        { src: '/icones/paralaxe-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icones/paralaxe-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icones/paralaxe-mascara-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      // Só o essencial entra na instalação. Baixar as centenas de artes aqui prendia celulares lentos na versão antiga.
      globPatterns: ['assets/*.{js,css}', 'index.html', 'tema-inicial.js', 'favicon.svg', 'arte/marca/*.webp', 'fontes/*.ttf'],
      // Limite por arquivo do pré-cache; não é o limite de tamanho das partidas salvas.
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      cleanupOutdatedCaches: true,
      // Permite localizar o mesmo recurso pré-armazenado com parâmetros de versão ou rastreamento.
      ignoreURLParametersMatching: [/^v$/, /^utm_/, /^fbclid$/],
      // A versão nova assume sem esperar todas as abas fecharem; quem abre arquivos antigos é tratado em atualizacaoDoJogo.ts.
      skipWaiting: true,
      clientsClaim: true,
      importScripts: ['atualizacao-do-cache.js'],
      // A página vem sempre da rede; a cópia guardada só entra sem conexão.
      navigateFallback: null,
      directoryIndex: '',
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkOnly',
          options: { precacheFallback: { fallbackURL: 'index.html' } },
        },
        {
          urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/(arte|icones|creditos|fontes|sons\/efeitos)\//.test(url.pathname),
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'paralaxe-arte', cacheableResponse: { statuses: [200] } },
        },
      ],
    },
  })],
})
