import { createFromSource } from 'fumadocs-core/search/server'
import { source } from '@/lib/source'

export const revalidate = false

// A static index per language, downloaded by the search dialog (no server on GitHub Pages).
export const { staticGET: GET } = createFromSource(source)
