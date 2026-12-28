# Android UI — Mundo Vivo

Revisão: 22/12/2026

## Composição mobile
- HUD superior compacto com personagem e quatro indicadores.
- Navegação muda do rail lateral para dock inferior com cinco destinos, incluindo Cartas, ícones e rótulos.
- Resumo lateral Jornada/Inventário sai do fluxo em telas estreitas; atalhos existentes permanecem.
- Conteúdo empilha os painéis de personagem, aventura e cidade.
- Abas/filtros rolam horizontalmente quando necessário sem comprimir a tipografia.
- Barra inferior respeita `env(safe-area-inset-bottom)`; cabeçalho respeita a área segura superior.

## Toque e acessibilidade
- Dock de 58 px por destino.
- Ações e abas com pelo menos 44 px na adaptação mobile.
- Rótulos continuam visíveis e estado selecionado não depende só de cor.
- Movimento reduzido respeitado.

## Desempenho
- Panorama SVG local, sem requisição externa.
- Movimento ambiente limitado a CSS transform/opacity.
- Nenhum loop JavaScript/Phaser adicionado à interface React.

## Validação pendente
Não foi compilado APK nem houve teste num aparelho Android. As regras de área segura, empilhamento e dock precisam ser verificadas visualmente em diferentes resoluções e densidades físicas.


## Seção Cartas
- Cartas é um destino de primeiro nível, separado de Atividades.
- A tela organiza Pacotes e Coleção, com revelação individual, painel de detalhes e filtros horizontais adaptáveis.
- As ilustrações vetoriais locais usam SVG, evitando dependências de rede; três cenas animam elementos internos e respeitam prefers-reduced-motion.
- O dock mantém cinco destinos em orientação vertical; o cabeçalho mantém Configurações fora do dock.

## Estado da validação Android
A integração do repositório usa Capacitor 8 e gera o projeto Android nativo durante os workflows. Não há diretório android/ nativo versionado nesta branch. O APK e a compatibilidade real com Android WebView ainda não foram executados nesta validação; as capturas Playwright de navegador não substituem teste em aparelho/emulador.


## Refatoração de telas e alvos móveis — 22/12/2026

- Personagem: trilho horizontal de abas com rolagem natural, mantendo cada alvo de toque com a altura mínima definida pelo sistema.
- Equipamentos: grade que colapsa para uma coluna em telas estreitas, com estado equipado real destacado.
- Inventário: grade de itens e painel de inspeção responsivos; filtros podem quebrar sem transbordar.
- Cidade: ícones de estabelecimento com versões leves e layout que passa de duas colunas para uma em aparelhos estreitos. A cena evolutiva usa os arquivos `cidade-estagio-N-mobile.webp` já disponíveis por meio de `CenaDaCidade`.
- Aventura e Desafios: cards com largura mínima flexível, que se empilham em telas estreitas.
- Combate: grade de combatentes e consumíveis colapsa para uma coluna; a paisagem decorativa não cobre textos nem controles.
- Movimento reduzido: transições dos novos módulos são desativadas sob `prefers-reduced-motion`.

A inspeção em aparelho Android/WebView e capturas de 390 px continuam pendentes porque o runtime local não está acessível nesta sessão. Safe areas e navegação geral permanecem controladas pelo shell existente; não houve mudança de barras do sistema, Capacitor ou persistência.


## Verificação de produção — 22/12/2026

O workflow automático do PR #58 executou \`pnpm compilar\` com sucesso ([execução #51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028)). Isso valida a compilação web e não equivale à geração de APK nem à inspeção do Android WebView em aparelho/emulador. A validação visual em Android, safe areas e capturas reais continuam pendentes.
