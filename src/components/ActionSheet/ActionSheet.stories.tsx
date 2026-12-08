import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import {
  ActionSheet,
  ActionSheetAction,
  ActionSheetContent,
  ActionSheetTrigger,
} from './ActionSheet'

const meta = { title: 'Overlays/ActionSheet' } satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
  return (
    <ActionSheet defaultOpen={open}>
      <ActionSheetTrigger asChild>
        <Button>{t('管理照片', 'Manage Photo')}</Button>
      </ActionSheetTrigger>
      <ActionSheetContent
        title={t(
          '这张照片将从所有设备上删除。',
          'This photo will be deleted from all your devices.',
        )}
        message={t('它会在“最近删除”中保留 30 天。', 'It stays in Recently Deleted for 30 days.')}
        cancelLabel={t('取消', 'Cancel')}
      >
        <ActionSheetAction>{t('共享', 'Share')}</ActionSheetAction>
        <ActionSheetAction>{t('复制', 'Duplicate')}</ActionSheetAction>
        <ActionSheetAction tone="destructive">{t('删除照片', 'Delete Photo')}</ActionSheetAction>
      </ActionSheetContent>
    </ActionSheet>
  )
}

export const Closed: Story = { render: () => <Demo /> }
export const Open: Story = { render: () => <Demo open /> }
export const OpenCJK: Story = { render: () => <Demo open cjk /> }
