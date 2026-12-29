# Continuidade: como seguir deste ponto

Resumo atualizado em 29/12/2026, para outra conversa continuar sem perguntar tudo de novo. As regras permanentes estão em [CLAUDE.md](../CLAUDE.md). O repositório é público: não escreva aqui e-mail, nome de jogador, chave ou senha.

## Onde paramos

- **Versão 0.35.0** em trabalho na branch `features/automacaoIA`, no PR #77 para `develop`. A tela cheia ou na página pode ser escolhida nas lutas dos caminhos. No resultado, "Continuar lutando" inicia a sequência automática; durante cada luta ela pode ser interrompida.
- A versão 0.33.0 (PR #72) continua publicada em https://paralaxe.felipe-peres.workers.dev.
- O PR #74 foi mesclado em `develop` em 28/12/2026 no commit `b4364c0156997ef1f55d6c9377973c91b8a29f31`.
- A integração preservou as alterações das duas branches. O conflito do `README.md` foi resolvido mantendo o conteúdo mais recente da origem e incorporando os links documentais de `develop`.
- As quatro capturas de `documentacao/capturas/` estavam nas duas branches com os mesmos conteúdos; nenhuma foi substituída nem duplicada.
- O PR #74 foi integrado também em `main` no commit `d88613e59fd65c0ff404e60d294d97ebbc7a78bc` (28/12/2026), após a validação de `develop`.
- A validação pós-merge de `main` passou nos três fluxos: `Validar o jogo`, `Jogar no navegador` e `Gerar APK Android`.

| Branch | Papel |
| --- | --- |
| `features/automacaoIA` | Recebe o trabalho. Cada mudança nela publica o site sozinha, pelo Cloudflare |
| `develop` e `main` | Recebem de `automacaoIA`, nesta ordem, a pedido. Geram o APK de teste |
| Branch nova | Sai de `automacaoIA` e volta por PR |

## Integração das branches — PR #74 concluída em `develop`

A integração foi preparada em `features/automacaoIA` com um commit de dois pais, preservando o histórico das duas branches. O único conflito de conteúdo foi o `README.md`: a resolução manteve as informações atuais do jogo, o comando `pnpm cobertura`, o caminho atualizado do catálogo de créditos e os links documentais que existiam em `develop`. As quatro capturas de `documentacao/capturas/` já estavam nas duas branches com hashes idênticos.

### Correções feitas para a validação

- O verificador de idioma excedia o limite padrão de saída do Node em diffs grandes. O limite do comando Git foi ampliado para 64 MiB.
- Dois títulos de commits de merge criados automaticamente pelo GitHub (`Merge pull request #71` e `#72`) não seguiam o padrão dos commits manuais. O verificador agora aceita apenas esse formato automático específico; commits manuais continuam exigindo prefixos em português.
- Foram adicionados testes unitários para os títulos automáticos e para rejeitar outros formatos em inglês.

### Resultado da validação do PR #74

28/12/2026
- **Validar o jogo:** sucesso — idioma, testes do verificador, observador do console, cadência dos GIFs, auditorias de vulnerabilidades, análise de arquitetura/CSS/dependências, tipagem, suíte automatizada, créditos/licenças e compilação de produção.
- **Jogar no navegador:** sucesso — jornadas de telas em celular, tablet e computador, além da partida automatizada nas masmorras.
- **Gerar APK Android:** sucesso — APK debug compilado, assinatura verificada e artefato publicado.
- O PR #74 foi mesclado sem conflitos. A validação independente do commit de `develop` (`b4364c0156997ef1f55d6c9377973c91b8a29f31`) também passou: `Validar o jogo`, `Jogar no navegador` e `Gerar APK Android` concluíram com sucesso. O APK debug foi compilado, teve assinatura verificada e foi publicado como artefato do fluxo de `develop`.
- Próxima etapa: abrir um PR de `develop` para `main`, validar a integração e mesclar somente após todos os checks passarem.

O primeiro ciclo de validação falhou por `ENOBUFS` e, após a correção, por títulos automáticos de merge. Ambos os pontos foram corrigidos e a rodada final de validação terminou com sucesso.

## Promoção para `main` concluída

Em 28/12/2026, `develop` foi integrado em `main` pelo commit `d88613e59fd65c0ff404e60d294d97ebbc7a78bc`, preservando o histórico. Os três fluxos de validação executados sobre esse SHA terminaram com sucesso:

- [Validar o jogo](https://github.com/PeresFelipe/Paralaxe/actions/runs/52406685316) — sucesso.
- [Jogar no navegador](https://github.com/PeresFelipe/Paralaxe/actions/runs/52406685191) — sucesso; jornada responsiva e partida completa nas masmorras.
- [Gerar APK Android](https://github.com/PeresFelipe/Paralaxe/actions/runs/52406685215) — sucesso; APK debug compilado, assinatura verificada e artefato publicado.

Estado confirmado: `features/automacaoIA` → `develop` → `main` concluído e validado. Não há PR aberto para esta integração.

## O que entrou por último

| Assunto | Onde ler |
| --- | --- |
| Luta nos caminhos: apresentação escolhida pelo jogador e sequência automática | `funcionalidades/aventura/caminhos/TelaDoCaminho.tsx` e [Experiência do jogador](implementacao/EXPERIENCIA-DO-JOGADOR.md) |
| Cill Bháite, Mira e luta em dupla | [Estado atual](implementacao/ESTADO-ATUAL.md) e [Grupo e Mira](implementacao/GRUPO-AMEACA-MIRA.md) |
| Primeiro retorno de um jogador: começo guiado, abas aos poucos, menos texto por tela e luta dos caminhos em tela cheia | `funcionalidades/guia/` e `funcionalidades/aventura/duelo/` |
| Contagem de uso e painel de observação | [Contagem de uso](implementacao/CONTAGEM-DE-USO.md) |
| Botão Voltar igual nas telas internas | `compartilhado/componentes/jogo/BotaoVoltar.tsx` |
| Todo o resto | [Notas de atualização](../NOTAS-DE-ATUALIZACAO.md) |

## Perguntas esperando resposta do dono

Foram oferecidas e **não** aprovadas. Não fazer sem um "sim":

1. Levar a luta em tela cheia também para as masmorras. A escolha de apresentação implementada nesta branch vale para as lutas dos caminhos; as masmorras ainda usam o desenho antigo, em `funcionalidades/aventura/masmorra/BancadaDaMasmorra.tsx` e `masmorra/luta/PainelDaLuta.tsx`.
2. Fazer o botão ou gesto de voltar do celular voltar uma tela dentro do jogo.

## O que depende do dono

- Criar no Cloudflare o segredo `EMAILS_DO_MODO_DE_TESTES`, se ainda não existir, e entrar de novo com o Google. Sem ele, ninguém abre o painel nem o modo de testes. O passo a passo está em [Acesso e autenticação](implementacao/ACESSO-LOCAL-E-AUTENTICACAO.md#modo-de-testes-debug).
- Conferir o painel com a conta de verdade.
- Testar em um celular: APK, vibração, sons, músicas e se a contagem de uso chega pelo aplicativo.
- Pedir a duas ou três pessoas que comecem um personagem novo no celular. O começo guiado só aparece em partida nova.
- Confirmar a licença antes de usar o pacote de NPCs da charmedwheat, no itch.io. Ele **não** está no jogo.
- Decidir o fim da história, a economia entre jogadores e o slogan.
- Para as lojas: páginas, revisão da política de privacidade e chave de assinatura do APK.

## Ideias já levantadas

A lista maior e a ordem sugerida estão em [GDD e o jogo](GDD-E-O-JOGO.md#o-que-falta). Além dela, surgiram na conversa:

- **Luta:** chance de vitória antes de lutar, condições nas masmorras e reforço de Mago e Acólito no Impossível. A comida deixa a masmorra fácil demais.
- **Mira:** missão pessoal, avanço do vínculo e uma conquista dela.
- **Conforto:** fila de trabalhos, bestiário e avisos do celular.
- **Vida Real:** ligar ao Health Connect. Dados de saúde devem ficar só no aparelho.
- **Arte e som:** animações próprias para o Errante e o Ladino e som de sino.
- **Código:** Knip e React Compiler.

## Como o dono gosta de trabalhar

- Português do Brasil, frases curtas e sem termos técnicos. Mostrar imagem quando a mudança é visual.
- "Só sugira", "só valide" ou "não faça" quer dizer não mexer no código.
- "Nessa mesma branch" quer dizer juntar no PR aberto. Merge só quando ele pedir.
- Mudar só o que precisa: ele já pediu para não fazer algo só porque foi pedido.
- Não gosta de cara de interface genérica feita por IA nem de telas cheias de texto.
- Avisar o que não foi testado e o que depende dele.

## Como conferir uma mudança

1. `pnpm mapa`, `pnpm verificar` e `pnpm compilar`.
2. Para ver no navegador: `pnpm --filter @paralaxe/jogo run visualizar --port 4173 --strictPort --host 127.0.0.1`.
3. Com o jogo aberto nesse endereço, `ferramentas/navegador/capturarJornadasVisuais.mjs` passa pelas telas e `testarMasmorraNoNavegador.mjs` joga as duas masmorras. Se o Playwright não estiver no projeto, informe o caminho dele em `PLAYWRIGHT_MODULE`. Detalhes em [Capturas visuais](implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md).
4. Depois do envio, esperar as três conferências do GitHub: **validar**, **Telas em celular, tablet e computador** e **Partida completa nas masmorras**. Um envio novo cancela a conferência anterior; isso não é falha.

Cuidados que já custaram tempo:

- Os testes de `pacotes/conteudo` estouram o tempo quando rodam junto com o navegador. Rode separado.
- Mudou o texto ou o nome de um botão? Os roteiros do navegador podem procurar pelo nome antigo.
- O aviso do analisador em `contaGoogle.ts` sobre caracteres de controle é conhecido.
- No navegador comum também existe `window.Capacitor` depois da primeira vibração. Para saber se é o aplicativo, use `estaNoAplicativo`, em `compartilhado/aparelho/aplicativoAndroid.ts`.
- A contagem de uso só envia em `https`. Para testar o servidor completo, rode o `wrangler dev` com `--local-protocol https` e uma cópia da configuração fora do repositório.

## Como manter este arquivo

Ao terminar um trabalho grande, atualize "Onde paramos", as perguntas e as pendências. Tire o que foi resolvido; o histórico já fica nas notas de atualização.
