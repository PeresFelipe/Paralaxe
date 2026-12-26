# Backup local de partidas

Data: 20/12/2026  
Formato: `paralaxe-backup`, versão 1  
Esquema de partida: 19

## Exportar

Na tela de seleção de personagens, use **Exportar backup JSON**. O navegador baixa um arquivo com todas as partidas locais disponíveis. O arquivo é independente do banco IndexedDB e pode ser guardado fora do dispositivo.

## Importar

Use **Importar backup JSON** e selecione um arquivo de backup gerado pelo Paralaxe. O aplicativo lê o envelope, confere a versão, valida todos os personagens e verifica referências/valores antes de gravar qualquer registro.

- Limite do arquivo: 25 MiB.
- Limite de registros: 200 personagens.
- Arquivos com IDs repetidos, esquema incompatível, estrutura inválida ou dados corrompidos são recusados.
- Se o ID de um personagem já existe no dispositivo, a cópia importada é ignorada. O save local nunca é sobrescrito pelo importador.
- As novas partidas são gravadas numa única transação IndexedDB; se um registro falhar na validação, nenhum dos novos registros do lote é salvo.

## Escopo e segurança

O backup contém dados das partidas e nomes dos personagens. Guarde-o como um arquivo privado e não o envie a terceiros sem revisar seu conteúdo. O Paralaxe não envia o arquivo para um servidor: exportação, leitura e restauração ocorrem localmente no navegador.

O mecanismo atual importa o esquema 19. As partidas já salvas no navegador são migradas automaticamente pelo adaptador IndexedDB; arquivos de backup exportados por versões antigas precisam ser abertos na versão correspondente e exportados novamente antes de serem importados no esquema atual.
