# Revisão de telas

Passagem por todas as telas, no celular e no computador, com jogo novo e com tudo liberado. Cada tela foi fotografada e medida antes e depois.

## Texto

| Tela (celular) | Palavras antes | Palavras depois |
| --- | ---: | ---: |
| Todas, jogo novo | 2.913 | 1.710 |
| Luta da Estrada Baixa | 273 | 46 |
| Masmorra (entrada) | 156 | 53 |
| Cartas · coleção | 160 | 64 |
| Forja | 181 | 113 |
| Grupo | 138 | 75 |
| Arquivo, jogo novo | 136 | 26 |
| Arquivo, tudo descoberto | 4.318 | 16 |

O Banco cheio caiu de cerca de 26.900 px para 13.900 px de altura, com a mesma lista de itens.

## Regras seguidas

- Uma informação aparece uma vez por tela. O que já está no cabeçalho não se repete no conteúdo.
- Texto sobre o desenvolvimento do jogo não vai para a tela.
- Botão bloqueado vem com o motivo ao lado.
- Listas longas começam fechadas ou têm busca: Arquivo, Banco e Jornada.
- Telas internas têm um único caminho de volta, no topo: `← Cidade` ou `← Aventura`.

## Alinhamento

- O ícone da bolsa saía do centro porque o recuo do tamanho do botão vencia o do quadrado.
- As abas de Personagem tinham o mesmo problema no celular.
- Os ícones de Vida, Mana, Fôlego e Moeda invadiam o rótulo.
- Cartões, cenas e botões tinham cantos opostos com raios diferentes.
- Títulos e parágrafos dentro de cartões herdavam a margem padrão do navegador.
- A barra de espaço da bolsa terminava antes da borda.
- O nome do ingrediente caía para baixo do próprio ícone.
- No celular de 320 px, os rótulos do cabeçalho e as medalhas de Prestígio não cabiam na própria caixa.

As correções comuns ficam no fim de `mundo-vivo.css` e nos valores de `tokens.css`.
