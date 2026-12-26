# Paralaxe — Pacote visual da Cidade Livre

> **Desde a versão 0.5.3 o jogo não usa estas pinturas.** Elas ficam guardadas em `pinturas-antigas/`, fora de `publico/`, e não vão para o site. A cidade usa o mapa em pixel. O passo a passo de importação abaixo é histórico: `CENAS_DA_CIDADE` não existe mais.

## Conteúdo

- `pinturas-antigas/cidade-estagio-0.webp` até `cidade-estagio-4.webp`: **cinco imagens completas 1600×900**, otimizadas para o navegador, produzidas a partir das cinco ilustrações de progressão. A composição e as posições das construções são aproximadamente consistentes, mas a geração de imagens não garante correspondência geométrica pixel a pixel.
- `pinturas-antigas/mobile/`: cinco alternativas 960×540.
- `pinturas-antigas/interface/`: ícones individuais em PNG RGBA extraídos da prancha conceitual, com transparência aproximada. **Inspecionar recortes e bordas antes de uso definitivo.**
- `referencias-artes/distritos/`: recortes **conceituais** de construções, com fundo escuro; **não são camadas transparentes alinhadas** às cenas e não devem ser ativadas em `CENAS_DA_CIDADE`.
- `referencias-artes/prancha-conceitual.webp`: prancha de identidade visual para artistas.
- `comparativo-cidade.jpg`: visão geral dos cinco estágios.
- `manifesto-assets.json`: relação de arquivos e tamanhos.

## Publicação das artes no GitHub

A branch de arte `codex/vigilia-cidade-artes-completas-2026-11-03` publica as cinco imagens WebP, cinco versões móveis, quinze recursos de interface e referências conceituais. `CENAS_DA_CIDADE` mantém `disponivel: true` para as cenas; camadas independentes não alinhadas seguem desabilitadas. A etapa de importação descrita abaixo aplica-se apenas a clones da branch anterior que ainda não possuam os binários.

Para importar o ZIP `paralaxe-cidade-artes-vigilia.zip` (arquivo fornecido separadamente no ChatGPT), execute em um clone limpo desta branch:

```sh
git switch codex/vigilia-cidade-evolutiva-2026-11-03
python3 ferramentas/arte/importarArtesDaCidade.py /caminho/paralaxe-cidade-artes-vigilia.zip
pnpm verificar
pnpm compilar
git add aplicativos/jogo/publico/arte/cidade pacotes/conteudo/fonte/cidade/cidadeEvolutiva.ts aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json
git commit -m "feat(arte): integra cenarios e icones da Cidade Livre"
git push origin codex/vigilia-cidade-evolutiva-2026-11-03
```

O importador adiciona as cinco cenas 1600×900, as cinco versões mobile 960×540 e os ícones, habilita as cenas principais e registra a pasta de arte no catálogo de créditos. Ele **não** publica arte automaticamente: o commit e o push acima devem ser feitos no clone autorizado. As camadas individuais continuam desabilitadas porque não estão alinhadas.

Confira hotspots, visibilidade e proporção em desktop e celular antes de aprovar a interface. Não altere a `main`.

## Limites técnicos e artísticos

As cinco cenas são imagens independentes geradas com assistência de IA e derivadas da direção de arte fornecida. Não estão rigorosamente registradas pixel a pixel: ao trocar o estágio, pequenas variações de telhados, iluminação ou contornos podem aparecer. Para overlays perfeitos por distrito, será necessária uma etapa de alinhamento/edição manual por camadas (ou pintura sobre a mesma composição-mestre). As imagens 1600×900 são versões otimizadas de fontes 1672×941; não são masters nativos de 1920×1080. Ícones RGBA foram extraídos de prancha gerada e merecem inspeção de qualidade.
