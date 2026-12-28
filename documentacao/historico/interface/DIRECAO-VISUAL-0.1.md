# Direção Visual 0.1 e textos antigos do UX-GDD

Retirados do [UX-GDD](../../UX-GDD.md) em 26/12/2026, sem mudança.

## Direção Visual 0.1

A Direção Visual 0.1 é a baseline aprovada para prototipagem de alta fidelidade. Ela concretiza os princípios de UX sem transformar valores de protótipo em regras imutáveis.

> **A estrutura permanece limpa e previsível; a atmosfera Fantasia Sombria vem de arte, superfícies, tipografia de destaque, som e microinterações sem sacrificar legibilidade.**

## Paleta-base de protótipo

Papéis semânticos iniciais:

| Papel | Referência 0.1 | Uso principal |
|---|---|---|
| Fundo profundo | `#101315` | fundo geral |
| Superfície | `#171C1F` | painéis e cartões |
| Superfície elevada | `#20262A` | seleção e overlays |
| Borda | `#343B3F` | separação |
| Texto principal | `#E5E1D8` | leitura principal |
| Texto secundário | `#A9AAA5` | informação auxiliar |
| Ferro claro | `#C4C7C5` | detalhe neutro |
| Bronze envelhecido | `#A98555` | ação importante e destaque |
| Azul frio | `#718C95` | Mana/contextos frios |
| Verde dessaturado | `#788A72` | estado positivo |
| Âmbar | `#B99255` | atenção |
| Carmesim | `#9E5550` | perigo e dano |

Esses valores são referência inicial de protótipo. Contraste, acessibilidade e teste com jogadores podem exigir ajuste sem reabrir a arquitetura visual.

Bronze envelhecido funciona como acento principal de interface para evitar aparência tecnológica genérica. Raridade, perigo, sucesso e outros estados continuam usando texto, forma e/ou ícone além de cor.

## Tipografia

A interface separa duas funções:

```text
DISPLAY / MUNDO
→ personalidade em nomes de lugares, Chefes e títulos especiais

INTERFACE / DADOS
→ máxima legibilidade em números, menus, requisitos e estados
```

Referências iniciais para protótipo:

- **Spectral** para display/mundo;
- **Inter** para interface/dados.

Essas famílias são candidatas 0.1 e podem ser substituídas após avaliação visual, desde que a separação funcional permaneça.

Fontes ornamentais ou góticas não devem comprometer leitura de dados operacionais.

## Formas e superfícies

A linguagem evita cartões excessivamente arredondados de aplicativo moderno e também evita molduras medievais pesadas em todos os controles.

Referência inicial:

- cantos discretos, aproximadamente 4–8 px no protótipo;
- superfícies escuras, frias e pouco saturadas;
- bordas legíveis;
- ornamentação concentrada em títulos, divisores, estados especiais e momentos narrativos;
- textura sutil quando não interfere em texto ou affordance.

Botões principais podem usar bronze escuro/envelhecido com contraste claro. Botões secundários usam superfície neutra e borda. Ações terciárias podem usar texto/ícone.

A tela não deve virar uma coleção de botões preenchidos de igual peso.

## Hierarquia tipográfica e de informação

Quatro níveis devem ser reconhecíveis rapidamente:

```text
TÍTULO DO CONTEXTO
DÚN LIATH

SEÇÃO
TÉCNICAS

ELEMENTO
Golpe Calculado

METADADO
Cooldown 4,0 s
```

A diferença pode combinar família tipográfica, tamanho, peso, espaçamento e posição, sem depender apenas de cor.

## Espaçamento

Escala inicial de protótipo:

```text
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64
```

É uma régua de consistência, não contrato rígido de pixel.

> **Denso quando necessário, nunca apertado.**

Telas operacionais podem ter maior densidade interna, preservando separação clara entre grupos funcionais.

## Ícones

Ícones operacionais usam:

- silhueta clara;
- desenho simples;
- peso visual consistente;
- poucos detalhes internos;
- significado reconhecível em tamanhos pequenos.

Vida, Mana, Fôlego e situação devem possuir sinais próprios. Itens, recursos e Técnicas usam suas artes/thumbnails 1:1 e não dependem de ícones operacionais minúsculos para identidade.

## Uso da arte na interface

A arte é a principal fonte de atmosfera, mas dados importantes permanecem em superfícies legíveis da interface.

Gradientes ou overlays podem melhorar contraste quando texto realmente precisar coexistir com a imagem, sem cobrir toda a arte com escurecimento pesado.

A intensidade visual acompanha a frequência de uso:

```text
primeiro contato / momento narrativo
→ arte pode dominar mais espaço

uso recorrente / tela operacional
→ arte pode reduzir presença
```

Essa redução preserva a identidade visual do contexto.

## Assinatura visual por estado

Estados principais devem ser perceptivelmente diferentes sem exigir uma nova linguagem a cada tela:

```text
SAFE
→ estrutura estável e neutra

PREPARAÇÃO
→ foco crescente, contraste e acento de compromisso

DUNGEON
→ localização, estado e risco persistentes

COMBATE
→ molduras administrativas recuam; ação e ameaça dominam

BOSS / MOMENTO NARRATIVO
→ ruptura visual breve antes de retornar à gramática funcional
```

O jogador deve sentir visualmente a diferença entre navegar, preparar-se e assumir risco.

## Telegraphs

Telegraphs são uma assinatura visual importante de Paralaxe.

Um aviso de ataque perigoso combina, quando aplicável:

- nome da ação;
- tempo restante;
- progresso temporal;
- efeito/tipo conhecido;
- forma/ícone relevante;
- movimento ou pulso complementar.

Reduzir movimento não pode reduzir a informação disponível.

## Escala de resposta

A apresentação acompanha a importância:

```text
loot/recurso comum
→ resposta mínimo

Profissão / desbloqueio
→ resposta contextual

Relíquia / Chefe / Masmorra concluída
→ momento dedicado
```

Eventos repetitivos não competem com eventos raros.

## Tela de referência para alta fidelidade

A primeira tela recomendada para protótipo visual é **Atividades → Mineração**, porque combina:

- shell seguro;
- navegação principal;
- arte contextual 16:9;
- recurso/item 1:1;
- nível e XP;
- atividade automática ativa;
- seleção de recurso;
- informação decisional e detalhes avançados;
- acesso rápido a Inventário e Jornada.

Validar essa tela primeiro permite derivar grande parte da linguagem visual de Atividades e dos estados seguros antes de avançar para telas especiais.

---

# 37. Decisões ainda em aberto

A arquitetura de informação, os estados principais, a relação safe/risk, a organização de Personagem/Atividades/Aventura/Cidade/Jornada, a continuidade Ocioso, a gramática de Preparação/Combate/Dungeon, a base responsiva, o sistema de mídia e a Direção Visual 0.1 estão aprovados como fundação.

Permanecem deliberadamente abertos para protótipo de alta fidelidade e teste com jogadores:

- ajuste final da paleta a partir de contraste e leitura real;
- confirmação ou substituição das famílias tipográficas de referência;
- dimensões finais de componentes e espaçamentos específicos por área visível;
- estilo final do set de ícones;
- intensidade concreta de texturas, bordas e ornamentação;
- comportamento exato das artes reduzidas após familiaridade;
- animações concretas e suas durações finais;
- paisagem sonora e efeitos concretos;
- refinamentos de posição, densidade e hierarquia revelados pelo protótipo/playtest;
- detalhes de acessibilidade dependentes dos componentes e tecnologia escolhidos.

Esses refinamentos podem alterar a aparência concreta sem reabrir os princípios e a arquitetura aprovados, salvo evidência de problema estrutural.

---

## Navegação ilustrada de Atividades — revisão de 22/12/2026

A entrada de Atividades apresenta os sete ofícios como áreas reconhecíveis do mundo, agrupadas em **Coleta** e **Produção**. Cada área usa a arte própria da profissão, nome, nível, XP e um indicador de trabalho ativo quando aplicável. A seleção é feita diretamente por toque ou clique; o bloco selecionado ocupa a largura do grupo e amplia a cena, mantendo o conteúdo e as ações da profissão no mesmo contexto.

A área selecionada para consulta **não é** a atividade em execução. Trocar de bloco altera apenas a consulta: não inicia, interrompe, substitui nem persiste trabalho. O estado de trabalho continua vindo da partida/domínio e os comandos de iniciar/parar permanecem nos controles já existentes, incluindo os fluxos principal, secundário, terciário, prioridade, prestígio, minigames, fabricação, receitas e Jornada.

Recursos e receitas são organizados visualmente em blocos adaptáveis, sem retirar busca, filtro de desbloqueios, requisitos, materiais, quantidades, comparação de equipamento ou ações. Em Android, a área selecionada se empilha verticalmente e os controles mantêm alvos de toque de pelo menos 44 px; em telas largas, a arte e os dados ficam lado a lado. A navegação não depende de dropdown. A arte estática é usada para áreas não selecionadas e para `prefers-reduced-motion`; o GIF suavizado `*-suave.gif`, derivado na preparação do Vite a partir do original, é carregado sob demanda apenas na profissão consultada.

O contexto visual deve acelerar o reconhecimento sem competir com a tarefa. A ilustração não introduz novas regras, itens, recompensas, estados de bloqueio ou recursos de gameplay.


## Extensão da linguagem de áreas visuais — Personagem, Cidade e Aventura (22/12/2026)

A linguagem de mundo vivo deve variar conforme a responsabilidade de cada área. Em Personagem, a efigie e o resumo do legado formam a âncora; abas horizontais conduzem a atributos, equipamento, técnicas, inventário e prestígio. Equipamentos são apresentados como peças inspecionáveis, destacando o item equipado e preservando comparação e reforço. O Inventário continua em grade de slots com inspeção contextual e ação de equipar, sem levar a uma página separada para consultar um objeto.

Na Cidade, a cena de evolução é a fonte visual central: `ResumoDaCidade` seleciona o estágio real do legado e oferece panorama responsivo (incluindo as variantes verticais). Estabelecimentos usam os ícones ilustrados originais de Taverna, Mercado, Ferreiro, Banco, Relicário e Códice. Serviços em desenvolvimento continuam identificados como indisponíveis; o visual não sugere mecânicas que ainda não existem.

Na Aventura, os quatro caminhos aparecem em sequência, cada um com a sua cena; abaixo vêm Dún Liath, Grupo e Desafios. O estado é derivado da partida. Lugar fechado mostra só silhuetas e diz qual chefe vencer. Na Estrada Baixa, herói e lobo se enfrentam em cena, no mesmo lugar antes, durante e depois da luta; os números vêm sempre do registro do domínio, sem inventar inimigos ou recompensas. Desafios usam a progressão real do catálogo e identificam conclusão e andamento.

A coleção de cartas permanece integrada à tela de Atividades por profissão, que é onde os comandos de pacote, equipar e especialização já existem. Não há uma rota independente de Cartas no roteador desta versão. Também não há uma tela independente de Missões: o destino funcional existente é Desafios. A direção visual não deve inventar destinos, catálogos ou conteúdos ausentes do domínio.
