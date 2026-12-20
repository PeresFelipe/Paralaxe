# Direção visual — Paralaxe 2026

Status: direção aprovada para implementação na branch `evolucao/stack-profissional-2026`.  
Base de produto: fantasy idle RPG de progressão, ofícios, exploração, personagem e coleção.  
Referência de implementação: [auditoria UI/UX de 20/12/2026](../pesquisa/AUDITORIA-UI-UX-2026-12-20.md).

## 1. Identidade

**Paralaxe é um registro de uma jornada num território medieval vivo.** Sua interface deve parecer um conjunto de instrumentos, registros, mapas, bancadas e objetos encontrados no mundo — não um painel universal de métricas.

A linguagem atual contém ativos valiosos que serão preservados: fantasia sombria, cidade e paisagens ilustradas, retratos, ícones de pixel-art, molduras Dark Ages licenciadas, ouro envelhecido, verde musgo do inventário e títulos Antiquity Print. O redesign não troca essa identidade por neon, glassmorphism, gradientes chamativos ou uma nova paleta genérica.

A expressão pretendida combina:
- **registro/diário** para progresso, metas e descobertas;
- **bancada/oficina** para profissões, produção e receitas;
- **ficha e equipamento** para Personagem;
- **mapa e cena** para Aventura;
- **lugares e serviços** para Cidade;
- **cartas físicas e arquivo de coleção** para a camada colecionável.

## 2. Princípios de composição

1. Uma tela, uma prioridade visual dominante. Não empilhar superfícies indistinguíveis.
2. Objetos do jogo podem receber contorno, material e profundidade; agrupamentos de informação devem preferir divisores, alinhamento e tipografia.
3. Ação, estado e consequência aparecem juntos. O jogador não deve caçar um botão em outro painel para entender a decisão.
4. A interface contextualiza a atividade sem esconder a progressão: níveis, XP, ganho/ciclo, tempo/ciclo e recursos continuam legíveis.
5. O mundo ilustrado dá atmosfera; a interface de dados fornece precisão. Não competir com arte de cena usando ornamentos em todos os componentes.
6. No celular, prioridade em fluxo vertical, controles inferiores acessíveis e alvos reais de toque; não comprimir colunas desktop.

## 3. Paleta semântica herdada e papel

Os valores continuam centralizados em `aplicativos/jogo/fonte/styles/tokens.css`.

| Token existente | Valor na revisão de base | Papel |
|---|---|---|
| `--ui-color-background` | `#101416` | Fundo profundo |
| `--ui-color-surface` | `#191f22` | Superfície de trabalho |
| `--ui-color-surface-raised` | `#232b2f` | Elevação pontual |
| `--ui-color-border` | `#485258` | Divisão/contorno |
| `--ui-color-primary` | `#c4a46b` | Ação/ênfase em latão |
| `--ui-color-warning` | `#e1bc77` | Atenção e raridade destacada; nunca único sinal |
| `--ui-color-success` | `#9fcca7` | Confirmação/progresso concluído |
| `--ui-color-resource-health` | `#b57a75` | Vida |
| `--ui-color-resource-mana` | `#4b83a5` | Mana |
| `--ui-color-resource-breath` | `#8a8b64` | Fôlego |
| `--ui-color-inventory-slot` | `#181f14` | Fundo material dos espaços de inventário |

A cor de raridade deve continuar vinculada ao atributo textual. A versão atual só distingue comum e incomum; não criar cores épicas/legendárias antes de haver raridades de domínio.

## 4. Tipografia

- Antiquity Print permanece em marca, títulos narrativos e chamadas de seção de destaque.
- Inter/system permanece em textos correntes, tabelas, números, estados e controles.
- Valores numéricos devem preferir tabular numerals.
- Textos de descrição não devem herdar automaticamente a fonte decorativa.
- Corpo de leitura deve permanecer em escala confortável; detalhes secundários não podem ser a única forma de identificar estado.

## 5. Materiais e profundidade

- **Papel/pergaminho digital:** blocos de registro, notas e descrições; usar contraste de superfície e divisores, não simular papel claro em toda tela.
- **Metal/ferro:** slots, equipamento, controles de inventário e bordas funcionais.
- **Latão:** seleção, ação principal e acentos importantes.
- **Musgo:** espaços do inventário e estados de equipamento.
- **Cena ilustrada:** foco contextual em Aventura, Cidade, ofício e personagem.
- Sombras são reservadas a níveis realmente flutuantes (dock, modal, toast), não aplicadas a cada bloco de texto.

## 6. Componentes de jogo

| Família | Composição |
|---|---|
| Navegação | Trilho desktop com indicador ativo estreito e descrição curta; dock mobile com quatro destinos e rótulo sempre legível |
| HUD | Estado agrupado, valores tabulares e sinais semânticos por ícone/cor/rótulo |
| Ficha | Retrato/equipamento e progresso geral como uma unidade visual; abas como navegação secundária |
| Ofício | Seletor de ofícios, cena contextual, estado do ciclo e catálogo em linhas de comparação |
| Carta | Objeto colecionável individual: profissão, raridade, nome, efeito mecânico, estado obtida/equipada |
| Pacote | Abertura transacional única, três revelações, distinção de cartas novas e duplicatas e confirmação explícita |
| Inventário | Grade de slots e inspeção selecionada; item continua mais importante que slot vazio |
| Aventura | A cena e o risco dominam; ações principais permanecem próximas das decisões |
| Cidade | Cena de localidade + serviços com contexto espacial/narrativo, sem universalizar todos em caixas idênticas |
| Overlay | Modal acessível, foco/restauração/Escape; conteúdo e cabeçalho correspondem ao sistema que o abriu |

## 7. Responsividade

- **Desktop (≥1280 px):** trilho lateral, área de jogo e coluna de apoio; não deixar coluna central crescer só por haver espaço. Conteúdo usa perfil compacto/confortável/amplo já persistido.
- **Tablet paisagem (981–1250 px):** trilho lateral compacto por ícone; os rótulos visuais são ocultados para impedir quebra em 88 px, enquanto `aria-label` e `title` preservam nomes acessíveis e dicas. **Tablet retrato (721–980 px):** faixa superior com os quatro destinos completos; conteúdo em uma coluna e painel de apoio recolhido.
- **Mobile (≤720 px):** cabeçalho reordenado, quatro recursos compactos, dock inferior e fluxo de conteúdo de coluna única. A coleção vira objetos com largura legível e pode quebrar em 1–2 colunas; modais rolam internamente.
- **Toque Android:** ações essenciais com alvo de pelo menos 48×48 dp e separação próxima de 8 dp sempre que o layout permitir, conforme guia oficial de acessibilidade Android. O alvo pode ser maior que o glifo visível.
- Respeitar `env(safe-area-inset-*)`, landscape baixo e `prefers-reduced-motion`.

## 8. Movimento e feedback

Movimento deve explicar uma mudança de estado: abrir/fechar uma consulta, revelar cartas, confirmar uma escolha ou atualizar progresso. Não animar cada cartão ao carregar. Revelação não pode atrasar a persistência: dados são gravados antes de mostrar o resultado. Com movimento reduzido, a informação aparece instantaneamente e controles continuam funcionando.

## 9. Refinamento aplicado por feature (redesign de 20/12/2026)

- **Ofícios:** linha de luz na bancada, chip de estado de atividade com ponto de vida sutil, catálogo com seleção atual explícita e cartas com faixa visual correspondente à raridade existente.
- **Combate:** cartões de combatente/inimigo com contextos diferentes, ameaça em superfície semântica, barra de duração com preenchimento suave, vitória/resultado em tom de conclusão e derrota com tratamento de perigo.
- **Inventário:** slots em grade, estado selecionado claro, espaços vazios de baixa prioridade e inspeção destacada; a capacidade e os itens são os mesmos dados de partida.
- **Jornada:** diário com painel próprio, escolhas em linhas com marca de seleção, progresso mais legível e registros detalhados recolhidos quando não consultados.
- **Ficha de personagem:** retrato e equipamento em uso separados das métricas gerais; abas horizontais em viewport estreito; ofícios, equipamento e técnicas organizados em superfícies próprias, com camadas decorativas controladas pelo token `--ui-z-surface-decoration`.
- Todos os efeitos são CSS e tokens existentes; não introduzem runtime externo, novo asset, timer de gameplay ou mudança de domínio. Movimento do estado ativo respeita movimento reduzido.

## 10. Regras que não serão violadas

- Não criar recursos, estatísticas, raridades, cartas ou efeitos que não existam no domínio.
- Não alterar regras, custos, sorteio, contratos, esquema de save ou migrações para resolver apresentação.
- Não trocar imagens licenciadas por placeholders ou arte inventada sem necessidade.
- Não copiar layouts, nomes, ilustrações, animações, sons ou marcas de referências comerciais.
- Não introduzir biblioteca de UI ou animação quando CSS/React nativos já bastam.
- Não transformar cada área em uma grade de cartões idênticos.
