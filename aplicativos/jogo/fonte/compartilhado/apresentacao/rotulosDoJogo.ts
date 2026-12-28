/**
 * @file Rótulos e agrupamentos usados na apresentação de profissões e itens.
 * Os IDs continuam sendo as chaves do domínio; estes textos não definem receitas nem recompensas.
 */
import type { ChaveDeAtributo, DefinicaoDeReceitaDeFabricacao, EspacoDeEquipamento, EstiloDeCombate, IdDaProfissao, RaridadeDoEquipamento } from "@paralaxe/dominio";
import { ATIVIDADES_DE_PRESTIGIO, CONSUMIVEIS_DE_ESPOLIOS, ESPOLIOS_DOS_CAMINHOS, NOMES_DOS_OFICIOS, RECEITAS_DE_PRESTIGIO, VERBOS_DOS_OFICIOS } from "@paralaxe/conteudo";

/** Nomes legíveis com acentuação para todos os ofícios. */
export const rotulosDasProfissoes = NOMES_DOS_OFICIOS;

/** Minerar → Minerando, Colher → Colhendo, Fundir → Fundindo. */
export const obterGerundio = (verbo: string) => verbo.replace(/r$/, "ndo");

/** Verbo de uma receita. Pedra não se funde, bebida não se cozinha e reforço melhora uma peça que já existe. */
export function obterVerboDaReceita({ id, idDaProfissao, saida }: DefinicaoDeReceitaDeFabricacao): string {
  if (saida.tipo === "equipamento-reforco") return "Aplicar";
  if (["receita.metalurgia.tratada-cloch", "receita.metalurgia.grianchloch-refinado"].includes(id)) return "Lapidar";
  return idDaProfissao === "culinaria" && saida.tipo === "item" && saida.idDaDefinicao.startsWith("item.consumivel.")
    ? "Preparar" : VERBOS_DOS_OFICIOS[idDaProfissao];
}

/** Ordem das profissões de obtenção de matéria-prima na navegação. */
export const coletaProfissoes: IdDaProfissao[] = [
  "mineracao",
  "lenhador",
  "pesca",
  "herbologia",
];
/** Ordem das profissões que transformam ingredientes por meio de receitas. */
export const producaoProfissoes: IdDaProfissao[] = [
  "metalurgia",
  "forja",
  "culinaria",
];

/** Tradução visual dos IDs de itens, incluindo recompensas de missões e masmorra. */
export const rotulosDosItens: Record<string, string> = {
  ...Object.fromEntries(ATIVIDADES_DE_PRESTIGIO.map(a => [a.idDaDefinicaoDoItemProduzido, a.nomeDoResultado])),
  ...Object.fromEntries(RECEITAS_DE_PRESTIGIO.filter(r => r.saida.tipo === 'item').map(r => [r.saida.tipo === 'item' ? r.saida.idDaDefinicao : '', r.nome])),
  ...Object.fromEntries(CONSUMIVEIS_DE_ESPOLIOS.map(({ id, nome }) => [id, nome])),
  "material.cloch": "Cloch",
  "material.stan": "Stán",
  "material.beith": "Beith",
  "material.breac": "Breac",
  "material.seamair": "Seamair",

  "material.luaidhe": "Luaidhe",
  "material.airgead": "Airgead",
  "material.coll": "Coll",
  "material.fuinseog": "Fuinseog",
  "material.trosc": "Trosc",
  "material.bradan": "Bradán",
  "material.aiteann": "Aiteann",
  "material.raithneach": "Raithneach",
  "material.lingote-luaidhe": "Lingote de Luaidhe",
  "material.placa-fundicao-pesada": "Placa de Fundição Pesada",
  "material.lingote-airgead": "Lingote de Airgead",
  "material.cruach": "Cruach",
  "material.or": "Ór",
  "material.grianchloch": "Grianchloch",
  "material.dair": "Dair",
  "material.iur": "Iúr",
  "material.tuinnin": "Tuinnín",
  "material.doingean": "Doingean",
  "material.saiste": "Sáiste",
  "material.maros": "Marós",
  "material.lingote-or": "Lingote de Ór",
  "material.metais-nobres": "Metais Nobres",
  "material.grianchloch-refinado": "Grianchloch Refinado",  "material.lingote-stan": "Lingote de Stán",
  "material.copar": "Copar",
  "material.iarann": "Iarann",
  "material.fearn": "Fearn",
  "material.saileach": "Saileach",
  "material.sairdin": "Sairdín",
  "material.ronnach": "Ronnach",
  "material.caisearbhan": "Caisearbhán",
  "material.fraoch": "Fraoch",
  "material.lingote-copar": "Lingote de Copar",
  "material.lingote-iarann": "Lingote de Iarann",
  "material.cre-umha": "Cré-Umha",
  "material.giuis": "Giúis",
  "material.scadan": "Scadán",
  "material.neantog": "Neantóg",
  "material.tratada-cloch": "Cloch Tratada",
  "item.comida.assado-scadan": "Scadán Assado",

  "item.comida.trosc-defumado": "Trosc Defumado",
  "item.consumivel.extrato-aiteann": "Extrato de Aiteann",
  "item.comida.bradan-raithneach": "Refeição de Bradán e Raithneach",
  "item.comida.tuinnin-saiste": "Refeição de Tuinnín e Sáiste",
  "item.comida.doingean-maros": "Banquete de Doingean e Marós",
  "item.consumivel.elixir-maros": "Elixir de Marós",  "item.comida.breac-assado": "Breac Assado",
  "item.comida.conserva-sairdin": "Sairdín em Conserva",
  "item.consumivel.infusao-caisearbhan": "Infusão de Caisearbhán",
  "item.comida.ensopado-ronnach-fraoch": "Ensopado de Ronnach e Fraoch",
  "item.consumivel.infusao-seamair": "Infusão de Seamair",
  "item.consumivel.neantog-preparacao": "Preparado de Neantóg",
  "item.consumivel.campo-preparacao": "Preparado de Campo",
  "item.consumivel.carmesim-frasco": "Frasco Carmesim",
  "item.chave.enferrujada": "Chave Enferrujada",
  "item.missao.semNome-pedra": "Pedra Sem Nome",
  "item.equipamento.viajante-anel": "Anel do Viajante",
  "item.guarnicao-suprimento-registroDeDados": "Registro de Suprimentos",
  "item.tratado-fragmento": "Fragmento do Tratado",

  ...Object.fromEntries(ESPOLIOS_DOS_CAMINHOS.map(({ id, nome }) => [id, nome])),
  "item.dun-liath.sucata": "Sucata de Dún Liath",
  "item.dun-liath.registro-suprimentos": "Registro de Suprimentos",
  "item.dun-liath.fragmento-tratado": "Fragmento do Tratado",

  "item.mosteiro.bronze": "Bronze de Sino",
  "item.clogaire-badalo": "Badalo do Sineiro",
  "item.mosteiro.pagina-tratado": "Página do Tratado",
  "item.dun-liath.viga": "Viga de Dún Liath",
  "item.dun-liath.registro-arquivo": "Registro do Arquivo Selado",  "item.dun-liath.lacre-comandante": "Lacre do Comandante",  "item.fairtheoir-fragmento": "Fragmento de Fairtheoir",
};

/** Espaços de equipamento como aparecem na tela; a chave é o identificador do domínio. */
export const rotulosDosAtributos: Record<ChaveDeAtributo, string> = {
  vitalidade: 'Vitalidade', mente: 'Mente', vigor: 'Vigor', forca: 'Força', destreza: 'Destreza', inteligencia: 'Inteligência', fe: 'Fé',
};

export const rotulosDasRaridades: Record<RaridadeDoEquipamento, string> = {
  comum: 'comum', incomum: 'incomum', raro: 'raro', epico: 'épico', lendario: 'lendário', reliquia: 'relíquia',
};

export const rotulosDosEspacos: Record<EspacoDeEquipamento, string> = {
  cabeca: "Cabeça",
  peitoral: "Peitoral",
  luvas: "Luvas",
  pernas: "Pernas",
  botas: "Botas",
  maoPrincipal: "Mão principal",
  maoSecundaria: "Mão secundária",
  amuleto: "Amuleto",
  anel1: "Anel 1",
  anel2: "Anel 2",
  ferramentaMineracao: "Ferramenta de Mineração",
  ferramentaLenhador: "Ferramenta de Lenhador",
  ferramentaPesca: "Ferramenta de Pesca",
  ferramentaHerbologia: "Ferramenta de Herbologia",
};

export const rotulosDosEstilos: Record<EstiloDeCombate, string> = {
  agressivo: "Ataca primeiro",
  defensivo: "Defende primeiro",
  misto: "Defende primeiro",
};

/** Recursos gastos pelas Técnicas. */
export const rotulosDosRecursos: Record<string, string> = { vida: "Vida", mana: "Mana", folego: "Fôlego" };
