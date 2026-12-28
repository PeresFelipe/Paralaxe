# Documento de Concepção do Jogo — Especificação do Jogo

> **Este documento é a fonte canônica das regras de negócio, sistemas, conteúdo, princípios de design e requisitos arquiteturais agnósticos de tecnologia do jogo.**
>
> Ele não descreve escopo de versões, valores provisórios de balanceamento, cenários de teste, critérios de aceite de uma versão específica nem escolhas concretas de conjunto de tecnologias. Esses itens pertencem aos documentos apropriados de configuração ou implementação.

---

# 1. Nome do jogo

**Nome:** Paralaxe.

**Slogan:** A definir.

---

# 2. Definições gerais

## Tags

`Progressão automática` `RPG` `Fantasia sombria` `Conectado` `Economia` `Fabricação` `Masmorras` `Mercado`

## Ambição

Criar um Ocioso RPG de longa duração, com progressão profunda, liberdade de configuração, exploração de um mundo em decadência, Masmorras com identidade própria, itens raros e uma interface elegante, simples e padronizada.

O jogo deve ser modular, fácil de manter e preparado para receber novos conteúdos sem exigir reconstrução dos sistemas centrais.

## Resumo

O jogador controla um único personagem principal que chega a um mundo em crise.

Enquanto tenta sobreviver e evoluir, desenvolve todas as Profissões disponíveis, distribui atributos, fabrica equipamentos, enfrenta inimigos, explora Masmorras, toma decisões narrativas e descobre gradualmente as camadas históricas e políticas do mundo.

O personagem pode realizar Prestígios, formar Grupo com parceiros encontrados durante a jornada e conquistar Relíquias extremamente raras.

## Referências

- **Melvor Idle:** progressão por Profissões e atividades automáticas.
- **Dark Souls 1:** atmosfera, início por classe e presente, liberdade de configuração e mundo decadente.
- **Tolkien:** construção de mundo, povos, eras, conflitos e história antiga.
- **Mundo of Warcraft:** identidade própria de cada Masmorra e Chefe.
- **Apple:** arquitetura de informação, clareza, hierarquia, consistência, previsibilidade e revelação progressiva.
- **Nintendo:** aprender jogando, resposta imediato, experimentação segura e qualidade de microinterações.
- **Hideo Kojima — Metal Gear Solid 4 / Death Stranding:** informação contextual orientada ao estado, preparação como jogabilidade, planejamento, risco e transições de contexto.

As referências de UX representam princípios de experiência; não implicam copiar identidade visual, componentes, recursos visuais ou linguagem de marca.

## Plataformas e apresentação

Plataformas previstas:

- **Web**, como experiência primária;
- **Computador**, preservando a mesma experiência de jogo quando empacotada como aplicação;
- **Celular**, como plataforma futura com adaptação de interface quando necessário.

Direção de apresentação aprovada:

> **Web como prioridade, 2D e centrado na interface.**

O jogo deve priorizar interface rica, legível e responsiva, animações suaves, microinterações e resposta claro. Ambiente 3D não é requisito estrutural da experiência.

---

# 3. Princípios centrais

> **A classe define o começo, não o destino do personagem.**

> **O jogador aprende jogando; nenhum sistema avançado é explicado antes de se tornar relevante.**

> **Poucas Profissões, cada uma ampla e profunda.**

> **Atividade automática entrega aquilo que o jogador escolheu produzir, não uma loteria de subprodutos desconectados.**

> **Prestígio deve mudar a forma de executar um sistema, não apenas aumentar números.**

> **O jogador não precisa executar cada ataque, mas preparação, configuração e decisões devem determinar o resultado.**

> **Jogar ativamente concede controle, não ações extras.**

> **Quanto mais perigosa uma habilidade, mais legível ela deve ser.**

> **A geração procedural muda o caminho, mas nunca contradiz a história do local.**

> **Escolhas narrativas mudam estados e caminhos; não escolhem entre “recompensa” e “castigo moral”.**

> **A primeira Masmorra não revela a verdade; ela apenas cria a primeira rachadura na versão que o jogador recebeu.**

---

# 4. Nível geral e atributos

## Nível geral

O personagem possui nível geral de **1 a 99**.

Experiência geral pode vir de:

- atividades;
- combate;
- missões;
- conquistas;
- progressão das Profissões.

A cada nível geral ganho:

> **+1 ponto de atributo.**

A curva numérica de XP é um dado de balanceamento e deve ser mantida fora desta especificação até ser promovida a valor definitivo.

## Atributos

Existem exatamente sete atributos:

- **Vitalidade:** Vida e sobrevivência;
- **Mente:** Mana e sustentação mágica;
- **Vigor:** Fôlego e sustentação física;
- **Força:** requisitos e escalonamento físico apropriado;
- **Destreza:** requisitos e escalonamento apropriado, Precisão, crítico e velocidade;
- **Inteligência:** Magias e dano Arcano;
- **Fé:** Milagres, cura e dano Sagrado.

## Recursos principais

O personagem utiliza somente:

- **Vida**;
- **Mana**;
- **Fôlego**.

Relação principal:

```text
Vitalidade → Vida
Mente      → Mana
Vigor      → Fôlego
```

Mana não é exclusiva de Magos.

Mente e Vigor não precisam aumentar dano diretamente. Sua identidade principal é sustentação de recursos.

## Liberdade de configuração

Classes, equipamentos e habilidades podem possuir afinidades e requisitos, mas nenhum caminho é permanentemente bloqueado pela classe inicial.

Um Guerreiro pode investir em Inteligência ou Fé; um Mago pode investir em Força; qualquer personagem pode se tornar híbrido quando cumprir os requisitos necessários.

## Requisitos e escalonamento

Armas, equipamentos e habilidades podem possuir requisitos de atributos e escalonamento.

Exemplo conceitual:

```text
Lâmina Arcana
Força         C
Destreza      D
Inteligência  A
```

A eficiência final depende da versão construída pelo jogador.

Os multiplicadores exatos de escalonamento, fórmulas de recursos, Defesa, Precisão, crítico e velocidade são parâmetros de balanceamento e não regras estruturais do GDD.

---

# 5. Classes iniciais

## Regra principal

Cada classe altera somente:

1. distribuição inicial de atributos;
2. equipamento inicial;
3. habilidade inicial.

Nenhuma classe bloqueia permanentemente atributos, armas, equipamentos, Profissões, categorias de habilidade ou caminhos de configuração.

Todas usam o mesmo orçamento inicial de **35 pontos distribuídos entre os sete atributos**.

## Distribuições de referência

| Classe | VIT | MEN | VIG | STR | DEX | INT | FAI |
|---|---:|---:|---:|---:|---:|---:|---:|
| Guerreiro | 7 | 2 | 7 | 8 | 4 | 2 | 5 |
| Mago | 4 | 8 | 3 | 2 | 3 | 10 | 5 |
| Caçador | 5 | 3 | 6 | 4 | 10 | 2 | 5 |
| Acólito | 5 | 8 | 4 | 3 | 2 | 3 | 10 |
| Ladino | 4 | 3 | 7 | 3 | 11 | 4 | 3 |
| Errante | 5 | 5 | 5 | 5 | 5 | 5 | 5 |

As distribuições podem ser alteradas por balanceamento sem mudar o princípio das classes.

## Identidade inicial

### Guerreiro

- corpo a corpo;
- sobrevivência;
- Força e Vigor;
- começa com arma física, escudo e proteção física;
- habilidade inicial Física Agressiva.

### Mago

- Mana;
- Inteligência;
- acesso imediato a dano mágico;
- começa com Cajado e vestes;
- habilidade inicial Magia Agressiva.

### Caçador

- Destreza;
- Precisão;
- combate à distância;
- começa com Arco e proteção leve;
- habilidade inicial Física Agressiva à distância.

### Acólito

- Fé;
- cura, defesa e suporte;
- começa com arma simples, Catalisador e vestes;
- habilidade inicial Milagre Defensivo.

### Ladino

- Destreza;
- crítico e velocidade;
- começa com Adaga e proteção leve;
- habilidade inicial Física Agressiva.

### Errante

- equilíbrio;
- nenhum atributo inicialmente atrasado;
- começa com arma versátil e proteção básica;
- habilidade inicial Universal.

## Habilidades iniciais

Habilidades recebidas na criação **não são exclusivas permanentemente da classe**. Outros personagens podem aprendê-las posteriormente se cumprirem os requisitos.

O equipamento recebido na criação pode ser fixo, sem RNG procedural, para preservar uma largada previsível.

---

# 6. Presentes iniciais

## Regra principal

> **A classe define como o personagem começa a lutar; o presente define uma pequena vantagem, conveniência ou curiosidade com a qual ele começa a jornada.**

Existem sete opções:

| Presente | Função |
|---|---|
| Chave Enferrujada | exploração e segredo |
| Bolsa de Moedas | vantagem econômica inicial |
| Frasco Carmesim | emergência de sobrevivência |
| Anel do Viajante | pequeno bônus versátil enquanto equipado |
| Pedra Sem Nome | lore e conteúdo secreto |
| Kit de Sobrevivência | consumíveis normais |
| Nenhum Presente | nenhuma vantagem |

## Regras por presente

### Chave Enferrujada

Pode abrir antecipadamente sala, cofre, caminho ou evento opcional. A recompensa nunca pode ser essencial para progressão.

Em Dún Liath, pode permitir acesso antecipado aos **Aposentos do Oficial**. Outra forma de acesso deve existir posteriormente.

### Bolsa de Moedas

Concede dinheiro inicial. Sua vantagem perde importância naturalmente conforme a economia cresce.

### Frasco Carmesim

Consumível raro de emergência. Não concede progressão permanente e pode ser obtido novamente no mundo.

### Anel do Viajante

Ocupa espaço normal de Anel e aumenta Vida, Mana e Fôlego máximas enquanto equipado. Não é Relíquia e deve ser naturalmente substituído pela progressão.

### Pedra Sem Nome

Objeto ligado a lore, diálogo, evento, civilização antiga ou conteúdo secreto. Não concede vantagem obrigatória de progressão.

Guarda sete memórias de Dún Liath: uma no Arquivo Partido e uma em cada evento-base (§32), pela escolha **Escutar a pedra**. Precisa estar na bolsa. Ouvir devolve um pouco de Mana e Fôlego naquela expedição e registra a memória no Códice, mesmo após uma derrota. Com as sete, a pedra lembra o próprio nome e libera a conquista **O nome da pedra** (60 moedas).

Quem escolheu outro presente a encontra na Estante Oculta. As memórias não dizem quem rompeu o tratado (§27).

### Kit de Sobrevivência

Contém somente consumíveis normais que podem ser obtidos por outros meios.

### Nenhum Presente

Não concede compensação escondida.

## Limites dos presentes

Nenhum presente pode conceder:

- Relíquia;
- material obrigatório de reforço +2;
- habilidade permanentemente exclusiva;
- ponto permanente de atributo;
- Ponto de Prestígio;
- bônus permanente de XP;
- item globalmente limitado;
- equipamento destinado a dominar grande parte da progressão.

---

# 7. Profissões

## Filosofia

O jogo possui exatamente sete Profissões:

1. **Mineração**;
2. **Lenhador**;
3. **Pesca**;
4. **Herbologia**;
5. **Metalurgia**;
6. **Forja**;
7. **Culinária**.

Técnicas internas não criam novas Profissões. Forja, por exemplo, pode incluir Ferraria, Couraria, Tecelagem, Arquearia e Ourivesaria.

## Regra global das atividades automáticas

> **Atividades Ocioso não geram recompensas secundários aleatórios. Cada atividade entrega apenas seu recurso ou produto definido, além de XP e possíveis unidades adicionais desse mesmo resultado.**

## Comunicação de progresso Ocioso

> **Toda atividade automática ativa deve comunicar progresso temporal de forma contínua e inequívoca. A interface mostra o avanço da ação atual, o resultado esperado da próxima conclusão e resposta quando o ciclo termina. Uma atividade que não avança deve explicar objetivamente o motivo.**

O jogador deve conseguir perceber três escalas de progresso quando pertinentes:

```text
AGORA
progresso da ação atual e tempo até a próxima conclusão

SESSÃO
resultado acumulado desde o início da atividade ou recorte atual

LONGO PRAZO
nível e progresso da Profissão
```

Em Coleta, a conclusão de um ciclo comunica o recurso e XP recebidos. Em Produção, a conclusão comunica de forma compreensível a transformação de materiais em produto e XP.

Quando uma Produção não puder continuar por falta de materiais, requisito ou outra causa conhecida, o estado deve ser explicitamente comunicado; uma barra parada nunca deve ser a única indicação.

> **O progresso da atividade atual permanece perceptível enquanto o jogador navega por outras áreas seguras.**

Coleta:

```text
Escolher recurso
↓
aguardar ação
↓
receber recurso escolhido + XP
↓
repetir automaticamente
```

A quantidade-base normal é 1 unidade garantida por ciclo. Ferramentas, Prestígios e outros efeitos podem conceder unidades adicionais **do mesmo resultado**.

Materiais especiais devem possuir fontes explícitas, como:

- atividades próprias;
- receitas;
- Masmorras;
- Chefes;
- eventos;
- exploração;
- missões;
- conteúdo de Prestígio.

O jogador deve conseguir descobrir onde buscar um material.

## Produção

Metalurgia, Forja e Culinária utilizam receitas determinísticas:

```text
Selecionar receita
↓
consumir materiais definidos
↓
aguardar produção
↓
receber produto definido + XP
↓
repetir enquanto houver materiais
```

Produção normal não falha.

Produtos intermediários são receitas ou atividades explícitas, nunca subprodutos aleatórios.

## Uma atividade automática por vez

No estado normal, o personagem executa uma atividade automática por vez. Prestígios podem ampliar essa capacidade de maneira explícita.

## Ferramentas de coleta

Separadas dos equipamentos de combate e sem durabilidade:

- Mineração → Picareta;
- Lenhador → Machado de Corte;
- Pesca → Equipamento de Pesca;
- Herbologia → Kit de Herbologia.

Metalurgia e Culinária não possuem ferramenta equipável própria. Forja é uma Profissão de produção.

Ferramentas podem afetar:

- velocidade;
- quantidade;
- chance de unidade adicional do mesmo resultado;
- XP da Profissão.

Fontes regulares de ferramentas:

1. Forja;
2. Masmorras.

Ferramentas normais utilizam o mesmo princípio procedural dos equipamentos normais.

## Minigames

Cada Profissão pode possuir um minigame temático periódico e opcional.

> **O Ocioso gera a oportunidade; a interação ativa permite aproveitá-la melhor.**

Bom desempenho pode melhorar temporariamente eficiência, velocidade, quantidade, unidade adicional do mesmo resultado ou XP.

Desempenho ruim nunca faz a produção Ocioso normal falhar.

Direções:

- Mineração → pontos de fraqueza da rocha;
- Lenhador → direção/timing de cortes;
- Pesca → fisgada e tensão da linha;
- Herbologia → Identificação e Extração;
- Metalurgia → Controle de Fundição;
- Forja → Martelamento;
- Culinária → Sequência e Timing.

---

# 8. Convergência da progressão inicial

O início apresenta escolha livre entre Mineração, Lenhador, Pesca e Herbologia.

> **Não pode existir uma coleta inicial secretamente correta.**

Todas devem produzir preparação útil para o primeiro arco de combate:

```text
Mineração → material → Metalurgia/Forja → reforço/equipamento → combate
Lenhador → material → Forja → equipamento/ferramenta → combate
Pesca → alimento → Culinária → preparação → combate
Herbologia → preparado → Culinária → recuperação/preparação → combate
```

Equivalência entre rotas significa **valor de preparação**, não bônus idênticos.

Uma rota pode gerar equipamento permanente; outra pode gerar sustain, recuperação ou preparação temporária.

Nenhuma rota deve exigir grind desproporcional ou troca obrigatória para outra Profissão para continuar o introdução.

---

# 9. Progressão das Profissões

Cada Profissão possui nível 1–99 e Prestígio I–III.

## Prestígio de Profissão

Ao prestigiar:

- a Profissão retorna ao nível 1;
- o antigo endgame torna-se o novo ponto de entrada;
- a progressão aumenta em profundidade e possibilidades.

> **O antigo endgame se torna o novo início.**

## Evolução mecânica por Prestígio

```text
Normal        → 1 atividade ou linha
Prestígio I   → 2 simultâneas
Prestígio II  → 2 simultâneas + prioridade avançada
Prestígio III → 3 simultâneas
```

Prestígio I possui uma atividade principal e uma secundária em eficiência reduzida.

Prestígio II permite configurações como:

- Equilibrado;
- Prioridade Principal;
- Prioridade Secundária.

Prestígio III permite três atividades individualmente desbloqueadas.

Percentuais exatos são dados de balanceamento.

Nomes temáticos do P1:

- Mineração — Extração Dupla;
- Lenhador — Corte Duplo;
- Pesca — Linha Dupla;
- Herbologia — Coleta Dupla;
- Metalurgia — Fundição Paralela;
- Forja — Produção Paralela;
- Culinária — Preparo Paralelo.

---

# 10. Convenção de nomenclatura

O mundo possui identidade atlântica sombria, inspirada culturalmente na transição entre tradições célticas e nórdicas, sem representar literalmente Irlanda, Islândia ou outro país real.

Recursos e nomes culturalmente importantes podem usar idiomas coerentes com a camada histórica do conteúdo, principalmente irlandês na vertente céltica e islandês/nórdico quando outra camada justificar.

Regras:

> **Nome diferente, visual familiar.**

> **A mesma coisa sempre recebe o mesmo nome.**

> **Nunca usar uma palavra estrangeira quando ela só torna uma informação de sistema mais difícil de entender.**

> **A origem linguística de um nome pode funcionar como pista cultural ou histórica.**

Termos funcionais permanecem em português: Mineração, Forja, Prestígio, Vida, Ameaça, Fácil, Normal etc.

Descrições e efeitos permanecem em português.

Nomes sobrenaturais, históricos, divinos ou míticos representam associações culturais e não comprovam a origem objetiva do recurso ou a existência literal de determinada tradição.

Regra prática:

> **O nome pode ser estranho; a função precisa ser compreensível.**

Exemplos:

- Dún Liath — A Fortaleza Cinzenta;
- Fairtheoir — O Último Vigia;
- Cosantóir — Protetor da Passagem.

---

# 11. Recursos das Profissões de coleta

## Mineração

Progressão temática:

```text
Normal        → Natureza
Prestígio I   → Sobrenatural
Prestígio II  → Guerra
Prestígio III → Divindades
```

### Normal

| Nível | Recurso | Equivalente |
|---:|---|---|
| 1 | Cloch | Pedra |
| 10 | Stán | Estanho |
| 20 | Copar | Cobre |
| 30 | Iarann | Ferro |
| 45 | Luaidhe | Chumbo |
| 60 | Airgead | Prata |
| 75 | Ór | Ouro |
| 90 | Grianchloch | Quartzo |

### Prestígio I

`Grianchloch → Scáth → Gealach → Fuil → Cuimhne → Anam → Réalta`

Níveis: `1, 15, 30, 45, 60, 75, 90`.

### Prestígio II

`Réalta → Cath → Luaith → Mionn → Créacht → Fothrach → Cogadh`

Leitura: **Batalha → Cinzas → Juramentos → Feridas → Ruínas → Guerra**.

### Prestígio III

`Cogadh → Brigid → Nuada → Goibniu → Lugh → Mórrigan → Dagda`

Nomes divinos são associações culturais, não confirmação objetiva de divindades.

> **Um material possui função econômica e de fabricação própria; nível de desbloqueio não representa uma escala absoluta de superioridade.**

## Lenhador

```text
Normal        → Floresta Natural
Prestígio I   → Floresta Sobrenatural
Prestígio II  → Eras Antigas
Prestígio III → Árvores Sagradas
```

### Normal

`Giúis → Beith → Fearn → Saileach → Coll → Fuinseog → Dair → Iúr`

Níveis: `1, 10, 20, 30, 45, 60, 75, 90`.

### Prestígio I

`Iúr → Ceo → Oíche → Draíocht → Aisling → Spiorad → Síoraí`

### Prestígio II

`Síoraí → Treibh → Dún → Ríocht → Ríshliocht → Oidhreacht → Seanchas`

### Prestígio III

`Seanchas → Bile → Eó Mugna → Bile Tortan → Eó Rossa → Craeb Dáithí → Craeb Uisnig`

Recursos antigos continuam relevantes em receitas de endgame.

## Pesca

```text
Normal        → Águas Naturais
Prestígio I   → Águas Sobrenaturais
Prestígio II  → Mar de Guerra
Prestígio III → Lendas das Águas
```

### Normal

`Scadán → Breac → Sairdín → Ronnach → Trosc → Bradán → Tuinnín → Doingean`

Níveis: `1, 10, 20, 30, 45, 60, 75, 90`.

### Prestígio I

`Doingean → Tonn → Solas → Taibhse → Lasair → Stoirm → Doimhneacht`

### Prestígio II

`Doimhneacht → Ancaire → Cabhlach → Ruathar → Raic → Báite → Uaigh`

### Prestígio III

`Uaigh → Each Uisce → Dobhar-chú → Murúch → Tarbh Uisce → Ollphéist → Muirdris`

> **A cultura dá nome ao desconhecido; o nome não prova que a lenda seja verdadeira.**

> **O peixe determina a função da receita, não apenas sua potência.**

## Herbologia

```text
Normal        → Flora Natural
Prestígio I   → Flora Sobrenatural
Prestígio II  → Flora do Norte: Fogo e Gelo
Prestígio III → Oráculos e Destino
```

### Normal

`Neantóg → Seamair → Caisearbhán → Fraoch → Aiteann → Raithneach → Sáiste → Marós`

### Prestígio I

`Marós → Drúcht → Suan → Cogar → Rún → Beatha → Bás`

### Prestígio II

`Bás → Mosi → Þoka → Ís → Aska → Hraun → Eldur`

### Prestígio III

`Eldur → Seiður → Völva → Urðr → Verðandi → Skuld → Örlög`

---

# 12. Metalurgia

> **Mineração descobre os materiais. Metalurgia descobre o que é possível fazer com eles.**

A mesma matéria mantém sua identidade quando apenas processada: `Iarann → Lingote de Iarann`.

Um novo nome aparece quando o processo cria um material realmente novo, como uma liga.

Sem subprodutos aleatórios e sem ferramenta equipável própria.

## Normal

1. Cloch Tratada;
2. Lingote de Stán;
3. Lingote de Copar;
4. Cré-Umha;
5. Fundição Pesada;
6. Cruach;
7. Metais Nobres;
8. Grianchloch Refinado.

Marcos: `1, 10, 20, 30, 45, 60, 75, 90`.

## Prestígio I

`Grianchloch Refinado → Liga de Scáth → Liga de Gealach → Liga de Fuil → Cuimhne Estabilizado → Liga de Anam → Liga de Réalta`

## Prestígio II

`Liga de Réalta → Liga de Cath → Vidro de Luaith → Liga de Mionn → Liga de Créacht → Fothrach Reforçado → Liga de Cogadh`

## Prestígio III

`Liga de Cogadh → Liga de Brigid → Liga de Nuada → Liga de Goibniu → Liga de Lugh → Liga de Mórrigan → Liga de Dagda`

---

# 13. Forja

> **Metalurgia cria os materiais. Forja transforma esses materiais em possibilidades de configuração.**

Forja inclui técnicas internas como Ferraria, Couraria, Tecelagem, Arquearia e Ourivesaria.

## Normal

`Trabalho Básico → Reforços e Couraria → Tecelagem → Arquearia → Ferraria Avançada → Ourivesaria → Construção Híbrida → Obra-Prima`

## Prestígio I

`Reforço Sobrenatural → Vinculação → Condução → Têmpera Reativa → Estrutura Híbrida → Forja Espiritual → Obra-Prima Sobrenatural`

## Prestígio II

`Forja de Campanha → Reforço Militar → Têmpera de Cinzas → Construção de Juramento → Lâmina de Ferida → Reconstrução Antiga → Obra-Prima de Guerra`

## Prestígio III

`Forja Ancestral → Obra Sagrada → Precisão Absoluta → Forja Magistral → Obra Híbrida Superior → Forja de Lenda → Obra-Prima Absoluta`

> **Mesmo o melhor item fabricado no Prestígio III continua sendo equipamento normal e nunca uma Relíquia.**

Receitas podem vir de progressão, Masmorras, Chefes, PNJs, missões, exploração, segredos e eventos.

Chegar ao nível máximo não significa conhecer todas as receitas.

Equipamentos fabricados usam a estrutura:

```text
RECEITA + MATERIAL + RARIDADE PROCEDURAL = EQUIPAMENTO FINAL
```

Forja é fonte regular de ferramentas de coleta; Masmorras são a outra fonte regular definida.

---

# 14. Culinária

> **Culinária transforma os recursos acumulados pelo jogador em preparação para aquilo que ele pretende enfrentar.**

Tipos:

- Refeição;
- Bebida;
- Poção;
- Elixir;
- Antídoto;
- Preparado especial.

Buffs da mesma família não acumulam; prevalece o efeito válido mais forte. Famílias diferentes podem combinar.

Consumíveis não utilizam raridade procedural: a mesma receita gera o mesmo item e efeito.

Consumíveis não concedem aumento permanente de atributo.

Culinária não possui ferramenta equipável própria.

## Normal

`Preparo Básico → Conservação → Infusão → Cozimento Composto → Extração → Refeição Completa → Elixires → Grande Preparo`

## Prestígio I

`Preparo Sobrenatural → Infusão Superior → Concentração Arcana → Neutralização → Preparo Híbrido → Elixir Espiritual → Grande Preparo Sobrenatural`

## Prestígio II

`Ração de Campanha → Conservação Extrema → Tônico de Marcha → Medicina de Campo → Refeição de Companhia → Preparo de Cerco → Banquete de Guerra`

## Prestígio III

`Preparo Ancestral → Mesa dos Povos → Essência Perfeita → Preparo Condicional → Grande Banquete → Receita Perdida → Banquete de Lenda`

---

# 15. Fabricação e reforços

Metalurgia, Forja e Culinária fazem parte da progressão Ocioso.

Receitas avançadas podem exigir múltiplas Profissões, materiais de várias camadas e componentes de Dungeon/Boss quando explicitamente definido.

Relíquias nunca podem ser fabricadas.

Equipamentos e ferramentas normais utilizam:

```text
+0 → +1 → +2
```

Regras:

- sem falha;
- reforço melhora somente propriedades-base definidas para o item;
- não rerrola atributos procedurais;
- não rerrola efeitos únicos;
- fabricação e reforços não exigem dinheiro;
- +1 pode utilizar materiais normais;
- +2 exige pelo menos um componente especial de Masmorra, Chefe ou evento.

Equipamento sem uso é vendido no Mercado por dinheiro. Não há desmontagem nem devolução de materiais.

---

# 16. Prestígio do personagem

## Requisito

Só é liberado quando **todas as Profissões possuem pelo menos Prestígio I**.

## Funcionamento

Prestígio I–III.

Ao prestigiar:

- nível geral volta a 1;
- pontos normais de atributo são reconstruídos ao longo da nova jornada;
- progresso permanente permanece;
- Árvore de Prestígio permanece.

Cada Prestígio concede **5 Pontos de Prestígio**, máximo **15**.

## Árvore

32 nós:

- Corpo: 6;
- Arcano: 6;
- Espírito: 6;
- Técnica: 6;
- híbridos: 8.

Custo por ramo puro:

`1 → 1 → 2 → 2 → 2 → 2`

Um ramo completo custa 10.

**Versão atual (0.32.0):** a tela mostra a árvore como um desenho de pontos ligados por linhas, com os ramos nos cantos e cada combinação entre os dois ramos que une.

- Cada ramo puro se divide no meio: depois do segundo nó, a pessoa segue por um dos dois lados, e qualquer um deles leva ao nó seguinte. O último nó sai por 8 pontos; os 10 completam o ramo.
- Os 32 nós têm efeito na luta, escrito no próprio nó. Ritmo de Combate, Mestre do Ritmo, Sobrecarga e Bastião Sagrado usam contadores que sobem ao alternar técnicas ou acertar golpes físicos. Os demais somam bônus fixos.
- Refazer a árvore é de graça e devolve todos os pontos, fora de lutas e expedições. Escolher não pode dar medo.

Um especialista completo gasta 10 e mantém 5 para suporte.

## Híbridos

Combinações iniciais:

1. Corpo + Arcano;
2. Corpo + Espírito;
3. Técnica + Arcano;
4. Técnica + Espírito.

Híbrido I custa 1 e exige 3 nós de cada ramo.

Híbrido II custa 2 e exige Híbrido I + 4 nós de cada ramo.

Um híbrido completo usa os 15 pontos e abre mão dos capstones puros correspondentes.

Regras:

> **Capstones puros representam a melhor expressão daquela especialização.**

> **Híbridos completos são competitivos quando utilizam corretamente os dois lados da combinação.**

> **Um híbrido que ignora metade de sua mecânica deve ser inferior ao especialista correspondente.**

> **Nenhuma combinação é obrigatória para alcançar o melhor desempenho geral do jogo.**

## Corpo

1. Constituição — Vida máxima;
2. Fôlego de Guerra — Fôlego máxima e recuperação;
3. Ímpeto — Física Agressiva concede eficiência física temporária;
4. Inabalável — golpe relevante concede redução temporária de dano;
5. Segundo Fôlego — uma vez por combate, condição crítica recupera Vida e Fôlego; não é ressurreição;
6. Último Bastião — capstone; Vida baixa concede resistência e recuperação de Fôlego progressivas e limitadas.

## Arcano

1. Reserva Mental — Mana máxima;
2. Fluxo Arcano — regeneração de Mana;
3. Canalização — diferentes Magias em sequência fortalecem eficiência da próxima;
4. Ressonância — sequência diversa acumula Ressonância;
5. Reserva Arcana — uma vez por combate em Mana crítica, oferece recuperação/janela excepcional;
6. Sobrecarga — capstone; Ressonância máxima permite Magia Sobrecarregada.

Loop:

`rotacionar → Ressonância → Sobrecarga → reconstruir`

## Espírito

1. Convicção — Fé;
2. Graça Restauradora — cura realizada;
3. Resistência Espiritual — resistência ao acúmulo dos cinco situação;
4. Intercessão — overheal parcialmente convertido em proteção temporária limitada;
5. Vínculo de Companhia — suporte pode beneficiar parcialmente outros membros da Grupo;
6. Comunhão — capstone; cura/proteção excedente parcialmente redirecionada, com equivalente Solo.

## Técnica

1. Mão Firme — Precisão;
2. Golpe Preciso — crítico;
3. Ritmo de Combate — ativos diferentes geram Ritmo;
4. Oportunismo — críticos aceleram/preservam Ritmo dentro de limites;
5. Execução — crítico contra inimigos em Vida baixa recebe efeito adicional;
6. Mestre do Ritmo — capstone; Ritmo máximo fortalece próximo ativo e é consumido.

## Caminhos híbridos

### Corpo + Arcano

- **Arma Encantada:** Física Agressiva fortalece próxima Magia;
- **Guerreiro Arcano:** interação bidirecional Física ↔ Magia.

### Corpo + Espírito

- **Zelo:** habilidade Defensiva ligada a Fé fortalece próxima ação Física apropriada;
- **Bastião Sagrado:** ações físicas geram Guarda; Milagre/defesa consome Guarda para fortalecer proteção ou cura.

### Técnica + Arcano

- **Lâmina Arcana:** crítico físico fortalece próxima Magia;
- **Conjuração Rápida:** Magia fortalecida abre janela para ação física precisa.

### Técnica + Espírito

- **Golpe de Convicção:** crítico fortalece próximo Milagre;
- **Inquisidor:** Milagre apropriado fortalece próxima ação física precisa.

Corpo + Técnica e Arcano + Espírito não possuem caminho exclusivo inicialmente por falta de identidade mecânica suficientemente distinta.

---

# 17. Progressão sem conexão

O limite de atividade sem conexão aumenta em **2 horas a cada 10 níveis gerais**.

A base inicial, caps e regras específicas por tipo de atividade são parâmetros de progressão e podem ser ajustados separadamente.

O progresso de oportunidades de minigame pode acumular sem conexão quando o sistema correspondente permitir.

---

# 18. Combate

## Conceito

Combate automático em tempo real.

Ataques básicos são automáticos. Cada arma possui intervalo próprio.

> **O jogador não precisa executar cada ataque, mas sua preparação e suas escolhas devem determinar o resultado.**

## Relógio de ação

Cada combatente possui seu próprio intervalo de ação.

Quando o combatente fica pronto:

1. verifica prioridades e condições;
2. escolhe uma única ação válida;
3. resolve ou inicia a preparação dessa ação;
4. reinicia seu intervalo após a resolução conforme a regra da ação.

Cooldown de habilidade e intervalo de ação são relógios separados. Cooldowns continuam transcorrendo durante outras ações.

## Regra central de habilidades

> **Uma habilidade ativa substitui o ataque básico que seria realizado naquela ação.**

Habilidades não acontecem gratuitamente em paralelo ao ataque básico.

Uma habilidade só entra em recarga quando realmente é utilizada.

Se uma ação não puder ser usada por falta de recurso, requisito, condição ou recarga, a automação segue para a próxima opção válida.

## Habilidades ativas

Até **4 espaços ativos**.

Categorias:

1. Físicas;
2. Magias;
3. Milagres;
4. Híbridas;
5. Universais.

A classe inicial nunca restringe categorias.

Cada habilidade ativa possui perfil:

- **Agressiva**; ou
- **Defensiva**.

Não existe perfil Misto individual.

## Ordem dos espaços

A ordem visual participa da prioridade real:

```text
Espaço 1 → Espaço 2 → Espaço 3 → Espaço 4 → Ataque básico
```

## Estilos de combate

### Agressivo

Prioriza habilidades Agressivas. Habilidades Defensivas entram quando suas condições apropriadas forem atingidas.

### Defensivo

Prioriza habilidades Defensivas válidas; depois considera Agressivas.

### Misto

Agressivas e Defensivas competem de maneira mais direta conforme ordem dos espaços e condições.

> **O jogador escolhe a versão; o estilo determina como a automação prioriza seu uso.**

## Condições defensivas

**Versão atual (0.32.0):** cada técnica defensiva em uso aceita Vida, Mana ou Fôlego de 20% a 90%. Sem escolha, vale o limite de Vida do estilo.

Habilidades Defensivas podem utilizar condições simples configuráveis pelo jogador, como:

- Vida ≤ X%;
- Mana ≤ X%;
- Fôlego ≤ X%;
- aliado com Vida ≤ X% quando aplicável.

A condição é avaliada quando chega o momento da ação.

O sistema não exige editor de scripting ou lógica AND/OR para funcionar.

## Consumíveis em combate

O jogador pode equipar consumíveis em espaços dedicados, com uso manual ou automático.

Condições automáticas podem utilizar limiares simples de Vida, Mana ou Fôlego.

Regras permanentes:

- usar consumível ocupa a ação atual;
- uso manual e automático seguem a mesma economia de ações;
- consumível não concede ataque gratuito no mesmo ciclo;
- o sistema respeita os limiares configurados pelo jogador;
- não existe IA oculta que ignore a configuração por considerar outro uso “mais inteligente”.

> **Jogar ativamente concede controle, não ações extras.**

A quantidade de espaços e recargas globais são parâmetros de balanceamento/interface.

## Prioridade geral do personagem

Estrutura:

```text
1. Consumível automático válido
2. Habilidade válida conforme estilo, condição e ordem dos espaços
3. Ataque básico
```

## Telegraphs e preparação

Ataques normais resolvem na ação. Habilidades perigosas podem possuir tempo de preparação.

Durante um aviso de ataque:

- o usuário fica comprometido com a ação;
- não realiza ataque básico nem outra habilidade;
- outros combatentes continuam agindo;
- o intervalo normal reinicia após a resolução.

A Interface comunica pelo menos:

- nome;
- ícone;
- barra regressiva;
- alvo quando aplicável;
- destaque visual;
- registro curto no registro.

Não existe botão universal de interrupção.

Interrupções surgem de Atordoamento ou efeitos explicitamente capazes de interromper.

Uma ação telegráfica pode ser:

- **Interrompível**;
- **Resistente**;
- **Ininterruptível**.

Se uma habilidade for interrompida:

- seu efeito não ocorre;
- ela entra em recarga normalmente.

Morte durante preparação cancela a ação, salvo exceção explícita.

Uma habilidade pode possuir **Atraso Inicial**, separado de seu recarga normal, para controlar a primeira oportunidade de uso em um combate.

## Ordem determinística

Uma ação já iniciada resolve antes de uma nova ação que fique disponível exatamente no mesmo instante, salvo interrupção válida.

Se duas novas ações ficam disponíveis no mesmo timestamp:

1. personagem principal;
2. parceiros pela posição;
3. inimigos.

## Fases de Chefe

Quando a Vida cruza um limiar de fase, uma ação já iniciada termina normalmente. A mudança de fase ocorre depois da resolução da ação atual.

Fases devem alterar comportamento, habilidades, prioridades ou dinâmica e não apenas multiplicadores numéricos.

## Comportamento de inimigos

Inimigos usam a mesma fundação temporal e de resolução do combate, mas não precisam copiar os quatro espaços configuráveis do jogador.

Cada inimigo pode possuir:

- lista própria de comportamentos;
- condições;
- recargas;
- fases;
- Atrasos Iniciais;
- prioridades.

> **O motor de combate fornece regras universais; a identidade do inimigo surge da combinação dessas regras.**

---

# 19. Tipos de dano, resistências e situação

**Versão atual (0.32.0):** as cinco situações vêm de criaturas, técnicas e armas, e valem para o herói e para o inimigo. Mortos-vivos, pedra e gosma resistem ou são imunes ao que não faria sentido neles. O dano contínuo pode dar o último golpe no inimigo.

## Tipos de dano

Exatamente:

- Corte;
- Perfuração;
- Impacto;
- Fogo;
- Gelo;
- Arcano;
- Sagrado.

## Resistências

Leitura padrão:

- Fraco;
- Normal;
- Resistente;
- Muito Resistente;
- Imune.

A Interface avançada pode mostrar percentuais reais.

Os multiplicadores exatos são dados de balanceamento.

## Situação

Exatamente:

- Veneno;
- Sangramento;
- Atordoamento;
- Queimadura;
- Congelamento.

Todos utilizam acúmulo em barra.

Ao atingir o limite:

1. o efeito ativa;
2. a barra reseta;
3. o alvo recebe resistência temporária ao mesmo situação;
4. novo acúmulo passa a ser mais difícil durante essa janela.

Acúmulo pode decair após um período sem nova aplicação.

Chefes usam o mesmo sistema e **não são automaticamente imunes** apenas por serem Chefes.

## Identidade funcional dos situação

### Veneno

Dano sustentado ao longo do tempo.

### Sangramento

Dano explosivo periódico após acúmulo físico repetido.

### Atordoamento

Controle, interrupção e perda temporária de ação.

Atordoamento pode cancelar aviso de ataque quando a habilidade permitir interrupção.

### Queimadura

Pressão de dano com abertura ofensiva, incluindo redução defensiva quando definido pelo efeito.

### Congelamento

Controle de ritmo: reduz frequência de ação e pode ampliar janelas de aviso de ataque, sem duplicar a função de Atordoamento.

Situação não devem surgir de maneira arbitrária em todo ataque básico. Acúmulo relevante deve ter fonte identificável em habilidade, arma, afixo ou efeito.

---

# 20. Inimigos e Chefes

## Categorias

Exatamente:

1. Comum;
2. Elite;
3. Chefe.

Não existe categoria separada de mini-Boss inicialmente.

## Ficha-base

- Nome;
- categoria;
- Vida;
- Ataque/Poder;
- Defesa;
- intervalo/velocidade;
- Precisão/Evasão quando aplicável;
- fraquezas e resistências;
- habilidades;
- situação;
- recompensas;
- comportamento.

## Dificuldade

Dificuldades maiores podem alterar:

- ataques;
- resistências;
- Elites;
- fases;
- comportamento;
- recuperação;
- situação;
- composições;
- saques;
- eventos e camadas da Masmorra.

> **Dificuldades maiores introduzem novas exigências mecânicas e estratégicas, não apenas mais Vida e dano.**

## Saques

Comuns sustentam progressão normal.

Elites aumentam qualidade/chance e podem possuir receitas ou materiais específicos quando houver função real.

Chefes podem conceder:

- equipamentos temáticos;
- materiais exclusivos;
- receitas;
- habilidades;
- lore;
- componentes +2;
- condições de Relíquia.

Todo Chefe concede pelo menos **um recurso exclusivo garantido por vitória**.

A primeira conclusão de cada dificuldade garante pelo menos **uma recompensa especial**.

---

# 21. Grupo, Ameaça e parceiros

## Grupo

Masmorras em Grupo utilizam:

- personagem principal;
- até 3 parceiros.

Parceiros são substituíveis/removíveis.

## Ameaça / Aggro

Em Grupo, dano, cura, suporte e habilidades podem gerar Ameaça.

Regra padrão:

> inimigo tende a atacar o personagem com maior Ameaça.

Habilidades podem:

- aumentar Ameaça;
- reduzir Ameaça;
- Provocar;
- ignorar Ameaça explicitamente.

Chefes podem ganhar resistência temporária a Provocações repetidas.

A interface padrão mostra alvo atual e mudanças de foco; modo avançado pode mostrar percentuais.

## Parceiros

Parceiros são PNJs fixos e únicos, com identidade narrativa e mecânica própria.

Não possuem sistema completo de nível/Skills igual ao personagem principal.

Progressão principal ocorre por relacionamento:

```text
Desconhecido
↓
Conhecido
↓
Aliado
↓
Companheiro
↓
Leal
```

Relação pode liberar:

- passivas;
- habilidades;
- diálogos;
- missões;
- lore;
- utilidade.

Não há romance.

Alguns parceiros futuros podem abandonar a Grupo conforme suas próprias regras narrativas. Isso não significa desaparecer permanentemente do mundo.

> **O primeiro encontro de um parceiro deve demonstrar quem ele é antes de explicar sua ficha.**

---

# 22. Mira

## Identidade

Mira é a primeira parceira recrutável.

- mulher humana;
- ex-soldada da Ordem de Ferro;
- arqueira;
- deixou oficialmente a Ordem;
- sofreu preconceito e sexismo no exército;
- provou sua capacidade por mérito próprio;
- depois de sair, passou a explorar Masmorras por saques e sobrevivência;
- não possui arco de vingança contra antigos soldados.

Mira inicia com preconceitos contra monstros derivados da cultura humana, de sua formação militar e de experiências reais da guerra.

Sua visão muda gradualmente, sem a narrativa afirmar que tudo que ela viu anteriormente era falso.

Mira **não abandona a Grupo por discordância**, mas pode questionar, desaprovar e mudar de postura.

## Passiva exclusiva

> **Olho de Caçadora — aumenta a chance de crítico de todos os membros da Grupo.**

## Introdução

Mira entra depois de Dún Liath, durante a segunda Masmorra, que também introduz a primeira experiência real em Grupo.

Fluxo:

```text
jogador entra sozinho
↓
encontra sinais de outro explorador
↓
encontra Mira combatendo sozinha
↓
cooperação pragmática
↓
Mira entra como Parceira Temporária
↓
tutorial contextual de Grupo e Ameaça
↓
primeira divergência sobre monstros
↓
Chefe em dupla
↓
retorno à Cidade Livre
↓
reencontro na Taverna
↓
Mira torna-se recrutável
```

Mira não é resgatada; está sobrevivendo por conta própria.

A cooperação inicial ocorre por conveniência e sobrevivência, não amizade imediata.

Sua missão pessoal trata de identidade, propósito e vida depois de servir uma guerra que começa a questionar — não de vingança.

---

# 23. Masmorras — regras gerais

## Conceito

Expedições com combate automático, caminhos, eventos, escolhas, armadilhas, segredos e Chefe.

O jogador controla principalmente:

- preparação;
- Grupo;
- configuração;
- decisões de exploração;
- risco e retirada.

## Identidade fixa e execução procedural

Cada Masmorra representa um local fixo do mundo com:

- temática;
- inimigos;
- eventos;
- segredos;
- recompensas;
- Chefe único.

Sua estrutura interna pode variar por expedição.

> **A geração procedural muda o caminho, mas nunca contradiz a história do local.**

## Tamanho de referência

- Solo inicial: 15–20 salas;
- Grupo inicial: 30–40 salas.

Masmorras posteriores podem crescer aproximadamente 2–4 salas por etapa.

O jogador não sabe o número exato antes de concluir a expedição.

## Caminhos

Bifurcações possuem descrições ambientais e são irreversíveis por expedição.

Não existe backtracking normal.

Nova tentativa regenera a estrutura.

Descrições comunicam risco/contexto, não revelam diretamente “Tesouro”, “Elite” ou “melhor caminho”.

## Tipos de sala

- combate;
- Elite;
- evento;
- recuperação;
- tesouro;
- armadilha;
- secreta;
- Chefe.

## Recuperação

Não é checkpoint seguro.

Pode restaurar Vida, Mana, Fôlego e outros recursos de combate.

Não protege saques automaticamente.

Troca de equipamento dentro de Masmorra só é permitida em salas de recuperação.

A sala de recuperação também pode permitir reconfiguração de habilidades, estilo e consumíveis quando apropriado.

## Armadilhas

Podem:

- causar dano;
- aplicar status/debuff;
- consumir recursos;
- iniciar combate;
- bloquear caminhos;
- ativar eventos.

Detecção/contorno pode depender de:

- parceiro;
- atributo;
- Profissão;
- equipamento;
- item.

Não deve existir armadilha aleatória de morte instantânea sem informação adequada.

## Requisitos especiais

Podem abrir:

- vantagens;
- atalhos;
- conteúdo opcional;
- segredos.

> **Nenhuma geração pode exigir uma condição que o jogador não possui para chegar ao Chefe.**

A rota de conclusão sempre existe.

## Bolsa de Expedição

Saques obtido durante a expedição permanece separado do patrimônio seguro do personagem.

Morte perde o saques obtido naquela tentativa e preserva o que o jogador já possuía antes de entrar.

A Interface deve distinguir claramente:

- itens levados para a Masmorra;
- itens encontrados durante a expedição.

## Retirada

Não é permitida livremente a qualquer momento com saques assegurado.

Antes do Chefe existe decisão explícita:

```text
Retornar à Cidade Livre
→ assegura saques da expedição

Enfrentar Chefe
→ mantém saques em risco
→ acessa recompensas finais
```

Retirada segura não equivale necessariamente a concluir o objetivo narrativo/contrato da Masmorra.

## Dificuldades

Exatamente:

1. Fácil;
2. Normal;
3. Difícil;
4. Impossível.

Desbloqueio sequencial.

## Incursão Automática

Modo separado, não quinta dificuldade.

Liberado após conclusão/requisito apropriado.

Possui preset, duração, chance de sucesso e recompensas úteis.

Melhores segredos, exploração especial, recompensas exclusivas de Chefe e Relíquias podem permanecer exclusivos da atividade manual quando definido.

---

# 24. Dún Liath — A Fortaleza Cinzenta

## Papel

Primeira Masmorra oficial do jogo e primeiro grande ponto de integração de combate, exploração, risco/recompensa e narrativa.

É uma Masmorra Solo.

> **A primeira Masmorra ensina mecânica através de exploração e narrativa através de contradição.**

> **A primeira Masmorra não revela a verdade; ela apenas cria a primeira rachadura na versão que o jogador recebeu.**

## Identidade

Antiga fortificação militar humana próxima à Cidade Livre, em posição costeira exposta a chuva, neblina, vento, sal e mar frio.

Identidade visual:

> **pedra molhada + mar frio + ferrugem + neblina**

Camadas históricas:

```text
estrutura original
↓
expansões militares
↓
reparos da guerra
↓
abandono
↓
ocupação atual pela comunidade monstruosa
```

> **Construções antigas devem parecer ter história, não terem sido erguidas apenas para funcionar como fase.**

## Situação atual

Humanos afirmam que monstros tomaram a fortificação.

Na realidade, uma pequena comunidade monstruosa usa as ruínas para sobreviver e se proteger.

As barricadas recentes estão orientadas contra a entrada.

Leitura da Masmorra:

> **Fortaleza tomada → posição defensiva → assentamento improvisado → refúgio sitiado.**

## Primeiro contrato

Um PNJ humano ligado à Ordem de Ferro envia o jogador para:

```text
entrar
↓
eliminar a presença hostil
↓
recuperar um registro da antiga guarnição
↓
derrotar a criatura que controla/protege o bastião
```

O PNJ não precisa mentir. Ele pode acreditar sinceramente na leitura militar dominante.

O objetivo físico é o **Registro de Suprimentos da Guarnição**, documento logístico antigo e aparentemente banal.

A busca por esse registro conduz o jogador também ao primeiro fragmento de evidência contraditória sobre a guerra.

## Primeira visita

É parcialmente controlada para garantir beats narrativos e tutoriais.

Depois do primeiro conclusão, a Masmorra utiliza geração procedural com maior liberdade.

Primeira visita: aproximadamente 16–18 salas, sem revelar o total exato ao jogador.

Sequência conceitual:

```text
Entrada
↓
combates simples
↓
primeira bifurcação
↓
evento ambiental
↓
combates / Elite
↓
monstro ferido
↓
continuação
↓
fragmento do tratado
↓
recuperação
↓
encontros finais
↓
decisão de retirada
↓
Fairtheoir
```

## Setores

### Muralha Externa

Patrulhas, antigas barricadas, postos de vigia e depósitos.

### Quartel

Camas humanas antigas, depósitos, arsenal abandonado e reparos recentes.

### Interior Ocupado

Camas improvisadas, alimentos, recipientes, ferramentas, curativos e espaços adaptados para viver.

Aqui ocorre o evento do monstro ferido.

### Bastião Interno

Área mais defensável. Cosantóir protege uma passagem importante; existe recuperação; o Portão do Bastião leva a Fairtheoir.

---

# 25. Inimigos de Dún Liath

## Crúbach — Batedor das Muralhas

**Categoria:** Comum.

Papel: rápido e frágil.

Dano principal: Corte.

Visual: corpo relativamente magro, braços longos, garras, pouca proteção e sinais de roupas, bolsas, ferramentas e peças reaproveitadas.

Habilidades-base:

- **Talho** — Corte com pressão de Sangramento;
- **Salto Curto** — acelera/pressiona a próxima ação.

Resistências-base:

- Corte: Normal;
- Perfuração: Fraco;
- Impacto: Normal;
- Fogo: Normal;
- Gelo: Normal;
- Arcano: Normal;
- Sagrado: Normal.

Corpo leve favorece vulnerabilidade a Atordoamento.

Função didática:

> **velocidade também é uma ameaça.**

## Tromghiallach — Guarda Pesado

**Categoria:** Comum.

Papel: lento e resistente.

Dano principal: Impacto.

Visual: corpo pesado, pescoço curto, mandíbula larga, pele espessa, placas reaproveitadas e arma improvisada feita de partes da fortificação.

Habilidades-base:

- **Golpe Pesado** — aviso de ataque de Impacto e acúmulo de Atordoamento;
- **Firmar Posição** — defesa temporária.

Resistências-base:

- Corte: Resistente;
- Perfuração: Normal;
- Impacto: Normal;
- demais tipos: Normal.

Situação:

- Sangramento: Resistente;
- Atordoamento: Resistente;
- demais: Normal.

Leitura:

```text
Crúbach → rápido / vulnerável
Tromghiallach → lento / resistente
```

## Cosantóir — Protetor da Passagem

**Categoria:** Elite.

É um indivíduo da comunidade com função de defesa, não espécie ou tier biológico diferente.

Visual: escudo improvisado, lança curta, armadura de peças humanas reaproveitadas e marcas de reparo.

Habilidades-base:

- **Estocada** — Perfuração moderada;
- **Golpe de Escudo** — Impacto + Atordoamento;
- **Postura de Defesa** — redução temporária de dano;
- **Avanço do Guardião** — grande aviso de ataque, ataque forte, alto acúmulo de Atordoamento e janela posterior de vulnerabilidade.

### Defesa de Outro

Quando acompanhado de um Comum em condição crítica, Cosantóir pode priorizar proteção do aliado ou assumir pressão.

Isso introduz a ideia de que os monstros se defendem como grupo antes do tutorial completo de Grupo.

Cosantóir não deve ser apenas um Comum com mais Vida.

---

# 26. Evento Matar/Poupar

Na primeira visita, um monstro adulto ferido protege outro indivíduo mais fraco.

O protegido não precisa ser criança, evitando tornar a decisão moralmente óbvia.

O ferido demonstra linguagem, compreensão, medo e proteção, mas não ataca imediatamente.

Escolha apresentada somente como:

```text
Matar
Poupar
```

Sem:

- cores de moralidade;
- coração;
- alinhamento;
- preview de recompensa;
- aviso de “boa” ou “má” consequência.

## Matar

O jogador luta. O indivíduo protegido pode fugir.

Não existe bônus moral ou recompensa especial por escolher esse caminho.

## Poupar

O ferido permanece desconfiado, não agradece calorosamente e recua/permite passagem junto do protegido.

Não concede recompensa imediata de item.

## Persistência

A decisão gera estado persistente e altera leitura/acontecimentos posteriores.

Se poupado, visitas posteriores podem mostrar sinais de evacuação organizada ou sobreviventes.

Se morto, a área pode apresentar abandono mais caótico, novas barricadas, outros personagens ou registros.

Nenhum lado recebe simplesmente “mais saques”.

> **Escolhas narrativas mudam o caminho; não escolhem entre conteúdo e castigo.**

---

# 27. Fragmento do Tratado

Obrigatório na segunda metade da primeira visita, em uma antiga área de comando humana próxima ao objetivo do contrato.

O documento é parcialmente destruído e comprova apenas que humanos e monstros já negociaram formalmente no passado.

Pode mencionar:

- cessar hostilidades;
- representantes;
- limites territoriais;
- passagem segura.

Não revela:

- quem rompeu o acordo;
- por quê;
- qual lado estava certo;
- a verdade completa sobre a guerra.

O fato de estar em arquivo humano reduz a leitura de que foi fabricado pela comunidade atual.

---

# 28. Fairtheoir — O Último Vigia

## Papel narrativo

Chefe fixo de Dún Liath.

Monstro adulto e principal defensor da comunidade.

Não é rei, chefe tribal, general, criatura invocada ou besta irracional.

> **Ele foi o indivíduo que permaneceu na passagem enquanto os outros recuavam.**

A Ordem o descreve apenas como uma criatura maior ocupando o interior.

## Aparência

- alto;
- torso largo;
- braços longos;
- postura levemente curvada;
- pele espessa e marcada;
- mandíbula larga e dentes expostos;
- grotesco segundo padrões humanos, mas não demoníaco.

## Equipamento

Armadura defensiva remendada com peças da fortificação, placas militares humanas, couro, correntes, madeira e reparos sucessivos.

Arma: **Viga de Guarda**.

Escudo: **Escudo da Muralha**.

## Ficha conceitual

**Categoria:** Chefe.

Papel: defensor físico.

Dano principal: Impacto.

Resistências-base:

- Corte: Resistente;
- Perfuração: Normal;
- Impacto: Normal;
- Fogo: Normal;
- Gelo: Normal;
- Arcano: Normal;
- Sagrado: Normal.

Status-base:

- Veneno: Normal;
- Sangramento: Resistente;
- Atordoamento: Muito Resistente;
- Queimadura: Normal;
- Congelamento: Normal.

Não possui imunidade automática por ser Chefe.

## Fase 1 — O Vigia

Mantém posição entre o jogador e o setor protegido.

Habilidades:

- Pancada;
- Golpe Pesado;
- Varredura;
- Postura de Guarda.

## Fase 2 — Desespero

Ao atingir o limiar definido pelo balanceamento, Fairtheoir conclui a ação que já estiver em andamento e só então realiza a transição.

Abandona parte da defesa e passa a agir com:

- menor defesa;
- maior frequência/agressividade;
- maior vulnerabilidade;
- maior risco ofensivo.

Habilidade marcante:

**Última Investida** — aviso de ataque longo, alto Impacto, alto acúmulo de Atordoamento e janela posterior de vulnerabilidade.

Fairtheoir nunca foge e preserva seu posicionamento de proteção.

## Morte

Sem fala, flashback ou texto moral.

Fairtheoir cai de joelhos, tenta uma última vez colocar o corpo entre o jogador e a passagem e então desaba.

## Depois do Chefe

Atrás do Portão do Bastião existem:

- suprimentos;
- camas;
- objetos pessoais;
- bandagens e ferramentas;
- sinais de evacuação;
- saída secundária recentemente usada.

Leitura possível:

```text
Fairtheoir segurou a passagem
↓
a comunidade evacuou
↓
o jogador o derrotou
↓
chegou tarde demais para alcançar os demais
```

A Masmorra não explica isso diretamente.

---

# 29. Saques de Dún Liath

## Filosofia

> **Poucos itens exclusivos, mas cada um com função clara.**

## Sucata de Dún Liath

Material geral compartilhado da Masmorra, representando placas militares, rebites, ferragens e componentes recuperados.

Fontes possíveis:

- Crúbach;
- Tromghiallach;
- Cosantóir;
- salas de tesouro;
- eventos apropriados.

Usos:

- Forja;
- reparos;
- equipamentos temáticos;
- receitas defensivas;
- reforços normais.

> **Identidade de inimigo não exige um material de fabricação exclusivo para cada criatura.**

## Fragmento de Fairtheoir

Recurso exclusivo garantido em toda vitória contra Fairtheoir.

Pode ser usado em:

- equipamentos do Chefe;
- receitas especiais;
- reforço +2;
- fabricação defensivo de Dún Liath.

## Equipamentos temáticos

### Escudo da Passagem

Associado a Cosantóir. Identidade:

- Defesa;
- Vitalidade;
- Vigor;
- resistência a Atordoamento;
- atributos procedurais normais conforme raridade.

### Escudo do Último Vigia

Modelo de Chefe, mais pesado e defensivo.

Identidade:

- alta Defesa física;
- resistência a Impacto;
- sobrevivência/estabilidade;
- possível interação com Ameaça quando apropriado.

Continua equipamento normal procedural.

### Viga do Vigia

Arma pesada adaptada da arma de Fairtheoir:

- Impacto alto;
- ataque lento;
- bom acúmulo de Atordoamento;
- alto consumo de Fôlego;
- favorece Força.

## Reforço do Vigia

Receita de Forja que usa conceitualmente:

`Sucata de Dún Liath + material normal + Fragmento de Fairtheoir`

Representa técnica defensiva da fortificação e não cria nova categoria de item.

## Primeiro conclusão por dificuldade

| Dificuldade | Recompensa especial garantida |
|---|---|
| Fácil | Guarda Instintiva |
| Normal | Receita: Reforço do Vigia |
| Difícil | Escudo do Último Vigia |
| Impossível | Lacre do Comandante |

### Guarda Instintiva

Categoria: Universal.

Perfil: Defensiva.

Reduz temporariamente o próximo dano significativo recebido.

### Reforço do Vigia

Primeiro conclusão Normal desbloqueia permanentemente a receita.

### Escudo do Último Vigia

Primeiro conclusão Difícil garante o modelo, não necessariamente um roll procedural perfeito.

### Lacre do Comandante

Item permanente de exploração/lore, não equipamento nem material consumível.

Permite acessar o Arquivo Selado.

---

# 30. Segredos de Dún Liath

## Segredo simples

Sala pequena com Sucata, equipamento, documento ou consumíveis.

## Aposentos do Oficial

Ligado à Chave Enferrujada para acesso antecipado.

Pode conter:

- saques interessante;
- registro militar;
- pista sobre o Arquivo Selado.

Nenhuma recompensa essencial.

## Arquivo Selado

Segredo de alto nível ligado ao Lacre do Comandante.

Contém:

- registros militares;
- documentos;
- informações sobre antigos habitantes;
- outra camada sobre o tratado;
- condição relacionada à Relíquia da Masmorra.

Incursão Automática não acessa essa sala.

## Porta sem Insígnia

Evento raro que pode aparecer antes de o jogador saber resolvê-lo.

Conhecimento/item posterior revela sua relação com camadas profundas do Arquivo.

Objetivo: criar reconhecimento persistente — “eu já vi isso antes”.

---

# 31. Relíquia — Selo de Dún Liath

**Tipo:** Relíquia — Amuleto.

Não é recompensa normal de Fairtheoir, não é craftável e não aparece na Incursão Automática.

Caminho conceitual:

```text
concluir Impossível
↓
obter Lacre do Comandante
↓
realizar Dún Liath ativamente
↓
acessar Arquivo Selado
↓
descobrir compartimento/condição secreta
↓
possibilidade de obter Selo de Dún Liath
```

Efeito único conceitual: **Trégua Instável**.

Alternar corretamente entre perfis diferentes cria sinergia:

```text
Agressiva
↓
próxima Defensiva recebe benefício

Defensiva
↓
próxima Agressiva recebe benefício
```

Valores, janela, chance final e limites são dados de balanceamento/conteúdo ainda A definir.

Como Relíquia:

- é negociável quando existir como instância certificada em partida Conectado;
- possui histórico de donos quando certificada;
- utiliza o Relicário;
- pode registrar primeiro descobridor e vendas.

Relíquias obtidas em contexto Sem conexão nunca entram no registro econômico Conectado e não podem ser convertidas em instâncias negociáveis.

---

# 32. Eventos e geração procedural de Dún Liath

Depois do primeiro conclusão, runs combinam combate, Elite, evento, tesouro, armadilha, recuperação, segredo e Chefe.

## Bifurcações

Usam pistas ambientais, nunca informação explícita da recompensa.

Exemplos:

- marcas recentes atravessando poeira;
- cheiro de sal/ferrugem;
- ruído de metal;
- sinais de uso recente.

> **A descrição informa risco e contexto, não o resultado exato.**

## Eventos-base

### Barricada Abandonada

Pode permitir Forçar Passagem ou procurar outro acesso.

### Depósito Esquecido

Antigo depósito humano com Sucata, consumíveis ou equipamento normal.

### Ferido Ausente

Curativos usados, água e sinais de alguém que estava sendo tratado.

### Vozes Atrás da Parede

Moradores em área inacessível demonstram vida além das salas de combate.

### Soldado Antigo

Cadáver humano de período anterior à ocupação atual, separando eras históricas.

### Suprimentos da Comunidade

Escolha como **Levar** ou **Deixar**, sem barra moral. Nenhuma opção é declarada correta.

## Armadilhas

### Queda de Pedras

Dano e possível Atordoamento.

### Piso Instável

Pode causar dano, consumir Vida antes de encontro ou levar a sala alternativa.

### Dispositivo Militar Antigo

Mecanismo humano de lança, peso, portão ou defesa.

### Barricada Improvisada

Defesa recente da comunidade, visualmente distinta das estruturas humanas antigas.

A Masmorra diferencia:

> **defesas humanas antigas** vs **defesas recentes da comunidade**.

## Regras de geração

- pelo menos uma bifurcação significativa por expedição;
- eventos narrativos raros não aparecem sempre;
- segredo nunca é obrigatório para concluir;
- rota até Fairtheoir sempre existe;
- requisitos especiais não podem tornar a expedição impossível;
- requisitos servem a vantagens, atalhos, conteúdo opcional ou segredo.

## Conhecimento persistente

A descrição de Dún Liath pode evoluir conforme descobertas:

1. antiga fortificação ocupada por monstros;
2. evidências de adaptação para habitação;
3. registros mostrando relevância histórica anterior;
4. novas informações após Arquivo Selado.

---

# 33. Dificuldades de Dún Liath

> **Fácil ensina cada peça. Normal ensina como as peças trabalham juntas. Difícil exige resposta aos sistemas. Impossível exige domínio completo da Masmorra.**

## Fácil

### Crúbach

- Talho;
- Salto Curto.

### Tromghiallach

- Golpe Pesado;
- Firmar Posição.

### Cosantóir

- Estocada;
- Golpe de Escudo;
- Postura de Defesa;
- Avanço do Guardião;
- proteção simples de aliado.

### Fairtheoir

Fase 1: Pancada, Golpe Pesado, Varredura, Postura de Guarda.

Fase 2: maior agressividade, menor defesa e Última Investida.

## Normal

Inimigos começam a interagir entre si.

- Crúbach — Cerco;
- Tromghiallach — Cobertura Pesada;
- Cosantóir — Interposição;
- Fairtheoir — Contra-Impacto.

Última Investida pode gerar Destroços ou consequência temporária de arena.

## Difícil

Situação e formações tornam-se centrais.

- Crúbach — Ferida Aberta;
- Tromghiallach — Golpe Concussivo;
- Cosantóir — Formação Defensiva;
- Fairtheoir — Ruptura.

## Impossível

A defesa da fortificação funciona de forma coordenada.

- Crúbach — Caçada Coordenada;
- Tromghiallach — Muralha Viva;
- Cosantóir — Última Linha;
- Fairtheoir usa kit definitivo em duas fases.

Fairtheoir pode possuir **Linha Intransponível**, em que a forma de ataque/rotação do jogador influencia a eficiência da defesa do Chefe.

Fase 2: **Desespero Absoluto**.

Final em Vida muito baixa: **Até o Último**, sequência agressiva sem cura, nova barra ou ressurreição.

---

# 34. Equipamentos

## Slots

- Cabeça;
- Peitoral;
- Luvas;
- Pernas;
- Botas;
- Arma principal;
- Mão secundária/Escudo;
- Amuleto;
- Anel 1;
- Anel 2.

Sem peso e sem durabilidade.

## Tipos iniciais

- Espada;
- Espadão;
- Machado;
- Lança;
- Adaga;
- Arco;
- Cajado;
- Catalisador mágico;
- Escudo.

## Procedural

Equipamento normal = parte fixa + atributos procedurais.

Atributos procedurais podem sair do papel tradicional do item e favorecer versões híbridas.

Raridades:

```text
Comum      → 1 atributo
Incomum    → 2
Raro       → 3
Épico      → 4
Lendário   → 5
```

Sem atributos negativos e sem nomes procedurais.

Um mesmo atributo procedural não precisa ser permitido repetidamente no mesmo item; regras exatas do pool são dados de geração.

## Smart saques

O jogo não depende de smart saques por classe como regra geral.

Um Guerreiro pode encontrar um Cajado e um Mago pode encontrar uma Lança.

Proteções contra RNG ruim devem vir de recompensas garantidas, fabricação, comércio, Banco e progressão — não de transformar a classe inicial em filtro permanente de saques.

---

# 35. Inventário e armazenamento

Inventário é limitado e permanentemente expansível.

Materiais e consumíveis empilham.

Equipamentos são individuais.

Banco é separado do inventário carregado.

Bolsa de Expedição separa saques de Masmorra em risco.

Saque que não cabe na bolsa vai para o Banco. Nas lutas dos caminhos, com os dois cheios, ele fica para trás. Na volta da Masmorra e da Incursão nada se perde nem impede a saída: em último caso, a bolsa passa do limite e só volta a aceitar itens quando houver espaço.

Projeto para quando houver mais Relíquias: elas ficam no **Relicário**, com os dados abaixo. Hoje a única, o Selo de Dún Liath, fica na Bolsa, e o Relicário guarda o Códice.


- origem;
- identificador;
- primeiro dono;
- dono atual;
- histórico.

Para Relíquias certificadas Conectado, esses dados são derivados do registro oficial e não de declarações do partida local.

Filtros, favoritos e bloqueio de itens devem evitar venda acidental.

Capacidades numéricas e limites de conjunto de tecnologias são dados de economia/UX, não regras estruturais.

---

# 36. Relíquias e mercado

## Relíquias

São exceções ao equipamento normal:

- extremamente raras;
- poderosas;
- identidade/efeito próprios;
- provenance/histórico quando certificadas Conectado;
- negociáveis somente quando certificadas Conectado;
- nunca craftáveis.

Somente Relíquias podem ser negociadas entre jogadores.

Algumas podem possuir quantidade global limitada, definida individualmente.

Uma Relíquia negociável precisa existir como instância oficial no Registro de Relíquias. Um identificador presente somente em partida local não cria propriedade econômica.

## Mercado

O Mercado que está no jogo é com PNJ: três ofertas para comprar e venda por preço do sistema. O que segue descreve o Mercado entre jogadores, ainda não construído.

O Mercado entre jogadores é exclusivo de partidas Conectado e é um sistema autoritativo de servidor.

Preço fixo definido pelo vendedor.

Sem leilão ou ofertas inicialmente.

Anúncio permanece até venda ou cancelamento.

Venda possui taxa removida da economia.

Mercado acompanha:

- última venda;
- média;
- maior venda;
- quantidade de negociações;
- histórico/provenance.

O Mercado valida existência, propriedade e estado da Relíquia no registro oficial; nunca utiliza o partida local como prova de propriedade.

---

# 37. Economia

Uma única moeda principal.

PNJs compram itens/equipamentos por valores do sistema.

Sinks principais:

- expansão de inventário;
- expansão de Banco;
- taxas de mercado;
- morte fora de Masmorra;
- serviços de PNJ quando aplicável.

Fabricação e reforços não custam dinheiro.

Masmorras não possuem taxa monetária normal de entrada.

Prestígio não custa dinheiro.

PNJs podem exercer papéis de ferreiro, cozinheiro, mercador, curandeiro e vendedor básico dentro das estruturas já existentes, sem exigir novos edifícios iniciais.

Equipamento avançado vem principalmente de:

- fabricação;
- exploração;
- Masmorras;
- Chefes;
- eventos.

## Morte fora de Masmorra

Retorna o personagem à Cidade Livre e destrói uma parcela de dinheiro como sink.

A fórmula exata é dado de balanceamento econômico.

Dentro de Masmorra, a perda da Bolsa de Expedição já funciona como risco próprio e não precisa ser acompanhada automaticamente de segunda penalidade monetária.

O mecanismo exato pelo qual a moeda obtida em jogabilidade local se torna elegível para uso no Mercado Conectado permanece A definir. O Mercado nunca pode aceitar saldo não certificado apenas porque o cliente ou partida local o declarou.

---

# 38. Cidade e estrutura do mundo

## Cidade Livre

Uma única cidade principal inicialmente.

Centro de:

- PNJs;
- serviços;
- comércio;
- gerenciamento;
- narrativa;
- preparação.

Território neutro de trégua:

- ataques entre humanos/monstros proibidos;
- comércio permitido;
- origem/aparência não definem direitos;
- estabilidade e contratos têm prioridade.

Coexistência não significa amizade.

## Estruturas iniciais

Cinco estruturas de serviço, mais Praça, Códice e Muralhas como lugares que recebem obras:

1. Taverna;
2. Banco;
3. Relicário;
4. Mercado;
5. Ferreiro, atalho para a Forja do jogador.

Outros papéis de PNJ podem existir dentro dessas estruturas.

## Mundo

A Aventura tem caminhos: lugares com criaturas, saque próprio e um chefe que abre o seguinte (Estrada Baixa, Bosque Antigo, Castelo Vazio e Gruta Funda). Não há viagem: um lugar aberto é acessado direto pelo mapa. Toda criatura rende mais por hora que o trabalho no nível do lugar e, para um personagem forte, cada lugar paga mais que o anterior. Quem ainda não tem uma peça rara a recebe com certeza ao completar o dobro das vitórias que ela costuma levar; a tela mostra quantas faltam.

Os caminhos são opcionais. Não bloqueiam ofícios, a história nem Dún Liath, que continua sendo a expedição longa.

Atividades e Masmorras são acessadas diretamente pelos sistemas do jogo respeitando requisitos.

A Cidade Livre não tem nível, mas é reconstruída:

- 32 obras, quatro em cada um de oito lugares: Praça, Taverna, Ferreiro, Mercado, Banco, Relicário, Códice e Muralhas;
- cada obra pede materiais, moedas e marcos do personagem, e o jogo avisa o prêmio antes de construir;
- o prêmio é pequeno e permanente: ofícios mais rápidos, mais tempo de trabalho com o jogo fechado, vendas melhores, espaço no Banco, vida, precisão ou defesa;
- o mapa muda a cada obra, e a cidade passa por cinco estágios.

PNJs e estados da cidade podem mudar por Masmorra, missão, evento, decisão e progressão narrativa.

Eventos globais temporários podem alterar PNJs, diálogos, serviços, aparência e acontecimentos.

---

# 39. Missões, PNJs e narrativa

Tipos:

- Principal;
- Secundária;
- Parceiro;
- Evento;
- Secreta.

Missão principal não bloqueia progressão Ocioso básica.

Escolhas podem alterar:

- relações;
- PNJs;
- missões futuras;
- recompensas;
- eventos;
- estados narrativos.

Falha permanente de missão pode existir com moderação.

PNJs não morrem nem desaparecem definitivamente do mundo devido às escolhas do jogador; presença, comportamento e disponibilidade podem mudar.

Missões secretas podem nascer de:

- itens;
- Masmorras;
- parceiros;
- diálogos;
- eventos;
- combinações de condições.

Diálogos são curtos e objetivos. Lore profundo é opcional.

PNJs lembram decisões relevantes.

Implementado: Maeve (depois do primeiro quadro fechado) e Orla (também depois de vencer Dún Liath no Fácil), no Quadro de Pedidos. Cada história tem três capítulos de conversa, tarefa e desfecho. O estado guarda só os capítulos concluídos e as respostas. A última resposta decide um detalhe do mapa e a fala do morador, sem mudar o pagamento. Os textos não dizem quem rompeu o tratado (§27).

Requisitos podem usar:

- atributo;
- Skill/Prestígio;
- item;
- parceiro;
- missão;
- estado anterior.

## Conquistas

São 100, em sete assuntos: ofícios, lutas, Dún Liath, equipamentos, cartas, Cidade e herói. Cada uma tem desenho próprio, paga moedas uma vez e é calculada do que a partida já guarda, então também vale para o que foi feito antes de ela existir. Uma conquista feita nunca é perdida.

O aviso de liberada espera a luta ou expedição acabar e junta várias em um só. A lista fica em Personagem → Conquistas. Não há conquista por dias seguidos, por tempo limitado ou que dependa de algo que ainda não está no jogo.

---

# 40. Prólogo e introdução

## Origem

Personagem de terra distante, passado propositalmente aberto.

Chega à Cidade Livre buscando sobrevivência, trabalho ou recomeço.

Não conhece profecia nem manifesta poder especial.

## Fluxo

```text
Novo Jogo
↓
Entrar como convidado ou com o Google
↓
Nome
↓
Quatro perguntas que sugerem uma classe (opcional)
↓
Classe
↓
Presente
↓
Confirmar criação
↓
introdução narrativa curta
↓
Cidade Livre
↓
Taverna
↓
primeira coleta escolhida
↓
primeiro recurso
↓
primeira produção relacionada
↓
primeiro Serviço
↓
Preparação simplificada
↓
primeiro combate
↓
Técnicas e Estilo
↓
Consumíveis
↓
contrato de Dún Liath
↓
Preparação completa
↓
Dún Liath
```

Convidado joga só no aparelho. Com o Google, uma cópia da partida vai para a conta. Dá para conectar depois sem perder o personagem.

A escolha definitiva entre Sem conexão e Conectado (§70) só passa a existir se o jogo ganhar economia entre jogadores.

## Criação

A criação é apresentada como fluxo em etapas dentro de uma mesma experiência, evitando a sensação de formulário burocrático único.

A criação mostra principalmente:

- identidade;
- atributos destacados;
- equipamento inicial;
- habilidade/Técnica inicial.

Mensagem explícita:

> **A classe define apenas o início. Todas as formas de combate poderão ser aprendidas posteriormente.**

Presentes comunicam sua utilidade conhecida sem revelar antecipadamente segredos, destinos específicos ou consequências narrativas futuras.

## Cidade Livre

A entrada possui introdução narrativa curta e visual. Pode mostrar humanos e monstros sob trégua, comércio e tensão.

Sem lore dump.

A Taverna recebe indicação clara como primeiro destino, mas o jogador mantém controle para aprender a navegação.

## Taverna

Primeira conversa obrigatória curta.

Respostas podem envolver trabalho, dinheiro, fugir do passado ou sobreviver, caracterizando o personagem sem fixar origem canônica.

A primeira necessidade é apresentada de forma contextual e conduz o jogador a compreender Atividades sem escolher automaticamente uma Profissão por ele.

## Primeira atividade automática

Escolha livre entre:

1. Mineração;
2. Lenhador;
3. Pesca;
4. Herbologia.

As sete Profissões podem estar visíveis em Atividades, com Coleta recebendo foco contextual inicial e Produção permanecendo reconhecível sem competir pela atenção.

O jogador escolhe a Profissão, escolhe o recurso e confirma o início.

Ensina:

`escolher → iniciar → aguardar → recurso + XP → automático`

O primeiro resposta deixa claro que a atividade continua enquanto o jogador navega por contextos seguros.

## Primeira produção

Após obter o primeiro recurso, a produção relacionada recebe destaque contextual sem esconder as outras possibilidades.

Receitas mostram requisitos e quantidades possuídas. Quando faltar material e sua fonte já for conhecida, a interface pode oferecer atalho para a Profissão correspondente sem iniciar automaticamente a atividade.

Iniciar uma nova atividade de Produção substitui a atividade automática anterior e essa consequência é comunicada antes da ação.

O primeiro produto concluído explica brevemente sua utilidade conhecida.

Metalurgia, Forja e Culinária são ensinadas no primeiro uso relevante.

## Primeiro Serviço e combate

A Taverna/Jornada apresenta um Serviço que cria contexto para a entrada em Aventura.

Antes do primeiro combate, o jogador passa por uma versão simplificada da Preparação, mostrando somente sistemas que já possuem significado naquele momento.

O primeiro combate deve ser um encontro simples que ensina progressivamente:

- ataque automático;
- Vida/Mana/Stamina;
- habilidade ativa;
- leitura de ação atual;
- primeiro aviso de ataque simples;
- causa e efeito do resultado.

Consumíveis automáticos e configuração completa não precisam competir com esse primeiro encontro; são aprofundados antes da primeira Masmorra.

Instruções surgem contextualmente. O jogo pode interromper ou desacelerar brevemente apenas quando um evento realmente novo e importante exigir compreensão, como o primeiro aviso de ataque perigoso.

O primeiro inimigo deve preferencialmente ser uma ameaça selvagem ou neutra ao conflito político, para não antecipar a revelação narrativa sobre a inteligência dos monstros.

## Técnicas básicas e Estilo

Habilidades gerais podem ser aprendidas por contexto e uso dos sistemas, não por uma árvore de habilidades precoce obrigatória.

Após o primeiro combate, o jogador é apresentado à configuração de Técnicas e à relação entre os quatro espaços e sua prioridade real.

Estilo de combate é introduzido nessa mesma etapa de forma simples.

Antes do primeiro contrato de Masmorra, o personagem deve ter opções suficientes para que os quatro espaços ativos sejam um sistema real, ainda que não seja obrigatório preenchê-los todos.

Consumíveis automáticos são aprofundados depois que o combate já forneceu contexto e antes da primeira Masmorra.

## Contrato de Dún Liath

A Taverna apresenta o contrato narrativamente. Depois de aceito, ele permanece recuperável por Aventura/Jornada.

Aceitar o contrato não inicia a expedição automaticamente; o jogador retorna ao controle normal com Jornada atualizada e decide quando se preparar.

Antes de entrar, o jogador deve ter oportunidade clara de:

- revisar equipamento;
- revisar Técnicas e sua prioridade;
- selecionar Estilo;
- configurar consumíveis;
- observar seu estado atual;
- entender o risco da Bolsa de Expedição;
- compreender que a atividade automática será pausada ao assumir o risco da expedição.

## Regra de diálogo obrigatório

Conversas obrigatórias do introdução devem devolver controle ao jogador rapidamente; referência de 3–5 falas antes de nova ação do jogador.

> **A explicação deve aparecer perto da primeira decisão que exige aquele conhecimento.**

> **O jogador aprende jogando.**

---

# 41. UX e interface

## Direção

- Web como prioridade;
- 2D;
- centrado na interface;
- orientada a sistemas em acesso e navegação, sem ser centrada em painéis de dados em apresentação;
- estrutura limpa, previsível e legível;
- superfícies e identidade Fantasia Sombria;
- elegante e padronizada;
- informação hierarquizada;
- inspiração Apple em arquitetura de informação, clareza, consistência e revelação progressiva;
- inspiração Nintendo em aprender fazendo, resposta imediato e experimentação segura;
- inspiração em Metal Gear Solid 4 e Death Stranding para informação contextual, preparação como jogabilidade, comunicação de estado, planejamento e risco;
- claramente Game Interface, não aplicativo genérico.

As referências representam princípios de experiência e não implicam copiar identidade visual, componentes, recursos visuais ou linguagem de marca.

> **A complexidade deve vir da profundidade das decisões, não da dificuldade de encontrar, lembrar ou compreender as informações necessárias para tomá-las.**

> **A interface esclarece fatos, estados e consequências conhecidas; ela não escolhe a estratégia pelo jogador.**

> **O jogo deve respeitar tanto o jogador presente quanto o jogador que retorna depois de horas ou dias.**

> **Clareza primeiro; prazer de interação em cada resposta da interface.**

## Fricção e contexto

Dificuldade, risco, escassez, rotas irreversíveis e decisões ambíguas podem gerar fricção intencional.

A interface deve reduzir fricção acidental como:

- não saber onde executar uma ação;
- não entender por que algo está indisponível;
- depender de memorização evitável;
- perder contexto por navegação desnecessária;
- descobrir uma consequência importante apenas depois de confirmar.

> **O desafio deve estar no jogo, não em operar a interface.**

> **Informação e interação devem existir, sempre que possível, no contexto em que possuem significado.**

## Modelo mental e arquitetura de informação

No estado seguro, existem cinco destinos principais:

```text
PARALAXE

NAVEGAÇÃO PRINCIPAL
├── Personagem
├── Atividades
├── Cartas
├── Aventura
└── Cidade

CAMADA GLOBAL DE CONTINUIDADE
└── Jornada
```

Jornada não é um destino equivalente. É uma camada global para recuperar atividade, objetivo/contexto, descobertas e acontecimentos recentes sem destruir a tela atual.

Combate não é destino permanente. É um estado contextual iniciado por Serviço, Masmorra ou outro conteúdo apropriado.

### Personagem

```text
PERSONAGEM
├── Herói
├── Atributos
├── Técnicas
├── Bolsa
├── Prestígio
└── Conquistas
```

Herói abre primeiro, mostra o equipamento em volta do personagem e resume identidade, recursos, atributos, equipamento e progressão sem substituir as telas detalhadas.

Inventário pertence conceitualmente a Personagem, mas possui acesso rápido global para consultas e ações comuns. Ambos acessam o mesmo estado de Inventory.

### Atividades

```text
ATIVIDADES

COLETA
├── Mineração
├── Lenhador
├── Pesca
└── Herbologia

PRODUÇÃO
├── Metalurgia
├── Forja
└── Culinária
```

As sete Profissões permanecem reconhecíveis e cada uma possui tela dedicada.

Atalhos contextuais podem levar a uma Profissão ou receita relacionada, mas não iniciam automaticamente a atividade.

### Cartas

Pacotes para abrir e a coleção (§76).

### Aventura

```text
AVENTURA
├── Caminhos
├── Masmorras
└── Grupo, depois de conhecer Mira
```

Aventura é a porta de entrada para conteúdo ativo e de risco.

### Cidade

A Cidade Livre possui hub geral e cinco estabelecimentos:

```text
Taverna
Mercado
Ferreiro
Banco
Relicário
```

A Cidade fornece contexto narrativo e serviços, mas não funciona como navegação world-first obrigatória para acessar Profissões.

**Forja** é Profissão do jogador em Atividades; **Ferreiro** é serviço/NPC da Cidade.

## Shell seguro

O shell seguro mantém disponíveis:

- avatar, nome e nível;
- Vida, Mana e Fôlego;
- moeda principal de forma secundária;
- navegação principal;
- indicador pequeno e expansível da atividade automática atual;
- acesso rápido a Inventário;
- Jornada com objetivo/contexto atual;
- configurações.

> **Global não significa permanentemente chamativo.**

Vida, Mana e Fôlego permanecem visíveis no shell seguro, mas sem disputar atenção desnecessariamente com o conteúdo principal.

Ao navegar entre contextos seguros, a atividade automática continua normalmente.

## Progressive disclosure e recognition over recall

A informação deve ser organizada em três níveis quando apropriado:

```text
DECISÃO
informação necessária para agir agora

COMPREENSÃO
requisitos, custos, tempo, XP, quantidade, usos e causas

OTIMIZAÇÃO
bônus, Prestígio, eficiência e detalhes avançados
```

Materiais podem mostrar usos conhecidos; receitas mostram quantidade possuída; Técnicas mostram custos/condições; estados de risco mostram consequências; fontes conhecidas podem ser recuperadas.

A interface encurta caminhos sem escolher pelo jogador.

## Continuidade Ocioso e estados de risco

A fronteira canônica é:

```text
SAFE
↓ abrir Preparação
PREPARAÇÃO
↓ confirmar entrada
RISK ACTIVE — COMBATE / DUNGEON
↓ concluir / retirar / morrer
SAFE
```

Comportamento da atividade automática:

```text
SAFE                continua
PREPARAÇÃO          continua
COMBATE             pausa
DUNGEON              pausa
RETORNO AO SAFE      retoma automaticamente
```

Combates de Serviço também pausam Ocioso.

Concluir Serviço, retirar-se de Masmorra, concluir Masmorra ou morrer faz a atividade anterior retomar automaticamente ao voltar à segurança.

O jogador recebe resposta dessa mudança, mas não precisa reiniciar manualmente a atividade.

Fechar o jogo durante uma Masmorra ativa não cancela a expedição. A Masmorra permanece ativa e o Ocioso permanece pausado. Ao reabrir, a experiência prioriza reconstruir e retomar o contexto da expedição.

A estratégia técnica para fechar exatamente no meio de uma ação de combate permanece definida separadamente nas regras de persistência e pode continuar A definir sem alterar esta regra de experiência.

## Preparação

Preparação é jogabilidade quando configuração e recursos alteram significativamente o resultado.

Ela assume estado próprio, mantendo a navegação global disponível de forma visualmente reduzida. Cancelar retorna ao contexto de origem.

A preparação deve permitir compreender:

- desafio e objetivo conhecidos;
- estado do personagem;
- equipamento;
- Técnicas e prioridade;
- consumíveis;
- Estilo;
- risco conhecido;
- fatos objetivos de configuração incompleta;
- consequência da decisão de entrar.

Alertas informam fatos como espaços vazios ou Vida atual; não classificam a versão como boa/ruim e não recomendam automaticamente a estratégia ótima.

Ajustes de Equipamento, Técnicas e Consumíveis devem preservar o contexto de Preparação sempre que possível.

A mesma gramática possui profundidade proporcional ao conteúdo: preparação leve, padrão e de expedição.

Riscos conhecidos ficam próximos da ação final. O botão de entrada representa o compromisso; a atividade automática só pausa depois dessa confirmação.

## Combate

Combate assume estado dedicado e recolhe quase totalmente a navegação global, preservando de forma discreta o contexto de origem.

A interface deve permitir observar, quando relevante:

- personagem e inimigo;
- Vida, Mana e Fôlego;
- ação atual;
- habilidade escolhida;
- recarga;
- condição inválida;
- falta de recurso;
- aviso de ataque do próximo evento relevante;
- buildup/status;
- consumíveis preparados;
- alvo;
- resultado da ação;
- registro recolhível.

Os quatro espaços de Técnicas aparecem em ordem de prioridade real.

A interface deve permitir entender não apenas qual ação foi usada, mas também por que uma Técnica configurada não foi usada quando isso for relevante.

Telegraphs usam sinais redundantes como nome, tempo e indicação visual; informação crítica não depende apenas de cor ou áudio.

Durante combate, o jogador acessa apenas recursos preparados e operações permitidas pelo sistema. Isso não cria permissão para trocar equipamento fora das condições definidas para Masmorras.

Resultados de vitória e derrota apresentam causa e efeito suficientes para que o jogador possa formar nova hipótese estratégica sem a interface declarar qual seria a melhor solução.

Implementado: depois de uma derrota, o diário soma o dano por causa, mostra a Vida que restava ao inimigo e dá até dois conselhos sobre o que a pessoa deixou de usar (curas, guarda, peça ou atributos). Ele não indica classe, técnica nem equipamento específico.

## Masmorra

Masmorra é estado próprio. Entre combates, a **sala atual** é a unidade principal da experiência.

A interface deve responder, quando relevante:

```text
Onde estou?
Como estou?
O que há aqui?
O que está em risco?
Para onde posso ir?
```

A navegação mostra:

- sala atual;
- conexões disponíveis;
- rota percorrida;
- conhecimento descoberto;
- bifurcações irreversíveis;
- Bolsa de Expedição;
- diferença entre propriedade segura e saques em risco.

O mapa usa nós/conexões legíveis com ambientação, revelando apenas o conhecimento adquirido. Não mostra automaticamente tesouro, Elite, melhor rota ou estrutura completa.

Ações de sala são contextuais.

Saques comunica imediatamente sua entrada na Bolsa de Expedição e condição de risco.

Combate acontece dentro do contexto da sala e retorna a ele depois da resolução.

Sala de recuperação comunica claramente quando Equipamento, Técnicas, Consumíveis e Estilo podem ser reorganizados.

Bifurcações irreversíveis recebem confirmação contextual proporcional à consequência. Não é necessário um janela genérico adicional quando a própria tela já comunica claramente a irreversibilidade.

Eventos narrativos importantes podem reduzir elementos operacionais para dar foco à cena e à decisão.

Antes do Chefe, a decisão entre retornar à Cidade e assegurar saques ou continuar mantendo o saques em risco deve ser explicitamente apresentada.

Chefes importantes podem receber apresentação narrativa/visual dedicada antes de entrar na mesma gramática funcional de combate.

## Matar/Poupar

A interface não usa cores, ícones, linguagem moral, alinhamento ou preview de recompensa para classificar uma opção como correta.

## Experiência de retorno

Ao retornar depois de ausência em contexto seguro, Paralaxe reconcilia o estado anterior com o atual.

O resumo pode comunicar, proporcionalmente:

- duração processada;
- atividade realizada;
- recursos obtidos;
- XP;
- níveis ganhos;
- desbloqueios;
- causa de eventual interrupção;
- fatos importantes aguardando decisão.

Ausências triviais não recebem a mesma cerimônia que mudanças importantes.

Quando existe Masmorra ativa, a prioridade é reconstruir a expedição e o risco atual; o A atividade continua pausado.

## Resposta, erro e confirmação

Resposta confirma ação, resultado, causa quando necessária e mudança de estado.

Sua intensidade acompanha a importância:

```text
micro
recurso, botão, seleção, item movido

contextual
receita, Profissão, reforço, Serviço

momento
Masmorra, Chefe, derrota significativa, Relíquia, marco narrativo
```

Ações triviais não devem interromper o jogador. Ações irreversíveis ou destrutivas comunicam consequência antes da confirmação.

Erros informam o que não ocorreu, causa conhecida e se recursos/estado foram preservados. Códigos técnicos não substituem mensagens de jogabilidade compreensíveis.

Salvamento e loading devem transmitir estado real sem espera artificial ou falsa confirmação.

## Gramática de superfícies

```text
PÁGINA
→ destino principal

PAINEL / SHEET
→ consulta ou ajuste sem perder contexto

EXPANSÃO INLINE
→ detalhe local

FEEDBACK TRANSITÓRIO
→ confirmação breve

ESTADO DEDICADO
→ Preparação, Combate, Masmorra, decisão crítica

MODAL
→ exceção para interrupção realmente necessária ou consequência destrutiva
```

## Responsividade e acessibilidade

A arquitetura mental é preservada em computador e celular; posicionamento pode mudar por ergonomia.

No celular, os cinco destinos principais ficam na navegação inferior. Painéis laterais podem virar sheets/superfícies adaptadas. Combate e mapa de Masmorra devem reorganizar hierarquia em vez de apenas comprimir disposições computador.

Nenhuma ação essencial depende exclusivamente de hover, drag-and-drop, cor, áudio ou movimento.

A fundação deve considerar:

- escala de texto/interface;
- contraste;
- foco visível e navegação por teclado quando aplicável;
- sinais redundantes;
- redução de movimento;
- alvos de toque adequados;
- dicas contextuais acessíveis por foco, clique ou toque.

## Sistema visual e mídia

A linguagem visual combina estrutura limpa com superfícies Fantasia Sombria, arte autoral forte, tipografia de personalidade nos títulos e alta legibilidade em dados.

> **Quanto mais narrativa a tela, mais espaço para arte; quanto mais operacional, mais espaço para informação; quanto mais crítico o estado, mais a interface assume um modo próprio.**

Em áreas muito frequentes, artes contextuais podem reduzir presença depois que o jogador já reconhece o local, preservando identidade sem prejudicar eficiência.

Padrões de mídia aprovados:

- **16:9** — ambientes, estabelecimentos, Profissões, Masmorras e imagens contextuais principais;
- **4:5** — personagem, PNJs e retratos importantes;
- **1:1** — itens, equipamentos, recursos, Técnicas e Relíquias;
- **ícones pequenos** — estados e informação operacional.

Para artes 16:9, **1920×1080** é arquivo mestre recomendado de produção, não dimensão fixa da interface.

Artes devem prever safe area para adaptação/crop responsivo. Informações essenciais não podem depender de texto incorporado diretamente à imagem.

Animações são suaves, curtas, consistentes e informativas. Movimento não deve atrasar decisão nem esconder estado relevante.

Áudio pode reforçar importância e risco, mas nenhuma informação necessária depende exclusivamente dele.

## Documento detalhado de UX

A arquitetura operacional, os fluxos aprovados, padrões de mídia, comportamento responsivo, estados vazios, testes com jogadores e demais detalhes de experiência são aprofundados em `documentacao/UX-GDD.md`, subordinado às regras deste GDD e sem substituir suas regras de negócio.

---

# 42. História e lore

## Identidade cultural/geográfica

> **O mundo possui uma identidade atlântica sombria, inspirada culturalmente na transição entre tradições célticas e nórdicas, sem representar literalmente Irlanda ou Islândia.**

Referências:

- florestas antigas e úmidas;
- penhascos;
- costas severas;
- mares frios;
- ilhas;
- montanhas;
- paisagens vulcânicas;
- ruínas;
- fortificações costeiras.

Culturas tiveram contato por comércio, migração, conflito e civilizações antigas.

Humanos e monstros não representam diretamente povos históricos reais.

## Conflito

Fantasia Sombria centrado em guerra extremamente antiga entre humanos e monstros.

A origem foi perdida.

Ambos cometeram atrocidades e produzem propaganda.

> **A guerra continua funcionando mesmo depois de todos terem esquecido por que ela começou.**

## Monstros

Possuem inteligência, sentimentos, linguagem, memória, cultura e capacidade moral/política equivalentes às humanas.

Diferença principal percebida é aparência grotesca segundo padrões humanos.

Entre monstros, aparência não possui valor social.

> **Monstros não são inimigos por natureza. São um povo tratado como inimigo.**

O termo “monstro” é principalmente classificação humana; o próprio povo pode usar outra autodesignação futuramente.

Monstros também podem ser cruéis, corruptos ou violentos. A narrativa não os idealiza.

## Sociedade humana

Aproximação política inicial:

- 90% apoiam/seguem/participam da guerra;
- 5% Dissidentes;
- 5% Conciliadores.

Facções:

- **Ordem de Ferro** — principal força militar, pró-guerra;
- **Dissidentes** — desertores/rebeldes/recusam guerra;
- **Conciliadores** — defendem diálogo e fim do conflito reconhecendo atrocidades de ambos os lados.

Doutrina dominante: não negociar e não deixar monstros vivos fora das exceções impostas pela Cidade Livre.

## Liderança humana

Poder militar hereditário, formando dinastia de fato.

O líder atual lucra com a economia da guerra.

> **A guerra deixou de ser apenas um conflito e se tornou uma indústria.**

O jogador nunca encontra pessoalmente o líder máximo; percebe sua influência por ordens, documentos, soldados, propaganda e economia.

## Política monstruosa

Estrutura democrática com partidos, debate, instituições e presidente eleito.

O presidente quer paz, mas sofre pressão conforme ataques humanos fortalecem grupos retaliadores.

O jogador nunca o encontra pessoalmente.

Facções:

- **Retaliadores** — resposta violenta;
- **Sobreviventes** — continuidade/proteção do povo;
- **Pactários** — coexistência e negociação.

## Cidade Livre

Território neutro onde humanos e monstros coexistem publicamente sob regras de trégua e comércio.

PNJs podem demonstrar preconceito, medo, respeito, curiosidade ou pragmatismo.

## Profecia

A versão original foi perdida. Restam histórias, tradições e interpretações distorcidas.

Ideia preservada:

> **Em determinado momento da crise surgirá alguém capaz de alterar o destino dos povos.**

Não identifica claramente nome, aparência, origem, família, momento ou resultado.

O personagem pode cumpri-la, mas a profecia não garante sucesso.

> **A profecia prevê que alguém surgirá, mas não garante que essa pessoa chegará ao fim de sua jornada.**

Não existe poder profético explícito no início do jogo.

## Civilização antiga

Existiu civilização/reino extremamente importante antes do presente.

Sua queda permanece ambígua.

Vestígios aparecem em:

- ruínas;
- equipamentos;
- Relíquias;
- Masmorras;
- inscrições;
- PNJs;
- relatos contraditórios.

## Religião e Fé

Diferentes crenças e interpretações coexistem.

Fé como atributo não confirma objetivamente qual religião é verdadeira.

## Antagonismo

A história não depende de um único grande vilão.

O jogador conhece primeiro consequências, depois interesses políticos, lideranças, grupos e manipulações.

## Facções e escolhas

O jogador não escolhe permanentemente “Humanos” ou “Monstros” em uma tela de facção.

Relações são construídas por decisões.

## Masmorras como arqueologia narrativa

Masmorras contam história por:

- arquitetura;
- inimigos;
- Chefes;
- itens;
- Relíquias;
- PNJs;
- eventos;
- segredos.

Um local pode mudar de significado quando novas informações são descobertas.

---

# 43. Finais

Dois finais principais para o primeiro grande arco:

1. **Continuar o ciclo da guerra**;
2. **Romper o ciclo da guerra**.

Sem classificação oficial de bom ou ruim.

## Continuar o ciclo

A estrutura política/econômica/cultural da guerra permanece, ainda que lados ou lideranças mudem.

A profecia pode ser considerada cumprida porque o personagem alterou destinos sem encerrar o conflito.

## Romper o ciclo

A guerra deixa de ser inevitável, mas não surge paz perfeita.

Continuam:

- ódio;
- preconceito;
- extremismo;
- famílias marcadas;
- desconfiança;
- ataques isolados;
- interesses econômicos ameaçados.

> **A guerra deixa de ser inevitável.**

A paz apenas se torna possível.

O jogo pode continuar após qualquer final com progressão, eventos e expansões narrativas.

---

# 44. Arte

## Temática

Fantasia Sombria: decadência, mistério, antiguidade, perigo, grandeza perdida e conflito atual.

## Identidade visual atlântica

- florestas antigas/úmidas;
- penhascos;
- costas rochosas;
- mares frios/violentos;
- ilhas;
- montanhas;
- vulcanismo;
- fortalezas/ruínas costeiras;
- camadas culturais em arquitetura e objetos.

Não reproduzir literalmente países reais.

## Interface e movimento

- Web como prioridade;
- 2D e centrado na interface;
- estrutura limpa, previsível e legível;
- superfícies Fantasia Sombria;
- elegante e padronizada;
- informação hierarquizada;
- inspiração Apple em experiência de uso e revelação progressiva;
- resposta e aprendizado contextual inspirados na qualidade de interação de bons jogos Nintendo;
- informação contextual, preparação e comunicação de risco inspiradas em princípios observados em Metal Gear Solid 4 e Death Stranding;
- Game Interface reconhecível, não aplicativo genérico.

A interface pode utilizar camadas 2D, animações em quadros, ilustrações, partículas e superfícies gráficas quando agregarem legibilidade ou atmosfera, sem transformar um motor 3D em requisito da experiência.

> **Quanto mais narrativa a tela, mais espaço para arte; quanto mais operacional, mais espaço para informação; quanto mais crítico o estado, mais a interface assume um modo próprio.**

## Padrões de mídia

Slots de mídia devem ser considerados desde a arquitetura das telas:

- **16:9** para ambientes, estabelecimentos, Profissões, Masmorras e imagens contextuais principais;
- **4:5** para personagem, PNJs e retratos importantes;
- **1:1** para itens, equipamentos, recursos, Técnicas e Relíquias;
- ícones pequenos para estados e informação operacional.

Para artes contextuais 16:9, **1920×1080** é o arquivo mestre recomendado de produção, não uma dimensão fixa de renderização.

As artes devem prever área segura para adaptação responsiva e pequenos crops sem cortar o assunto principal.

Informações essenciais, valores e requisitos não dependem de texto incorporado ao arquivo da arte.

Em telas de uso frequente, a presença da arte pode reduzir conforme a familiaridade do jogador com o contexto, sem abandonar a identidade visual do local ou sistema.

Animações devem ser suaves, curtas, consistentes e informativas. Movimento não deve atrasar decisões nem esconder estado relevante.

---

# 45. Regras documentais

Este GDD contém a especificação canônica do jogo e requisitos arquiteturais que independem da tecnologia escolhida.

Devem ficar fora deste arquivo:

- escopo de uma versão específica;
- números provisórios exclusivos de teste com jogadores;
- cronogramas;
- critérios de entrada/saída de versão;
- matriz de testes;
- resultados de simulações de balanceamento;
- ferramentas temporárias de desenvolvimento;
- linguagem de programação concreta;
- framework concreto;
- produto de banco de dados específico;
- ORM específico;
- framework de Interface específico;
- provedor de infraestrutura;
- estratégia concreta de publicação.

Esses itens pertencem aos documentos de configuração ou implementação.

Quando uma decisão de configuração revelar uma nova **regra permanente de negócio**, a regra deve ser promovida para este GDD e reescrita sem referência à configuração que a originou.

Quando uma decisão técnica estabelecer um requisito arquitetural permanente, ela pode ser registrada neste GDD de maneira agnóstica à conjunto de tecnologias.

Quando um número continuar sendo apenas referência inicial de balanceamento de uma versão, ele permanece no documento da versão.

---

# 46. Pontos ainda A definir

Continuam deliberadamente em aberto quando não houver decisão canônica:

- slogan do jogo;
- público-alvo formal;
- modelo de monetização;
- custo de desenvolvimento;
- fórmulas e números finais de balanceamento;
- limites definitivos de inventário/pilha;
- preços finais da economia;
- valores finais de habilidades, consumíveis, inimigos e situação;
- limites finais dos buffs de Culinária;
- eficiências exatas dos Prestígios;
- detalhes numéricos de Relíquias e dificuldades avançadas;
- conteúdo da segunda Masmorra e expansões posteriores ainda não desenhadas;
- estratégia de retomada de combate interrompido no meio da execução;
- comportamento exato de um partida Conectado quando perde conexão durante jogabilidade local;
- modelo exato de certificação da moeda aceita pelo Mercado Conectado;
- pesos, limiares e decay concretos do Risk Score/Trust Level;
- frequência exata e dados enviados final dos pontos de sincronização Conectado;
- estratégia concreta de execução/validação de Masmorra Certificada, desde que preserve autoridade do servidor sobre o resultado econômico;
- conjunto de tecnologias tecnológica concreta.

Esses pontos podem ser fechados incrementalmente sem misturar planejamento de versão, balanceamento e implementação com a especificação permanente do jogo.

---

# 47. Arquitetura conceitual

## Princípio geral

A aplicação deve nascer como um **monólito modular** quando a camada de servidor for introduzida: os sistemas permanecem fisicamente próximos no início, mas são logicamente independentes e possuem fronteiras claras.

> **Separar módulos fisicamente cedo demais adiciona complexidade sem benefício; separar responsabilidades logicamente desde o início reduz acoplamento e retrabalho.**

A arquitetura não deve depender de microserviços para obter modularidade.

Um módulo pode conhecer o **contrato público** de outro módulo, mas não seus detalhes internos.

Nenhum módulo deve manipular diretamente o armazenamento interno de outro.

A implementação local do jogo deve respeitar as mesmas fronteiras de domínio, de forma que a introdução futura de persistência remota ou autoridade no servidor não exija reconstruir os sistemas centrais.

## Módulos de domínio

Estrutura conceitual:

```text
Player
├── Character
├── Progression
├── Profissões
├── Inventory
├── Equipment
└── Abilities

Jogabilidade
├── Ocioso
├── Fabricação
├── Combat
├── Masmorra
├── Missões
└── Narrative

World
├── Economy
├── City
├── PNJs
└── Catálogo de Conteúdo

Infrastructure
├── Persistência
├── Clock
├── RNG
├── Telemetry
└── Save/Data Versioning
```

Essa divisão expressa responsabilidade de domínio, não necessariamente diretórios ou processos físicos finais.

## Ownership de estado

Cada estado possui um único módulo responsável por sua integridade.

Exemplos:

- Inventory é dono da posse e localização dos itens;
- Equipment é dono do loadout equipado, mas referencia itens pertencentes ao sistema de itens;
- Profissões é dono da progressão das Profissões;
- Masmorra é dono do estado de uma expedição;
- Combat é dono do estado temporário da luta;
- Narrative é dono dos estados narrativos persistentes;
- Economy é dono das operações econômicas e regras correspondentes.

> **Uma entidade pertence a um único módulo, mesmo quando outros módulos podem referenciá-la.**

---

# 48. Catálogo de Conteúdo e conteúdo orientado a dados

Itens, habilidades, inimigos, receitas, recursos, Masmorras, situação, missões, PNJs e tabelas de saques devem ser descritos como conteúdo interpretado pelos sistemas sempre que possível.

O motor implementa regras universais; o Catálogo de Conteúdo descreve combinações concretas dessas regras.

Exemplo:

```text
Motor de Combate
↓ interpreta
EnemyDefinition
↓
Crúbach
```

O motor não deve possuir lógica especial baseada no nome de um inimigo quando a mesma mecânica pode ser representada por dados.

## Conteúdo × motor

O motor sabe que:

- habilidades ocupam ações;
- recargas existem;
- telegraphs possuem preparação;
- situação usam acúmulo;
- equipamentos possuem propriedades e afixos;
- Masmorras possuem salas, eventos e encontros.

O conteúdo define:

- quais habilidades um inimigo possui;
- duração/custo/poder de uma habilidade;
- resistências específicas;
- modelo de um equipamento;
- ingredientes de uma receita;
- composição de uma Masmorra;
- saques possível.

Exceções programáticas só devem existir quando representarem uma regra realmente exclusiva e formalizada.

---

# 49. Definition × State / Instance

A arquitetura separa explicitamente **definição de conteúdo** de **estado de execução**.

## Definition

Representa algo que existe nas regras/conteúdo do jogo.

Exemplos:

- ItemDefinition;
- AbilityDefinition;
- EnemyDefinition;
- SkillDefinition;
- RecipeDefinition;
- DungeonDefinition;
- QuestDefinition.

## State / Instance

Representa algo que pertence a um jogador ou aconteceu em uma execução.

Exemplos:

- ItemInstance;
- SkillProgress;
- CharacterAbility;
- Expedição na Masmorra;
- QuestState;
- NarrativeState;
- CombatState.

> **Definitions dizem o que uma coisa pode ser. State diz o que aconteceu com aquela coisa.**

## Identificadores

Definições de conteúdo utilizam IDs estáveis e independentes do texto exibido.

Exemplos conceituais:

```text
item.dun_liath.garrison_sword
enemy.dun_liath.crubach
ability.combat.calculated_strike
profissão.mining
masmorra.dun_liath
```

Mudar o nome exibido não muda o ID.

Um ID de conteúdo publicado em estado persistente não deve ser reutilizado posteriormente com outro significado.

Instâncias e estados de jogador usam identificadores próprios e opacos, separados dos IDs de definição.

---

# 50. Estado fundamental e estado derivado

> **Dados fundamentais são persistidos; dados derivados são calculados.**

Exemplos de estado fundamental:

- atributos distribuídos;
- XP;
- nível;
- item e seus afixos;
- reforço de um item;
- equipamento selecionado;
- habilidade aprendida;
- decisão narrativa;
- modo do partida.

Exemplos de estado derivado:

- Vida máxima;
- Mana máxima;
- Fôlego máxima;
- Defesa total;
- Precisão total;
- crítico final;
- outros valores calculáveis a partir do estado fundamental e das definições.

Valores derivados não devem ser duplicados como fonte concorrente de verdade quando podem ser recalculados de maneira determinística.

---

# 51. Player, Character e progressão

A conta do usuário e o personagem do jogo são conceitos separados quando existe identidade Conectado.

Conceitualmente:

```text
SaveProfile
↓
Character

Conectado:
PlayerAccount
↓
SaveProfile
↓
Character
```

O jogo continua possuindo um único personagem principal por partida como regra de design atual; a separação existe para impedir que responsabilidades de conta, partida e personagem sejam misturadas.

## SaveProfile

O partida mantém identidade própria, incluindo pelo menos:

- identificador;
- modo `Offline` ou `Online`;
- versão de esquema;
- versão de conteúdo;
- datas relevantes de criação/atualização.

O modo do partida é escolhido antes da criação do personagem e não pode ser alterado posteriormente.

## Personagem

O Personagem mantém identidade e estado fundamental como:

- nome;
- classe inicial escolhida;
- presente inicial;
- nível geral;
- XP geral;
- pontos de atributo não distribuídos.

Os sete atributos são estado próprio do personagem.

## Classe inicial

A classe inicial funciona como definição de criação:

```text
StartingClassDefinition
├── atributos iniciais
├── equipamentos iniciais
└── habilidade inicial
```

Na criação, a definição é aplicada ao personagem.

Depois disso, as regras permanentes do personagem vêm de seus atributos, equipamentos, habilidades e progressão, não de uma restrição contínua da classe inicial.

Isso traduz arquiteturalmente:

> **A classe define o começo, não o destino.**

---

# 52. Profissões, Ocioso e receitas

## SkillProgress

A definição da Profissão é separada da progressão do personagem.

Estado conceitual:

```text
SkillProgress
- character
- profissão
- level
- xp
- prestige
```

Não existe uma cópia da definição de Mineração por personagem.

## IdleActivityState

Uma atividade automática ativa mantém estado suficiente para calcular progresso a partir do tempo transcorrido.

O sistema não deve depender de executar uma operação física por ciclo para cada jogador conectado ou sem conexão.

Conceitualmente:

```text
started_at
last_processed_at
activity_definition_id
situação
```

Ao processar:

```text
tempo transcorrido
↓
quantidade de ciclos válidos
↓
recompensas + XP
↓
atualização de last_processed_at
```

Quando a mesma atividade for reconciliada em uma fronteira Conectado confiável, o processamento aceito e a atualização do marcador temporal precisam ser tratados de forma atômica para impedir recompensa duplicada por múltiplas sessões/dispositivos.

## RecipeDefinition

Receitas descrevem:

- Profissão relacionada;
- requisitos;
- duração;
- entradas;
- saídas.

Fabricação interpreta a receita em vez de codificar uma função exclusiva para cada produto.

---

# 53. Itens, stacks, instâncias e equipamento

## ItemDefinition

Materiais, consumíveis, equipamentos, itens de missão e Relíquias compartilham uma identidade de item no Catálogo de Conteúdo, com categoria e regras próprias.

## Tecnologias

Itens fungíveis e empilháveis usam quantidade associada à definição.

Exemplos:

- materiais;
- alimentos;
- consumíveis normais;
- Sucata.

## ItemInstance

Itens com identidade individual usam instância própria.

Equipamentos procedurais devem possuir pelo menos:

- identificador da instância;
- definição do modelo;
- raridade;
- nível de reforço;
- afixos gerados.

Duas instâncias da mesma definição podem possuir propriedades procedurais diferentes.

## Ownership

Inventory é a fonte de verdade da posse dos itens carregados pelo personagem dentro do estado daquele partida.

Equipment não duplica a instância equipada; mantém referência para a mesma instância pertencente ao sistema de itens.

> **Um item existe em um único local lógico por vez.**

Mover item entre Inventory, Banco, Bolsa de Expedição ou outros containers deve representar transferência de ownership/localização, não clonagem.

Para Relíquias negociáveis Conectado, o Registro de Relíquias adiciona uma autoridade externa de existência, propriedade econômica e provenance que prevalece sobre qualquer referência local conflitante.

## Consumable Loadout

Equipar um consumível em espaço de combate referencia sua definição/tipo disponível; a quantidade consumível continua pertencendo ao estoque real do personagem.

Equipar um consumível nunca implica estoque infinito.

---

# 54. Habilidades e automação

## AbilityDefinition

Uma habilidade deve ser descrita por propriedades estruturadas, incluindo quando aplicável:

- categoria;
- perfil;
- requisitos;
- custo de recurso;
- recarga;
- targeting;
- efeitos.

Efeitos devem ser compostos por comportamentos reutilizáveis sempre que possível, como:

- dano;
- cura;
- aplicação de situação;
- modificação temporária de atributo/defesa;
- recuperação de recurso.

## Habilidades aprendidas

O personagem mantém estado separado para quais AbilityDefinitions já aprendeu.

Aprender uma habilidade e equipá-la no loadout são operações diferentes.

## Loadout

O loadout mantém:

- estilo de combate;
- ordem dos quatro espaços;
- habilidade referenciada por espaço;
- condição automática quando aplicável.

## AutomationCondition

Condições devem ser persistidas de forma estruturada, não como texto interpretado.

Exemplo conceitual:

```text
type: health_percent_below
value: 40
```

Essa estrutura permite validação, evolução e interpretação determinística pelo motor.

---

# 55. Expedição na Masmorra como estado persistente

DungeonDefinition descreve a Masmorra.

Expedição na Masmorra representa uma execução específica.

A expedição deve possuir identidade e estado próprios, incluindo quando aplicável:

- personagem;
- Masmorra;
- dificuldade;
- semente;
- estado da expedição;
- sala atual;
- estrutura gerada;
- salas visitadas;
- decisões de bifurcação;
- decisões narrativas da expedição;
- recursos atuais do personagem na expedição;
- Expedition Bag.

## Aggregate da expedição

Alterações relevantes da Masmorra passam pelo módulo Masmorra.

Operações conceituais incluem:

```text
enterRoom()
resolveEncounter()
chooseBranch()
retreat()
die()
complete()
```

Outros módulos não devem alterar diretamente o situação interno de uma expedição.

## Expedition Bag

A Bolsa de Expedição pertence à Expedição na Masmorra, não ao Inventory normal.

Ao sair em segurança:

```text
Expedition Bag
↓ transferência atômica
Inventory / Banco
```

Ao morrer:

```text
Expedition Bag
↓
conteúdo em risco é descartado
```

## Persistência da geração procedural

A semente da expedição deve ser armazenada para reprodução/auditoria.

A semente, porém, não é a única fonte de verdade de uma expedição já iniciada.

Ao gerar a estrutura:

```text
DungeonDefinition
+ semente
+ algoritmo de geração
↓
DungeonRunGraph
↓
persistido
```

Isso evita que uma alteração futura no algoritmo regenere uma expedição ativa de maneira diferente.

---

# 56. Motor de Combate e estado de combate

O Motor de Combate deve funcionar sem precisar conhecer a Masmorra, missão ou contexto narrativo que originou o encontro.

Recebe definições/snapshots necessários e cria um estado de combate temporário.

Conceitualmente:

```text
CharacterCombatSnapshot
+ EnemyDefinition / encounter
+ CombatConfiguration
↓
CombatState
```

CombatState controla apenas o necessário à luta, como:

- Vida atual;
- Mana/Stamina atuais;
- intervalos;
- recargas;
- acúmulo;
- situação ativos;
- telegraphs;
- ações em execução;
- timeline;
- estado do RNG.

Ao terminar:

```text
CombatResult
```

é devolvido ao sistema superior.

O Motor de Combate não concede diretamente recompensa econômica ou narrativa de uma Masmorra. O módulo que iniciou o encontro interpreta o resultado e aplica as consequências apropriadas.

## Timeline determinística

O combate deve ser modelável como uma sequência determinística de eventos temporais quando a mesma entrada e a mesma sequência de RNG são utilizadas.

Eventos conceituais podem incluir:

- ActorReady;
- ActionStarted;
- ActionResolved;
- DamageApplied;
- StatusApplied;
- StatusTriggered;
- ActorDied;
- PhaseChanged.

Essa característica deve permitir:

- depuração;
- combat registro;
- testes automatizados;
- simulações;
- reprodução de problemas;
- validação futura de sessões certificadas quando a estratégia escolhida utilizar reprodução determinística.

---

# 57. RNG reproduzível

Aleatoriedade deve ser centralizada e permitir seed/reprodução.

O código de domínio não deve espalhar fontes de aleatoriedade independentes sem controle.

Sistemas que dependem de RNG incluem:

- crítico;
- acerto/erro;
- saques;
- raridade;
- afixos;
- geração de Masmorra;
- eventos procedurais.

Uma execução importante deve poder registrar informação suficiente para reproduzir a sequência relevante quando necessário para debug/testes.

Conteúdo certificado capaz de produzir valor econômico deve utilizar RNG cuja autoridade não possa ser unilateralmente escolhida pelo cliente.

---

# 58. Comunicação entre módulos

A arquitetura utiliza três mecanismos conceituais distintos:

1. **contratos públicos entre módulos**;
2. **Casos de Uso para coordenar operações que atravessam módulos**;
3. **Domínio Events para representar fatos e permitir reações desacopladas**.

## Contratos públicos

Cada módulo expõe somente operações necessárias aos demais.

Exemplo conceitual de Inventory:

```text
hasItems(...)
consumeItems(...)
addStack(...)
addItemInstance(...)
moveItem(...)
```

Outros módulos não recebem acesso direto ao repositório, tabela ou estrutura interna do Inventory.

## Application Casos de Uso

Operações que envolvem múltiplos módulos são coordenadas por casos de uso da aplicação.

Exemplo de fabricação:

```text
CraftRecipeUseCase
├── Fabricação valida receita
├── Profissões valida requisito
├── Inventory valida/consome materiais
├── Fabricação determina resultado
├── Inventory recebe resultado
└── Profissões recebe XP
```

O Caso de Uso conhece a sequência da operação, mas não reimplementa as regras internas dos módulos.

> **Casos de Uso coordenam; módulos executam suas próprias regras.**

A interface do usuário não deve manipular diretamente o formato de persistência. A mesma intenção de domínio deve poder ser atendida por uma implementação local ou, futuramente, por uma implementação Conectado quando a fronteira de confiança exigir.

## Evitar dependências circulares

Quando uma operação exigir Inventory + Equipment + Character, por exemplo, ela deve ser coordenada pelo Caso de Uso apropriado em vez de fazer os módulos chamarem uns aos outros circularmente.

---

# 59. Commands e Domínio Events

## Command / intenção

Representa algo que o usuário ou outro sistema deseja executar.

Exemplos:

- CraftRecipe;
- EquipItem;
- StartDungeon;
- ChooseBranch;
- UseConsumable.

## Domínio Event / fato ocorrido

Representa algo que já aconteceu.

Exemplos:

- ItemCrafted;
- ItemEquipped;
- DungeonStarted;
- NarrativeChoiceMade;
- BossDefeated;
- SkillLeveledUp.

Eventos não substituem todas as chamadas síncronas.

> **Se algo é necessário para considerar a operação concluída, normalmente participa da operação síncrona e atômica. Se é uma reação ao que já aconteceu, pode ser tratado como evento.**

A utilização de Domínio Events não implica event sourcing. O estado atual continua sendo persistido normalmente.

Efeitos externos ou secundários não devem ser publicados como definitivamente concluídos antes do commit da operação principal.

---

# 60. Atomicidade e consistência

Operações de negócio que alteram múltiplos estados devem ser atômicas dentro da fronteira de autoridade correspondente.

Exemplos:

## Fabricação

```text
validar receita
↓
validar materiais
↓
consumir materiais
↓
gerar produto
↓
adicionar produto
↓
conceder XP
```

Ou toda a operação é confirmada, ou nenhuma alteração parcial permanece.

## Extração de Masmorra

```text
validar retirada
↓
transferir Expedition Bag
↓
marcar expedição como extraída
↓
confirmar operação
```

Uma falha intermediária não pode perder o saques nem duplicá-lo.

## Unidade de trabalho

Cada Caso de Uso importante deve possuir uma fronteira clara de unidade de trabalho/transação.

A implementação concreta dessa transação depende da tecnologia e do modo do partida, mas a propriedade de consistência é requisito arquitetural.

Operações de Mercado, emissão de Relíquia certificada e transferência de propriedade Conectado exigem atomicidade forte no servidor.

---

# 61. Idempotência e concorrência

Operações capazes de entregar valor ou alterar estados críticos precisam ser resistentes a repetição acidental da mesma solicitação quando atravessam uma fronteira persistente/Online.

Exemplos:

- recompensa de primeira conclusão;
- conclusão de missão;
- extração de Masmorra;
- compra/venda;
- fabricação em lote;
- processamento Ocioso reconciliado;
- emissão de Relíquia certificada.

Repetir uma operação já confirmada não deve duplicar recompensa.

## First Conclusão

O primeira conclusão deve possuir estado explícito por personagem, Masmorra e dificuldade, em vez de depender apenas de inferências como “o personagem já possui a recompensa?”.

A concessão da recompensa e a marcação do primeira conclusão pertencem à mesma operação atômica dentro da persistência responsável por aquele partida.

## Concorrência entre sessões

Quando um partida Conectado puder ser aberto em mais de um dispositivo ou sessão, operações críticas precisam detectar/evitar que duas alterações simultâneas gastem os mesmos recursos ou processem o mesmo período reconciliado duas vezes.

Pode-se utilizar controle otimista, locks, constraints ou mecanismo equivalente conforme a tecnologia escolhida.

O requisito é:

> **um mesmo estado lógico certificado não pode ser consumido ou recompensado duas vezes por concorrência.**

---

# 62. Fronteiras de autoridade local e Conectado

A arquitetura não exige que o servidor simule continuamente todo o jogabilidade.

> **Jogabilidade é local por padrão; autoridade de servidor é obrigatória quando uma ação atravessa uma fronteira de confiança compartilhada.**

## Sem conexão

No modo Sem conexão, jogabilidade e persistência pertencem ao ambiente local do jogador.

Alterações locais não produzem propriedade econômica Conectado e não podem ser promovidas posteriormente para um partida Conectado.

## Conectado

No modo Conectado, o jogo pode continuar executando jogabilidade comum localmente e sincronizar save/checkpoints conforme a política definida.

Armazenar um Partida na Nuvem ou checkpoint **não transforma automaticamente todos os dados recebidos do cliente em fatos autoritativos**.

O servidor é autoridade obrigatória para, no mínimo:

- elegibilidade de acesso a conteúdo certificado que possa gerar valor negociável;
- estado e resultado econômico de Masmorras Certificadas capazes de emitir Relíquias negociáveis;
- criação de RelicInstances certificadas;
- existência, propriedade, situação e provenance dessas Relíquias;
- listagens e transações do Mercado;
- saldo ou mecanismo de valor aceito pelo Mercado, conforme o modelo final de certificação econômica.

O cliente pode enviar intenções, checkpoints e dados para análise, mas não pode declarar unilateralmente como fato econômico:

```text
esta Relíquia existe
esta Relíquia é minha
vendi esta Relíquia
comprei esta Relíquia
tenho este saldo certificado
esta expedição pode emitir uma Relíquia
```

A autoridade do servidor deve ser concentrada onde fraude local poderia afetar outros jogadores ou a integridade da economia.

---

# 63. Persistência conceitual

## Estado operacional × Catálogo de Conteúdo

A persistência do estado do jogador é separada das definições do Catálogo de Conteúdo.

```text
Persistência operacional
= o que aconteceu / pertence ao jogador

Catálogo de Conteúdo
= o que existe e como funciona no jogo
```

Uma instância de equipamento pode persistir:

- ID da instância;
- ID da definição;
- raridade;
- reforço;
- afixos.

Propriedades-base do modelo permanecem no Catálogo de Conteúdo e não precisam ser duplicadas como fonte de verdade em cada instância.

## Persistência local × persistência Conectado

A arquitetura deve permitir implementações de persistência diferentes sem alterar o domínio:

```text
Game Domínio
↓
Persistência Contract
├── Local Persistência
└── Conectado Persistência / Sync
```

O modo Sem conexão utiliza persistência local como fonte de verdade daquele partida.

O modo Conectado pode combinar persistência local para execução/experiência, Partida na Nuvem, checkpoints e persistência no servidor para estados certificados.

## Modelo relacional/transacional Conectado

O estado operacional no servidor que possui relações fortes, invariantes, unicidade e operações atômicas deve favorecer um modelo transacional e relacional, podendo utilizar estruturas flexíveis pontualmente quando o domínio realmente exigir.

Isso é um requisito de modelagem, não a escolha de um produto de banco específico.

## Separação por módulo

Mesmo que módulos compartilhem inicialmente a mesma infraestrutura de persistência, cada módulo controla seus próprios repositórios/estruturas e não acessa diretamente os detalhes internos de outro.

---

# 64. Versionamento e migrations

Devem existir dois conceitos independentes:

```text
save_schema_version
content_version
```

## Partida esquema version

Representa a estrutura persistida do estado.

Quando o formato estrutural mudar, deve existir migration explícita e versionada.

## Content version

Representa a versão das definições do jogo utilizadas pelo sistema.

Alterações de conteúdo e alterações de esquema não devem ser tratadas como a mesma coisa.

## Migrations

Mudanças estruturais e transformações necessárias de dados existentes precisam ser reproduzíveis e versionadas.

Não se deve depender de uma aplicação “adivinhar” informalmente como converter partidas antigos.

IDs de conteúdo precisam permanecer estáveis ao longo dessas mudanças.

Risco/Confiança, checkpoints e validações de plausibilidade devem considerar a versão de conteúdo/balanceamento aplicável à época do estado analisado para não transformar mudanças legítimas de balanceamento em suspeita.

---

# 65. Estado persistente × estado temporário

## Persistente

Sobrevive entre sessões quando aplicável:

- identidade e modo do partida;
- personagem;
- atributos;
- progressão;
- Profissões;
- itens;
- Banco;
- equipamentos;
- habilidades aprendidas;
- missões;
- decisões narrativas;
- dinheiro;
- descobertas;
- Expedição na Masmorra ativa.

Em Conectado, checkpoints, Trust/Risk e estados econômicos certificados também podem possuir persistência própria no servidor.

## Temporário

Existe durante uma execução e pode ser reconstruído/descartado conforme a regra do sistema:

- recarga de combate;
- acúmulo corrente;
- aviso de ataque atual;
- ação em execução;
- Vida atual de inimigo;
- fila de eventos de uma luta.

Expedição na Masmorra é um estado persistente de atividade e pode conter recursos atuais do personagem entre encontros.

Vida/Mana/Stamina máximas permanecem derivadas; Vida/Mana/Stamina atuais podem ser persistidas dentro do contexto de uma expedição quando a regra de jogabilidade exigir continuidade.

---

# 66. Persistência de combate

O CombatState normal deve permanecer predominantemente temporário e não exige escrita persistente a cada ataque ou evento.

Ao concluir uma luta, CombatResult é aplicado ao estado persistente apropriado.

Não deve haver gravação obrigatória do tipo:

```text
HP 371
HP 365
HP 348
```

para cada passo da timeline apenas por existir uma persistência.

A estratégia para fechar o jogo exatamente no meio de um combate permanece **A definir** entre possibilidades como reinício controlado do encontro ou retrato do estado retomável.

Se retratos do estado forem adotados futuramente, precisam incluir estado suficiente para retomada determinística, inclusive RNG quando necessário.

Masmorras Certificadas podem adotar política de persistência de sessão diferente do combate local comum quando a segurança econômica exigir.

---

# 67. Narrative State e Estado da Missão

Decisões narrativas não devem gerar uma nova coluna fixa no Character para cada escolha do jogo.

Estados narrativos precisam ser extensíveis e identificados por chave/definição estruturada.

Exemplo conceitual:

```text
key: dun_liath.protector
value: spared
```

O Catálogo de Conteúdo pode validar quais estados e valores são permitidos.

## Missões

QuestDefinition descreve objetivos, requisitos e recompensas.

QuestState descreve a progressão daquele personagem.

Objetivos individuais possuem estado próprio quando precisam acompanhar progresso.

Essa separação permite adicionar novas missões sem ampliar a estrutura central do Character a cada conteúdo novo.

---

# 68. Telemetry, registros, Risco/Confiança e histórico de negócio

Esses conceitos são distintos.

## Estado/histórico de negócio

Mantém informações necessárias às regras do jogo, como:

- propriedade de Relíquias certificadas;
- transações de mercado;
- first clears;
- missões;
- estados narrativos relevantes.

## Telemetry

Serve para medir comportamento e balanceamento, como duração de combate, frequência de ações, uso de consumíveis e progressão.

No modo Conectado, telemetria e checkpoints também podem alimentar detecção de anomalias, sem se tornarem por si só prova absoluta de legitimidade.

## Risco/Confiança

Risk Score e Trust Level representam avaliação interna de confiança para acesso a sistemas econômicos protegidos.

Eles não substituem Registro de Relíquias, Masmorra Certificada nem validação transacional do Mercado.

## Logs

Servem para diagnóstico e investigação técnica.

Não é necessário transformar cada ataque, recurso coletado ou ação comum em histórico permanente de negócio.

---

# 69. Baseline arquitetural aprovado

As seguintes decisões formam a baseline arquitetural atual:

1. arquitetura monolítica modular quando a camada de servidor for introduzida;
2. módulos com responsabilidade explícito de estado;
3. contratos públicos pequenos entre módulos;
4. nenhum acesso direto aos detalhes internos de outro módulo;
5. Catálogo de Conteúdo orientado a dados;
6. separação Definition × State/Instance;
7. IDs de conteúdo estáveis e independentes do texto exibido;
8. estado fundamental persistido e estado derivado calculado;
9. Inventory como fonte de verdade de posse/localização dos itens daquele partida;
10. Equipment referencia instâncias em vez de duplicá-las;
11. Expedição na Masmorra como estado persistível e aggregate próprio;
12. Expedition Bag pertencente à Expedição na Masmorra;
13. Motor de Combate isolado do contexto narrativo/Dungeon;
14. timeline de combate determinística e RNG reproduzível;
15. Casos de Uso coordenam operações entre módulos;
16. módulos executam suas próprias regras;
17. Commands representam intenções e Domínio Events representam fatos;
18. operações críticas são atômicas dentro da fronteira de autoridade responsável;
19. recompensas e operações críticas Conectado são idempotentes;
20. concorrência entre sessões não pode duplicar consumo/recompensa certificada;
21. jogabilidade comum é local por padrão; servidor é autoridade obrigatória nas fronteiras Online/econômicas definidas;
22. estado operacional e Catálogo de Conteúdo são separados;
23. persistência no servidor crítica favorece modelo relacional/transacional sem fixar produto específico;
24. partida esquema e content version são versionados separadamente;
25. migrations são explícitas e reproduzíveis;
26. Expedição na Masmorra persiste estrutura gerada, não somente semente;
27. CombatState permanece predominantemente temporário;
28. conjunto de tecnologias tecnológica concreta permanece deliberadamente fora desta baseline;
29. existem dois modos de partida, Sem conexão e Conectado;
30. o modo do partida é escolhido antes de nome/classe/presente e é imutável;
31. Sem conexão não pode ser convertido em Conectado e Conectado não pode ser convertido em Sem conexão;
32. estado Sem conexão nunca é promovido para a economia Conectado;
33. Cloud Save/checkpoint Conectado não é sinônimo de autoridade sobre todo jogabilidade recebido do cliente;
34. Risk Score e Trust Level podem restringir acesso a sistemas econômicos protegidos, mas não são a única barreira de segurança;
35. conteúdo capaz de emitir Relíquia negociável exige Certified Dungeon/execução certificada Conectado;
36. Relíquias negociáveis são criadas como instâncias oficiais pelo servidor e registradas no Registro de Relíquias;
37. Registro de Relíquias é a fonte de verdade de existência, propriedade, estado e provenance das Relíquias negociáveis;
38. Mercado entre jogadores é no servidor e nunca usa partida local como prova de propriedade;
39. listagem, compra, venda e transferência de Relíquia precisam ser atômicas e idempotentes;
40. o mecanismo de saldo aceito pelo Mercado deve ser certificado pelo servidor; o modelo concreto permanece A definir;
41. a apresentação do jogo é Web como prioridade, 2D e centrado na interface, com interface suave, consistente e fortemente orientada a resposta;
42. no estado seguro, a arquitetura de informação principal é Personagem, Atividades, Aventura e Cidade, com Jornada como camada global de continuidade;
43. atividade automática continua em contextos seguros e durante Preparação, pausa em Combate/Dungeon e retoma automaticamente no retorno à segurança;
44. Preparação, Combate e Masmorra são estados contextuais próprios e não destinos permanentes da navegação principal;
45. o sistema visual reserva mídia por função: 16:9 contextual, 4:5 retratos, 1:1 itens/recursos/Técnicas/Relíquias.

Essas decisões podem ser reabertas quando surgir evidência concreta de problema estrutural, mas não devem ser rediscutidas sem motivo a cada etapa.

---

# 70. Modos de Partida — Sem conexão e Conectado

> Projeto para uma futura economia entre jogadores; vale também para as seções 36, 62 e 71 a 75. O jogo atual não separa os modos: ver §40.

Existem exatamente dois modos de partida:

1. **Sem conexão**;
2. **Conectado**.

A escolha acontece ao iniciar um novo partida, antes de nome, classe e presente.

> **O modo do partida é uma propriedade imutável.**

Não existe conversão:

```text
Sem conexão → Conectado  ❌
Conectado  → Sem conexão ❌
```

## Sem conexão

- fonte de verdade local;
- não depende da economia compartilhada Conectado;
- não acessa Mercado entre jogadores;
- não pode registrar Relíquias no Registro de Relíquias Conectado;
- conteúdo local nunca é promovido posteriormente para propriedade econômica Conectado.

## Conectado

- ligado a identidade de conta;
- pode utilizar Partida na Nuvem e checkpoints;
- pode acessar sistemas Conectado protegidos quando elegível;
- pode participar de Masmorras Certificadas e Mercado conforme regras de Risco/Confiança e certificação.

O fato de ser Conectado não obriga o servidor a processar continuamente toda coleta, combate, fabricação ou progressão comum.

---

# 71. Checkpoints e fronteira de confiança

O modo Conectado pode sincronizar snapshots/checkpoints relevantes do estado produzido durante jogabilidade local.

Checkpoints existem para:

- continuidade de Partida na Nuvem;
- histórico de evolução;
- detecção de saltos/inconsistências;
- preparação para acesso a sistemas protegidos;
- recuperação e investigação de problemas.

Eventos adequados para checkpoint podem incluir, conforme implementação:

- login/logout;
- mudanças relevantes de progressão;
- conclusão de Masmorra;
- aquisição de item relevante;
- grande mudança econômica;
- tentativa de acessar Mercado;
- tentativa de iniciar Masmorra Certificada.

A frequência exata não é regra do GDD.

> **Partida na Nuvem armazena estado; certificação decide em que esse estado pode ser confiado.**

Antes de atravessar uma fronteira econômica, o servidor pode comparar estado atual, histórico, tempo, progressão, itens e outras evidências para determinar risco e elegibilidade.

---

# 72. Risk Score e Trust Level

## Objetivo

Risco/Confiança existe para detectar comportamento anômalo e impedir que um partida suspeito alcance sistemas capazes de afetar outros jogadores.

Não é um substituto para autoridade no servidor.

## Risk Score

O sistema pode avaliar categorias separadas, como:

- Progression Risk;
- Economy Risk;
- Item Risk;
- Partida Integrity Risk;
- Combat Risk;
- Masmorra Risk;
- Protocol Risk.

Um sinal pode possuir:

- categoria;
- gravidade;
- confiança;
- timestamp;
- versão de conteúdo relevante;
- evidência;
- regra de decay quando aplicável.

O valor exato do Risk Score é interno e não deve ser exposto como número operacional ao jogador.

## Trust Level

Trust Level representa quanto histórico confiável existe para permitir acesso a recursos protegidos.

Estados conceituais podem distinguir, por exemplo:

- novo/não verificado;
- normal;
- confiável;
- restrito.

Os nomes finais de Interface permanecem A definir.

Conta nova não é automaticamente suspeita; pode apenas possuir pouco histórico.

## Restrições

Risco/Confiança elevado pode:

- exigir validação adicional;
- bloquear temporariamente acesso ao Mercado;
- impedir início de Masmorra Certificada;
- impedir emissão de Relíquia certificada.

Jogabilidade local que não ameaça a economia compartilhada não precisa ser bloqueado automaticamente.

Um único score não deve gerar punição irreversível sem contexto suficiente; sinais precisam ser investigáveis e o sistema deve ser desenhado para minimizar falsos positivos.

---

# 73. Masmorras Certificadas e emissão econômica

Toda Masmorra, rota, dificuldade ou evento capaz de criar uma **Relíquia negociável certificada** exige um partida Conectado elegível e uma execução reconhecida pelo servidor.

Fluxo conceitual:

```text
solicitar conteúdo certificado
↓
validar identidade Conectado
↓
validar pré-requisitos
↓
validar checkpoint / Risk / Trust
↓
criar CertifiedDungeonRun
↓
servidor determina o resultado econômico válido
↓
se condição de Relíquia for satisfeita
↓
emitir RelicInstance oficial
```

A Masmorra Certificada deve possuir autoridade no servidor suficiente para impedir que o cliente declare unilateralmente vitória, RNG, dano, recompensa ou condição econômica.

O cliente continua responsável por apresentação:

- Interface;
- animações;
- áudio;
- efeitos;
- input;
- interpolação e resposta visual.

O servidor é responsável pelo que precisa ser confiável para o resultado certificado, incluindo quando aplicável:

- identidade da expedição;
- seed/RNG oficial;
- regras lógicas da Masmorra;
- regras lógicas do combate;
- resultado;
- condição de emissão de Relíquia.

A estratégia concreta pode utilizar processamento ao vivo, reprodução determinística ou outra técnica, desde que preserve essa propriedade de autoridade.

---

# 74. Registro de Relíquias, propriedade e Mercado

## Registro de Relíquias

Uma Relíquia negociável existe como uma instância oficial emitida pelo servidor.

Campos conceituais mínimos:

```text
RelicInstance
- id
- definition_id
- owner_account_id
- source_run_id
- minted_at
- situação
- content_version
```

O identificador pode ser opaco e imprevisível, mas **o identificador por si só não é a prova**. A prova é a existência do registro oficial.

Uma referência inventada no cliente não cria uma Relíquia econômica.

## Provenance

Transferências precisam permitir reconstruir histórico de propriedade quando essa informação fizer parte do produto.

Conceitualmente:

```text
RelicTransfer
- relic_id
- from_account
- to_account
- market_transaction_id
- transferred_at
```

## Estados

Estados mínimos incluem:

- `OWNED`;
- `LISTED`.

Estados adicionais só devem ser criados quando possuírem função real.

Ao ser listada, a Relíquia deve ficar bloqueada para operações incompatíveis até venda ou cancelamento.

## Mercado

O Mercado executa as operações economicamente relevantes no servidor.

Ao listar, comprar, vender ou cancelar, valida:

- identidade da conta;
- Risco/Confiança quando aplicável;
- existência da Relíquia;
- proprietário atual;
- situação atual;
- saldo certificado quando necessário;
- unicidade/idempotência da solicitação.

Uma compra precisa concluir atomicamente transferência de valor, taxa, mudança de proprietário, mudança de situação e histórico, ou não concluir nenhuma dessas alterações.

---

# 75. Princípio de segurança econômica

> **Não é necessário tornar o computador do jogador inviolável; é necessário tornar inviolável a passagem entre o estado local e a economia compartilhada.**

A arquitetura assume que um jogador determinado pode alterar apresentação, memória ou arquivos locais.

A segurança econômica, portanto, não depende de esconder permanentemente um algoritmo no cliente.

Valores secretos, hashes locais, ofuscação e telemetria podem dificultar fraude casual e auxiliar investigação, mas não substituem:

- Masmorra Certificada;
- Registro de Relíquias;
- autoridade do Mercado;
- transações atômicas;
- validação de propriedade;
- Risco/Confiança como camada adicional.

O objetivo é garantir que uma alteração local não consiga criar valor negociável, duplicar uma Relíquia, transferir propriedade inexistente ou consumir saldo não certificado.

---

# 76. Sistemas acrescentados depois do projeto inicial

Regras gerais. Números e detalhes ficam nos documentos indicados e no catálogo.

## Cartas

- 27 cartas: três para cada ofício e seis de luta. Cada ofício e a luta usam uma carta por vez.
- Vêm em pacotes de três, ganhos em níveis de ofício, chefes, dificuldades das masmorras e no Quadro de Pedidos. Não são vendidas.
- Repetidas sobem a carta, até o nível 4.

Detalhes: [Sistema de cartas](implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md).

## Quadro de Pedidos e amizade

- Cinco pedidos de moradores, de modos diferentes. Entregar três fecha o quadro e paga um pacote de cartas à escolha.
- O quadro não vence. O próximo abre quando o atual fecha.
- Cada pedido aproxima o jogador do morador. A amizade nunca diminui.

## Ânimo

- Trabalhar junta Ânimo, com o jogo aberto ou fechado. Na luta, ele aumenta os itens e as moedas.
- Sem Ânimo, tudo rende o normal. Ele nunca impede de jogar.

## Clima

Quatro climas se revezam. Cada um ajuda um ofício de coleta, e nenhum atrapalha.

## Vida Real

- Atividades feitas fora do jogo, como caminhar, ler ou dormir bem, rendem experiência ou Ânimo, com limite por dia.
- O registro é de confiança. Não há sequência de dias, calorias nem peso, e a partida não guarda o que a pessoa fez.

Detalhes de pedidos, amizade, Ânimo, clima e Vida Real: [Ciclo de jogo](CICLO-DE-JOGO.md).

---

# 77. Cill Bháite — O Mosteiro Alagado

A segunda masmorra. Abre com a primeira vitória em Dún Liath no Fácil e não pede contrato.

## História

- Humanos e monstros copiavam livros juntos no mosteiro, até a água subir numa noite só. Os copistas salvaram os livros antes das próprias camas.
- O jogador acha ali outra parte do tratado. Na margem, uma pergunta sem resposta.
- Ninguém sabe quem fechou as comportas. Nenhum texto do jogo pode responder antes da história principal.
- O chefe não é um vilão: o Sineiro (An Clogaire) toca o sino toda noite para guiar quem fugia da água e não aceita que a noite acabou.

## Regras próprias

- São 18 salas; cada viagem passa por 14 ou 15.
- Em duas salas há uma comporta. Baixar a água cansa pouco e abre o caminho do chão; atravessar com ela alta cansa mais e abre o caminho de cima. Os dois se reencontram.
- O caminho baixo rende peças do traje do Copista; o alto, armas da Maré e bronze.
- Depois da primeira vitória, inimigos comuns, armadilha e um dos encontros variam a cada visita. As comportas ficam sempre no mesmo lugar.

## Inimigos

| Inimigo | O que faz |
| --- | --- |
| Báite, o Afogado | Golpes pesados de âncora |
| Siocán, o espírito de geada | Congela |
| Eascann, a enguia | Envenena |
| Maor, o guardião da corrente | Elite antes do chefe, com guarda e golpe anunciado |
| An Clogaire, o Sineiro | Anuncia os golpes com o sino; na segunda metade, toca mais rápido |

## Prêmios

| Dificuldade | Nível sugerido | Primeira vitória |
| --- | --- | --- |
| Fácil | 18 | Hábito do Copista |
| Normal | 28 | Receita do Anel da Maré |
| Difícil | 40 | Escudo da Comporta |
| Impossível | 55 | Sino Mudo, a segunda Relíquia: a cada quatro golpes que acertam, um ecoa e causa 50% a mais de dano |

Cada dificuldade também dá um pacote de cartas. O Bronze de Sino paga três obras de nível 5 na cidade.
