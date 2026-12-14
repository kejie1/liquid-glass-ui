import { defineI18n } from 'fumadocs-core/i18n'

// Static export: no proxy runs, so every URL keeps its locale (/en/docs, /zh/docs).
export const i18n = defineI18n({
  defaultLanguage: 'en',
  languages: ['en', 'zh'],
  parser: 'dot',
})

export type Lang = (typeof i18n.languages)[number]
export const isLang = (v: string): v is Lang => (i18n.languages as string[]).includes(v)
