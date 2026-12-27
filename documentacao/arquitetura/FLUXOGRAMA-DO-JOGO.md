# Fluxograma do jogo

Como o Paralaxe funciona, do primeiro toque até a partida salva. Cada desenho é uma imagem. O texto que o gera fica logo abaixo dele, em "Ver o código do desenho": se um dia os dois discordarem, vale o texto.

- Para saber **o que faz um arquivo específico**, abra o [mapa de arquivos](MAPA-DE-ARQUIVOS.md).
- Para saber **onde colocar um arquivo novo**, veja [onde cada coisa fica](../../ARCHITECTURE.md#onde-cada-coisa-fica).

Os caminhos citados sem `pacotes/` ou `servidor/` ficam em `aplicativos/jogo/fonte/`.

1. [As partes do projeto](#1-as-partes-do-projeto)
2. [Abrir o jogo](#2-abrir-o-jogo)
3. [As telas](#3-as-telas)
4. [O que acontece quando se toca em um botão](#4-o-que-acontece-quando-se-toca-em-um-botão)
5. [Trabalho, com o jogo aberto ou fechado](#5-trabalho-com-o-jogo-aberto-ou-fechado)
6. [Luta nos caminhos](#6-luta-nos-caminhos)
7. [Expedição em Dún Liath](#7-expedição-em-dún-liath)
8. [Como um modo alimenta o outro](#8-como-um-modo-alimenta-o-outro)
9. [Conta Google e save na nuvem](#9-conta-google-e-save-na-nuvem)
10. [Do código ao jogo publicado](#10-do-código-ao-jogo-publicado)

## 1. As partes do projeto

A seta quer dizer "usa". As regras não conhecem as telas, então podem ser testadas sozinhas.

<img src="fluxograma/01-partes-do-projeto.webp" alt="As partes do projeto e quem usa quem" width="1153">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  P["principal.tsx<br/>porta de entrada"] --> A["aplicativo/<br/>junta tudo e salva"]
  A --> F["funcionalidades/<br/>telas por assunto"]
  F --> C["compartilhado/<br/>botões, ícones, sons"]
  F --> T["terceiros/<br/>código aberto adaptado"]
  A --> CO["pacotes/conteudo<br/>itens, receitas, inimigos, textos"]
  F --> CO
  A --> D["pacotes/dominio<br/>regras e contas do jogo"]
  F --> D
  CO --> D
  P --> PE["pacotes/persistencia<br/>grava no navegador"]
  PE --> D
  PE --> I["pacotes/interface<br/>contrato do armazenamento"]
  A --> I
  F -. "/api" .-> S["servidor/<br/>conta Google"]
```

</details>

| Quero mudar… | Mexa em |
| --- | --- |
| Preço, dano, tempo, receita, texto de item | `pacotes/conteudo` |
| Uma regra, como XP, sorteio ou limite | `pacotes/dominio` |
| Uma tela | `funcionalidades/` do assunto |
| Botão, cor ou ícone em todo o jogo | `compartilhado/` |
| O formato do save | `pacotes/persistencia` e `pacotes/dominio/fonte/personagem/personagem.ts` |

## 2. Abrir o jogo

<img src="fluxograma/02-abrir-o-jogo.webp" alt="Do site aberto até entrar no jogo" width="547">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Abrir o site]) --> B{Já está aberto<br/>em outra aba?}
  B -- sim --> B1[Aviso de outra aba] --> B2[Jogar nesta aba]
  B -- não --> C[Tela de entrada]
  B2 --> C
  C -- "Entrar como convidado" --> E[Lista de personagens]
  C -- "Continuar com o Google" --> D[Compara os personagens<br/>do navegador e da conta]
  D --> D1{Dúvida que só a<br/>pessoa resolve?}
  D1 -- sim --> D2[Pergunta qual manter<br/>e o que levar] --> E
  D1 -- não --> E
  E -- "nenhum personagem, ou criar outro" --> G[Criação: nome, classe,<br/>presente e confirmação]
  E -- "Continuar jornada" --> H[Lê a partida salva]
  G --> J[[Jogo]]
  H --> I{Está em Dún Liath?}
  I -- sim --> J
  I -- não --> K[Conta o trabalho feito fora]
  K --> L{Rendeu algo<br/>para mostrar?}
  L -- sim --> M[Resumo da volta] --> J
  L -- não --> J
```

</details>

| Etapa | Arquivo |
| --- | --- |
| Uma aba por vez | `aplicativo/abas/` |
| Convidado ou Google | `aplicativo/EntradaDoJogo.tsx`, `funcionalidades/acesso/TelaDeAcesso.tsx` |
| Perguntas da conta | `funcionalidades/conta/PreparoDaConta.tsx` |
| Lista e criação | `funcionalidades/selecao/`, `funcionalidades/criacao/`, `aplicativo/Aplicativo.tsx` |
| Resumo da volta | `funcionalidades/retorno/` |

## 3. As telas

`aplicativo/EstruturaDoJogo.tsx` desenha o cabeçalho e o menu, e só baixa cada tela quando ela é aberta.

<img src="fluxograma/03-telas.webp" alt="As telas ligadas ao menu" width="629">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart LR
  M[[Menu do jogo]] --> P[Personagem]
  M --> AT[Atividades]
  M --> CA[Cartas]
  M --> AV[Aventura]
  M --> CI[Cidade]
  M --> CF[Configurações]
  P --> P1["Ficha, atributos, técnicas,<br/>bolsa, prestígio e conquistas"]
  AT --> AT1["Sete ofícios"]
  AT --> AT2["Vida Real"]
  CA --> CA1["Pacotes e coleção"]
  AV --> AV1["Caminhos e criaturas"]
  AV --> AV2["Dún Liath"]
  CI --> CI1["Mercado, banco, taverna,<br/>obras e códice"]
  CI --> CI2["Quadro de Pedidos,<br/>histórias e amizades"]
  CF --> CF1["Ajuda, aparência, som,<br/>acessibilidade e conta"]
```

</details>

| Tela | Pasta em `funcionalidades/` |
| --- | --- |
| Personagem | `personagem/`, `inventario/`, `conquistas/` |
| Atividades | `atividades/`, `jornada/` |
| Cartas | `cartas/` |
| Aventura | `aventura/`, `animo/`, `clima/` |
| Cidade | `cidade/` |
| Configurações | `configuracoes/`, `conta/`, `guia/`, `glossario/`, `notas/`, `creditos/` |

## 4. O que acontece quando se toca em um botão

Vale para tudo que muda a partida: equipar, vender, trabalhar, abrir carta. A tela só mostra o que já foi salvo.

<img src="fluxograma/04-toque-no-botao.webp" alt="Do toque no botão até a partida salva" width="604">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Toque no botão]) --> B[A tela pede a ação]
  B --> C["Fila: uma ação por vez"]
  C --> D["Pega a última partida salva"]
  D --> E{"A regra permite?<br/>pacotes/dominio"}
  E -- não --> X[Aviso de erro.<br/>Nada muda]
  E -- sim --> F["Atualiza nível, códice, conquistas,<br/>pedidos, amizades e pacotes"]
  F --> G{Salvou no<br/>navegador?}
  G -- não --> X
  G -- sim --> H[A tela mostra o novo estado]
  H --> I[Aviso, som e conquista]
  G -. "se há conta Google" .-> J[Agenda o envio à nuvem]
```

</details>

| Etapa | Arquivo |
| --- | --- |
| Pedidos das telas | `aplicativo/partida/acoesDaCidade.ts`, `acoesDeOficios.ts`, `acoesDoBanco.ts`, `acoesDoPersonagem.ts` |
| Fila | `compartilhado/partida/alteracoesDaPartida.ts` |
| Quem coordena | `aplicativo/partida/useAplicativoDaPartida.ts` |
| Gravação | `pacotes/persistencia/fonte/repositorioDePartidasIndexedDb.ts` |

## 5. Trabalho, com o jogo aberto ou fechado

O jogo não conta segundos: ele compara a hora atual com a última hora salva. Por isso a conta é a mesma com o jogo aberto ou fechado.

<img src="fluxograma/05-trabalho.webp" alt="Como o trabalho rende com o jogo aberto ou fechado" width="518">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Escolher um trabalho]) --> B[Salva o trabalho e a hora]
  B --> C{Quando conferir?}
  C -- "a cada 5 segundos, com o jogo aberto" --> D[Tempo que passou]
  C -- "ao voltar, até o limite de ausência" --> D
  D --> E{Tipo de trabalho}
  E -- coleta --> F["Ciclos completos<br/>viram itens e XP"]
  E -- fabricação --> G["Gasta os materiais<br/>e entrega o produto e XP"]
  F --> H{Coube na bolsa?}
  G --> H2{Há material<br/>e espaço?}
  H -- não --> S[O trabalho para e avisa]
  H2 -- não --> S
  H -- sim --> I["Guarda o que sobrou do tempo<br/>para o próximo ciclo"]
  H2 -- sim --> I
  I --> J[Junta Ânimo e salva]
  J --> C
```

</details>

Durante uma luta ou expedição o trabalho fica pausado e continua depois.

| Etapa | Arquivo |
| --- | --- |
| Tela | `funcionalidades/atividades/TelaDeAtividades.tsx` |
| Conta do período | `aplicativo/partida/partida.ts` |
| Coleta e fabricação | `pacotes/dominio/fonte/oficios/ocioso.ts`, `fabricacao.ts` |
| Pausa nas lutas | `pacotes/dominio/fonte/oficios/continuidade.ts` |
| Ânimo | `pacotes/dominio/fonte/oficios/animo.ts` |
| O que cada trabalho dá | `pacotes/conteudo/fonte/oficios/` |

## 6. Luta nos caminhos

A luta inteira é calculada antes de aparecer. O desenho só mostra o resultado. Se a pessoa ergue a guarda, a conta é refeita daquele instante em diante.

<img src="fluxograma/06-luta-nos-caminhos.webp" alt="Da escolha da criatura ao resultado da luta" width="598">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Escolher a criatura]) --> B[Pausa e salva o trabalho]
  B --> C["Calcula a luta inteira<br/>com um número de sorteio"]
  C --> D[Mostra golpe a golpe]
  D --> E{A pessoa agiu?}
  E -- sim --> C2[Refaz dali em diante] --> D
  E -- "não, até o fim" --> F{Venceu?}
  F -- não --> G[Perde parte das moedas]
  F -- sim --> H[XP e saque]
  H --> I{Tem Ânimo<br/>e houve saque?}
  I -- sim --> J[Gasta 1 Ânimo<br/>e dobra o saque]
  I -- não --> K
  J --> K["Guarda na bolsa.<br/>Sem espaço, vai para o Banco"]
  G --> L[Salva uma única vez]
  K --> L
  L --> M[O trabalho volta]
  M --> N{Venceu e as lutas<br/>seguidas estão ligadas?}
  N -- sim --> B
  N -- não --> O([Resultado])
```

</details>

| Etapa | Arquivo |
| --- | --- |
| Mapa e tela do lugar | `funcionalidades/aventura/caminhos/` |
| Ordem da luta | `funcionalidades/aventura/caminhos/useLutaNoCaminho.ts` |
| Relógio e desenho | `funcionalidades/aventura/masmorra/luta/useLuta.ts`, `funcionalidades/aventura/duelo/` |
| Conta da luta | `pacotes/dominio/fonte/combate/combate.ts` |
| Saque | `pacotes/dominio/fonte/combate/caminhos.ts` |
| Criaturas e prêmios | `pacotes/conteudo/fonte/combate/` |

## 7. Expedição em Dún Liath

O que se acha fica na bolsa da expedição e só passa a ser da pessoa quando ela sai em segurança.

<img src="fluxograma/07-expedicao.webp" alt="Da entrada à saída de Dún Liath" width="1102">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Dún Liath]) --> B{Venceu o lobo<br/>da estrada?}
  B -- não --> B1[Vá aos caminhos]
  B -- sim --> C[Aceitar o contrato] --> D[Escolher a dificuldade<br/>e conferir os suprimentos]
  D --> E[Pausa o trabalho e entra]
  E --> T{Primeira vez?}
  T -- sim --> T1["Escolhe toque ou botões<br/>e faz o treino"] --> F
  T -- não --> F[Sala]
  F --> G{Tipo da sala}
  G -- combate --> H{Venceu?}
  G -- armadilha --> I[Atravessar no tempo certo]
  G -- "tesouro ou secreta" --> K[Achados na bolsa<br/>da expedição]
  G -- evento --> J[Decidir ou procurar] --> K
  G -- recuperação --> L["Descansar e liberar<br/>a saída segura"]
  H -- não --> X[Perde os achados]
  H -- sim --> K
  I --> N
  K --> N{Venceu o chefe?}
  L --> N
  N -- não --> O{Sair agora?}
  O -- "sim, se a saída está liberada" --> P
  O -- não --> Q[Escolher a próxima porta] --> F
  N -- sim --> P[Sai com os achados]
  P --> P1["Achados na bolsa.<br/>Sem espaço, vão para o Banco"] --> R[Salva e o trabalho volta]
  X --> R
```

</details>

Cill Bháite segue o mesmo desenho, sem contrato: abre com a primeira vitória em Dún Liath no Fácil. Lá, duas salas de comporta deixam a água alta ou baixa, e só se alcança a saída que combina com ela. Mira aparece em salas fixas do mosteiro; depois do primeiro chefe em dupla, espera na Taverna.

A partir da sala do chefe não há saída antes da luta. Depois da primeira vitória no Fácil, a **Incursão Automática** faz a viagem sozinha: leva tempo, depende de sorte e nunca tira nada da pessoa.

| Etapa | Arquivo |
| --- | --- |
| Tela | `funcionalidades/aventura/masmorra/BancadaDaMasmorra.tsx` |
| Entrada e treino | `funcionalidades/aventura/masmorra/entrada/`, `treino/` |
| Sala em Phaser | `funcionalidades/aventura/masmorra/palco/` |
| Comandos | `funcionalidades/aventura/masmorra/useMasmorra.ts`, `acoesDaMasmorra.ts` |
| Regras | `pacotes/dominio/fonte/masmorra/` |
| O que muda entre as masmorras | `pacotes/dominio/fonte/masmorra/lugaresDaMasmorra.ts` |
| Mira: cenas, dupla e reencontro | `pacotes/dominio/fonte/masmorra/jornadaDeMira.ts`, `pacotes/conteudo/fonte/masmorra/cenasDeMira.ts` |
| Salas e dificuldades | `pacotes/conteudo/fonte/masmorra/masmorra.ts`, `mosteiro.ts` |

## 8. Como um modo alimenta o outro

<img src="fluxograma/08-ciclo-dos-modos.webp" alt="O que cada modo entrega aos outros" width="887">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  O[Ofícios] -- "comida, poções, peças e Ânimo" --> C[Caminhos]
  O -- "comida, poções, peças e Ânimo" --> D[Dún Liath]
  C -- "espólios para receitas" --> O
  C -- "vencer o lobo abre" --> D
  O -- materiais --> CI[Cidade]
  C -- espólios --> CI
  D -- "vigas e sucata" --> CI
  CI -- "bônus permanente das obras" --> O
```

</details>

As cartas ligam tudo: cada modo dá pacotes, e as cartas melhoram os modos.

<img src="fluxograma/09-ciclo-das-cartas.webp" alt="De onde vêm os pacotes e o que as cartas melhoram" width="806">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  O["Ofícios<br/>níveis"] --> P[Pacotes de cartas]
  C["Caminhos<br/>chefes"] --> P
  D["Dún Liath<br/>dificuldades"] --> P
  Q["Cidade<br/>Quadro de Pedidos"] --> P
  P --> E[Cartas equipadas]
  E --> E1[Trabalho rende mais]
  E --> E2[Luta mais forte]
```

</details>

A ideia por trás do ciclo está em [Ciclo de jogo](../CICLO-DE-JOGO.md).

## 9. Conta Google e save na nuvem

O save principal é sempre o do navegador. A nuvem guarda uma cópia, e sem internet o jogo continua.

<img src="fluxograma/10-conta-e-nuvem.webp" alt="Login com o Google e cópia da partida na nuvem" width="1031">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
sequenceDiagram
  actor P as Pessoa
  participant J as Jogo no navegador
  participant G as Google
  participant S as Servidor da conta
  P->>J: Continuar com o Google
  J->>G: Abre a página de login
  G-->>J: Devolve um comprovante assinado
  J->>S: Envia o comprovante
  S->>G: Busca as chaves e confere
  S-->>J: Abre a sessão em cookie protegido
  J->>S: Pede os personagens da conta
  S-->>J: Lista com a versão de cada um
  Note over J: Só um lado mudou: segue o mais novo.<br/>Os dois mudaram: a pessoa escolhe.
  loop Enquanto joga
    J->>J: Salva no navegador
    J->>S: Envia até 1 minuto depois, ou ao sair da aba
  end
```

</details>

| Etapa | Arquivo |
| --- | --- |
| Login | `funcionalidades/conta/contaGoogle.ts` |
| Comparar e enviar | `funcionalidades/conta/sincronizacao.ts` |
| Conversa com o servidor | `funcionalidades/conta/servidorDaConta.ts` |
| Servidor | `servidor/indice.ts`, `servidor/contaDoJogador.ts` |

## 10. Do código ao jogo publicado

<img src="fluxograma/11-publicacao.webp" alt="Da mudança no código ao jogo publicado" width="477">

<details>
<summary>Ver o código do desenho</summary>

```mermaid
flowchart TD
  A([Mudança em uma branch]) --> B[Pull request]
  B --> C["validar.yml<br/>idioma, análise, tipos,<br/>testes, créditos e compilação"]
  B --> D["capturas-visuais.yml<br/>joga em celular, tablet<br/>e computador"]
  C --> E{Tudo verde?}
  D --> E
  E -- não --> A
  E -- sim --> F[Merge]
  F -- "features/automacaoIA" --> G["Site no Cloudflare"]
  F -- "develop e main" --> H["apk-android.yml<br/>gera o APK"]
```

</details>

`pnpm analisar` também recusa nota de versão esquecida, pasta fora do lugar e mapa de arquivos desatualizado.
