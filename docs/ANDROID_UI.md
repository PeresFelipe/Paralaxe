# Android UI — Mundo Vivo

Revisão: 20/12/2026

## Composição mobile
- HUD superior compacto com personagem e quatro indicadores.
- Navegação muda do rail lateral para dock inferior com quatro destinos, ícones e rótulos.
- Resumo lateral Jornada/Inventário sai do fluxo em telas estreitas; atalhos existentes permanecem.
- Conteúdo empilha os painéis de personagem, aventura e cidade.
- Abas/filtros rolam horizontalmente quando necessário sem comprimir a tipografia.
- Barra inferior respeita `env(safe-area-inset-bottom)`; cabeçalho respeita a área segura superior.

## Toque e acessibilidade
- Dock de 58 px por destino.
- Ações e abas com pelo menos 44 px na adaptação mobile.
- Rótulos continuam visíveis e estado selecionado não depende só de cor.
- Movimento reduzido respeitado.

## Desempenho
- Panorama SVG local, sem requisição externa.
- Movimento ambiente limitado a CSS transform/opacity.
- Nenhum loop JavaScript/Phaser adicionado à interface React.

## Validação pendente
Não foi compilado APK nem houve teste num aparelho Android. As regras de área segura, empilhamento e dock precisam ser verificadas visualmente em diferentes resoluções e densidades físicas.
