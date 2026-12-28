# Guia do código de Paralaxe

Este guia acompanha os comentários em português brasileiro acrescentados ao código. Explica a implementação existente; o [GDD](../GDD.md) e o [UX-GDD](../UX-GDD.md) continuam sendo as referências de requisitos. Um comentário sobre o funcionamento atual não significa que todo requisito planejado já esteja implementado.

## Por onde começar

1. Leia `pacotes/dominio/fonte/personagem/personagem.ts` para conhecer a estrutura da partida.
2. Abra `aplicativos/jogo/fonte/principal.tsx` e `Aplicativo.tsx` para acompanhar a montagem, o carregamento e a gravação.
3. Veja `EstruturaDoJogo.tsx` para entender navegação, abas e painéis.
4. Siga a funcionalidade desejada até sua regra em `pacotes/dominio/fonte` e suas definições em `pacotes/conteudo/fonte`.
5. Consulte o teste correspondente para encontrar exemplos de entrada, resultado e situações recusadas.

Os cabeçalhos `@file` apresentam a responsabilidade de cada módulo. Os comentários de funções explicam entradas, resultados e dependências relevantes. Dentro dos fluxos, os comentários destacam decisões como preservação de tempo parcial, validação de espaço e ordenação de gravações. No CSS, os comentários organizam grupos de regras e explicam a cascata e as adaptações de tamanho.

## Como as camadas se conectam

| Camada | Responsabilidade | Onde procurar |
| --- | --- | --- |
| Interface | Exibir o estado, guardar escolhas temporárias e encaminhar ações | `aplicativos/jogo/fonte` |
| Domínio | Validar ações e calcular a próxima partida | `pacotes/dominio/fonte` |
| Conteúdo | Fornecer classes, itens, inimigos, receitas e textos contextuais | `pacotes/conteudo/fonte` |
| Persistência | Ler, converter, migrar e gravar partidas locais | `pacotes/persistencia/fonte` |
| Interface compartilhada | Reservar uma direção comum de interface; hoje contém uma constante | `pacotes/interface/fonte` |

Uma ação normalmente parte de um botão, chega a um callback do `Aplicativo`, passa pela regra do domínio e resulta em uma gravação no repositório. A interface só deve apresentar como persistido o estado que esse fluxo confirmou. Os catálogos descrevem modelos; as instâncias e quantidades pertencem à partida.

## Fluxos que merecem atenção

### Trabalho e progresso ausente

`Aplicativo.tsx` coordena o processamento periódico e o retorno à partida. `ocioso.ts` e `fabricacao.ts` convertem o intervalo informado em ciclos completos, respeitando materiais e capacidade. O campo `segundosRestantes` guarda a parte **já acumulada** de um ciclo incompleto, apesar do nome.

`IndicadorDeProgressoOcioso.tsx` interpola a apresentação da barra. A animação não entrega itens nem experiência. O resumo de retorno apresenta o resultado de um processamento já realizado; ele não deve conceder a mesma produção outra vez.

`continuidade.ts` preserva o trabalho selecionado e ajusta a referência de tempo durante situações de risco. A coordenação da aplicação precisa usar essas operações de acordo com os pré-requisitos dos demais sistemas; guardar uma seleção não equivale a permitir produção simultânea durante combate.

### Combate e expedição

`combate.ts` simula a sequência usando um relógio próprio e uma semente. A mesma semente precisa do mesmo estado inicial e do mesmo catálogo para produzir o mesmo resultado. O temporizador da bancada apenas apresenta os eventos calculados; simular e aplicar o resultado são operações distintas.

`masmorra.ts` controla salas, ramificações, recursos e saque temporário. O conteúdo de uma bolsa de expedição ainda não é estoque seguro. A extração verifica espaço antes de transferir os resultados; a derrota descarta o saque da viagem, preservando a memória narrativa prevista nas regras.

### Progressão e metas

`progressao.ts` contém a operação que converte XP geral em níveis e pontos. Alguns fluxos atuais somam XP diretamente; não se deve concluir, apenas pelo aumento desse campo, que todos recalculam o nível. Os comentários nos pontos de concessão explicitam essa diferença.

Uma meta da Jornada observa a fabricação, sem executá-la. Possuir um produto no inventário não comprova que aquela receita foi fabricada. Por isso a migração de partidas antigas começa com o histórico vazio, sem inferir conquistas a partir do estoque.

As descrições de nós de prestígio não aplicam efeitos automaticamente. O desbloqueio é controlado em `prestigio.ts`; o sistema afetado precisa interpretar o efeito para ele ter resultado no jogo.

### Partidas e compatibilidade

O repositório usa IndexedDB. A versão do banco e a versão do esquema da partida são conceitos diferentes. A leitura converte o vocabulário antigo e migra a estrutura em memória; somente uma operação de salvar regrava os dados.

As tabelas de `formatoLegado.ts` e a amostra `amostras/partidaLegadaV10.ts` mantêm palavras em inglês por compatibilidade. Não traduzir esses dados como se fossem rótulos. Nomes escolhidos pelo jogador e IDs individuais de equipamento devem sobreviver à conversão sem alterações.

### Estilos e recursos visuais

`principal.tsx` importa primeiro os tokens de `compartilhado/estilos/tokens.css`, depois as folhas globais na ordem necessária: `mundo-vivo.css`, `vida.css` e `tons.css`. Essas folhas cuidam do reset, do shell, do tema transversal e da responsividade compartilhada; estilos locais de componentes ficam em CSS Modules. Créditos, indicador de progresso e as demais áreas extraídas mantêm seus módulos junto dos componentes.

As bancadas de combate e masmorra mantêm seus estilos específicos em CSS Modules junto dos componentes; apenas regras transversais de tema e estrutura permanecem globais. Os protótipos HTML são independentes da aplicação e não participam da compilação.

Os caminhos públicos começam na raiz da URL: um arquivo em `aplicativos/jogo/publico/arte/...` é referenciado como `/arte/...`. O catálogo de créditos associa arquivos a suas contribuições; os mapas de ícones e classes associam esses recursos à apresentação do jogo.

## Configurações JSON, arquivo por arquivo

JSON não aceita comentários. Os arquivos abaixo continuam com sua sintaxe e seus dados originais; suas responsabilidades estão documentadas aqui.

| Arquivo | Funcionamento |
| --- | --- |
| `package.json` | Define o projeto como privado e ES modules, informa Node/pnpm e reúne os comandos executados na raiz. `desenvolver` inicia o Vite para `aplicativos/jogo`; `compilar` seleciona `@paralaxe/jogo`; os demais comandos percorrem os pacotes. |
| `tsconfig.base.json` | Configuração TypeScript herdada: ES2023, módulos ESNext, resolução Bundler, verificação estrita e sem emissão de JavaScript. A compilação dos arquivos distribuídos fica com o Vite. |
| `aplicativos/jogo/package.json` | Dependências React, integração do aplicativo web instalável e referências `workspace:*` aos pacotes internos. `compilar` primeiro verifica os projetos TypeScript e depois executa o Vite. |
| `aplicativos/jogo/tsconfig.json` | Agrega dois projetos: código do navegador e configuração executada pelo Node. `files: []` evita tratar esse arquivo agregador como uma lista independente de fontes. |
| `aplicativos/jogo/tsconfig.app.json` | Inclui `fonte`, tipos DOM e Vite/PWA, JSX do React e importação de JSON. Rejeita variáveis/parâmetros não usados e guarda informações incrementais em `node_modules/.tmp`. |
| `aplicativos/jogo/tsconfig.node.json` | Verifica `vite.config.ts` com tipos Node e resolução NodeNext, separando esse ambiente das APIs do navegador. |
| `pacotes/dominio/package.json` | Exporta `fonte/indice.ts` como entrada de código e tipos. Oferece análise, verificação de tipos e testes; não depende da interface React. |
| `pacotes/dominio/tsconfig.json` | Herda a base, inclui `fonte` e acrescenta os tipos de teste do Vitest. |
| `pacotes/conteudo/package.json` | Exporta os catálogos por `fonte/indice.ts`, depende do domínio local e oferece análise, tipos e testes. |
| `pacotes/conteudo/tsconfig.json` | Herda as verificações estritas da base e inclui o código e os testes em `fonte`. |
| `pacotes/persistencia/package.json` | Exporta o repositório, depende do domínio e inclui `fake-indexeddb` como ferramenta de teste. |
| `pacotes/persistencia/tsconfig.json` | Acrescenta DOM à base para reconhecer os tipos de IndexedDB usados pelo repositório. |
| `pacotes/interface/package.json` | Define a entrada do pacote reservado à interface compartilhada. Por enquanto oferece somente análise e tipos, sem comando de testes. |
| `pacotes/interface/tsconfig.json` | Inclui `fonte` e tipos DOM sobre a configuração base, preparando o pacote para contratos de interface. |
| `aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json` | Fonte única dos registros exibidos na janela de créditos e conferidos por `verificarCreditos.mjs`. Os campos são explicados na tabela seguinte. |
| `documentacao/historico/pesquisa/shikashi-paralaxe-candidatos.json` | Inventário de pesquisa dos ícones: proveniência, hashes, coordenadas e avaliação dos candidatos. Não é carregado pelo jogo como catálogo de execução. |

Em todos os `package.json`, `name`, `scripts`, `dependencies`, `devDependencies`, `exports` e `types` são chaves reconhecidas pelas ferramentas e mantêm seus nomes padronizados. Os comandos próprios do projeto estão em português. `workspace:*` liga os pacotes locais identificados por seus nomes `@paralaxe/...`.

Na configuração TypeScript, `strict` ativa verificações de tipos rigorosas; `noUncheckedIndexedAccess` obriga a considerar índices ausentes; `exactOptionalPropertyTypes` distingue uma propriedade omitida de uma explicitamente preenchida com `undefined`; `noFallthroughCasesInSwitch` ajuda a evitar quedas acidentais entre casos. `skipLibCheck` pula a verificação interna das declarações de dependências, não a do código próprio.

### Campos do catálogo de créditos

| Campo | Como é usado |
| --- | --- |
| `revisadoEm` | Data registrada da revisão do catálogo; não é atualizada automaticamente. |
| `grupos` | IDs e títulos dos grupos apresentados na janela. |
| `recursos[].id` | Identificador único da contribuição. |
| `grupo` | ID de um dos grupos cadastrados. |
| `titulo` | Nome do pacote, recurso ou tecnologia. |
| `autores` | Lista de nomes e URLs; a URL pode ser `null` quando não há endereço registrado. |
| `contribuicao` | Explica onde o trabalho aparece no jogo. |
| `licenca` | Nome dos termos e URL do documento correspondente, quando disponível. |
| `origem` | Página original do recurso, quando registrada. |
| `modificacoes` | Descrição das adaptações feitas ou da preservação do arquivo. |
| `avisos` | Links rotulados para avisos adicionais, inclusive arquivos locais. |
| `arquivos` | URLs públicas exatas ou prefixos de pasta terminados em `/`. Cada imagem/fonte deve pertencer a exatamente um registro. Contribuições do grupo `tecnologia` podem ter esta lista vazia. |
| `creditosComplementares` | Autoria/origem derivada, com `nome`, `url`, `licenca`, `urlLicenca` e `observacao`. |

O verificador confere presença, consistência e cobertura. Não visita os sites nem substitui a leitura dos termos do autor. Veja [CREDITOS.md](../../CREDITOS.md) para as atribuições e suas observações.

No inventário de pesquisa de Shikashi, `origem` registra arquivos, hashes, dimensões, autoria e referência; `significadoDosEstados` explica a avaliação; `candidatos` associa objetos do jogo a uma célula da folha e a uma observação. As coordenadas partem do canto superior esquerdo e usam índices de coluna/linha iniciados em zero. Esse documento não executa o recorte nem troca um ícone sozinho.

## Arquivos gerados e materiais de terceiros

`pnpm-lock.yaml` registra a resolução das dependências e é gerenciado pelo pnpm. `node_modules`, `dist` e informações incrementais do TypeScript são resultados de instalação ou compilação. Não recebem comentários manuais, pois podem ser regenerados.

Imagens, GIFs, fontes e avisos originais de licença permanecem intactos. Sua finalidade e autoria são explicadas no catálogo e na documentação, sem modificar arquivos binários nem os termos dos criadores.

## Comandos de verificação

Execute na raiz do repositório:

```bash
pnpm desenvolver
pnpm verificar
pnpm compilar
```

`desenvolver` inicia o ambiente local e permanece em execução. `verificar` executa análise estática, tipos, testes e créditos. `compilar` verifica os projetos TypeScript do aplicativo e gera a versão de produção em `aplicativos/jogo/dist`. O fluxo de validação no GitHub executa verificação e compilação; ele não publica automaticamente um site.

Para investigar uma área específica, use, por exemplo, `pnpm --filter @paralaxe/dominio testar` ou `pnpm verificar:creditos`. O script da raiz se chama `desenvolver`; não há um script chamado `dev` nesta versão.

## O que cada arquivo faz

A lista completa está no [mapa de arquivos](../arquitetura/MAPA-DE-ARQUIVOS.md), e a ordem em que eles trabalham, no [fluxograma do jogo](../arquitetura/FLUXOGRAMA-DO-JOGO.md).

O mapa é montado com o cabeçalho `@file` de cada arquivo. Ao criar um arquivo ou mudar o papel dele, escreva o cabeçalho e rode `pnpm mapa`; `pnpm analisar` recusa arquivo sem descrição e mapa desatualizado.
