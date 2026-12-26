import type { NextConfig } from 'next'

// A review build (npm run review) is written to review/, never to out/, and reaches the files Next.js makes by
// paths that start at the page, so the folder works wherever it is put. See tools/review.mjs.
const review = process.env.NEXT_PUBLIC_REVIEW === '1'

// The site is a folder of static files: no server, no database. See docs/design/build-proposal.pdf.
const config: NextConfig = {
  output: 'export',
  // The real site keeps every page in a folder of its own (founders/index.html), which every static host serves
  // at /founders/. A review build keeps its pages side by side instead (founders.html beside index.html), so
  // that "./" means the same folder on every page.
  ...(review ? { distDir: 'review', assetPrefix: '.' } : { trailingSlash: true }),
  images: { unoptimized: true }, // pictures are cut by tools/build-pictures.mjs, not by a server
  reactStrictMode: true,
  // the development badge starts at the bottom left, on top of the border's wordmark: start it out of the way
  devIndicators: { position: 'top-right' },
}

export default config
