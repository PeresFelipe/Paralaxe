# Testes e segurança

## Comandos

| Comando | O que faz |
| --- | --- |
| `pnpm testar` | Roda os testes de todos os pacotes |
| `pnpm verificar` | Testes, arquitetura, estilos, tipos e créditos |
| `pnpm cobertura` | Mede todos os pacotes juntos e grava o relatório em `coverage/index.html` |

Medir os pacotes juntos importa: boa parte das regras do domínio é testada pelo conteúdo e pelo jogo.

## O que pode fazer alguém perder progresso

Medição de 26/12/2026, em porcentagem de linhas exercitadas:

| Parte | Antes | Agora |
| --- | --- | --- |
| Partida aberta: criar, voltar, gravar, risco, trocar e sair | 0 | 90 |
| Entrada com conta e convidado | 0 | 92 |
| Perguntas entre o login e o jogo | 0 | 100 |
| Troca de aparelho | 89 | 99 |
| Conversa com o servidor da conta | 71 | 100 |
| Gravação no navegador e versões antigas | 88 | 98 |
| Validação do save | 98 | 100 |
| Cópia em arquivo | 95 | 100 |
| Servidor da conta | 97 | 97 |
| **Jogo inteiro** | **66** | **71** |

| Garantia | Teste |
| --- | --- |
| Nada aparece na tela antes de estar gravado; falha não some com o personagem | `aplicativo/partida/useAplicativoDaPartida.test.tsx` |
| O que rendeu fora do jogo entra uma vez só | o mesmo |
| Personagens dos esquemas 1 a 6 abrem inteiros | `persistencia/fonte/migracoesAntigas.test.ts` |
| Convidado não envia nada; a conta pergunta antes de levar | `aplicativo/EntradaDoJogo.test.tsx` |
| Dois aparelhos com avanço diferente: os dois ficam inteiros até a escolha | o mesmo e `funcionalidades/conta/sincronizacao.test.ts` |
| A contagem de uso não leva quem é a pessoa, e o painel só abre para o e-mail do segredo | `servidor/servidor.test.ts` e `funcionalidades/medicao/medidor.test.ts` |
| Save estragado é recusado sem ser alterado | `persistencia/fonte/validarIntegridadeDaPartida.test.ts` |

Porcentagem não prova que um teste é bom. Estes foram conferidos estragando o código de propósito em dez pontos: todos os estragos foram percebidos.

## Ainda pouco coberto

- Comandos de ofício, personagem e cidade em `aplicativo/partida/acoes*.ts`. As regras que eles chamam são testadas; a ligação entre as duas partes, pouco.
- Telas. Os testes conferem o conteúdo, e o roteiro do navegador confere a aparência e uma partida completa.
- Login real com Google: depende de conta e de confirmação humana.

## Segurança

A revisão, com ameaças e proteções, está em [Revisão de segurança](../implementacao/REVISAO-DE-SEGURANCA-2026-12-23.md). O funcionamento da conta está em [Acesso e autenticação](../implementacao/ACESSO-LOCAL-E-AUTENTICACAO.md).

Todo save vindo de arquivo ou da conta passa por limite de tamanho, de profundidade e validação completa antes de entrar no navegador.
