# Migração do renderizador 2D para Phaser 4.3.0

Data: 19/12/2026  
Branch: `evolucao/stack-profissional-2026`  
Base: `main` em `018e1733332126cbe702d2d580ca733479902247`

## Decisão

Atualizar o motor já presente no jogo de Phaser 3.90.0 para Phaser 4.3.0, sem introduzir um segundo motor ou mover o domínio para o canvas. A versão 4.3.0 foi lançada em 10/12/2026 e reúne 32 funcionalidades, 34 mudanças e 175 correções; a licença permanece MIT. A escolha foi feita por atualização do motor existente, não por adicionar tecnologia sem consumidor.

## Auditoria de compatibilidade

A cena atual utiliza somente:

- renderer Canvas/WebGL padrão, agora selecionado por `AUTO`;
- `Graphics` para gerar pequenas texturas locais com `generateTexture`;
- sprites e grupos para piso, paredes, aventureiro e objetos;
- câmera para posicionar a sala.

O código não usa Matter Physics, Arcade Physics, pipelines WebGL customizados, filtros, máscaras, iluminação, tweens, câmera com follow/lerp ou APIs 3D. Assim, as alterações de Matter e outras APIs que poderiam exigir uma migração de gameplay não são parte deste escopo. Os métodos de Graphics usados no gerador de texturas continuam disponíveis em Phaser 4.3.0.

O motor continua sendo carregado com import dinâmico. O pacote está fixado em `4.3.0` e o lockfile registra o checksum do pacote e a dependência transitiva `eventemitter3@5.0.4`.

## Melhorias aplicadas

1. WebGL é preferido com `Phaser.AUTO`; o fallback Canvas continua sob controle do motor.
2. O Scale Manager usa `FIT` e `CENTER_BOTH`, adaptando o canvas ao container da cena.
3. A resolução lógica deriva das dimensões da sala, e não do viewport. `pixelArt` e `autoRound` evitam escala fracionária.
4. O container mantém as dimensões enquanto o canvas está oculto visualmente durante a inicialização; assim, Phaser pode medir o espaço antes de exibir o palco.
5. Configuração e dimensões ficam isoladas em `configurarPalcoDaMasmorra.ts`, com testes dedicados.
6. A limpeza React continua destruindo a instância Phaser quando a sala muda ou o componente desmonta.

## Limites intencionais

- World3D não foi ativado: a proposta visual atual é 2D e o renderer continua com apenas uma cena de sala.
- Não foi adicionada biblioteca de estado global: o domínio e os hooks existentes já são a fonte canônica.
- Não foram adicionadas bibliotecas de persistência, animação ou UI concorrentes; IndexedDB, Workbox, Capacitor e os componentes React existentes permanecem.
- Nenhum save, migração ou regra de gameplay foi alterado.
- A mudança para WebGL foi protegida com fallback automático, mas a homologação final em Android físico ainda deve verificar WebView, contexto gráfico e consumo de bateria.

## Verificações

- Testes unitários: `configurarPalcoDaMasmorra.test.ts`.
- CI: `pnpm verificar`, `pnpm compilar`, capturas/playthrough Playwright e geração de APK Android no PR.
- Inspeção manual recomendada: sala pequena/grande, tela estreita/larga, troca de sala, baú aberto/fechado, encontro concluído e navegação de saída/retorno.

A migração automatizada comprova contratos de configuração, compilação e testes de código; não declara aprovada a experiência visual em hardware que não foi executado nesta sessão.

## Referências oficiais

- [Phaser 4.3.0 — changelog](https://www.phaser.io/download/release/v4.3.0/changelog)
- [Phaser 4 — Scale Manager](https://www.phaser.io/oss/docs/phaser/concepts/scale-manager)
- [Phaser 4.3.0 — API Graphics](https://phaser.io/oss/docs/api-documentation/class/gameobjects-graphics)
