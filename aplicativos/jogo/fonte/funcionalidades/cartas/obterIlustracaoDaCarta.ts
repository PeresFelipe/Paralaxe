/** @file Caminho da ilustração em pixel art. Os arquivos levam o id da carta e saem de ferramentas/arte/montarIlustracoesDasCartas.py. */
export function obterIlustracaoDaCarta(idDaCarta: string, imovel: boolean) {
  return `/arte/cartas/ilustracoes/${idDaCarta.replace(/^carta\./, "")}.${imovel ? "png" : "gif"}`;
}
