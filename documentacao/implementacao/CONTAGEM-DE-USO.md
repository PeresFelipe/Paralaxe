# Contagem de uso e painel de observação

O jogo conta como é usado e o dono vê os números em **Configurações → Testes → Abrir painel**.

## Quem vê o painel

Só as contas Google cujo e-mail está no segredo `EMAILS_DO_MODO_DE_TESTES`, no painel do Cloudflare. O e-mail nunca vai para o código. É a mesma permissão do modo de testes: quem estiver na lista tem os dois. Como configurar está em [Acesso e autenticação](ACESSO-LOCAL-E-AUTENTICACAO.md).

A permissão é gravada quando a sessão abre. Depois de mudar o segredo, é preciso desconectar e entrar de novo. Tirar um e-mail da lista não encerra as sessões já abertas dele, que duram até 90 dias.

## Como funciona

| Parte | Arquivo |
| --- | --- |
| O que pode ser contado, usado pelos dois lados | `funcionalidades/medicao/contratoDaMedicao.ts` |
| Contagem no aparelho e envio | `funcionalidades/medicao/medidor.ts` |
| Soma por dia e quem está online | `servidor/medicoes.ts` |
| Contas do painel e a tela | `funcionalidades/medicao/resumoDoPainel.ts` e `PainelDeObservacao.tsx` |

1. A contagem começa ao entrar no jogo. O primeiro envio sai em até 30 segundos; os outros, a cada 5 minutos e ao esconder o jogo.
2. O servidor recusa telas e formatos desconhecidos, corta exageros e soma no total do dia.
3. "Online" é quem deu sinal nos últimos 6 minutos, com o jogo visível.

## O que saber ao ler os números

- Cada navegador ou aplicativo conta como uma pessoa. Limpar os dados cria uma pessoa nova.
- Retorno é de quem abriu o jogo **exatamente** 1, 7 ou 30 dias depois da primeira visita.
- Quem já jogava antes da contagem não entra em "novas" nem no retorno.
- O tutorial conta só o primeiro personagem de cada aparelho.
- Contas da lista do segredo não são contadas. Para testar, entre como convidado em uma janela anônima.
- O endereço é público: alguém pode mandar números falsos. O servidor limita o estrago, mas não impede.

## Limites e privacidade

- A contagem para em 20 mil envios por dia, para não gastar a cota grátis que o save também usa. O painel avisa.
- Os totais ficam por cerca de 120 dias. O código sorteado de cada visita é apagado minutos depois do último sinal.
- Não são enviados nome, e-mail, personagem, número da conta nem o texto dos erros.
- A pessoa desliga na tela de entrada ou em Configurações → Privacidade. O sinal Global Privacy Control já começa desligado.
- Mudou o que é contado? Atualize `publico/privacidade.html` na mesma mudança.

## Aplicativo Android

O aplicativo envia para o endereço do site, e o servidor aceita a origem dele só para a contagem. Falta conferir em um aparelho de verdade.

Fora do site publicado (`http`), nada é enviado.
