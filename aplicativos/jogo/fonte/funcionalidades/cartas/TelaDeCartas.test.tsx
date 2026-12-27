/** Protege o que o jogador lê nas cartas: efeito, nível e progresso sempre à vista, e o aviso de pacote novo. */
import { renderToStaticMarkup } from "react-dom/server";
import { CARTAS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from "@paralaxe/conteudo";
import { criarPartidaLocal, iniciarAtividadeOciosa, type EspacoDaCarta, type EstadoDeCartas } from "@paralaxe/dominio";
import { ATIVIDADES_OCIOSAS_INICIAIS } from "@paralaxe/conteudo";
import { describe, expect, it } from "vitest";
import TelaDeCartas from "./TelaDeCartas";
import { descreverEfeito } from "./descreverCarta";
import { obterAvisoDePacote, obterOficioEmCurso } from "./pacotes";

const base = criarPartidaLocal({ idDaPartida: "cartas", criadoEm: "2026-12-24T12:00:00.000Z", versaoDoConteudo: "teste", nomeDoPersonagem: "Aedan",
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! });
const com = (cartas: Partial<EstadoDeCartas>) => ({ ...base, cartas: { ...base.cartas, ...cartas } });
const vazia = async () => {};
const desenhar = (partida: typeof base, espaco: EspacoDaCarta | null = null) => renderToStaticMarkup(<TelaDeCartas partida={partida} espaco={espaco} aoFiltrar={() => {}}
  aoAbrirPacoteDeCartas={async () => { throw new Error("não usado"); }} aoTrocarPacotesPorMoedas={vazia} aoEquiparCarta={vazia} />);
const repetidas = (copias: number) => com({ pacotesDisponiveis: 2, idsDasCartasObtidas: CARTAS.map(({ id }) => id).sort(), copiasPorCarta: Object.fromEntries(CARTAS.map(({ id }) => [id, copias])) });

describe("tela de cartas", () => {
  it("abre nos pacotes quando há pacote e na coleção quando não há", () => {
    expect(desenhar(base)).toContain("Abrir pacote");
    expect(desenhar(com({ pacotesDisponiveis: 0 }))).toContain("Mostrar cartas de");
  });
  it("só oferece a troca por moedas com tudo no nível máximo", () => {
    expect(desenhar(repetidas(6))).toContain("Abrir pacote");
    const completa = desenhar(repetidas(7));
    expect(completa).toContain("Trocar 2 pacotes por 50 moedas");
    expect(completa).not.toContain("Abrir pacote");
  });
  it("mostra na carta o efeito do nível atual, o progresso e a que está em uso, só do grupo pedido", () => {
    const partida = { ...repetidas(2) };
    partida.cartas = { ...partida.cartas, cartasEquipadasPorProfissao: { combate: "carta.combate.golpe-firme" } };
    const html = desenhar(partida, "combate");
    expect(html).toContain("+6% de dano");
    expect(html).toContain("Nível 2 · faltam 2 cópias");
    expect(html).toContain("Em uso: Golpe Firme");
    expect(html).not.toContain("Veio Farto");
  });
  it("carta não descoberta mostra o que faz e de onde vem", () => {
    const html = desenhar(com({ pacotesDisponiveis: 0 }), "mineracao");
    expect(html).toContain("Sai nos pacotes");
    expect(html).toContain("+12% de itens");
  });
  it("descreve todas as cartas em todos os níveis", () => {
    for (const carta of CARTAS) for (const nivel of [1, 2, 3, 4]) expect(descreverEfeito(carta, nivel)).toMatch(/^[+−]?\d+%/);
  });
});

describe("pacotes fora da tela de cartas", () => {
  it("avisa os pacotes ganhos mesmo quando um foi aberto no mesmo instante", () => {
    const depois = com({ pacotesDisponiveis: 1, marcosDePacoteConcedidos: ["mineracao:10"] });
    expect(obterAvisoDePacote(base, depois)).toBe("Você ganhou um pacote de cartas.");
    expect(obterAvisoDePacote(base, com({ marcosDePacoteConcedidos: ["mineracao:10", "mineracao:20"] }))).toBe("Você ganhou 2 pacotes de cartas.");
    expect(obterAvisoDePacote(depois, depois)).toBeNull();
  });
  it("sabe qual ofício está em curso", () => {
    const corte = ATIVIDADES_OCIOSAS_INICIAIS.find(({ idDaProfissao }) => idDaProfissao === "lenhador")!;
    expect(obterOficioEmCurso(base)).toBe("mineracao");
    expect(obterOficioEmCurso(iniciarAtividadeOciosa(base, corte, base.criadoEm))).toBe("lenhador");
  });
});
