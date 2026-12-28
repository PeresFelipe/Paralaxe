# Acesso local e preparação de autenticação

## Como a entrada funciona

Desde a versão 0.6 há duas formas de entrar:

- **Entrar como convidado**: entra direto, sem nome nem senha. Os personagens ficam só neste navegador.
- **Continuar com o Google**: vai à página do Google e volta conectado. Na próxima visita a tela já mostra nome e foto.

O grupo **Conta**, em Configurações, permite conectar quem é convidado, desconectar e voltar à tela de entrada. Fica travado durante combate ou expedição e espera a partida terminar de salvar.

## Ativar o login com Google

1. No Google Cloud, criar um projeto e preencher a tela de permissão (tipo externo), só com `openid`, `email` e `profile`.
2. Criar uma credencial **ID do cliente OAuth**, tipo **Aplicativo da Web**.
3. Em **URIs de redirecionamento autorizados**, pôr `https://paralaxe.felipe-peres.workers.dev/`, com a barra no final. Para testar no computador, pôr também `http://127.0.0.1:5173/`.
4. Copiar o ID do cliente para `fonte/funcionalidades/conta/idDoCliente.ts`, usado pelo jogo e pelo servidor. `VITE_GOOGLE_CLIENT_ID` troca só o do jogo, para testes locais. O ID é público. A chave secreta não é usada e nunca deve entrar no repositório.
5. Em **Branding**, informar a página inicial e a política: `https://paralaxe.felipe-peres.workers.dev/privacidade` (arquivo `publico/privacidade.html`).
6. Publicar o aplicativo na tela de permissão; em modo de teste, só entram os e-mails cadastrados.

O ID do projeto já está configurado desde a versão 0.6.3. Ao mudar quais dados o jogo usa ou onde ficam, atualizar a política antes de publicar.

Sem o ID, o botão aparece desativado com um aviso, e o convidado continua funcionando. No aplicativo Android também, porque o Google recusa login dentro de sites embutidos.

## Segurança

- OpenID Connect por redirecionamento, sem script do Google na página: a CSP continua aceitando só código do próprio jogo.
- `state` e `nonce` sorteados, de uso único e válidos por dez minutos. Resposta sem pedido é recusada.
- O comprovante sai do endereço assim que a página abre. O jogo confere assinatura, emissor, destinatário, validade e nonce, e depois o descarta.
- Fica no navegador apenas o perfil: identificador, nome, e-mail e foto. Desconectar apaga. Sem internet, a saída fica anotada (`fonte/funcionalidades/conta/saidaDaConta.ts`) e a sessão do servidor termina quando a conexão volta.

**Limite de confiança**: o servidor protege o acesso aos dados de cada conta, mas não valida o progresso. O jogo roda no navegador, então quem altera o próprio save engana só a si mesmo. Ranking ou comércio entre jogadores exigiriam regras calculadas no servidor.

## Online ou offline na entrada

A tela de entrada mostra a situação real, em `fonte/funcionalidades/conta/useConexao.ts`:

- **Online:** o servidor da conta respondeu, mesmo que só para pedir login.
- **Offline:** o aparelho está sem internet. O botão do Google fica desligado; convidado e conta já conhecida continuam entrando.
- **Conta fora do ar:** há internet, mas o servidor não respondeu direito.

A conferência acontece ao abrir, quando a rede muda e ao voltar para a aba. Fora do ar, repete a cada 20 segundos.

## Save na conta (desde a versão 0.7)

O navegador continua sendo o save principal e o jogo funciona sem internet. Com a conta Google conectada:

- personagem criado com a conta aberta é guardado nela; os que já existiam só vão com autorização do jogador;
- o envio acontece no máximo a cada 60 segundos, ao sair da aba, ao desconectar e quando o jogador toca em **Salvar agora** (Configurações, grupo Conta);
- o servidor só aceita gravar sobre a versão que o aparelho conhecia. Se os dois lados avançaram, o jogador escolhe na próxima entrada;
- excluir um personagem (versão 0.13) tira primeiro do navegador e depois da conta. Sem conexão, a exclusão fica anotada e termina no próximo envio ou entrada. Se ele avançou em outro aparelho nesse meio-tempo, ele volta em vez de ser apagado. Como convidado, a cópia da conta não é tocada, e a tela avisa;
- partidas de teste nunca são enviadas, e cada personagem fica ligado a uma única conta.

O servidor é um Cloudflare Worker (`servidor/`) com um Durable Object por conta. `wrangler.jsonc`, na raiz, declara tudo: a primeira publicação cria o armazenamento sozinha, sem passo no painel e sem mudar o comando de publicação.

| Pedido | Efeito |
| --- | --- |
| `POST /api/sessao` | Confere o comprovante do Google e abre a sessão |
| `GET` / `DELETE /api/sessao` | Verifica / encerra a sessão. Sem cookie, o `GET` responde 200 com `semSessao`, para não gerar erro no console de quem joga sem conta |
| `GET /api/partidas` | Personagens da conta |
| `PUT /api/partidas/:id` | Guarda um personagem; 409 se outro aparelho avançou |
| `DELETE /api/partidas/:id` | Apaga um personagem; a sessão continua |
| `DELETE /api/conta` | Apaga personagens e sessões |

Proteções: cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, com validade de 90 dias; só o resumo SHA-256 do segredo fica guardado; origem conferida em toda alteração; limites de 1 MB por personagem e 30 por conta. Nome, e-mail e foto não são gravados no servidor.

Desde a versão 0.8.1:

- O corpo do pedido é lido até um limite (10 KB no login, 2 MB no save), mesmo que o tamanho não venha declarado.
- Formato, destinatário, validade e nonce são conferidos antes de consultar o Google; as chaves dele ficam guardadas por 10 minutos.
- Cada comprovante do Google abre uma sessão só. Fica guardado apenas o resumo dele; os vencidos saem na entrada seguinte. Apagar a conta preserva esses resumos, para um login copiado não valer de novo.

## Modo de testes (debug)

O grupo **Testes** das Configurações e as partidas de teste só aparecem para e-mails autorizados. A lista não fica no código:

1. No painel do Cloudflare, abrir o Worker **paralaxe** → **Settings** → **Variables and Secrets** → **Add**.
2. Tipo **Secret**, nome `EMAILS_DO_MODO_DE_TESTES`, valor com o e-mail (ou vários, separados por vírgula).
3. Publicar e entrar de novo com o Google no jogo: a permissão é decidida na entrada.

A mesma lista libera o [painel de observação](CONTAGEM-DE-USO.md). Nele os números vêm do servidor, que confere a permissão a cada pedido.

Sem o segredo, ninguém vê o modo de testes. Esconder não é barreira absoluta: o código do jogo é público e alguém técnico pode alterar a página no próprio navegador, com efeito só no próprio save.

## Arquitetura

| Local | Responsabilidade |
| --- | --- |
| `funcionalidades/conta/contaGoogle.ts` | Pedido, resposta, conferência do comprovante e perfil guardado |
| `funcionalidades/conta/idDoCliente.ts`, `funcionalidades/conta/configuracaoDoGoogle.ts` | ID do cliente |
| `funcionalidades/conta/servidorDaConta.ts` | Chamadas a `/api` |
| `funcionalidades/conta/sincronizacao.ts` | Compara e envia personagens |
| `funcionalidades/conta/PreparoDaConta.tsx` | Perguntas entre o login e o jogo |
| `funcionalidades/conta/AvisoDaConta.tsx` | Convite para quem só tem save no navegador |
| `servidor/indice.ts`, `servidor/contaDoJogador.ts` | Servidor e armazenamento por conta |
| `aplicativo/EntradaDoJogo.tsx` | Decide entre convidado e conta Google |
| `funcionalidades/acesso/TelaDeAcesso.tsx` | Tela de entrada |
| `funcionalidades/conta/CartaoDaConta.tsx` | Grupo Conta das Configurações |
| `publico/privacidade.html` | Política de Privacidade exigida pelo Google |
| `funcionalidades/conta/PecasDaConta.tsx` | Botão no padrão do Google e retrato |

## Requisitos para e-mail e senha próprios

O servidor atual aceita apenas contas Google. Os itens abaixo valem se um login próprio for criado.

1. **Servidor autoritativo**: TLS, validação de dados, política clara de unicidade/canonicalização de username e e-mail, autorização por conta no servidor. Não usar o identificador lembrado como prova de identidade ou dono de save.
2. **Senhas**: hashing de senha no servidor com algoritmo recomendado, por exemplo Argon2id, parâmetros revisados e salt individual; nunca criptografia reversível ou senha em texto. Aceitar gerenciadores de senha, permitir colar e adotar política atual de tamanho/força sem truncamento silencioso de senhas.
3. **Sessões**: preferir BFF e cookies `HttpOnly`, `Secure`, `SameSite` adequado ao fluxo; rotação após login, expiração e invalidação no logout. Não persistir tokens/JWT/refresh tokens em localStorage/sessionStorage.
4. **CSRF e abuso**: proteção de operações autenticadas, limitação de tentativas no servidor, respostas de login/recuperação que não enumerem contas; logs sem segredos, acompanhamento de abuso e controles proporcionais de recuperação.
5. **Recuperação**: resposta neutra, token aleatório de uso único, com expiração curta e hash no servidor, origem de link controlada, sem perguntas secretas. Invalidar o token após uso e tratar sessões existentes conforme política.
6. **Google**: OpenID Connect via fluxo suportado pela Google Identity, com SDK/biblioteca oficial ou adaptador confiável; validar emissor, audiência, expiração e nonce no servidor. Em Authorization Code, usar PKCE quando aplicável e proteção state/CSRF. Nunca incluir client secret no bundle; restringir redirect URIs e não aceitar open redirects.
7. **Vincular contas**: verificar propriedade e exigir fluxo explícito antes de unir login Google e conta por e-mail; não unir automaticamente só porque um texto de e-mail coincide.
8. **Deploy**: revisar CSP, frame-ancestors, HSTS, referrer policy, cache e política de origem no host/BFF. Não prometer esses cabeçalhos por existir um formulário frontend.
9. **Dados locais**: planejar importação/vinculação de saves separadamente, com consentimento e validação. O login futuro não pode transformar progressão local/debug em economia conectada confiável.

## Pesquisa de arte e créditos

Consulta em 08/11/2026 ao catálogo solicitado: https://itch.io/game-assets/tag-idle . A seleção considerou gratuidade, permissão comercial expressa, estilo e compatibilidade com o sistema existente.

| Recurso | Evidência na página do autor | Decisão |
| --- | --- | --- |
| Golden Forge Free Idle & Tycoon UI Sampler | Gratuito, uso pessoal/comercial e modificação permitidos; não redistribuir como outro pack | Avaliado; estética de botões coloridos não foi incorporada nesta tela |
| Medieval Style Game UI Panel — acmgame | Uso comercial permitido; somente botão grátis, conjunto completo pago e restrição de redistribuição | Não incorporado |
| Dark Ages UI — Hypnobius | Download nomeie seu preço; uso comercial e adaptação permitidos; licença já preservada no projeto | Reutilizado o recorte de ornamento dourado existente, mantendo créditos |

Fontes:
- https://goldenforgestudios.itch.io/golden-forge-free-idle-tycoon-ui-sampler
- https://acmgame.itch.io/medieval-style-game-ui-panel
- https://hypnobius.itch.io/dark-ages-ui

Não houve download/republicação de um pacote novo. A arte da cidade e os ícones já licenciados permanecem nos seus arquivos atuais. `catalogoDeCreditos.json` registra o novo uso do ornamento; os créditos também estão acessíveis na entrada.

## Referências de segurança

Consultadas as fontes primárias em 08/11/2026:
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html

Essas referências orientam as fronteiras e os requisitos futuros; a entrega não constitui auditoria ou certificação de segurança.

## Validação

Testes unitários cobrem lembrar/apagar identificador com consentimento, bloqueio de storage, normalização, escape de texto, checkbox e recusa das integrações online sem requisições. Navegador: entrada, validação e foco, telas secundárias, funções online desabilitadas, saída, recarga e preferência, ausência de requisições externas, falha de storage e larguras 320/390/768/1920 sem rolagem horizontal. A revisão visual usa capturas desktop e mobile.

Resultado desta entrega: `pnpm verificar` aprovado com **402 testes**, análise arquitetural, CSS Modules, lint, TypeScript e créditos; `pnpm compilar` aprovado. Em Chromium também foi conferida a criação de personagem, saída pelo menu e reentrada com preservação do save. Não foi feita auditoria de segurança independente nem teste formal com leitores de tela.
