import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: ['.next/**', 'out/**', 'review/**', 'public/**', 'next-env.d.ts', 'test-results/**', 'playwright-report/**'] },
  {
    // pictures are cut to size by tools/build-pictures.mjs and served through <picture>, not next/image
    rules: { '@next/next/no-img-element': 'off' },
  },
]

export default config
