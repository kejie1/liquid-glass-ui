/**
 * The component grid on the docs landing page. Every card links to the component's docs page;
 * the id follows Storybook's rule (`<category>-<name>--docs`, lower-cased, spaces to dashes),
 * so a new component only needs a line here.
 */
const GROUPS: {
  title: string
  blurb: string
  items: [name: string, blurb: string, category?: string][]
}[] = [
  {
    title: 'Controls',
    blurb: '控件',
    items: [
      ['Button', '五种样式、六种尺寸，加载态'],
      ['Badge', '小胶囊，五种语义色'],
      ['Checkbox', '圆形选择控件，带对勾动画'],
      ['CheckboxGroup', '一组复选框'],
      ['Input', '胶囊玻璃输入框'],
      ['NumberField', '数字输入，键盘和按钮增减'],
      ['RadioGroup', '单选组'],
      ['SearchField', '带清除按钮的搜索栏'],
      ['Select', '胶囊弹出按钮加玻璃菜单'],
      ['Slider', '单滑块和区间滑块'],
      ['Stepper', '加减步进器'],
      ['Switch', '51×31 开关，弹簧旋钮'],
      ['Tabs', '分段控件，选中项会滑动'],
      ['Textarea', '大圆角玻璃文本区'],
      ['Toggle', '开关按钮'],
      ['ToggleGroup', '单选或多选的按钮组'],
    ],
  },
  {
    title: 'Forms',
    blurb: '表单',
    items: [
      ['Field', '标签、说明和错误信息'],
      ['Fieldset', '给一组控件加标题'],
      ['Form', '校验和服务端错误'],
      ['Autocomplete', '输入时给出建议'],
      ['Combobox', '输入过滤并选一项'],
      ['MultiSelect', '带搜索的多选'],
      ['OTPField', '验证码输入'],
      ['DatePicker', '日历弹出层，单选、范围、带时间'],
      ['TimePicker', 'iOS 时间滚轮'],
    ],
  },
  {
    title: 'Content',
    blurb: '内容',
    items: [
      ['List', 'iOS 设置式分组列表'],
      ['Table', '排序、多选、吸顶表头'],
      ['Accordion', '可展开的分组'],
      ['Collapsible', '单个折叠区'],
      ['Avatar', '图片或姓名首字母'],
      ['Empty', '空状态与无搜索结果'],
      ['ScrollArea', '自定义滚动条'],
      ['Separator', '分隔线'],
    ],
  },
  {
    title: 'Navigation',
    blurb: '导航',
    items: [
      ['TabBar', '浮动标签栏'],
      ['Toolbar', '图标共享一块玻璃'],
      ['NavigationBar', '大标题导航栏'],
      ['NavigationMenu', '带下拉面板的导航'],
      ['Menubar', '菜单栏'],
      ['Breadcrumb', '面包屑路径'],
      ['Pagination', '页码'],
      ['PageControl', '页面圆点'],
    ],
  },
  {
    title: 'Overlays',
    blurb: '浮层',
    items: [
      ['Dialog', '警告框和较大的面板'],
      ['Sheet', '可拖动关闭的底部面板'],
      ['Drawer', '左右侧抽屉'],
      ['ActionSheet', '操作菜单'],
      ['Popover', '带尖角的弹出层'],
      ['Popover tail', '弹出层的尖角'],
      ['Tooltip', '帮助标签'],
      ['PreviewCard', '悬停预览卡片'],
      ['DropdownMenu', '下拉菜单'],
      ['ContextMenu', '右键菜单'],
      ['Toast', '通知，可滑动关闭'],
    ],
  },
  {
    title: 'Status',
    blurb: '状态',
    items: [
      ['Progress', '进度条，含不确定态'],
      ['Meter', '带好、一般、差颜色的度量'],
      ['ActivityIndicator', '菊花'],
      ['Skeleton', '带光泽扫过的加载占位'],
    ],
  },
  {
    title: 'Material & Layout',
    blurb: '材质与布局',
    items: [
      ['GlassSurface', '所有玻璃表面的原语', 'Material'],
      ['Card', '内容层的分组表面', 'Layout'],
    ],
  },
]

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-')

const CSS = `
.lg-gallery { display: grid; gap: 28px; margin: 24px 0 8px; }
.lg-gallery h3 { margin: 0 0 10px; font-size: 15px; font-weight: 650; }
.lg-gallery h3 small { margin-left: 8px; font-weight: 400; opacity: .6; }
.lg-gallery ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
.lg-gallery li { margin: 0; padding: 0; }
.lg-gallery a { display: block; height: 100%; box-sizing: border-box; padding: 11px 14px 12px;
  border-radius: 14px; border: 1px solid rgba(128, 128, 128, .28); text-decoration: none;
  color: inherit; transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
.lg-gallery a:hover, .lg-gallery a:focus-visible { transform: translateY(-1px); border-color: #0a84ff;
  box-shadow: 0 4px 16px rgba(10, 132, 255, .18); }
.lg-gallery a:focus-visible { outline: 2px solid #0a84ff; outline-offset: 2px; }
.lg-gallery strong { display: block; font-size: 14px; font-weight: 600; }
.lg-gallery span { display: block; margin-top: 3px; font-size: 12.5px; line-height: 1.4; opacity: .7; }
`

export function ComponentGallery() {
  return (
    <div className="lg-gallery">
      <style>{CSS}</style>
      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3>
            {group.title}
            <small>{group.blurb}</small>
          </h3>
          <ul>
            {group.items.map(([name, blurb, category]) => (
              <li key={name}>
                <a href={`?path=/docs/${slug(category ?? group.title)}-${slug(name)}--docs`}>
                  <strong>{name}</strong>
                  <span>{blurb}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
