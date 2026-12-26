# Paralaxe: regras para quem altera o projeto

## Notas de atualização (obrigatório)

Toda branch que muda o jogo precisa, antes do commit final:

1. subir a versão em `package.json` e `aplicativos/jogo/package.json`, com o mesmo número;
2. abrir a seção dessa versão no topo de `NOTAS-DE-ATUALIZACAO.md`, separando `### Novidades` e `### Correções`.

Escreva para quem joga: o que mudou, em frases curtas, sem termos técnicos e sem dados pessoais. Não descreva como explorar uma falha de segurança.

A tela em Configurações → Sobre lê esse mesmo arquivo; não copie as notas para o código. `ferramentas/verificacoes/verificarNotas.mjs` recusa a proposta que esquecer a nota.

## Antes de publicar

Arquivo novo de código começa com `@file` e o que ele faz; depois rode `pnpm mapa`.

Rode `pnpm verificar` e `pnpm compilar`. Commits, pastas novas e textos são em português.
