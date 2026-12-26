/**
 * @file Torna obrigatórias as notas de atualização.
 * Sempre: confere o formato de NOTAS-DE-ATUALIZACAO.md e se a versão do topo é a dos manifestos.
 * Em propostas (GITHUB_BASE_REF, definido pelo GitHub, ou BASE_REF): exige versão nova quando o jogo mudou.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const ARQUIVO = 'NOTAS-DE-ATUALIZACAO.md';
const SECOES = ['Novidades', 'Correções'];

function compararVersoes(a, b) {
  const [x, y] = [a, b].map(versao => versao.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

/** Lê as versões do documento e aponta tudo o que a tela do jogo não saberia mostrar. */
export function analisarNotas(texto) {
  const erros = [];
  const versoes = [];
  let secao = null;
  let itensDaSecao = 0;
  let emModelo = false;
  const fecharSecao = () => {
    if (secao && !itensDaSecao) erros.push(`${versoes.at(-1)}: a seção "${secao}" está vazia.`);
    secao = null;
    itensDaSecao = 0;
  };
  const fecharVersao = () => {
    const semSecao = versoes.length > 0 && !secoesDaVersao.size;
    fecharSecao();
    if (semSecao) erros.push(`${versoes.at(-1)}: faltam Novidades ou Correções.`);
  };
  let secoesDaVersao = new Set();

  texto.split(/\r?\n/).forEach((linha, indice) => {
    if (linha.startsWith('```')) { emModelo = !emModelo; return; }
    if (emModelo || !linha.trim()) return;
    const onde = `linha ${indice + 1}`;
    if (/^##(?!#)/.test(linha)) {
      fecharVersao();
      secoesDaVersao = new Set();
      const titulo = linha.match(/^## (\d+\.\d+\.\d+) - (\d{2})\/(\d{2})\/(\d{4})$/);
      if (!titulo) erros.push(`${onde}: use "## 0.0.0 - dd/mm/aaaa".`);
      else {
        const data = new Date(Date.UTC(+titulo[4], +titulo[3] - 1, +titulo[2]));
        if (data.getUTCDate() !== +titulo[2] || data.getUTCMonth() !== +titulo[3] - 1) erros.push(`${onde}: data inexistente.`);
        if (versoes.length && compararVersoes(titulo[1], versoes.at(-1)) >= 0) erros.push(`${onde}: a versão ${titulo[1]} deve vir antes de ${versoes.at(-1)}.`);
      }
      versoes.push(titulo?.[1] ?? linha);
    } else if (linha.startsWith('###')) {
      fecharSecao();
      secao = linha.slice(3).trim();
      if (!versoes.length || !SECOES.includes(secao) || secoesDaVersao.has(secao)) erros.push(`${onde}: seção inválida ou repetida; use ${SECOES.join(' ou ')}.`);
      secoesDaVersao.add(secao);
    } else if (versoes.length) {
      if (!secao || !/^- \S/.test(linha)) erros.push(`${onde}: dentro de uma versão, escreva só itens começando com "- ".`);
      else if (/[*`<[]/.test(linha)) erros.push(`${onde}: a tela mostra texto simples; tire a formatação.`);
      else itensDaSecao += 1;
    }
  });
  fecharVersao();
  if (!versoes.length) erros.push('nenhuma versão registrada.');
  return { versoes, erros };
}

/** Testes não chegam ao jogador; o resto do aplicativo e dos pacotes, sim. */
export function mudaOJogo(caminho) {
  return /^(aplicativos\/jogo|pacotes)\//.test(caminho) && !/\.test\.[a-z]+$/.test(caminho);
}

export function exigirVersaoNova(caminhos, versoes, versoesDaBase) {
  if (!caminhos.some(mudaOJogo)) return [];
  const novas = versoes.filter(versao => !versoesDaBase.includes(versao));
  return novas.length && novas.includes(versoes[0]) ? []
    : [`o jogo mudou e a versão ${versoes[0]} já estava registrada; suba a versão e escreva as notas dela.`];
}

function obterGit(...argumentos) {
  return execFileSync('git', argumentos, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function executar() {
  const ler = caminho => readFileSync(resolve(raiz, caminho), 'utf8');
  const { versoes, erros } = analisarNotas(ler(ARQUIVO));
  for (const manifesto of ['package.json', 'aplicativos/jogo/package.json']) {
    const { version } = JSON.parse(ler(manifesto));
    if (version !== versoes[0]) erros.push(`${manifesto} está na versão ${version}, mas a primeira nota é ${versoes[0]}.`);
  }
  const base = process.env.GITHUB_BASE_REF || process.env.BASE_REF;
  if (base) {
    const referencia = `origin/${base}`;
    const caminhos = obterGit('diff', '--name-only', `${referencia}...HEAD`).split('\n').filter(Boolean);
    const existia = obterGit('ls-tree', '--name-only', referencia, '--', ARQUIVO).trim();
    const versoesDaBase = existia ? analisarNotas(obterGit('show', `${referencia}:${ARQUIVO}`)).versoes : [];
    erros.push(...exigirVersaoNova(caminhos, versoes, versoesDaBase));
  }
  if (erros.length) {
    console.error(`Notas de atualização com problemas (${erros.length}):\n- ${erros.join('\n- ')}\nVeja CLAUDE.md.`);
    process.exitCode = 1;
  } else console.log(`Notas de atualização verificadas: ${versoes.length} versões, a mais nova é ${versoes[0]}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) executar();
