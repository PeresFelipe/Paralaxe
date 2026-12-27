# Cores do texto

A cor destaca o que pede atenção; o restante do texto continua neutro. Ela sempre acompanha a palavra e nunca é o único sinal.

| Tom | Cor | Quando usar |
| --- | --- | --- |
| `perigo` | vermelho | dano sofrido, derrota, Bolsa em risco, material ou moeda em falta, espaço cheio, erro |
| `atencao` | amarelo | golpe anunciado, crítico, requisito, trabalho pausado, pouco espaço, vida pela metade |
| `ganho` | verde | vitória, cura, XP, melhoria, requisito cumprido, equipamento incomum |
| `raro` | azul | equipamento raro |

- As regras ficam em `aplicativos/jogo/fonte/compartilhado/apresentacao/tons.ts` e as cores, por tema, em `compartilhado/estilos/tokens.css` (`--tom-*`).
- Para usar: `data-tom="perigo"` no elemento de texto.
- Mensagens de erro usam `role="alert"` e ficam vermelhas; o aviso no topo recebe o rótulo "Não deu certo".
- Material suficiente fica neutro, para o que falta aparecer primeiro.
- Contraste mínimo: 4,5:1 nos dois temas.
