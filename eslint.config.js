import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

const layer = (name) => `**/${name}/**`

const restrictImports = (patterns) => ({
  '@typescript-eslint/no-restricted-imports': ['error', { patterns }],
})

export default defineConfig(
  globalIgnores(['dist', '.e2e']),
  js.configs.recommended,
  tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  {
    files: ['src/**'],
    rules: {
      'no-console': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: 'Dados pessoais não são gravados no navegador.' },
        { name: 'sessionStorage', message: 'Dados pessoais não são gravados no navegador.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'HTML bruto é proibido neste projeto.',
        },
      ],
    },
  },
  {
    files: ['src/models/**'],
    rules: restrictImports([
      {
        group: ['react', 'react-dom', layer('controllers'), layer('views')],
        message: 'Models não dependem de React nem das outras camadas.',
      },
    ]),
  },
  {
    files: ['src/controllers/**'],
    rules: restrictImports([
      { group: [layer('views')], message: 'Controllers não importam views; quem compõe é o App.tsx.' },
    ]),
  },
  {
    files: ['src/views/**'],
    rules: restrictImports([
      { group: [layer('controllers')], message: 'Views recebem dados e callbacks por props.' },
      { group: [layer('models')], message: 'Views importam de models apenas tipos.', allowTypeImports: true },
    ]),
  },
)
