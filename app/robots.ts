import type { MetadataRoute } from 'next'
import { ADDRESS } from '@/content/site'

export const dynamic = 'force-static'

/**
 * What search engines are told first. Nothing is closed to them here, even before the site has an address: a page
 * that asks not to be listed (app/layout.tsx) has to be read before it can be obeyed.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, ...(ADDRESS ? { sitemap: `${ADDRESS}/sitemap.xml` } : {}) }
}
