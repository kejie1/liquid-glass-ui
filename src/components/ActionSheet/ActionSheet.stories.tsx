import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import {
  ActionSheet,
  ActionSheetAction,
  ActionSheetContent,
  ActionSheetTrigger,
} from './ActionSheet'

const meta = {
  title: 'Overlays/ActionSheet',
  parameters: {
    docs: {
      description: {
        component:
          '操作表：从底部弹出的一组操作（iOS 风格），基于 Radix Dialog。用 `ActionSheetTrigger`、`ActionSheetContent` 和 `ActionSheetAction` 组合。',
      },
    },
  },
  component: ActionSheet,
  subcomponents: { ActionSheetAction, ActionSheetContent },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({
  open,
  cjk = false,
  presentation = 'sheet',
}: {
  open?: boolean
  cjk?: boolean
  presentation?: 'sheet' | 'popover'
}) {
  const t = (zh: string, en: string) => (cjk ? zh : en)
  return (
    <ActionSheet defaultOpen={open} presentation={presentation}>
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
export const Open: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open />,
}
export const OpenCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <Demo open cjk />,
}

/** iPad form: anchored to the trigger with a tail, no Cancel (tap outside to dismiss). */
export const AnchoredPopover: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <div style={{ height: 360, width: 420 }}>
      <Demo open presentation="popover" />
    </div>
  ),
}
export const AnchoredPopoverCJK: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => (
    <div style={{ height: 360, width: 420 }}>
      <Demo open cjk presentation="popover" />
    </div>
  ),
}
