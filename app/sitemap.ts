import type { MetadataRoute } from 'next'
import { ADDRESS, pages } from '@/content/site'

export const dynamic = 'force-static'

/** Every page, for search engines. It is empty until the site has an address of its own. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ADDRESS ? Object.values(pages).map((page) => ({ url: `${ADDRESS}${page}` })) : []
}
