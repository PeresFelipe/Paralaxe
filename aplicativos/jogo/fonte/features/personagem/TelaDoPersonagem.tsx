/** @file Abas do personagem: ficha com equipamento, atributos, técnicas, bolsa, prestígio e conquistas. */
import { IconeDoJogo } from "@/components/jogo";
import { Button, Card } from "@/components/ui";
import GradeDoInventario from "@/features/inventario/GradeDoInventario";
import type { AbaDoPersonagem } from "@/features/navegacao/tiposDeNavegacao";
import PainelDeAtributos from "@/features/personagem/PainelDeAtributos";
import PainelDePrestigio from "@/features/personagem/PainelDePrestigio";
import type { NomeDoIconeDoJogo } from "@/iconesDosRecursos";
import FichaDoHeroi from "@/personagem/FichaDoHeroi";
import RefazerAtributos from "@/personagem/RefazerAtributos";
import PainelDeConquistas from "@/conquistas/PainelDeConquistas";
import type { ConquistasDaVisita } from "@/conquistas/useConquistas";
import EstiloDeLuta from "@/personagem/EstiloDeLuta";
import PainelDeTecnicas, { type EspacosDeTecnicas } from "@/personagem/PainelDeTecnicas";
import { obterPecasMelhores } from "@/personagem/pecas";
import {
  NOS_DE_PRESTIGIO,
  obterDisponibilidadeDoNoDePrestigio,
  type DistribuicaoDeAtributos,
  type EstiloDeCombate,
  type IdDaProfissao,
  type PartidaLocal
} from "@paralaxe/dominio";
import estilos from "../../apresentacao/TelaDoPersonagem.module.css";

const ABAS: readonly { id: AbaDoPersonagem; rotulo: string; icone: NomeDoIconeDoJogo }[] = [
  { id: "visaoGeral", rotulo: "Herói", icone: "elmo-barbuta" },
  { id: "atributos", rotulo: "Atributos", icone: "coracao" },
  { id: "tecnicas", rotulo: "Técnicas", icone: "pedraRunica" },
  { id: "inventario", rotulo: "Bolsa", icone: "mochila" },
  { id: "prestigio", rotulo: "Prestígio", icone: "anel" },
  { id: "conquistas", rotulo: "Conquistas", icone: "coroa-moeda" },
];

/** Mostra em cada aba quantas decisões esperam o jogador, para ele não precisar procurar. */
function contarPendencias(partida: PartidaLocal): Partial<Record<AbaDoPersonagem, number>> {
  return {
    visaoGeral: obterPecasMelhores(partida).length,
    atributos: partida.personagem.pontosDeAtributoDisponiveis,
    prestigio: NOS_DE_PRESTIGIO.some((no) => obterDisponibilidadeDoNoDePrestigio(partida, no.id).situacao === "disponivel")
      ? partida.personagem.prestigio.pontos : 0,
  };
}

export default function TelaDoPersonagem({
  partida,
  aba,
  conquistas,
  aoAba,
  aoEquipar,
  aoAlternarTrava,
  profissaoDoTrabalho,
  aoAbrirProfissao,
  aoIniciarReceita,
  aoDistribuirAtributos,
  aoRefazerAtributos,
  aoConfigurarTecnicas,
  aoConfigurarEstilo,
  aoRealizarPrestigioDoPersonagem,
  aoDesbloquearNoDePrestigio,
  aoRefazerArvore,
}: {
  partida: PartidaLocal;
  aba: AbaDoPersonagem;
  conquistas: ConquistasDaVisita;
  aoAba: (aba: AbaDoPersonagem) => void;
  aoEquipar: (idDaInstancia: string) => Promise<void>;
  aoAlternarTrava: (id: string) => Promise<void>;
  profissaoDoTrabalho?: IdDaProfissao | undefined;
  aoAbrirProfissao: (profissao: IdDaProfissao) => void;
  aoIniciarReceita: (
    idDaDefinicaoDaReceita: string,
    idDaInstanciaDoEquipamentoAlvo?: string | null,
  ) => Promise<void>;
  aoDistribuirAtributos: (distribuicao: DistribuicaoDeAtributos) => Promise<void>;
  aoRefazerAtributos: () => Promise<void>;
  aoConfigurarTecnicas: (espacos: EspacosDeTecnicas) => Promise<void>;
  aoConfigurarEstilo: (estilo: EstiloDeCombate, limite: number) => Promise<void>;
  aoRealizarPrestigioDoPersonagem: () => Promise<void>;
  aoDesbloquearNoDePrestigio: (noId: string) => Promise<void>;
  aoRefazerArvore: () => Promise<void>;
}) {
  const pendencias = { ...contarPendencias(partida), conquistas: conquistas.semVer.length };
  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      <div className="telaDoJogo-tituloDaSecao"><h1 className="destaque-titulo">Personagem</h1></div>
      <div className={`subnavegacao ${estilos.abas}`} role="group" aria-label="Personagem">
        {ABAS.map(({ id, rotulo, icone }) => (
          <Button variant="tab" key={id} aria-pressed={aba === id} icon={<IconeDoJogo icone={icone} tamanho={24} />} onClick={() => aoAba(id)}>
            {rotulo}
            {pendencias[id] ? <span className={estilos.pendencia}>{pendencias[id]}<span className={estilos.somenteLeitor}>{id === "conquistas" ? pendencias[id] === 1 ? " nova" : " novas" : " para resolver"}</span></span> : null}
          </Button>
        ))}
      </div>

      {aba === "visaoGeral" ? (
        <FichaDoHeroi
          partida={partida}
          profissaoDoTrabalho={profissaoDoTrabalho}
          aoAbrirProfissao={aoAbrirProfissao}
          aoAbrirAtributos={() => aoAba("atributos")}
          aoEquipar={aoEquipar}
          aoIniciarReceita={aoIniciarReceita}
        />
      ) : null}
      {aba === "atributos" ? <><PainelDeAtributos partida={partida} aoDistribuirAtributos={aoDistribuirAtributos} /><RefazerAtributos partida={partida} aoRefazer={aoRefazerAtributos} /></> : null}
      {aba === "tecnicas" ? <><EstiloDeLuta partida={partida} aoConfigurar={aoConfigurarEstilo} /><PainelDeTecnicas partida={partida} aoConfigurar={aoConfigurarTecnicas} /></> : null}
      {aba === "inventario" ? <Card className={estilos.inventario}><GradeDoInventario partida={partida} aoEquipar={aoEquipar} aoAlternarTrava={aoAlternarTrava} /></Card> : null}
      {aba === "prestigio" ? (
        <PainelDePrestigio
          partida={partida}
          aoRealizarPrestigio={aoRealizarPrestigioDoPersonagem}
          aoDesbloquearNo={aoDesbloquearNoDePrestigio}
          aoRefazerArvore={aoRefazerArvore}
        />
      ) : null}
      {aba === "conquistas" ? <PainelDeConquistas partida={partida} semVer={conquistas.semVer} aoVer={conquistas.marcarComoVistas} /> : null}
    </section>
  );
}
