/**
 * @file Mapeamento entre identificadores do jogo e os ícones dos pacotes de arte.
 * Os nomes descrevem arquivos visuais; trocar uma associação não muda atributos ou recompensas.
 */
import { ATIVIDADES_OCIOSAS_INICIAIS, CONSUMIVEIS_DE_COMBATE, EQUIPAMENTOS_DE_ESPOLIOS, EQUIPAMENTOS_DE_PRESTIGIO, EQUIPAMENTOS_DO_MOSTEIRO, EQUIPAMENTOS_DOS_CAMINHOS, ESPOLIOS_DOS_CAMINHOS, RECEITAS_INICIAIS_DE_FABRICACAO } from "@paralaxe/conteudo";
import type { IdDaProfissao } from "@paralaxe/dominio";

/** Nomes aceitos para os PNGs publicados em publico/arte/icones/shikashi. */
export type NomeDoIconeShikashi =
  | "picareta"
  | "machado"
  | "pesca-vara"
  | "erva"
  | "ouro-lingote"
  | "ferreiro"
  | "caldeirao-fogo"
  | "coracao"
  | "pulmoes"
  | "orbe-azul"
  | "coroa-moeda"
  | "pedra"
  | "madeira"
  | "peixe"
  | "cozido-peixe"
  | "pocao-verde"
  | "pocao-vermelho"
  | "frasco-vermelho"
  | "chave"
  | "pedraRunica"
  | "livro-abrir"
  | "espada-longa"
  | "escudo-madeira"
  | "armadura-ferro"
  | "cajado-mago"
  | "capa"
  | "arco"
  | "armadura-couro"
  | "clava"
  | "adaga"
  | "tunica-verde"
  | "armadura-sobreposta"
  | "manopla-couro"
  | "botas-couro"
  | "anel"
  | "elmo-barbuta"
  | "manopla-metal"
  | "botas-aco"
  | "espada-gladio"
  | "escudo-quadriculado"
  | "cajado-verde"
  | "almofariz"
  | "broquel"
  | "cristal-bruto"
  | "minerio"
  | "truta"
  | "viga-madeira";

export const iconeDeAtalhoPorId = {
  inventario: "mochila",
  banco: "bau",
  grupo: "equipe",
} as const;

/** Ícones das ações visuais, sem substituir o rótulo dos botões. */
export const iconeDeAcaoPorId = {
  opcoes: "opcoes",
  aparencia: "aparencia",
  largura: "largura",
  depositar: "depositar",
  retirar: "retirar",
} as const;

type NomeDoIconeCrusenho = (typeof iconeDeAtalhoPorId)[keyof typeof iconeDeAtalhoPorId]
  | (typeof iconeDeAcaoPorId)[keyof typeof iconeDeAcaoPorId];
export type NomeDoIconeDoJogo = NomeDoIconeShikashi | NomeDoIconeCrusenho | NomeDoIconeParalaxe | NomeDoIconeDeItem | "lanca";

/** Desenho exclusivo de um item: a pasta diz a origem da arte e o arquivo leva o ID da definição. */
export type NomeDoIconeDeItem = `${"itens" | "crawl" | "psy88620"}/${string}`;

/** Desenhos do projeto no mesmo traço de 32 pixels; a cidade tem um emblema por estágio. */
type NomeDoIconeParalaxe = "torre" | "caneca" | "barraca" | "sacrario" | "reconstrucao" | "quadro" | "animo" | "vida-real" | `vida-${"caminhada" | "treino" | "corrida" | "cozinha" | "estudo" | "casa" | "sono"}` | `emblema-${0 | 1 | 2 | 3 | 4}` | `clima-${"sol" | "chuva" | "neblina" | "vento"}`;

const iconesParalaxe: ReadonlySet<NomeDoIconeDoJogo> = new Set<NomeDoIconeParalaxe>([
  "torre", "caneca", "barraca", "sacrario", "reconstrucao", "quadro", "animo", "vida-real", "vida-caminhada", "vida-treino", "vida-corrida", "vida-cozinha", "vida-estudo", "vida-casa", "vida-sono", "emblema-0", "emblema-1", "emblema-2", "emblema-3", "emblema-4", "clima-sol", "clima-chuva", "clima-neblina", "clima-vento",
]);
const iconesCrusenho: ReadonlySet<NomeDoIconeDoJogo> = new Set([...Object.values(iconeDeAtalhoPorId), ...Object.values(iconeDeAcaoPorId)]);

/** Associação completa das profissões; o tipo exige uma entrada para cada profissão. */
export const iconeDeProfissaoPorId: Record<IdDaProfissao, NomeDoIconeShikashi> = {
  mineracao: "picareta",
  lenhador: "machado",
  pesca: "pesca-vara",
  herbologia: "erva",
  metalurgia: "ouro-lingote",
  forja: "ferreiro",
  culinaria: "caldeirao-fogo",
};

/** Símbolos dos recursos exibidos no resumo do personagem. */
export const iconeDoPainelPorId = {
  vidaMaxima: "coracao",
  manaMaxima: "orbe-azul",
  folegoMaximo: "pulmoes",
  ouro: "coroa-moeda",
} as const satisfies Record<string, NomeDoIconeShikashi>;

/** Itens desenhados pelo projeto que não saem de atividades, receitas ou da lista de consumíveis. */
const outrosItensDesenhados = [
  "item.fairtheoir-fragmento", "item.dun-liath.sucata", "item.dun-liath.viga", "item.dun-liath.lacre-comandante", "item.dun-liath.fragmento-tratado",
  "item.mosteiro.bronze", "item.clogaire-badalo", "item.mosteiro.pagina-tratado",
];

function desenhar(pasta: "itens" | "crawl" | "psy88620", ids: readonly string[]): Record<string, NomeDoIconeDeItem> {
  return Object.fromEntries(ids.map(id => [id, `${pasta}/${id}` as const]));
}

/**
 * Associação de definições de itens empilháveis e de missão: cada item tem o seu desenho.
 * Materiais, comidas e preparos vêm dos catálogos; um item novo sem arquivo é acusado pelos testes.
 */
export const iconeDeItemPorId: Record<string, NomeDoIconeDoJogo> = {
  ...desenhar("itens", [
    ...ATIVIDADES_OCIOSAS_INICIAIS.map(atividade => atividade.idDaDefinicaoDoItemProduzido),
    ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(receita => receita.saida.tipo === "item" ? [receita.saida.idDaDefinicao] : []),
    ...CONSUMIVEIS_DE_COMBATE.map(consumivel => consumivel.id),
    ...outrosItensDesenhados,
  ]),
  ...desenhar("psy88620", ESPOLIOS_DOS_CAMINHOS.map(item => item.id)),
  ...desenhar("crawl", ["item.dun-liath.registro-arquivo", "item.guarnicao-suprimento-registroDeDados"]),
  "item.consumivel.carmesim-frasco": "frasco-vermelho",
  "item.chave.enferrujada": "chave",
  "item.missao.semNome-pedra": "pedraRunica",
  // O mesmo objeto tem dois IDs, um da masmorra e outro da incursão automática.
  "item.tratado-fragmento": "itens/item.dun-liath.fragmento-tratado",
  "item.dun-liath.registro-suprimentos": "crawl/item.guarnicao-suprimento-registroDeDados",
};

/** Peças do mosteiro desenhadas pelo projeto; as outras vêm do pacote Crawl. */
const DESENHADOS_DO_MOSTEIRO: readonly string[] = ["armadura.copista-calcas", "mosteiro.anel-da-mare", "reliquia.sino-mudo"];

/** Associação de modelos de equipamento, compartilhada por todas as suas instâncias. */
export const iconeDeEquipamentoPorId: Record<string, NomeDoIconeDoJogo> = {
  ...desenhar("crawl", [
    ...EQUIPAMENTOS_DE_PRESTIGIO.map(equipamento => equipamento.id),
    ...EQUIPAMENTOS_DOS_CAMINHOS.filter(equipamento => "combateDaArma" in equipamento).map(equipamento => equipamento.id),
    "arma.vigia-lanca", "arma.bastiao-maca", "arma.grianchloch-maca", "arma.grianchloch-espada", "arma.viga-do-vigia", "escudo.da-passagem", "reliquia.selo-de-dun-liath", "armadura.fundicao-pesada-peitoral", "armadura.acolito-vestes", "armadura.stan-bracadeiras-rebitadas",
    ...EQUIPAMENTOS_DO_MOSTEIRO.map(equipamento => equipamento.id).filter(id => !DESENHADOS_DO_MOSTEIRO.includes(id)),
  ]),
  ...desenhar("psy88620", [
    ...EQUIPAMENTOS_DOS_CAMINHOS.filter(equipamento => !("combateDaArma" in equipamento)).map(equipamento => equipamento.id),
    "ferramenta.mineracao.picareta", "ferramenta.lenhador.machado-corte", "ferramenta.pesca.equipamento-pesca", "armadura.iarann-couraca",
    "armadura.guarnicao-luvas", "armadura.guarnicao-botas", "item.equipamento.airgead-anel", "escudo.vigia-escudo",
  ]),
  ...desenhar("itens", [
    ...EQUIPAMENTOS_DE_ESPOLIOS.map(equipamento => equipamento.id),
    "arma.beith-arco", "arma.saileach-arco", "arma.fuinseog-arco", "arma.iur-arco-grianchloch", "arma.patrulha-arco", "arma.grianchloch-cajado",
    "catalisador.simples", "armadura.dair-peitoral-hibrido", "armadura.giuis-bracadeiras", "armadura.guarnicao-perneiras",
    ...DESENHADOS_DO_MOSTEIRO,
  ]),
  "arma.viagem-lanca": "lanca",
  "ferramenta.herbologia.kit-herbologia": "almofariz",
  "arma.milicia-espada": "espada-longa",
  "arma.guarnicao-espada": "espada-gladio",
  "arma.caca-adaga": "adaga",
  "arma.simples-maca": "clava",
  "arma.simples-cajado": "cajado-mago",
  "arma.campanha-cajado": "cajado-verde",
  "arma.curto-arco": "arco",
  "escudo.milicia-escudo": "escudo-madeira",
  "escudo.fearn-broquel": "broquel",
  "escudo.ultimo-vigia": "escudo-quadriculado",
  "armadura.milicia-peitoral": "armadura-ferro",
  "armadura.viagem-protecao": "armadura-sobreposta",
  "armadura.caca-gibao": "armadura-couro",
  "armadura.leve-traje": "tunica-verde",
  "armadura.simples-vestes": "capa",
  "armadura.simples-luvas": "manopla-couro",
  "armadura.simples-botas": "botas-couro",
  "armadura.guarnicao-elmo": "elmo-barbuta",
  "item.equipamento.viajante-anel": "anel",
};

export function ehIconeDeItem(icone: NomeDoIconeDoJogo): icone is NomeDoIconeDeItem {
  return icone.includes("/");
}

/** Resolve o arquivo público do pacote ao qual pertence o ícone. */
export function obterCaminhoDoIconeDoJogo(icone: NomeDoIconeDoJogo) {
  if (ehIconeDeItem(icone)) return `/arte/icones/${icone}.png`;
  if (icone === "lanca") return "/arte/icones/kenney/lanca.png";
  if (iconesParalaxe.has(icone)) return `/arte/icones/paralaxe/${icone}.png`;
  if (iconesCrusenho.has(icone)) return `/arte/icones/crusenho/${icone}.png`;
  return `/arte/icones/shikashi/${icone}.png?v=1`;
}

/** Consulta o símbolo de um item; IDs sem associação resultam em undefined. */
export function obterIconeDoItem(idDaDefinicao: string): NomeDoIconeDoJogo | undefined {
  return Object.hasOwn(iconeDeItemPorId, idDaDefinicao) ? iconeDeItemPorId[idDaDefinicao] : undefined;
}

/** Consulta pelo ID da definição, e não pelo ID individual da peça do jogador. */
export function obterIconeDoEquipamento(idDaDefinicao: string): NomeDoIconeDoJogo | undefined {
  return Object.hasOwn(iconeDeEquipamentoPorId, idDaDefinicao) ? iconeDeEquipamentoPorId[idDaDefinicao] : undefined;
}

/** Resolve produtos de mercado, fabricação e outras listas com os mesmos IDs do inventário. */
export function obterIconeDoProduto(produto: { tipo: "item" | "equipamento"; idDaDefinicao: string }) {
  return produto.tipo === "equipamento"
    ? obterIconeDoEquipamento(produto.idDaDefinicao)
    : obterIconeDoItem(produto.idDaDefinicao);
}
