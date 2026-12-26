/**
 * @file Monta o mapa de arquivos a partir do cabeçalho `@file` de cada um. Sem `--gravar`, só confere se o mapa está em dia.
 * A descrição mora no próprio arquivo: quem muda o código muda o texto ao lado, e o mapa não envelhece.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const MAPA = 'documentacao/arquitetura/MAPA-DE-ARQUIVOS.md';

/** Arquivos que não aceitam comentário ou são lidos por ferramentas externas. */
const CONFIGURACOES = {
  '.github/workflows/validar.yml': 'Confere cada proposta: idioma, análise, tipos, testes, créditos e compilação.',
  '.github/workflows/capturas-visuais.yml': 'Joga no navegador em vários tamanhos de tela e guarda as fotos.',
  '.github/workflows/apk-android.yml': 'Gera o aplicativo Android.',
  'package.json': 'Versão do projeto e comandos da raiz.',
  'pnpm-workspace.yaml': 'Diz quais pastas são pacotes do projeto.',
  'tsconfig.base.json': 'Regras de tipos comuns a todos os pacotes.',
  'wrangler.jsonc': 'Publicação do site e do servidor da conta no Cloudflare.',
  'iniciar-paralaxe-local.bat': 'Abre o jogo no Windows com dois cliques.',
  'aplicativos/jogo/index.html': 'Página onde o jogo é montado.',
  'aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json': 'Autoria e licença de cada imagem, som, fonte e código de terceiros.',
  'aplicativos/paralaxe-android/capacitor.config.json': 'Configuração do aplicativo Android.',
  'NOTAS-DE-ATUALIZACAO.md': 'Novidades e correções de cada versão, mostradas também dentro do jogo.',
  'ARCHITECTURE.md': 'Regras de organização e de escrita do código.',
};

const SECOES = [
  ['O jogo', 'aplicativos/jogo/fonte/'],
  ['Regras do jogo', 'pacotes/dominio/fonte/'],
  ['Conteúdo do jogo', 'pacotes/conteudo/fonte/'],
  ['Gravação no navegador', 'pacotes/persistencia/fonte/'],
  ['Contratos', 'pacotes/interface/fonte/'],
  ['Servidor da conta', 'aplicativos/jogo/servidor/'],
  ['Compilação do jogo', 'aplicativos/jogo/'],
  ['Ferramentas', 'ferramentas/'],
];

const precisaDeCabecalho = (caminho) => /\.(tsx?|mjs|css|py)$/.test(caminho)
  && !/\.test\.[a-z]+$|\.module\.css$|\/__init__\.py$/.test(caminho)
  && !(caminho.startsWith('aplicativos/jogo/fonte/') && caminho.endsWith('/index.ts'))
  && !caminho.includes('/publico/') && SECOES.some(([, pasta]) => caminho.startsWith(pasta));

/** Primeira frase do cabeçalho; a segunda entra quando a primeira é curta demais para explicar sozinha. */
export function lerDescricao(texto, caminho) {
  const bloco = caminho.endsWith('.py') ? /^(?:#.*\n)*"""([\s\S]*?)"""/.exec(texto)?.[1] : /@file\s+([\s\S]*?)\*\//.exec(texto)?.[1];
  if (!bloco) return null;
  const frases = bloco.replace(/\n\s*\*?/g, ' ').replace(/\s+/g, ' ').replace(/ Uso: .*/, '').trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú"])/u);
  return (frases[0].length < 60 && frases[1] ? `${frases[0]} ${frases[1]}` : frases[0]).replaceAll('|', '\\|');
}

const criarLink = (caminho, texto) => `[\`${texto}\`](../../${caminho})`;

export function montarMapa(arquivos) {
  const faltando = arquivos.filter(({ descricao }) => !descricao).map(({ caminho }) => caminho);
  if (faltando.length) throw new Error(`Sem cabeçalho @file dizendo o que o arquivo faz:\n${faltando.map(caminho => `- ${caminho}`).join('\n')}`);
  const usados = new Set();
  const linhas = ['# Mapa de arquivos', '',
    'O que cada arquivo faz. Para ver como eles trabalham juntos, comece pelo [fluxograma do jogo](FLUXOGRAMA-DO-JOGO.md).', '',
    '> Gerado por `pnpm mapa` a partir do cabeçalho `@file` de cada arquivo. Não edite aqui: mude o cabeçalho e rode o comando.', '',
    'Não estão na lista: `Nome.module.css`, que é o visual do arquivo ao lado; `*.test.ts`, que testa o arquivo ao lado; e `index.ts`, que só reúne os componentes de uma pasta.', ''];
  for (const [titulo, pasta] of SECOES) {
    const daSecao = arquivos.filter(({ caminho }) => caminho.startsWith(pasta) && !usados.has(caminho));
    daSecao.forEach(({ caminho }) => usados.add(caminho));
    linhas.push(`## ${titulo}`, '', `\`${pasta}\``, '');
    const pastas = Map.groupBy(daSecao, ({ caminho }) => dirname(caminho).slice(pasta.length));
    for (const nome of [...pastas.keys()].sort()) {
      if (nome) linhas.push(`### ${nome}`, '');
      linhas.push('| Arquivo | O que faz |', '| --- | --- |');
      for (const { caminho, descricao } of pastas.get(nome)) linhas.push(`| ${criarLink(caminho, caminho.split('/').at(-1))} | ${descricao} |`);
      linhas.push('');
    }
  }
  linhas.push('## Configuração e documentos da raiz', '', '| Arquivo | O que faz |', '| --- | --- |',
    ...Object.entries(CONFIGURACOES).map(([caminho, descricao]) => `| ${criarLink(caminho, caminho)} | ${descricao} |`), '');
  return linhas.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Inclui o que ainda não entrou no Git; deixa de fora o que ele ignora.
  const lista = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '--cached', '--others', '--exclude-standard'], { cwd: raiz, encoding: 'utf8', maxBuffer: 1e8 });
  const caminhos = [...new Set(lista.split('\n'))].filter(caminho => precisaDeCabecalho(caminho) && existsSync(resolve(raiz, caminho))).sort();
  const sumidos = Object.keys(CONFIGURACOES).filter(caminho => !existsSync(resolve(raiz, caminho)));
  try {
    if (sumidos.length) throw new Error(`Não existem mais: ${sumidos.join(', ')}`);
    const mapa = montarMapa(caminhos.map(caminho => ({ caminho, descricao: lerDescricao(readFileSync(resolve(raiz, caminho), 'utf8'), caminho) })));
    if (process.argv.includes('--gravar')) writeFileSync(resolve(raiz, MAPA), mapa);
    else if (!existsSync(resolve(raiz, MAPA)) || readFileSync(resolve(raiz, MAPA), 'utf8').replaceAll('\r\n', '\n') !== mapa) throw new Error('O mapa está desatualizado. Rode `pnpm mapa`.');
    console.log(`Mapa de arquivos em dia: ${caminhos.length} arquivos descritos.`);
  } catch (falha) {
    console.error(`Mapa de arquivos: ${falha.message}`);
    process.exitCode = 1;
  }
}
