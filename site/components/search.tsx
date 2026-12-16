'use client'
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search'
import { useStaticSearch } from 'fumadocs-core/search/client'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { BASE_PATH } from '@/lib/site'

export default function DocsSearchDialog(props: SharedProps) {
  const { locale } = useI18n()
  const search = useStaticSearch({ locale, from: `${BASE_PATH}/api/search` })
  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay className="site-search-overlay" />
      <SearchDialogContent className="site-search-dialog">
        <SearchDialogHeader className="site-search-header">
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList className="site-search-list" />
      </SearchDialogContent>
    </SearchDialog>
  )
}
