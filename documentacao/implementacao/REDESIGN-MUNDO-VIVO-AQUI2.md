# Redesign Mundo Vivo — registro de implementação e validação

Data da atualização: 20/12/2026

## Estado do trabalho

- Branch: `AQUI2`.
- Base: `develop` em `189dacaab83b872ae13e68afaa3d3dcb4f029269`.
- Revisão: [PR #10 — validação do redesign](https://github.com/PeresFelipe/Paralaxe/pull/10).
- Estado do PR: aberto em draft, sem merge.
- HEAD validado: `31f5772c9d080792e654e1d905c9c94a86982ce2`.
- Comparação com `develop`: 42 commits à frente, 0 atrás; 30 arquivos alterados.
- `develop`, `AQUI`, PR #9 e a branch anterior de redesign foram preservados. Nenhum workflow YAML foi modificado.

## O que foi reconstruído

- HTML de entrada refeito, preservando o ponto de montagem `#raiz`, viewport, tema inicial e inicialização React.
- Dez folhas globais antigas removidas e substituídas pela folha `mundo-vivo.css`.
- Novo shell visual com panorama vetorial original, navegação, HUD, cartões, painéis, estados, diálogos e layouts responsivos.
- Tokens de design consolidados em `styles/tokens.css`, incluindo paletas dos temas escuro e claro.
- Cena SVG original em `publico/arte/ui/vale-paralaxe-viva.svg`.
- Documentação de UI, sistema visual, Android e créditos/licenças mantida em `docs/`.
- Estado de salvamento da bancada de Dún Liath exposto por `aria-busy`; o teste de browser espera a conclusão da persistência antes de acionar o próximo comando.
- Testes de layout, isolamento de CSS e contraste foram atualizados para validar o novo shell e os novos tokens.

## O que foi preservado

CSS Modules das funcionalidades continuam encapsulados nos respectivos componentes, incluindo inventário, cartas, combate, masmorra, mercado, banco, fabricação e áreas especializadas. O redesign não substituiu essas folhas locais.

Nenhuma regra de domínio, conteúdo de progressão, fórmula, recompensa, sorteio, persistência, IndexedDB, backup ou migração de save foi deliberadamente alterada. Os testes de gameplay foram usados para verificar que os fluxos existentes continuam jogáveis.

## Resultados confirmados no GitHub Actions

### Validação #336 — aprovada

Execução: [workflow #336](https://github.com/PeresFelipe/Paralaxe/actions/runs/50691341917).

- Verificação de idioma: aprovada; 42 mensagens de commit e arquivos de código inspecionados.
- Testes do verificador de idioma e cadência de GIF: aprovados.
- Análise arquitetural: aprovada; 232 arquivos TS/TSX, 5 pacotes e 35 folhas CSS examinados.
- Verificação de tipos: aprovada.
- Testes automatizados: 70 arquivos de teste e 422 testes aprovados, distribuídos pelos quatro grupos do workspace:
  - 26 arquivos / 127 testes;
  - 16 arquivos / 135 testes;
  - 4 arquivos / 51 testes;
  - 24 arquivos / 109 testes.
- Verificação de créditos e licenças: aprovada.
- Build de produção: aprovado.

### APK Android #88 — aprovado

Execução: [workflow #88](https://github.com/PeresFelipe/Paralaxe/actions/runs/50691341957).

- Build web, sincronização do Capacitor e `assembleDebug`: concluídos.
- Verificação de assinatura por `apksigner`: aprovada no esquema v2.
- APK debug publicado como artefato do GitHub Actions.
- Artefato: `paralaxe-android-apk-debug`, ID `17392281998`, SHA-256 do ZIP `b5d5b9cbfce1e3be4748c24ba310549f5f73aaf216f59731466649aba9a87ec6`.

### Capturas e playthrough #108 — aprovado

Execução: [workflow #108](https://github.com/PeresFelipe/Paralaxe/actions/runs/50691341920).

- 35 capturas em 5 viewports: celular 390×844, celular 430×932, tablet retrato 768×1024, tablet paisagem 1024×768 e desktop 1440×900.
- Capturas de acesso, personagem, atividades, aventura, cidade, jornada e inventário concluídas em todos os viewports.
- Playthrough de Dún Liath concluído em desktop e em celular 390×844.
- Em cada viewport, a primeira expedição avançou 16 salas e validou extração segura.
- A segunda expedição avançou 19 salas até o chefe; todos os combates terminaram em vitória, inclusive o encontro final com o Último Vigia.
- Seleção e limpeza da escolha de rota foram exercitadas.
- O roteiro validou a separação do save normal e do save Debug, retomada da expedição, controles de risco e retomada da atividade automática.
- A asserção de erros JavaScript de página passou nos dois viewports.
- Artefato de evidências: `paralaxe-evidencias-visuais-dungeon`, ID `17393035478`, SHA-256 do ZIP `605dd2af9078de76f768d894df80daa28fafffdd39ca60e21ded652ed19a0daf`.

## Correções feitas durante a validação

As primeiras execuções encontraram contratos de teste desatualizados e problemas no próprio roteiro automatizado. As correções foram feitas sem remover as verificações:

1. Mensagens de commit foram normalizadas para o padrão em português exigido pelo repositório.
2. Valores literais de CSS foram centralizados em tokens; a paleta clara foi separada sem duplicar nomes de variáveis.
3. Contratos de layout, isolamento de estilos e contraste foram atualizados para a nova folha global e os dois temas.
4. O teste do dock móvel passou a verificar o contêiner fixo real.
5. O playthrough passou a reconhecer botões compostos, aguardar o fim do salvamento via `aria-busy` e lidar com o HUD compacto no celular.

A rodada final #336/#88/#108 é a execução aprovada depois dessas correções.

## Limites e pendências

- O APK gerado é de **debug** e teve a assinatura v2 verificada; isso não equivale a uma assinatura de release nem a um teste de instalação em aparelho Android físico.
- As capturas e o playthrough foram executados no Chromium/Playwright; emulação de viewport mobile não substitui revisão manual em aparelhos reais.
- O bundle de produção concluiu com sucesso. O aviso de tamanho de chunk do Vite, quando exibido, não interrompeu o build.
- O PR #10 permanece em draft e não foi integrado. Não houve alteração em `develop` nem merge automático.
- Os artefatos publicados pelo GitHub Actions têm retenção até 03/01/2027.

## Artefatos de validação

- APK debug: [workflow #88](https://github.com/PeresFelipe/Paralaxe/actions/runs/50691341957).
- Capturas e evidências de gameplay: [workflow #108](https://github.com/PeresFelipe/Paralaxe/actions/runs/50691341920).
- PR em draft: [#10](https://github.com/PeresFelipe/Paralaxe/pull/10).
