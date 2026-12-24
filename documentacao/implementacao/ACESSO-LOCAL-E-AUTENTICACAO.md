# Acesso local e preparação de autenticação

## Como a entrada funciona

Desde a versão 0.6 há duas formas de entrar, ambas com as mesmas partidas deste navegador:

- **Entrar como convidado**: entra direto, sem nome nem senha.
- **Continuar com o Google**: vai à página do Google e volta conectado. Na próxima visita a tela já mostra nome e foto.

O grupo **Conta**, em Configurações, permite conectar quem é convidado, desconectar e voltar à tela de entrada. Fica travado durante combate ou expedição e espera a partida terminar de salvar.

## Ativar o login com Google

1. No Google Cloud, criar um projeto e preencher a tela de permissão (tipo externo), só com `openid`, `email` e `profile`.
2. Criar uma credencial **ID do cliente OAuth**, tipo **Aplicativo da Web**.
3. Em **URIs de redirecionamento autorizados**, pôr `https://paralaxe.felipe-peres.workers.dev/`, com a barra no final. Para testar no computador, pôr também `http://127.0.0.1:5173/`.
4. Copiar o ID do cliente para `fonte/conta/configuracaoDoGoogle.ts` ou para a variável de compilação `VITE_GOOGLE_CLIENT_ID`. O ID é público. A chave secreta não é usada e nunca deve entrar no repositório.
5. Em **Branding**, informar a página inicial e a política: `https://paralaxe.felipe-peres.workers.dev/privacidade` (arquivo `publico/privacidade.html`).
6. Publicar o aplicativo na tela de permissão; em modo de teste, só entram os e-mails cadastrados.

O ID do projeto já está configurado desde a versão 0.6.3. Ao mudar quais dados o jogo usa ou onde ficam, atualizar a política antes de publicar.

Sem o ID, o botão aparece desativado com um aviso, e o convidado continua funcionando. No aplicativo Android também, porque o Google recusa login dentro de sites embutidos.

## Segurança

- OpenID Connect por redirecionamento, sem script do Google na página: a CSP continua aceitando só código do próprio jogo.
- `state` e `nonce` sorteados, de uso único e válidos por dez minutos. Resposta sem pedido é recusada.
- O comprovante sai do endereço assim que a página abre. O jogo confere assinatura, emissor, destinatário, validade e nonce, e depois o descarta.
- Fica no navegador apenas o perfil: identificador, nome, e-mail e foto. Desconectar apaga.

**Limite de confiança**: a conta identifica quem joga, mas não protege dados. As partidas são do navegador, não da conta: quem usa o mesmo navegador vê os mesmos personagens. Guardar progresso na nuvem ou contar usuários exige um servidor que confira o comprovante por conta própria.

## Arquitetura

| Local | Responsabilidade |
| --- | --- |
| `conta/contaGoogle.ts` | Pedido, resposta, conferência do comprovante e perfil guardado |
| `conta/configuracaoDoGoogle.ts` | ID do cliente |
| `features/acesso/EntradaDoJogo.tsx` | Decide entre convidado e conta Google |
| `features/acesso/TelaDeAcesso` | Tela de entrada |
| `conta/CartaoDaConta.tsx` | Grupo Conta das Configurações |
| `publico/privacidade.html` | Política de Privacidade exigida pelo Google |
| `conta/PecasDaConta.tsx` | Botão no padrão do Google e retrato |

## Próxima etapa: servidor

### Requisitos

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
