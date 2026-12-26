# Abertura visual e coleção de cartas

> Registro histórico. As regras em vigor estão em [Sistema de cartas](../documentacao/implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md).

## Escopo implementado

- A navegação principal inclui Cartas, separada de Atividades, no desktop e no dock móvel.
- A área contém as abas Pacotes e Coleção.
- O catálogo apresenta o único pacote de cartas atualmente existente no domínio: Pacote de Ofícios. Cada descritor fornece um ID estável ao callback; o ponto de composição valida o ID e recusa tipos ainda não cadastrados, sem abrir acidentalmente o pacote de Ofícios para outro botão.
- A abertura apresenta as três cartas individualmente, com verso próprio e flip 3D. Revelar todas acelera a apresentação, sem alterar recompensas.
- A coleção usa IDs persistidos, filtros por raridade e profissão, efeitos reais e ações de equipamento.

## Fonte de verdade e segurança

A função do domínio abrirPacoteDeCartas continua responsável pela semente, seleção ponderada, cartas sem repetição no pacote, raridades e conversão de duplicatas em fragmentos. O hook salva a partida antes de retornar o resultado à tela. A animação recebe somente o resultado confirmado e não chama o sorteio. Recarregar ou interromper a tela perde apenas a sequência visual em memória; não devolve o pacote nem contabiliza a recompensa novamente.

O save registra IDs descobertos, não cópias individuais. Por isso, a coleção não inventa contagem de cópias: duplicatas aparecem no resultado e são convertidas em fragmentos pela regra atual do domínio. Armazenar cópias exigiria alterar essa regra de gameplay e migrar o formato do save; não foi feito nesta entrega.

## Catálogo e raridades

O domínio atual contém um único tipo de pacote (oficios), 21 cartas, sete profissões e duas raridades (comum e incomum). A tela e o callback recebem o ID do pacote, mas adicionar outro tipo ainda exige cadastro e saldo por tipo no domínio/persistência; o save atual possui somente um contador global de pacotes. A interface utiliza as mesmas categorias e os efeitos reais. O catálogo visual está organizado para receber mais descritores, mas novos tipos de pacote só devem aparecer quando existirem também no domínio.

## Arte e movimento

O atlas é um SVG original com 21 símbolos de cena, um para cada carta. O minerador, a criatura marinha e o familiar do caldeirão têm elementos internos animados em CSS/SVG; os efeitos de raridade e o flip são feitos em CSS. Não há ilustrações de terceiros nem dependências de animação adicionais. O SVG contém uma regra prefers-reduced-motion que desativa seus movimentos.

## Responsividade e acessibilidade

- Grade fluida, painel de detalhes que se reorganiza em telas estreitas e botões do kit de interface.
- Dock principal móvel com cinco destinos; Configurações permanece no cabeçalho.
- prefers-reduced-motion desativa flip, pulsos e movimentos das ilustrações.
- O fluxo é interrompível sem perda de dados; conversão e equipamento informam erros do domínio.

## Pesquisa de código e assets

- BetterTyped/react-cards-opening: LICENSE.md conferida, MIT. Foram avaliados CardPack, CardOpening, estados e efeitos. A lógica de abertura do Paralaxe não foi substituída; GSAP e catálogo de raridades independente seriam redundantes.
- Derylfabiensyah/TCG-cards: README declara MIT, mas o repositório não possui arquivo LICENSE nem licença reconhecida pelos metadados atuais. Também utiliza APIs e arte de TCGs de terceiros. Rejeitado para código e arte.
- Quaternius — 3D Card Kit: pacote oficial informa CC0; os modelos 3D não foram incorporados nesta experiência 2D.
- As ilustrações incorporadas são arte vetorial original do projeto; não foram copiadas cartas ou marcas de outros jogos.

## Validação e evidências

O workflow automático de PR **#555**, no commit `2fa211f9740d2f2f51de4534b18eae7c63b6133e`, terminou com sucesso em todas as etapas:

- Verificação de idioma, cadência de animações e análise arquitetural/CSS/dependências aprovadas.
- 245 arquivos TS/TSX, 5 pacotes e 37 folhas CSS analisados; 37 importações CSS Modules e 441 acessos conferidos.
- Tipagem TypeScript aprovada.
- Testes automatizados: 28 arquivos e 130 testes aprovados.
- Créditos/licenças: 152 recursos visuais, 29 contribuições e 29 avisos locais verificados.
- Compilação de produção com TypeScript e Vite concluída.

O workflow executa os componentes que formam o script raiz `pnpm verificar` (`pnpm analisar`, `pnpm verificar:tipos`, `pnpm testar` e `pnpm verificar:creditos`) como etapas separadas; o comando agregado não foi invocado literalmente.

O script `ferramentas/capturarJornadasVisuais.mjs` foi ampliado para capturar sete etapas de Cartas em sete viewports e verificar movimento reduzido. Usa um save descartável e uma semente fixa somente no contexto de captura para tornar a ilustração animada reproduzível; o jogo mantém a semente criptográfica normal. O script está versionado, mas as capturas reais ainda não foram produzidas nesta sessão: o checkout local não pôde ser obtido e não foi executado um navegador Playwright contra o Vite. Não há imagens reais da aplicação anexadas.

A compatibilidade com Android WebView e APK também permanece pendente: o projeto nativo é gerado pelos workflows Capacitor 8 e não está versionado nesta branch. O PR tem como base `features/automacaoIA`, que não é alvo dos workflows de APK; nenhum workflow foi disparado manualmente. Esses passos não são declarados como concluídos.
