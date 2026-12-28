import type { MetadataRoute } from 'next'
import { pages, SITE_URL } from './config/pages'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages).map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}/`
  }))
}
