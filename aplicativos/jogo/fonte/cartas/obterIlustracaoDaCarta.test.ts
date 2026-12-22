import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CARTAS_DA_PROFISSAO } from "@paralaxe/conteudo";
import { obterIlustracaoDaCarta } from "./obterIlustracaoDaCarta";

describe("ilustrações das cartas", () => {
  it("tem um GIF e uma imagem parada para cada carta, sem arquivo sobrando", () => {
    const arquivos = readdirSync(new URL("../../publico/arte/cartas/ilustracoes", import.meta.url));
    const esperados = CARTAS_DA_PROFISSAO.flatMap(carta =>
      [true, false].map(imovel => obterIlustracaoDaCarta(carta.id, imovel).split("/").at(-1)));
    expect(arquivos.sort()).toEqual(esperados.sort());
  });
});
