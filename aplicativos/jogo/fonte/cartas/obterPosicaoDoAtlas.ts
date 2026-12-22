type PosicaoDaIlustracao = {
  simbolo: string;
  animada: boolean;
};

const posicoes: Readonly<Record<string, PosicaoDaIlustracao>> = {
  "carta.mineracao.veio-persistente": { simbolo: "ilustracao-veio-persistente", animada: true },
  "carta.mineracao.golpe-preciso": { simbolo: "ilustracao-golpe-preciso", animada: false },
  "carta.mineracao.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-mineracao", animada: false },
  "carta.lenhador.fio-afiado": { simbolo: "ilustracao-fio-afiado", animada: false },
  "carta.lenhador.corte-cadenciado": { simbolo: "ilustracao-corte-cadenciado", animada: false },
  "carta.lenhador.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-lenhador", animada: false },
  "carta.pesca.leitura-das-correntes": { simbolo: "ilustracao-leitura-correntes", animada: false },
  "carta.pesca.mao-calma": { simbolo: "ilustracao-mao-calma", animada: false },
  "carta.pesca.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-pesca", animada: true },
  "carta.herbologia.olho-botanico": { simbolo: "ilustracao-olho-botanico", animada: false },
  "carta.herbologia.colheita-cuidadosa": { simbolo: "ilustracao-colheita-cuidadosa", animada: false },
  "carta.herbologia.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-herbologia", animada: false },
  "carta.metalurgia.calor-controlado": { simbolo: "ilustracao-calor-controlado", animada: false },
  "carta.metalurgia.fluxo-do-crisol": { simbolo: "ilustracao-fluxo-crisol", animada: false },
  "carta.metalurgia.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-metalurgia", animada: false },
  "carta.forja.martelo-preciso": { simbolo: "ilustracao-martelo-preciso", animada: false },
  "carta.forja.cadencia-da-bigorna": { simbolo: "ilustracao-cadencia-bigorna", animada: false },
  "carta.forja.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-forja", animada: false },
  "carta.culinaria.tempero-equilibrado": { simbolo: "ilustracao-tempero-equilibrado", animada: false },
  "carta.culinaria.preparo-agil": { simbolo: "ilustracao-preparo-agil", animada: false },
  "carta.culinaria.ritmo-e-maestria": { simbolo: "ilustracao-ritmo-culinaria", animada: true },
};

export function obterPosicaoDoAtlas(idDaCarta: string): PosicaoDaIlustracao | null {
  return posicoes[idDaCarta] ?? null;
}

export function obterEstiloDaIlustracao(idDaCarta: string) {
  return obterPosicaoDoAtlas(idDaCarta);
}
