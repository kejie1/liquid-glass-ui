import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from '../Avatar'
import { Button } from '../Button'
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from './PreviewCard'

const meta = {
  title: 'Overlays/PreviewCard',
  component: PreviewCard,
  subcomponents: { PreviewCardContent },
  argTypes: {
    children: { description: '内容。' },
    open: { description: '受控的打开状态，配合 `onOpenChange` 使用。' },
    defaultOpen: { description: '非受控时的初始打开状态。' },
    onOpenChange: { description: '打开状态变化时调用，参数是新的状态。' },
    openDelay: { description: '悬停多久（毫秒）后打开，默认 700。' },
    closeDelay: { description: '离开多久（毫秒）后关闭，默认 300。' },
  },
} satisfies Meta
export default meta
type Story = StoryObj

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  return (
    <div style={{ height: 300, width: 520, fontSize: 17, color: 'var(--lg-label)' }}>
      {cjk ? '本周由 ' : 'Curated this week by '}
      <PreviewCard defaultOpen={open}>
        <PreviewCardTrigger href="#" className="lg-preview-link">
          {cjk ? '林晓' : 'Mia Chen'}
        </PreviewCardTrigger>
        <PreviewCardContent align="start">
          <div className="lg-preview-head">
            <Avatar name={cjk ? '林晓' : 'Mia Chen'} size="lg" />
            <div>
              <div className="lg-preview-title">{cjk ? '林晓' : 'Mia Chen'}</div>
              <div className="lg-preview-meta">@mia · {cjk ? '旧金山' : 'San Francisco'}</div>
            </div>
          </div>
          <p className="lg-preview-body">
            {cjk
              ? '风光摄影师，记录国家公园的日出与星空。'
              : 'Landscape photographer chasing sunrises in national parks.'}
          </p>
          <div className="lg-preview-actions">
            <Button variant="prominent" size="sm">
              {cjk ? '关注' : 'Follow'}
            </Button>
          </div>
        </PreviewCardContent>
      </PreviewCard>
    </div>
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
