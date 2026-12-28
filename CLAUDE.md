# Paralaxe: regras para quem altera o projeto

Começando uma conversa nova? Leia [Continuidade](documentacao/CONTINUIDADE.md): onde o trabalho parou, o que espera resposta e como o dono gosta de trabalhar. O [índice da documentação](documentacao/README.md) leva ao resto.

## Conversa

- Responda em português do Brasil, com frases curtas e palavras simples.
- Se o pedido for só sugerir, validar ou pesquisar, não altere o código.

## Branches e publicação

- Trabalhe em uma branch nova, saída de `features/automacaoIA`, com PR para ela. Se já houver um PR aberto e o pedido for "nessa mesma branch", continue nele.
- Só faça merge quando o dono pedir. Mudança em `features/automacaoIA` vai direto para o site público.
- `develop` e `main` só mudam a pedido.
- Não reescreva o histórico nem altere configurações do GitHub ou do Cloudflare sem pedido claro.
- Antes de apagar algo que você não criou, olhe o que é e pergunte.

## Notas de atualização (obrigatório)

Toda branch que muda o jogo precisa, antes do commit final:

1. subir a versão em `package.json` e `aplicativos/jogo/package.json`, com o mesmo número;
2. abrir a seção dessa versão no topo de `NOTAS-DE-ATUALIZACAO.md`, separando `### Novidades` e `### Correções`.

Escreva para quem joga: o que mudou, em frases curtas, sem termos técnicos e sem dados pessoais. Não descreva como explorar uma falha de segurança.

A tela em Configurações → Sobre lê esse mesmo arquivo; não copie as notas para o código. `ferramentas/verificacoes/verificarNotas.mjs` recusa a proposta que esquecer a nota.

## Privacidade e segurança

- O repositório é público. E-mails, chaves e senhas nunca entram em código, teste, documento, commit ou PR, nem são pedidos na conversa.
- O modo de testes e o painel de observação dependem do segredo `EMAILS_DO_MODO_DE_TESTES`, que existe só no Cloudflare.
- Mudou o que o jogo coleta ou envia? Atualize `aplicativos/jogo/publico/privacidade.html` na mesma mudança.
- Dados de saúde da Vida Real ficam só no aparelho.

## Regras do jogo

- Sem cobrança para voltar: nada de sequência de dias, prêmio que some ou aviso que gera culpa. Ver [Ciclo de jogo](documentacao/CICLO-DE-JOGO.md).
- Não prometa na tela conteúdo que ainda não existe.
- A história não revela quem rompeu o tratado nem quem fechou as comportas. Matar ou poupar não recebe julgamento nem saque melhor.
- Save antigo precisa continuar abrindo.

## Aparência e recursos

- Pixel art é a linguagem principal. Uma ação principal por tela, pouco texto e nada de aparência genérica.
- Celular primeiro: confira 320 e 390 de largura, computador e os temas claro e escuro.
- Medidas e cores só pelos tokens; botões e campos só pelo kit de `compartilhado/componentes/interface`.
- Imagem, som ou código de fora só com licença que permita uso comercial, e com crédito registrado. Licença em dúvida: não use e avise. Arte feita com IA precisa ser declarada nos créditos.

## Antes de publicar

Arquivo novo de código começa com `@file` e o que ele faz; depois rode `pnpm mapa`.

Rode `pnpm verificar` e `pnpm compilar`. Mudança visual também precisa ser vista no navegador. Commits, pastas novas e textos são em português; o assunto do commit começa com o tipo, como `funcionalidade:`, `correcao:` ou `documentacao:`.

Ao terminar um trabalho grande, atualize [Continuidade](documentacao/CONTINUIDADE.md) e [Estado atual](documentacao/implementacao/ESTADO-ATUAL.md).
