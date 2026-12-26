// Aplica o tema e o tamanho do texto salvos antes da primeira pintura. Fica fora do HTML para a CSP proibir scripts embutidos.
try {
  if (localStorage.getItem('paralaxe.ui.tema') === 'claro') {
    document.documentElement.dataset.tema = 'claro';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', '#e8e2d1');
  }
  const texto = localStorage.getItem('paralaxe.ui.texto');
  if (texto === 'grande' || texto === 'muito-grande') document.documentElement.dataset.tamanhoDoTexto = texto;
} catch { /* O armazenamento bloqueado não impede iniciar o jogo. */ }
