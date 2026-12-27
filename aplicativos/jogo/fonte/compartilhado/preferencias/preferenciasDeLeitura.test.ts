import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CHAVE_DO_TAMANHO_DO_TEXTO, lerTamanhoDoTexto, lerTempoDoAviso, obterDuracaoDoAviso, TAMANHOS_DO_TEXTO } from './preferenciasDeLeitura'

const com = (valor: string | null) => ({ getItem: () => valor })

describe('preferências de leitura', () => {
  it('lê a escolha salva e volta ao padrão com valor estranho ou armazenamento bloqueado', () => {
    expect(lerTamanhoDoTexto(com('muito-grande'))).toBe('muito-grande')
    expect(lerTamanhoDoTexto(com('gigante'))).toBe('normal')
    expect(lerTamanhoDoTexto(null)).toBe('normal')
    expect(lerTempoDoAviso({ getItem: () => { throw new Error('bloqueado') } })).toBe('curto')
  })

  it('só "até eu fechar" deixa o aviso sem tempo', () => {
    expect(obterDuracaoDoAviso('curto')).toBe(6_000)
    expect(obterDuracaoDoAviso('longo')).toBe(15_000)
    expect(obterDuracaoDoAviso('ate-fechar')).toBeNull()
  })

  it('o arquivo da abertura e o CSS conhecem todos os tamanhos', () => {
    const abertura = readFileSync(new URL('../../../publico/tema-inicial.js', import.meta.url), 'utf8')
    const css = readFileSync(new URL('../estilos/mundo-vivo.css', import.meta.url), 'utf8')
    expect(abertura).toContain(CHAVE_DO_TAMANHO_DO_TEXTO)
    for (const tamanho of TAMANHOS_DO_TEXTO.filter((item) => item !== 'normal')) {
      expect(abertura).toContain(`'${tamanho}'`)
      expect(css).toContain(`data-tamanho-do-texto='${tamanho}'`)
    }
  })
})
