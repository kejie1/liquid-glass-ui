import { createFromSource } from 'fumadocs-core/search/server'
import { source } from '@/lib/source'
import { plain } from '@/lib/inline'

export const revalidate = false

// A static index per language, downloaded by the search dialog (no server on GitHub Pages).
// Descriptions are indexed as plain text (they are written in inline Markdown).
export const { staticGET: GET } = createFromSource(source, {
  async buildIndex(page) {
    const { structuredData } = await page.data.load()
    return {
      title: page.data.title,
      description: plain(page.data.description),
      url: page.url,
      id: `${page.locale}:${page.url}`,
      structuredData,
    }
  },
})
