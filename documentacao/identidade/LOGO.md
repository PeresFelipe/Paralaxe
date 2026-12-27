# Logo do Paralaxe

## Ideia

Paralaxe é ver a mesma coisa de dois lugares e enxergar posições diferentes. No GDD, a primeira masmorra "cria a primeira rachadura na versão que o jogador recebeu". O logo junta as duas coisas:

- **X do nome**: duas linhas de visão que se cruzam, uma fria e uma em brasa. A estrela marca o ponto observado.
- **Símbolo**: um portal gótico partido, com metades de cores diferentes e fora de alinhamento. É o mesmo arco dos três "A" do nome.
- **Material**: letras esculpidas e gastas, de acordo com a fantasia sombria celta e nórdica do GDD.

O símbolo anterior, um escudo com espada, é comum no gênero e não dizia nada sobre este jogo.

## Pesquisa

- O Steam pede que o logo continue legível no menor tamanho da capa e ocupe quase toda ela: https://partner.steamgames.com/doc/store/assets/standard. Por isso o símbolo tem só três formas e funciona em 16 px.
- Já existe um jogo de quebra-cabeça chamado Parallax no Steam: https://steambase.io/games/parallax/info. O nome em português e o símbolo próprio ajudam a separar os dois. Antes de vender o jogo, vale uma busca de marca no INPI; ela não foi feita aqui.
- Letras: a base é a Metamorphous, da Sorkin Type, com licença SIL OFL 1.1, que permite uso comercial.

## Cores

| Uso | Claro | Médio | Escuro |
| --- | --- | --- | --- |
| Ouro | `#ffe9b0` | `#dba650` | `#7a4419` |
| Frio | `#dff6ea` | `#74ad9c` | `#1f4a45` |
| Brasa | `#ffd99a` | `#ee7f34` | `#8f3412` |

## Arquivos

| Arquivo | Uso |
| --- | --- |
| `paralaxe-logo-4k.png` | Nome em 3840 px, fundo transparente: loja, vídeo e impressão |
| `paralaxe-logo.svg` | Nome em vetor, para qualquer tamanho |
| `paralaxe-simbolo-2048.png` | Símbolo em alta, fundo transparente |
| `publico/arte/marca/paralaxe.webp` | Nome usado dentro do jogo |
| `publico/favicon.svg` e `publico/icones/` | Aba do navegador e aplicativo instalado |

## Uso

- Abaixo de 120 px de largura, usar só o símbolo.
- Não esticar, inclinar, trocar as cores nem separar as metades além do desenho.
- Os arquivos são gerados por `gerador/exportar.py`; as formas ficam em `gerador/formas.py`. Mudou o desenho, gere tudo de novo e atualize os contornos em `fonte/compartilhado/componentes/marca/BrasaoDoParalaxe.tsx`.
