/** @file O que foi achado na expedição e ainda se perde numa derrota. */
import IconeDoJogo from "@/components/jogo/IconeDoJogo";
import { Card } from "@/components/ui";
import estilos from "@/features/aventura/BancadaDaMasmorra/BancadaDaMasmorra.module.css";
import { obterIconeDoEquipamento, obterIconeDoItem } from "@/iconesDosRecursos";
import { rotulosDasRaridades } from "@/rotulosDoJogo";
import { obterTomDaRaridade } from "@/tons/tons";
import { nomearItem } from "@/vida/masmorra/achados";
import { obterDefinicaoDeEquipamento } from "@paralaxe/conteudo";
import type { ExpedicaoNaMasmorra } from "@paralaxe/dominio";

export default function BolsaDaExpedicao({ execucao }: { execucao: ExpedicaoNaMasmorra }) {
  return (
    <Card appearance="framed" className="expedicao-bolsa">
      <p className="secao-chamada">Bolsa da expedição</p>
      <h3 data-tom={execucao.bolsaDaExpedicao.length + execucao.equipamentosDaExpedicao.length > 0 ? 'perigo' : undefined}>Em risco</h3>
      {execucao.bolsaDaExpedicao.length === 0 &&
      execucao.equipamentosDaExpedicao.length === 0 ? (
        <p className="atenuado">Nada encontrado nesta expedição ainda.</p>
      ) : null}
      {execucao.bolsaDaExpedicao.map((pilha) => (
        <div className={estilos.linhaSaque} key={pilha.idDaDefinicao}>
          <IconeDoJogo icone={obterIconeDoItem(pilha.idDaDefinicao)} tamanho={24} />
          <span>{nomearItem(pilha.idDaDefinicao)}</span>
          <strong>×{pilha.quantidade}</strong>
        </div>
      ))}
      {execucao.equipamentosDaExpedicao.map((item, indice) => (
        <div className={estilos.linhaSaque} key={`${item.idDaDefinicao}-${indice}`}>
          <IconeDoJogo icone={obterIconeDoEquipamento(item.idDaDefinicao)} tamanho={24} />
          <span>{obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? item.idDaDefinicao}</span>
          <strong data-tom={obterTomDaRaridade(item.raridade)}>{rotulosDasRaridades[item.raridade]}</strong>
        </div>
      ))}
      <p className="risco-texto">
        <strong>Se perder a luta, você perde o que está aqui.</strong>
      </p>
    </Card>
  );
}
