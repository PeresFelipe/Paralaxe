# Aba Personagem

Cinco abas sempre visíveis: Herói, Atributos, Técnicas, Bolsa e Prestígio. O número em cada uma conta o que espera uma decisão.

- **Herói** junta a antiga Visão Geral e o Equipamento. As peças ficam em volta do personagem; tocar numa mostra as trocas e o que muda antes de equipar. A seta verde marca espaço com peça melhor na bolsa.
- **Peça melhor** é só a que ganha algo sem perder nada (`personagem/pecas.ts`). Arma de outro tipo de dano nunca é sugerida.
- **Atributos** explica o uso de cada um e quanto rende um ponto, com a conta do combate. Aceita +1, +5 ou tudo; a sugestão segue a proporção inicial da classe.
- **Técnicas** permite trocar a ordem, guardar e usar as já aprendidas (`configurarHabilidadesAtivas`, no domínio). Antes, Guarda Instintiva era aprendida e não podia ser equipada.
- **Bolsa** mostra só os desenhos, com busca sem acentos e detalhe fixo.
- **Prestígio** abre um caminho da árvore por vez.

`compararEstatisticas` (pacote de conteúdo) é a fonte única das comparações da ficha, da bolsa e da fabricação.
