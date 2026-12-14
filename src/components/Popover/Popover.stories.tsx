import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button'
import { Slider } from '../Slider'
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './Popover'

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  subcomponents: { PopoverAnchor, PopoverContent },
} satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

function Demo({ open, cjk = false }: { open?: boolean; cjk?: boolean }) {
  return (
    <Popover defaultOpen={open}>
      <PopoverTrigger asChild>
        <Button>{cjk ? '显示设置' : 'Display'}</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>{cjk ? '文字大小' : 'Text Size'}</PopoverTitle>
        <PopoverDescription>
          {cjk ? '拖动滑块调整阅读时的文字大小。' : 'Drag to choose a comfortable reading size.'}
        </PopoverDescription>
        <Slider
          aria-label={cjk ? '文字大小' : 'Text size'}
          defaultValue={[50]}
          style={{ width: '100%' }}
        />
        <div className="lg-popover-actions">
          <PopoverClose asChild>
            <Button variant="plain" size="sm">
              {cjk ? '完成' : 'Done'}
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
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
