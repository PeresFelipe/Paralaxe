# ADR-0001 — Composição contextual e apresentação das cartas do Paralaxe

> Registro histórico. As regras em vigor estão em [Sistema de cartas](../../implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md).

- Status: Aceito
- Data: 20/12/2026
- Contexto: redesign arquitetural de UI/UX a partir do snapshot `ce921952edd3ae19cb5acc638e611562ecde953d`.

## Contexto

O shell React reúne quatro destinos principais com subfluxos de personagem, ofícios, aventura e cidade. As regras da partida ficam em `@paralaxe/dominio`; os catálogos ficam em `@paralaxe/conteudo`; a persistência local serializa alterações em fila. A interface contém identidade visual preexistente (dark fantasy, Antiquity Print, arte contextual, molduras, ícones e paleta semântica), mas algumas áreas usam painéis de informação com composição muito semelhante.

O domínio de cartas já implementa pacote de três cartas, 14 cartas catalogadas, duas raridades, duplicatas convertidas em fragmentos, três fragmentos por pacote e um slot por profissão. A camada de apresentação da abertura era somente uma mensagem textual.

## Decisão

1. Preservar a identidade e a hierarquia de cores existentes. Remodelar composição por finalidade, não trocar a identidade por um template.
2. Tratar as cartas como objetos colecionáveis individuais, e o pacote como uma sequência de revelação de três resultados.
3. Retornar à UI somente os dados de revelação já calculados pelo domínio e já persistidos pela fila da partida. A tela não sorteia cartas nem concede fragmentos.
4. Exibir profissão, raridade, nome, efeito real e se a carta é nova ou duplicada. Estado equipado é obtido do save e não altera a recompensa.
5. Manter os componentes específicos por tela e CSS Modules; usar o shell global apenas para comportamento compartilhado de navegação, HUD, sobreposições e breakpoints.
6. Usar interação e movimento com degradação por `prefers-reduced-motion`. A abertura não deve adicionar dependência de animação, som, haptics ou chamada remota.
7. Preservar IndexedDB, esquema de partida, migrações, domínio e contratos de combate/progressão.

## Consequências

- A abertura deixa de ser uma mensagem sem hierarquia e passa a produzir uma confirmação visual do resultado que já foi salvo.
- O componente de revelação é apresentação pura; não conhece repositório, semente nem regra de duplicata.
- Os cartões de coleção terão semântica e responsividade próprias, sem reaproveitar o cartão genérico do design system por conveniência.
- A ordem atual das folhas CSS e tokens permanece, evitando reescrever a cascata global.

## Alternativas rejeitadas

- **Trocar todo o tema:** rejeitado, pois o código e capturas mostram ativos e linguagem reconhecíveis do Paralaxe.
- **Adicionar novas raridades/efeitos/animações de loot:** rejeitado, pois seriam mecânicas novas não definidas no domínio.
- **Usar dashboard universal de cards:** rejeitado, pois telas de ofício, inventário, personagem e mapa possuem tarefas distintas.
- **Mover a lógica de sorteio para React:** rejeitado, pois violaria a fronteira domínio/presentação e poderia duplicar recompensas.
