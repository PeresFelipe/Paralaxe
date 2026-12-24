# Revisão de segurança e arquitetura de segurança

Data: 23/12/2026

## Arquitetura atual

O Paralaxe é um site estático. Não há servidor próprio, banco remoto, conta online, pagamento nem envio de dados do jogador.

| Fronteira | O que entra | Proteção |
| --- | --- | --- |
| Entrada com Google | Resposta no endereço da página | Pedido de uso único, assinatura e nonce conferidos; ver `ACESSO-LOCAL-E-AUTENTICACAO.md` |
| Backup JSON | Arquivo escolhido pelo jogador (não confiável) | 25 MB, 200 partidas, esquema, integridade completa, transação única |
| IndexedDB e localStorage | Dados do próprio navegador | Validação ao ler e ao gravar; registro danificado fica isolado |
| Site publicado | Arquivos do Cloudflare | CSP e demais cabeçalhos em `publico/_headers` |
| CI e dependências | Pacotes npm e actions | Lockfile, SHA fixo, idade mínima de 3 dias, auditoria, permissão só de leitura |

O jogador controla o próprio navegador, então pode editar o próprio save. Isso é aceitável em um jogo local de um jogador.
Ranking, comércio ou contas exigirão um servidor que recalcule e autorize tudo; nenhum valor vindo do navegador poderá ser aceito como verdade.

## Encontrado e corrigido

| Gravidade | Problema | Correção |
| --- | --- | --- |
| Média | Save adulterado com equipamento inexistente deixava a página toda branca | Limite de erro em volta do jogo inteiro |
| Média | Item chamado `toString` alcançava o protótipo do JavaScript e derrubava o jogo | Identificadores reservados recusados; tradução consulta só chaves próprias |
| Média | Um único registro danificado impedia abrir todos os personagens | Registros legíveis continuam disponíveis e o jogador é avisado |
| Média | Site sem CSP, proteção contra iframe e demais cabeçalhos | `publico/_headers`; o script embutido virou `tema-inicial.js` |
| Baixa | Backup aceitava nome com milhões de letras | Limite de 500 no backup e 40 na criação |
| Ferramentas | 32 avisos (3 críticos, 8 altos), nenhum no código entregue ao jogador | Vite, Vitest, pnpm e dependências indiretas atualizados |
| CI | Actions por tag móvel, instalação sem lockfile congelado em duas rotinas de APK | SHA fixo, lockfile congelado, credencial do Git não persistida, auditoria na validação |

## Verificado sem problema

- Nenhum `innerHTML`, `eval` ou script de terceiros no código do jogo; links externos usam `noopener noreferrer`.
- HTML no nome do personagem aparece como texto e não executa.
- A busca por formatos conhecidos de chave e de token no histórico consultado do Git não encontrou nada.
- Servidor de desenvolvimento e preview atendem somente em `127.0.0.1`. O pacote publicado não tem source maps.

## Riscos que permanecem

- `style-src` ainda permite estilo embutido, usado pela biblioteca do campo de seleção. Não permite executar script.
- Restam 3 avisos moderados (`glob` e `minimatch`) na geração do modo offline. Só rodam na compilação, com padrões escritos por nós; o gerador ainda exige essas versões.
- O invólucro Android não tem lockfile próprio, e os cabeçalhos do Cloudflare não valem dentro do APK. O APK gerado é de depuração, não serve para loja.
- `main` e `features/automacaoIA` não têm proteção de branch, e os alertas do Dependabot estão desligados. São configurações do GitHub.
- Quem usa o mesmo navegador vê os mesmos personagens. O backup não é cifrado.
