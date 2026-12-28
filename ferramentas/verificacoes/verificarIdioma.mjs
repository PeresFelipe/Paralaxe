/** @file Confere se commits, pastas e nomes novos estão em português. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const tiposDeCommit = [
  'funcionalidade', 'correcao', 'refatoracao', 'documentacao',
  'teste', 'infraestrutura', 'desempenho', 'estilo',
  'acessibilidade', 'integracao',
];
const identificadoresLegados = new Set([
  'Button', 'ButtonVariant', 'ButtonSize', 'ButtonProps',
  'Card', 'CardProps', 'Checkbox', 'CheckboxProps',
  'ProgressBar', 'ProgressBarProps', 'SelectField', 'SelectFieldProps',
  'TextField', 'TextFieldProps', 'Component', 'Feature', 'Hook', 'Service',
]);
const nomesDePastaLegados = new Set(['components', 'features', 'hooks', 'services', 'styles']);
const extensoesDeFonte = new Set(['.ts', '.tsx', '.css']);

export function validarAssuntoDeCommit(assunto) {
  const assuntoNormalizado = assunto.trim();
  // O GitHub cria estes assuntos em inglês ao mesclar PRs; não são escritos pelo autor.
  if (/^Merge pull request #\d+ from [^/\s]+\/\S+$/u.test(assuntoNormalizado)) return true;
  const prefixo = assuntoNormalizado.match(/^([a-z]+):\s+\S/iu)?.[1]?.toLowerCase();
  return Boolean(prefixo && (tiposDeCommit.includes(prefixo) || prefixo === 'docs'));
}

export function encontrarIdentificadoresLegados(linha) {
  const candidatos = linha.match(/\b[A-Z][A-Za-z0-9]*\b/g) ?? [];
  const componentesPublicosDoKit = new Set(['Button', 'Card', 'Checkbox', 'ProgressBar', 'SelectField', 'TextField']);
  const importacaoDoKit = linha.includes("from '@/compartilhado/componentes/interface'") ||
    linha.includes('from "@/compartilhado/componentes/interface"') ||
    linha.includes("from './compartilhado/componentes/interface'") ||
    linha.includes('from "./compartilhado/componentes/interface"');
  return [...new Set(candidatos.filter(nome => identificadoresLegados.has(nome) &&
    !(nome === 'Component' && /React\.Component/.test(linha)) &&
    !(importacaoDoKit && componentesPublicosDoKit.has(nome)) &&
    !(componentesPublicosDoKit.has(nome) && new RegExp('<\\/?' + nome + '(?=[\\s/>]|$)').test(linha))))];
}

export function encontrarPastasLegadas(caminho) {
  return caminho.split('/').filter(parte => nomesDePastaLegados.has(parte.toLowerCase()));
}

export function analisarDiffDeFonte(caminhosNovos, diff) {
  const erros = [];
  for (const caminho of caminhosNovos) {
    const extensao = caminho.slice(caminho.lastIndexOf('.'));
    if (!extensoesDeFonte.has(extensao)) continue;
    const pastas = encontrarPastasLegadas(caminho);
    if (pastas.length) erros.push('Novo arquivo ' + caminho + ': use nomes de pastas em português (' + pastas.join(', ') + ').');
  }

  let caminhoAtual = '';
  for (const linha of diff.split(/\r?\n/)) {
    const arquivo = linha.match(/^\+\+\+ b\/(.+)$/);
    if (arquivo) { caminhoAtual = arquivo[1]; continue; }
    if (!linha.startsWith('+') || linha.startsWith('+++')) continue;
    const extensao = caminhoAtual.slice(caminhoAtual.lastIndexOf('.'));
    if (!extensoesDeFonte.has(extensao)) continue;
    for (const nome of encontrarIdentificadoresLegados(linha.slice(1))) {
      erros.push(caminhoAtual + ': identificador próprio legado em inglês: ' + nome + '.');
    }
  }
  return erros;
}

function obterGit(argumentos) {
  // O diff desta branch pode ultrapassar o limite padrão de 1 MiB do Node.
  // Mantemos uma margem para a verificação completa em propostas grandes.
  return execFileSync('git', argumentos, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
}

export function executarVerificacaoDeIdioma(base, cabeca) {
  if (!base || !cabeca) throw new Error('Defina BASE_REF e HEAD_REF com as branches da proposta.');
  obterGit([
    'fetch', 'origin',
    '+refs/heads/' + base + ':refs/remotes/origin/' + base,
    '+refs/heads/' + cabeca + ':refs/remotes/origin/' + cabeca,
  ]);
  const referenciaBase = 'origin/' + base;
  const referenciaCabeca = 'origin/' + cabeca;
  const assuntos = obterGit(['log', '--format=%s', referenciaBase + '..' + referenciaCabeca]).split(/\r?\n/).filter(Boolean);
  const erros = [];
  for (const assunto of assuntos) {
    if (!validarAssuntoDeCommit(assunto)) erros.push('Mensagem de commit fora do padrão em português: "' + assunto + '".');
  }
  const caminhos = obterGit(['diff', '--name-only', '--diff-filter=AR', referenciaBase + '...' + referenciaCabeca]).split(/\r?\n/).filter(Boolean);
  const diff = obterGit(['diff', '--no-ext-diff', '--unified=0', referenciaBase + '...' + referenciaCabeca, '--', '*.ts', '*.tsx', '*.css']);
  erros.push(...analisarDiffDeFonte(caminhos, diff));
  if (erros.length) {
    console.error('Verificação de idioma falhou (' + erros.length + '):\n- ' + erros.join('\n- '));
    process.exitCode = 1;
    return;
  }
  console.log('Verificação de idioma aprovada: ' + assuntos.length + ' mensagens de commit e arquivos de código adicionados/revisados.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  executarVerificacaoDeIdioma(process.env.BASE_REF, process.env.HEAD_REF);
}
