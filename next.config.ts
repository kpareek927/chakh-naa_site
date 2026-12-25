import type { NextConfig } from 'next'

// The site is a folder of static files: no server, no database. See docs/design/build-proposal.pdf.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true }, // pictures are cut by tools/build-pictures.mjs, not by a server
  reactStrictMode: true,
  // the development badge starts at the bottom left, on top of the border's wordmark: start it out of the way
  devIndicators: { position: 'top-right' },
}

export default config
