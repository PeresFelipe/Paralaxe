/** @file Sair da conta mesmo sem internet: a saída fica anotada e é concluída no servidor quando a conexão volta. */
import { FalhaDaConta, type ServidorDaConta } from './servidorDaConta'

export const CHAVE_DA_SAIDA = 'paralaxe.saida-pendente'
type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function criarSaidaDaConta(servidor: Pick<ServidorDaConta, 'sair'>, armazenamento: () => Armazenamento) {
  let emAndamento: Promise<void> | null = null
  const anotada = () => { try { return armazenamento().getItem(CHAVE_DA_SAIDA) !== null } catch { return false } }
  const anotar = () => { try { armazenamento().setItem(CHAVE_DA_SAIDA, 'sim') } catch { /* Sem armazenamento, vale só a tentativa de agora. */ } }
  const esquecer = () => { try { armazenamento().removeItem(CHAVE_DA_SAIDA) } catch { /* Nada anotado. */ } }

  async function encerrar() {
    try { await servidor.sair() }
    // Sessão que já não existe também é uma saída concluída.
    catch (falha) { if (!(falha instanceof FalhaDaConta) || falha.motivo !== 'sem-sessao') return }
    esquecer()
  }
  /** Um pedido por vez: uma saída atrasada não pode apagar a sessão de um login novo. */
  const pedir = () => emAndamento ??= encerrar().finally(() => { emAndamento = null })

  return {
    sair: () => { anotar(); return pedir() },
    concluir: () => emAndamento ?? (anotada() ? pedir() : Promise.resolve()),
    esquecer,
  }
}
