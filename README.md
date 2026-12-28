<p align="center">
  <img src="documentacao/identidade/paralaxe-logo.svg" alt="Paralaxe" width="420">
</p>

<p align="center">RPG ocioso de fantasia sombria em pixel art, para navegador e Android.</p>

<p align="center"><a href="https://paralaxe.felipe-peres.workers.dev"><strong>Jogar no navegador</strong></a></p>

![Mapa da Cidade Livre no computador, com as construções reerguidas](documentacao/capturas/cidade-computador.webp)

O personagem trabalha mesmo com o jogo fechado. Com o que ele junta, você fabrica equipamentos, luta nos caminhos, entra na fortaleza de Dún Liath e reconstrói a Cidade Livre. É gratuito e não exige conta.

## O que tem no jogo

| Área | Conteúdo |
| --- | --- |
| Personagem | 6 classes, 7 atributos, técnicas, estilos de luta e árvore de Prestígio |
| Ofícios | 7 ofícios: Mineração, Lenhador, Pesca, Herbologia, Metalurgia, Forja e Culinária |
| Aventura | 4 caminhos com 20 criaturas e duas masmorras, Dún Liath e Cill Bháite, em 4 dificuldades cada |
| Cidade | 32 obras, Quadro de Pedidos, histórias e amizade com os moradores, clima, Mercado e Banco |
| Cartas | 27 cartas que sobem de nível e melhoram ofícios e lutas |
| Metas | 100 conquistas e um arquivo de descobertas |
| Vida Real | Atividades feitas fora do jogo, como caminhar ou ler, rendem experiência |

| Atividades | Estrada Baixa | Cartas |
| --- | --- | --- |
| ![Lista de ofícios no celular](documentacao/capturas/atividades-celular.webp) | ![Criaturas da Estrada Baixa no celular](documentacao/capturas/estrada-celular.webp) | ![Pacote de cartas no celular](documentacao/capturas/cartas-celular.webp) |

A versão atual e tudo o que mudou em cada uma estão em [Notas de atualização](NOTAS-DE-ATUALIZACAO.md).

## Como jogar

- **Navegador:** abra o [site do jogo](https://paralaxe.felipe-peres.workers.dev) no computador ou no celular. Ele pode ser instalado como aplicativo pelo próprio navegador.
- **Android:** o GitHub gera um APK de teste a cada mudança no jogo em `main` e `develop`. Baixe em **Actions → Gerar APK Android**, na execução mais recente. É preciso estar conectado ao GitHub. O arquivo fica disponível por 14 dias e exige Android 8 ou mais novo.

### Conta e partidas salvas

- **Convidado:** entra direto, e os personagens ficam só naquele navegador.
- **Google:** conecta a conta e guarda também uma cópia dos personagens na nuvem. No APK, o login com Google ainda não funciona.

Quem joga como convidado perde as partidas se limpar os dados do navegador. Conectar a conta evita isso. Detalhes em [Acesso e autenticação](documentacao/implementacao/ACESSO-LOCAL-E-AUTENTICACAO.md).

## Rodar no computador

Requisitos: Node.js 24 e pnpm 12.30.1, a versão fixada no `package.json`.

```bash
pnpm install
pnpm desenvolver
```

O jogo abre em `http://127.0.0.1:5173/`. No Windows, também dá para usar `iniciar-paralaxe-local.bat` com duplo clique.

| Comando | O que faz |
| --- | --- |
| `pnpm desenvolver` | Inicia o jogo para desenvolvimento |
| `pnpm verificar` | Analisa o código, confere tipos, roda os testes e verifica os créditos |
| `pnpm cobertura` | Mostra quanto do código os testes exercitam |
| `pnpm compilar` | Gera a versão final em `aplicativos/jogo/dist` |

Para gerar o APK, siga o [guia do Android](aplicativos/paralaxe-android/README.md). Para testar com tudo liberado, veja o [modo de testes](documentacao/implementacao/DEBUG-LOCAL.md).

## Tecnologias

React 19, TypeScript 7, Vite 8 e CSS Modules na interface; Phaser 4 na masmorra; Vitest nos testes; Capacitor 9 no Android; Cloudflare Workers no site e na cópia das partidas.

## Organização

| Caminho | Responsabilidade |
| --- | --- |
| `aplicativos/jogo/fonte` | Telas, componentes e estilos |
| `aplicativos/jogo/servidor` | Conta e cópia das partidas na nuvem |
| `aplicativos/jogo/publico` | Imagens, sons, fontes e avisos de licença |
| `aplicativos/paralaxe-android` | Empacotamento do APK |
| `pacotes/dominio` | Regras e estado do jogo |
| `pacotes/conteudo` | Classes, itens, receitas, criaturas e masmorras |
| `pacotes/persistencia` | Partidas salvas no navegador e migrações |
| `pacotes/interface` | Contratos compartilhados de interface |
| `ferramentas` | Verificadores e scripts que montam as artes |
| `documentacao` | Projeto do jogo, guias, decisões e histórico |

As dependências permitidas entre os pacotes estão em [ARCHITECTURE.md](ARCHITECTURE.md). O banco do navegador ainda usa o nome interno antigo `greywake`, para que as partidas existentes continuem abrindo.

## Branches

| Branch | Uso |
| --- | --- |
| `features/automacaoIA` | Recebe as mudanças por PR e publica o site |
| `develop` | Integração; gera o APK de teste |
| `main` | Versão principal; gera o APK de teste |

## Contribuir

- Código, pastas novas, commits e textos são em português.
- Toda mudança no jogo sobe a versão nos dois `package.json` e escreve a nota em `NOTAS-DE-ATUALIZACAO.md`. O jogo mostra esse arquivo em **Configurações → Sobre**.
- Todo recurso novo precisa de licença que permita uso comercial e registro em `aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json`.
- Rode `pnpm verificar` e `pnpm compilar` antes de enviar.

## Documentação

O [índice da documentação](documentacao/README.md) separa o que vale hoje do que é histórico. Para começar:

- [Estado atual](documentacao/implementacao/ESTADO-ATUAL.md): o que existe na versão publicada.
- [Fluxograma do jogo](documentacao/arquitetura/FLUXOGRAMA-DO-JOGO.md): como tudo funciona, em desenhos.
- [Mapa de arquivos](documentacao/arquitetura/MAPA-DE-ARQUIVOS.md): o que cada arquivo faz.
- [Projeto do jogo (GDD)](documentacao/GDD.md) e [GDD comparado com o jogo](documentacao/GDD-E-O-JOGO.md): o que existe, o que mudou e o que falta.
- [Ciclo de jogo](documentacao/CICLO-DE-JOGO.md): progressão e retorno sem cobranças.
- [Experiência do jogador](documentacao/implementacao/EXPERIENCIA-DO-JOGADOR.md) e [UX-GDD](documentacao/UX-GDD.md): navegação e comportamento das telas.
- [Design system](documentacao/design-system/DESIGN_SYSTEM.md): tokens e padrões visuais.
- [Guia do código](documentacao/implementacao/GUIA-DO-CODIGO.md): leitura por arquivo e fluxos.
- [Tecnologias e decisões](documentacao/arquitetura/STACK-TECNOLOGICO-2026.md): stack e limites da arquitetura.
- [Revisão de segurança](documentacao/implementacao/REVISAO-DE-SEGURANCA-2026-12-23.md).
- [Contagem de uso](documentacao/implementacao/CONTAGEM-DE-USO.md): dados coletados e painel de observação.
- [Logo](documentacao/identidade/LOGO.md).

## Créditos e licenças

As artes, os sons e as fontes de terceiros têm autores, licenças e adaptações registrados em [CREDITOS.md](CREDITOS.md) e dentro do jogo, em **Créditos e licenças**. `pnpm verificar:creditos` confere se algum arquivo ficou sem registro.
