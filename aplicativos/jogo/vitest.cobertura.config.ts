/** @file Mede, de uma vez, o que os testes de todos os pacotes exercitam. Rode com `pnpm cobertura`; o relatório fica em coverage/. */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  root: '../..',
  test: {
    projects: ['pacotes/*', 'aplicativos/jogo'],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      include: ['pacotes/*/fonte/**/*.ts', 'aplicativos/jogo/{fonte,servidor}/**/*.{ts,tsx}'],
      exclude: ['**/*.test.*', '**/*.d.ts', 'aplicativos/jogo/fonte/aplicativo/kit-de-interface/**'],
    },
  },
})
