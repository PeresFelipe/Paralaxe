import { describe, expect, it } from "vitest";
import { CARTAS_DA_PROFISSAO } from "@paralaxe/conteudo";
import { obterPosicaoDoAtlas } from "./obterPosicaoDoAtlas";

describe("ilustrações vetoriais das cartas", () => {
  it("tem um símbolo para cada carta do catálogo atual", () => {
    for (const carta of CARTAS_DA_PROFISSAO) {
      expect(obterPosicaoDoAtlas(carta.id)).not.toBeNull();
    }
  });

  it("mapeia 21 símbolos exclusivos", () => {
    const simbolos = CARTAS_DA_PROFISSAO.map(carta => obterPosicaoDoAtlas(carta.id)?.simbolo);
    expect(new Set(simbolos).size).toBe(CARTAS_DA_PROFISSAO.length);
  });

  it("inclui movimento em cartas das duas raridades existentes", () => {
    const animadas = CARTAS_DA_PROFISSAO.filter(carta => obterPosicaoDoAtlas(carta.id)?.animada);
    expect(new Set(animadas.map(carta => carta.raridade))).toEqual(new Set(["comum", "incomum"]));
  });
});
