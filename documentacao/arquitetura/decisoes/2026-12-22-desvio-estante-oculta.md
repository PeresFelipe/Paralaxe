# ADR — Desvio opcional da Estante Oculta em Dún Liath

- Data: 22/12/2026
- Estado: proposta em Pull Request para `features/automacaoIA`

## Contexto
O Arsenal Abandonado da dificuldade Fácil era uma sala de tesouro com uma única saída para a Intendência. O domínio já suporta salas secretas, recompensa provisória e extração segura, sem exigir novos campos de save.

## Decisão
Adicionar uma saída opcional do Arsenal para a Estante Oculta, do tipo `secreta`, com retorno à Intendência. Reutilizar a recompensa de sucata e as regras atuais de bolsa, derrota e extração. Preservar o caminho direto.

## Consequências
- Acrescenta escolha exploratória com recompensa incremental e risco já conhecido.
- Não muda combate, economia, balanceamento de inimigos, schema de save ou migração.
- Grafo antigo permanece válido; novas expedições podem explorar o desvio.
- Teste de conteúdo verifica a bifurcação, convergência, integridade de IDs e alcance estrutural do chefe.

## Pesquisa
Machinations — Idle Games and How to Design Them: https://machinations.io/articles/idle-games-and-how-to-design-them
Oxford — Introduction to Game Design, Player Motivation: https://oxford.edu.eu/training/introduction-to-game-design/3/
Kenney — Game Assets All-in-1, CC0: https://kenney.itch.io/kenney-game-assets (consultado, não integrado).
