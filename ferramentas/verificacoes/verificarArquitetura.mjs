/** @file Recusa pasta fora do lugar, dependência na direção errada, ciclos, botão fora do kit e cor ou medida escrita à mão no CSS. */
import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const app = join(raiz, 'aplicativos', 'jogo');
// O TypeScript 7 não expõe mais o leitor de código; o do Vite já vem com o projeto.
const { parseSync } = await import(pathToFileURL(createRequire(join(app, 'package.json')).resolve('vite')).href);
const erros = [];

async function arquivosEm(diretorio, extensoes) {
  const encontrados = [];
  for (const entrada of await readdir(diretorio, { withFileTypes: true })) {
    const caminho = join(diretorio, entrada.name);
    if (entrada.isDirectory()) encontrados.push(...await arquivosEm(caminho, extensoes));
    else if (extensoes.includes(extname(entrada.name))) encontrados.push(caminho);
  }
  return encontrados;
}

const tsArquivos = [
  ...await arquivosEm(join(app, 'fonte'), ['.ts', '.tsx']),
  ...await arquivosEm(join(raiz, 'pacotes'), ['.ts', '.tsx']),
];
const raizUi = resolve(app, 'fonte', 'compartilhado', 'componentes', 'interface');
const controlesProibidos = new Set(['button', 'input', 'select', 'textarea', 'progress']);
const apisDeNavegadorProibidasNoNucleo = new Set([
  'window', 'document', 'localStorage', 'sessionStorage', 'indexedDB',
  'IDBDatabase', 'IDBTransaction', 'HTMLElement', 'HTMLInputElement',
  'navigator', 'location', 'requestAnimationFrame', 'cancelAnimationFrame',
  'setTimeout', 'setInterval', 'fetch',
]);
const declaracoesDeModulo = new Set(['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration']);

function lerPrograma(arquivo, conteudo) {
  const { program, errors } = parseSync(arquivo, conteudo);
  if (errors.length > 0) erros.push(`${arquivo}: código que não pôde ser lido: ${errors[0].message}`);
  return program;
}

/** Chama a função em cada nó da árvore, de cima para baixo. */
function percorrer(no, visitar) {
  if (Array.isArray(no)) {
    for (const item of no) percorrer(item, visitar);
  } else if (no && typeof no === 'object' && !(no instanceof RegExp)) {
    if (typeof no.type === 'string') visitar(no);
    for (const valor of Object.values(no)) if (valor && typeof valor === 'object') percorrer(valor, visitar);
  }
}

function ehSomenteTipos(no) {
  if ((no.importKind ?? no.exportKind) === 'type') return true;
  return Boolean(no.specifiers?.length) && no.specifiers.every((item) => (item.importKind ?? item.exportKind) === 'type');
}

const dependenciasPermitidasPorCamada = {
  dominio: new Set(),
  conteudo: new Set(['dominio']),
  interface: new Set(['dominio']),
  persistencia: new Set(['dominio', 'interface']),
  jogo: new Set(['dominio', 'conteudo', 'interface', 'persistencia']),
};
function camadaDoArquivo(arquivo) {
  for (const camada of ['dominio', 'conteudo', 'interface', 'persistencia']) {
    if (arquivo.startsWith(join(raiz, 'pacotes', camada) + sep)) return camada;
  }
  return 'jogo';
}

for (const arquivo of tsArquivos) {
  const programa = lerPrograma(arquivo, await readFile(arquivo, 'utf8'));
  const dentroDeUi = resolve(arquivo).startsWith(raizUi + sep);
  const camada = camadaDoArquivo(arquivo);
  const nucleo = ['dominio', 'conteudo', 'interface'].includes(camada);
  percorrer(programa, (no) => {
    if (no.type === 'TSAnyKeyword') erros.push(arquivo + ': tipo any proibido pelo TypeScript estrito');
    if (!dentroDeUi && no.type === 'JSXOpeningElement' && no.name.type === 'JSXIdentifier' && controlesProibidos.has(no.name.name)) {
      erros.push(arquivo + ': elemento <' + no.name.name + '> fora de compartilhado/componentes/interface');
    }
    if (nucleo && (no.type === 'Identifier' || no.type === 'JSXIdentifier') && apisDeNavegadorProibidasNoNucleo.has(no.name)) {
      erros.push(arquivo + ': API de navegador ' + no.name + ' proibida na camada ' + camada);
    }
    if (!declaracoesDeModulo.has(no.type) || !no.source) return;
    const modulo = no.source.value;
    const dependenciaInterna = modulo.match(/^@paralaxe\/(dominio|conteudo|interface|persistencia)(?:\/|$)/);
    if (dependenciaInterna && !dependenciasPermitidasPorCamada[camada].has(dependenciaInterna[1])) {
      erros.push(arquivo + ': camada ' + camada + ' não pode depender de @paralaxe/' + dependenciaInterna[1]);
    }
    // O jogo recebe a persistência pronta; um teste pode juntar as partes para conferir o caminho inteiro.
    if (!/\.test\.tsx?$/.test(arquivo) && (modulo.startsWith('@paralaxe/persistencia/') || modulo === '@paralaxe/persistencia') && arquivo !== join(app, 'fonte', 'principal.tsx')) {
      erros.push(arquivo + ': persistência deve ser conectada apenas no ponto de composição principal.tsx');
    }
    if (nucleo && /^(?:react(?:\/|$)|react-dom(?:\/|$))/.test(modulo)) erros.push(arquivo + ': a camada ' + camada + ' não pode importar React');
  });
}

// A raiz de fonte guarda só o ponto de entrada e quatro pastas; cada pasta só enxerga as que vêm antes dela nesta lista.
const pastasDoJogo = ['terceiros', 'compartilhado', 'funcionalidades', 'aplicativo'];
const fonteDoJogo = join(app, 'fonte');
for (const entrada of await readdir(fonteDoJogo, { withFileTypes: true })) {
  if (entrada.isDirectory() ? !pastasDoJogo.includes(entrada.name) : entrada.name !== 'principal.tsx') {
    erros.push(`aplicativos/jogo/fonte/${entrada.name}: mova para ${pastasDoJogo.join(', ')} (veja ARCHITECTURE.md)`);
  }
}
const obterAltura = (arquivo) => arquivo.startsWith(fonteDoJogo + sep) ? pastasDoJogo.indexOf(relative(fonteDoJogo, arquivo).split(sep)[0]) : -1;

const arquivosTsConhecidos = new Set(tsArquivos.map((arquivo) => resolve(arquivo)));
const grafoModulos = new Map(tsArquivos.map((arquivo) => [resolve(arquivo), []]));
function resolverModuloLocal(importador, modulo) {
  if (!modulo.startsWith('./') && !modulo.startsWith('../') && !modulo.startsWith('@/')) return null;
  const base = modulo.startsWith('@/')
    ? resolve(app, 'fonte', modulo.slice(2))
    : resolve(dirname(importador), modulo);
  const candidatos = extname(base)
    ? [base]
    : [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')];
  return candidatos.map((candidato) => resolve(candidato)).find((candidato) => arquivosTsConhecidos.has(candidato)) ?? null;
}
for (const arquivo of tsArquivos) {
  percorrer(lerPrograma(arquivo, await readFile(arquivo, 'utf8')), (no) => {
    if (!declaracoesDeModulo.has(no.type) || !no.source) return;
    const destino = resolverModuloLocal(arquivo, no.source.value);
    if (!destino) return;
    // Um teste pode montar várias áreas juntas; o código do jogo, não.
    const altura = /\.test\.tsx?$/.test(arquivo) ? -1 : obterAltura(resolve(arquivo));
    if (altura >= 0 && obterAltura(destino) > altura) {
      erros.push(`${relative(raiz, arquivo)}: ${pastasDoJogo[altura]} não pode depender de ${pastasDoJogo[obterAltura(destino)]} (${no.source.value})`);
    }
    if (!ehSomenteTipos(no)) grafoModulos.get(resolve(arquivo)).push(destino);
  });
}
const caminhoModulos = [];
const ativosModulos = new Set();
const visitadosModulos = new Set();
const ciclosEncontrados = new Set();
function visitarModulo(arquivo) {
  if (ativosModulos.has(arquivo)) {
    const inicio = caminhoModulos.indexOf(arquivo);
    const ciclo = [...caminhoModulos.slice(inicio), arquivo].map((item) => relative(raiz, item)).join(' -> ');
    if (!ciclosEncontrados.has(ciclo)) {
      erros.push(`ciclo entre módulos: ${ciclo}`);
      ciclosEncontrados.add(ciclo);
    }
    return;
  }
  if (visitadosModulos.has(arquivo)) return;
  ativosModulos.add(arquivo);
  caminhoModulos.push(arquivo);
  for (const destino of grafoModulos.get(arquivo) ?? []) visitarModulo(destino);
  caminhoModulos.pop();
  ativosModulos.delete(arquivo);
  visitadosModulos.add(arquivo);
}
for (const arquivo of grafoModulos.keys()) visitarModulo(arquivo);

const pacotes = [join(raiz, 'aplicativos', 'jogo'), ...await Promise.all((await readdir(join(raiz, 'pacotes'), { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => join(raiz, 'pacotes', item.name)))];
const pacotesWorkspace = new Map();
for (const pacote of pacotes) {
  const manifesto = JSON.parse(await readFile(join(pacote, 'package.json'), 'utf8'));
  pacotesWorkspace.set(manifesto.name, manifesto);
}
const grafoPacotes = new Map([...pacotesWorkspace.keys()].map((nome) => [nome, []]));
for (const [nome, manifesto] of pacotesWorkspace) {
  const camada = nome.split('/').at(-1);
  for (const campo of ['dependencies', 'devDependencies', 'peerDependencies']) {
    for (const [dependencia, versao] of Object.entries(manifesto[campo] ?? {})) {
      const interna = dependencia.match(/^@paralaxe\/(dominio|conteudo|interface|persistencia|jogo)$/);
      if (interna && !dependenciasPermitidasPorCamada[camada]?.has(interna[1])) {
        erros.push('package.json de ' + nome + ': dependência proibida de ' + dependencia);
      }
      if (versao === 'workspace:*' && pacotesWorkspace.has(dependencia)) grafoPacotes.get(nome).push(dependencia);
    }
  }
}
const caminhoPacotes = [];
const ativos = new Set();
const visitados = new Set();
function visitarPacote(nome) {
  if (ativos.has(nome)) {
    const inicio = caminhoPacotes.indexOf(nome);
    erros.push(`ciclo entre pacotes: ${[...caminhoPacotes.slice(inicio), nome].join(' -> ')}`);
    return;
  }
  if (visitados.has(nome)) return;
  ativos.add(nome);
  caminhoPacotes.push(nome);
  for (const dependencia of grafoPacotes.get(nome) ?? []) visitarPacote(dependencia);
  caminhoPacotes.pop();
  ativos.delete(nome);
  visitados.add(nome);
}
for (const nome of grafoPacotes.keys()) visitarPacote(nome);

const cssArquivos = await arquivosEm(join(app, 'fonte'), ['.css']);
const cssTokens = join(app, 'fonte', 'compartilhado', 'estilos', 'tokens.css');
const unidadeCrua = /(?<![\w-])-(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ms|s)\b|(?<![\w.-])(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ms|s)\b/;
const corCrua = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/i;
const corNomeadaCrua = /(?:^|[;{])\s*(?:color|background(?:-color)?|border(?:-[\w-]+)?|outline|fill|stroke)\s*:\s*(?:[^;]*\b)(?:black|white|red|green|blue|gray|grey|yellow|orange|purple|pink|brown|navy|teal|silver|maroon|olive|lime|aqua|fuchsia)\b/i;
const tokensDeclarados = new Set();
for (const linha of (await readFile(cssTokens, 'utf8')).split(/\r?\n/)) {
  const declaracao = linha.match(/^\s*(--[\w-]+)\s*:/)?.[1];
  if (!declaracao) continue;
  if (tokensDeclarados.has(declaracao)) erros.push(`${cssTokens}: token duplicado ${declaracao}`);
  tokensDeclarados.add(declaracao);
}
// Token que nada usa é sobra. Conta como uso qualquer citação além da própria declaração.
const citacoesDeTokens = new Map();
for (const arquivo of [...cssArquivos, ...await arquivosEm(join(app, 'fonte'), ['.ts', '.tsx'])]) {
  for (const [nome] of (await readFile(arquivo, 'utf8')).matchAll(/--[a-z][\w-]*/g)) {
    citacoesDeTokens.set(nome, (citacoesDeTokens.get(nome) ?? 0) + 1);
  }
}
for (const token of tokensDeclarados) {
  const parDoTemaEscuro = token.replace('--mundo-tema-claro-', '--');
  if (citacoesDeTokens.get(token) === 1 && !(parDoTemaEscuro !== token && tokensDeclarados.has(parDoTemaEscuro))) {
    erros.push(`${cssTokens}: token sem uso ${token}`);
  }
}
for (const arquivo of cssArquivos) {
  if (arquivo === cssTokens) continue;
  const cssSemComentarios = (await readFile(arquivo, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, comentario => comentario.replace(/[^\n]/g, ' '));
  const linhas = cssSemComentarios.split(/\r?\n/);
  let dentroDeFontFace = false;
  for (let indice = 0; indice < linhas.length; indice++) {
    const linha = linhas[indice];
    if (/@font-face\b/.test(linha)) dentroDeFontFace = true;
    if (/^\s*@(media|container)\b/.test(linha)) {
      continue;
    }
    if (unidadeCrua.test(linha)) erros.push(`${arquivo}:${indice + 1}: medida literal CSS deve usar token`);
    if (corCrua.test(linha) || corNomeadaCrua.test(linha)) erros.push(`${arquivo}:${indice + 1}: cor literal CSS deve usar token`);
    if (/\bfont-family\s*:\s*(?!\s*(?:var\(|inherit\b|initial\b|unset\b))/i.test(linha) && !dentroDeFontFace && !/--ui-font-family/.test(linha)) {
      erros.push(`${arquivo}:${indice + 1}: família tipográfica deve usar token`);
    }
    if (/(?<![-\w])font-size\s*:\s*(?!\s*(?:var\(|inherit\b|initial\b|unset\b))/i.test(linha)) erros.push(`${arquivo}:${indice + 1}: tamanho tipográfico deve usar token`);
    if (!dentroDeFontFace && /(?<![-\w])font-weight\s*:\s*(?!\s*(?:var\(|normal\b|bold\b|inherit\b|initial\b|unset\b))/i.test(linha)) erros.push(`${arquivo}:${indice + 1}: peso tipográfico deve usar token`);
    if (/(?<![-\w])(?:line-height|letter-spacing)\s*:\s*(?!\s*(?:var\(|normal\b|inherit\b|initial\b|unset\b))/i.test(linha)) erros.push(`${arquivo}:${indice + 1}: altura de linha ou espaçamento tipográfico deve usar token`);
    if (/(?<![-\w])z-index\s*:\s*(?!\s*(?:var\(|auto\b))/i.test(linha)) erros.push(`${arquivo}:${indice + 1}: camada deve usar token`);
    if (/\b(?:transition|animation)(?:-[\w-]+)?\s*:[^;]*(?:\d+(?:\.\d+)?\s*(?:ms|s)\b)/i.test(linha)) erros.push(`${arquivo}:${indice + 1}: duração de movimento deve usar token`);
    if (dentroDeFontFace && /^\s*}/.test(linha)) dentroDeFontFace = false;
  }
}

if (erros.length) {
  console.error(`Verificação arquitetural falhou (${erros.length}):\n- ${erros.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`Verificação arquitetural aprovada: ${tsArquivos.length} arquivos TS/TSX, ${pacotesWorkspace.size} pacotes e ${cssArquivos.length} folhas CSS.`);
}
