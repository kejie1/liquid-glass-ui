// Accessibility notes shown on every component docs page ("无障碍"), keyed by component folder.
// They state what the component does for you and what is left to the caller; the page-wide
// behaviour (Reduce Transparency, Increase Contrast, Reduce Motion, forced colors) is in the
// "无障碍" guide and is not repeated here. Inline `code` is rendered.
export const A11Y_NOTES: Record<string, string[]> = {
  Accordion: [
    '基于 Radix Accordion：标题是 `button`，带 `aria-expanded` 和 `aria-controls`；`↑` `↓` `Home` `End` 在标题之间移动，`Enter` / `Space` 展开或收起。',
    '触发器外面包着一个 `h3`（Radix 的默认），会进入页面的标题大纲：把手风琴放在合适的章节里，让层级保持连贯。',
  ],
  ActionSheet: [
    '基于 Radix Dialog：打开后焦点被困在面板内，`Esc` 或点击遮罩关闭，关闭后焦点回到触发按钮；面板是 `role="dialog"` 并带 `aria-modal`。',
    '用 `ActionSheetTitle`（可以视觉上隐藏）给面板命名，否则读屏软件只会读到“对话框”。取消按钮放在 `ActionSheetCancel` 里，它始终可以用键盘到达。',
  ],
  ActivityIndicator: [
    '渲染成 `role="status"`，默认的 `aria-label` 是 “Loading”；换成你的语言：`<ActivityIndicator label="加载中" />`。',
    '开启“减少动态效果”时不再旋转，改为原地脉动：完全静止的菊花会让人以为程序卡住了。',
  ],
  Autocomplete: [
    '和 `Combobox` 一样是 ARIA combobox：输入框 `role="combobox"`，带 `aria-expanded`、`aria-controls`、`aria-autocomplete`，当前项通过 `aria-activedescendant` 报读；`↑` `↓` 选择，`Enter` 确认，`Esc` 关闭。',
    '输入框必须有标签：放进 `Field` / `FieldLabel`，或者传 `aria-label`。',
  ],
  Avatar: [
    '传 `name` 时头像带 `role="img"` 和 `aria-label`（图片头像用 `alt`，默认取 `name`）；既没有 `name` 也没有图片时是纯装饰，`aria-hidden`。',
    '头像旁边已经写了姓名时不要再传 `name`，否则读屏软件会读两遍。首字母和默认的人像图标本身对辅助技术隐藏。',
  ],
  Badge: [
    'Badge 只是一段文字，不带角色。颜色不能单独承载含义：把状态写成文字（“已完成”、“失败”），别只靠绿色或红色。',
    '实时变化的计数（例如未读数）需要读出来时，放进 `aria-live="polite"` 的容器里。',
  ],
  Breadcrumb: [
    '渲染成 `nav[aria-label="Breadcrumb"]`，里面是有序列表；最后一项带 `aria-current="page"`，分隔符对读屏软件隐藏。',
    '`aria-label` 默认是英文，页面是中文时覆盖成 “面包屑”。',
  ],
  Button: [
    '原生 `<button>`：`Enter` / `Space` 触发，焦点环用 `:focus-visible`，只在键盘操作时出现。',
    '`loading` 时设置 `aria-busy` 并禁用点击，按钮宽度不变，读屏软件仍读到原来的文字。',
    '图标按钮（`size="icon*"`）没有可见文字，必须传 `aria-label`。',
  ],
  Card: [
    'Card 是普通的分组容器，不带角色。要整张卡片可点击，把 `<a>` 或 `<button>` 放在标题里，再用 CSS 把点击区域撑满，别给 `div` 加 `onClick`。',
    '`CardTitle` 渲染成 `div`；它是页面里的标题时，用 `asChild` 换成合适层级的 `h2`、`h3`。',
  ],
  Checkbox: [
    '基于 Radix Checkbox：`role="checkbox"`，`aria-checked` 支持 `true`、`false` 和 `"mixed"`（半选），`Space` 切换。',
    '传 `label` 时文字和复选框用同一个 `<label>` 关联，点击文字也能切换；没有可见文字时必须传 `aria-label`。',
  ],
  CheckboxGroup: [
    '外层是 `role="group"`，用 `aria-label` 或 `aria-labelledby` 给整组命名；每一项仍是独立的复选框。',
    '`CheckboxGroupParent` 的“全选”复选框在部分选中时是 `aria-checked="mixed"`。',
  ],
  Collapsible: [
    '基于 Radix Collapsible：触发器带 `aria-expanded` 和 `aria-controls`，`Enter` / `Space` 切换；收起的内容从可访问性树里移除。',
  ],
  Combobox: [
    'ARIA combobox（带列表框）：输入框 `role="combobox"`，`aria-expanded`、`aria-controls`、`aria-autocomplete="list"`，当前项用 `aria-activedescendant`，焦点始终留在输入框。',
    '`↓` 打开并移动，`Enter` 选中，`Esc` 关闭列表，`Tab` 离开。展开按钮的无障碍名称用 `openLabel` 设置。',
    '输入框要有标签：`Field` 里的 `FieldLabel` 或 `aria-label`；校验失败时用 `invalid` 并配 `FieldError`。',
  ],
  ContextMenu: [
    '基于 Radix Context Menu：右键、长按或键盘上的菜单键 / `Shift+F10` 打开；`↑` `↓` 移动，`→` 打开子菜单，`←` / `Esc` 返回，支持输入首字母跳转。',
    '右键菜单**不能**是唯一入口：触摸和键盘用户可能找不到它，请同时提供按钮或其它可见的入口。',
  ],
  DatePicker: [
    '触发器是带 `aria-haspopup="dialog"` 的按钮，面板是弹层里的日历网格（`role="grid"`，每个日期是带完整日期名称的按钮），今天用 `aria-current="date"` 标记，选中的日期是 `aria-selected`。',
    '键盘：方向键按日移动，`PageUp` / `PageDown` 按月，`Shift` 加它们按年，`Home` / `End` 到一周的开头和结尾，`Enter` 选中，`Esc` 关闭并回到触发器。',
    '要给触发器一个名称：放进 `Field`，或传 `aria-label`。按钮、月份切换和星期名称的文字用 `labels` 和 `locale` 改成你的语言。',
  ],
  Dialog: [
    '基于 Radix Dialog：`role="dialog"`、`aria-modal`，焦点被困在里面，`Esc` 关闭，关闭后焦点回到触发器；背后的内容对读屏软件不可见。',
    '必须有 `DialogTitle`；说明文字放 `DialogDescription`，它会自动成为 `aria-describedby`。不想显示标题时给它加一个视觉隐藏的样式，不要删掉。',
    '打开时焦点落在对话框本身而不是第一个按钮，避免鼠标打开后“取消”按钮出现焦点环；键盘用户按 `Tab` 进入按钮。',
  ],
  Drawer: [
    '从屏幕边缘滑出的模态面板（基于 Radix Dialog）：`role="dialog"`，打开时焦点留在面板内，`Esc` 或点击遮罩关闭，关闭后焦点回到触发器。',
    'Drawer 是 `Sheet` 的侧边形式，行为和 `Sheet` 一致。用 `DrawerTitle` 命名，并保证有不依赖手势的关闭方式（关闭按钮或 `Esc`）。',
  ],
  DropdownMenu: [
    '基于 Radix Dropdown Menu：触发器带 `aria-haspopup="menu"` 和 `aria-expanded`；`Enter` / `Space` / `↓` 打开，`↑` `↓` 移动，`→` 子菜单，`Esc` 关闭并回到触发器，支持首字母跳转。',
    '复选项和单选项分别是 `menuitemcheckbox` 和 `menuitemradio`，带 `aria-checked`。纯图标的触发器要有 `aria-label`。',
  ],
  Empty: [
    '标题默认是 `h2`，按页面层级用 `headingAs` 调整；图标是装饰，对读屏软件隐藏。',
    '`actions` 里放真正的按钮或链接，别用纯文字。',
  ],
  Field: [
    '`FieldLabel` 通过 `htmlFor` 和控件关联，`FieldDescription` 和 `FieldError` 自动写进控件的 `aria-describedby`。',
    '`invalid` 时控件带 `aria-invalid="true"`，`FieldError` 是 `role="alert"`，出现时会被读出来；`required` 在标签上显示星号并设置 `required`。',
  ],
  Fieldset: [
    '渲染成原生 `<fieldset>` 和 `<legend>`：读屏软件会在每个控件前读出组名，把有关联的单选、复选放在一起时用它。',
  ],
  Form: [
    '原生 `<form>`，支持 Enter 提交和浏览器自带的校验。用 `aria-label` 给表单命名，页面里有多个表单时尤其需要。',
    '`errors` 属性把服务端返回的错误按字段名分发给对应的 `Field`，错误会显示在字段旁并设置 `aria-invalid`、`aria-describedby`。',
    '提交失败后把焦点移到第一个无效的控件，读屏用户才能知道出了问题。',
  ],
  GlassSurface: [
    'GlassSurface 只负责外观，本身没有角色。作为按钮用（`as="button"`）时才是可聚焦、可点击的控件，仍然需要可见文字或 `aria-label`。',
    '折射和高光不影响读屏软件。开启“降低透明度”或“增强对比度”时，玻璃会退回不透明的实色表面，文字对比度有保证（见无障碍指南）。',
  ],
  Input: [
    '原生 `<input>`，所有原生属性都可用（`type`、`autoComplete`、`inputMode` 等）。',
    '必须有标签：`Field` 里的 `FieldLabel`，或 `aria-label`；`placeholder` 不能代替标签。`invalid` 会设置 `aria-invalid`，红色描边之外还应该有文字说明。',
  ],
  List: [
    '`List` 是 `role="list"`，每一行是 `role="listitem"`；给了 `onClick` 的行渲染成 `<button>`，给了 `href` 的渲染成 `<a>`，原生可聚焦。',
    '禁用的行用 `aria-disabled`，读屏软件仍能读到它。右侧的附件（箭头、对勾）是装饰；选中状态请用 `aria-current` 或 `aria-checked` 另外表达。',
  ],
  Menubar: [
    '基于 Radix Menubar：`role="menubar"`，`←` `→` 在顶层菜单之间移动，`↓` / `Enter` 打开，`Esc` 关闭；菜单里的行为和 `DropdownMenu` 一致。',
  ],
  Meter: [
    '`role="meter"`，带 `aria-valuenow`、`aria-valuemin`、`aria-valuemax`；`valueText` 变成 `aria-valuetext`，用来读“38 GB / 64 GB”这样的话。',
    '颜色（绿、黄、红）不是唯一的信息来源：把数值或文字也显示出来。',
  ],
  MultiSelect: [
    '带列表框的 ARIA combobox：`aria-expanded`、`aria-activedescendant`，每一项是 `role="option"` 并带 `aria-selected`；焦点留在组合框上，`↑` `↓` 移动，`Space` / `Enter` 切换选中，`Esc` 关闭，`Backspace` 删除最后一个标签，`←` `→` 在标签间移动。',
    '已选标签上的移除按钮用 `removeLabel` 命名（默认英文）；“全选”和“清除”的文字用 `selectAllLabel` 和 `clearLabel` 本地化。',
  ],
  NavigationBar: [
    '页面顶部的栏：放 `nav` 地标时给它 `aria-label`；标题用真正的标题元素，大标题折叠成小标题时保持同一个元素。',
    '返回等纯图标按钮要有 `aria-label`。',
  ],
  NavigationMenu: [
    '基于 Radix Navigation Menu：渲染成 `nav`，触发器带 `aria-expanded`，`←` `→` 在顶层项目间移动，`↓` 进入子内容，`Esc` 关闭。',
  ],
  NumberField: [
    '`role="spinbutton"`，带 `aria-valuenow`、`aria-valuemin`、`aria-valuemax`；`↑` `↓` 按 `step` 增减，`PageUp` / `PageDown` 一次 10 步，`Home` / `End` 跳到 `min` / `max`。',
    '加减按钮是冗余入口（不在 Tab 顺序里，键盘用方向键即可）；它们的 `decrementLabel`、`incrementLabel` 用来本地化。输入框本身仍需要标签。',
  ],
  OTPField: [
    '一个输入框承载全部位数，并设置了 `autoComplete="one-time-code"` 和数字键盘（`inputMode`），所以短信验证码可以被系统自动填入，读屏软件也只读到一个输入框。',
    '格子是视觉效果，对辅助技术隐藏。给它一个标签（例如“验证码”），错误时用 `invalid`。',
  ],
  PageControl: [
    '一组圆点（`role="group"`），当前页带 `aria-current="page"`；`←` `→` `Home` `End` 切换页，每个圆点的名称默认是 “Page N of M”，用 `pageLabel` 换成你的语言。',
    '它只是页码指示，要配合你自己的内容和上一页、下一页按钮使用。',
  ],
  Pagination: [
    '渲染成 `nav`，当前页带 `aria-current="page"`，每个按钮的名称是 “第 N 页”、“上一页” 等；省略号对读屏软件隐藏，“第 N / M 页” 的摘要在 `aria-live` 区域里，翻页时会被读出。',
    '文案默认随 `locale`（`zh` 开头为中文），也可以用 `labels` 逐项覆盖。',
  ],
  Popover: [
    '基于 Radix Popover：触发器带 `aria-haspopup="dialog"` 和 `aria-expanded`；打开后焦点移到内容里，`Esc` 或点击外部关闭，关闭后焦点回到触发器。',
    '非模态：背后的页面仍可操作。里面是表单或需要读出标题时，给内容加 `aria-label` 或 `aria-labelledby`。',
  ],
  PreviewCard: [
    '基于 Radix Hover Card：鼠标悬停或键盘聚焦在触发链接上都会打开，但触摸设备和读屏软件可能无法到达它。',
    '所以里面只放补充信息，核心内容必须能从链接指向的页面里读到。',
  ],
  Progress: [
    '`role="progressbar"`，带 `aria-valuenow`、`aria-valuemin`、`aria-valuemax`；不确定的进度传 `value={null}`，此时不设置 `aria-valuenow`。',
    '用 `label` 或 `aria-label` 说明在进行什么（“上传中”）；需要读出变化时配一个 `aria-live` 区域。',
  ],
  RadioGroup: [
    '基于 Radix Radio Group：`role="radiogroup"`，用 `aria-label` 或 `aria-labelledby` 给整组命名；`↑` `↓` / `←` `→` 移动并选中，`Tab` 只进入当前选中项。',
    '传 `label` 时文字与单选框关联，点击文字也能选中。',
  ],
  ScrollArea: [
    '基于 Radix Scroll Area：内容区仍是原生滚动，键盘（方向键、`PageUp` / `PageDown`）和触控板照常工作；自绘的滚动条只是视觉。',
    '内容区可滚动时给它 `tabIndex={0}` 和 `aria-label`，没有可聚焦内容的键盘用户才能滚动它。',
  ],
  SearchField: [
    '`type="search"` 的输入框，`Esc` 清除内容；清除按钮有 `aria-label`（用 `clearLabel` 本地化），输入框为空时不显示。',
    '要有标签：`aria-label` 或 `Field`；占位文字不能代替标签。放在 `role="search"` 的容器里，读屏软件可以直接跳到它。',
  ],
  Select: [
    '基于 Radix Select：触发器是 `role="combobox"`，列表是 `role="listbox"`；`↑` `↓` 移动，`Enter` / `Space` 选中，`Esc` 关闭，输入首字母跳转。',
    '触发器要有名称：`Field` 里的 `FieldLabel`，或 `aria-label`；`placeholder` 只在未选择时显示。表单里设置 `name` 后会随原生表单提交。',
  ],
  Separator: [
    '默认带 `role="separator"` 和 `aria-orientation`。纯装饰的分隔线传 `decorative`，读屏软件就不会读到它。',
  ],
  Sheet: [
    '基于 Radix Dialog：`role="dialog"`、`aria-modal`，焦点被困在里面，`Esc` 关闭，关闭后焦点回到触发器。向下拖动关闭是额外的手势，不是唯一的方式。',
    '用 `SheetTitle` 命名（可以视觉上隐藏），说明文字放 `SheetDescription`。',
  ],
  Skeleton: [
    '骨架是装饰，对读屏软件隐藏（`aria-hidden`）。把真正的加载状态放在容器上：`aria-busy="true"`，并用 `ActivityIndicator` 或 `aria-live` 区域说明“正在加载”。',
    '开启“减少动态效果”时闪烁动画自动停止。',
  ],
  Slider: [
    '基于 Radix Slider：滑块是 `role="slider"`，带 `aria-valuenow`、`aria-valuemin`、`aria-valuemax`；`←` `→` `↑` `↓` 按 `step` 移动，`PageUp` / `PageDown` 一次大步，`Home` / `End` 到两端。',
    '必须有名称：`aria-label` 或 `aria-labelledby`；范围滑块要分别给每个滑块命名（“最低价”、“最高价”）。',
  ],
  Stepper: [
    '一对 “−” “+” 按钮组成的 `role="group"`，当前值放在视觉隐藏的 `aria-live` 区域里，每次点击都会被读出来；到达 `min` / `max` 时对应按钮被禁用。',
    '用 `decrementLabel` / `incrementLabel` 本地化按钮名称，并给整个组一个 `aria-label`（例如 “数量”）。',
  ],
  Switch: [
    '基于 Radix Switch：`role="switch"`，`aria-checked`，`Space` 切换。',
    '传 `label` 时文字和开关用同一个 `<label>` 关联；没有可见文字时必须传 `aria-label`。开关是即时生效的设置，需要“确认”再生效的选项请用复选框。',
  ],
  TabBar: [
    '`role="tablist"`，每一项是 `role="tab"` 并带 `aria-selected`；`←` `→` `Home` `End` 移动，`Tab` 只进入当前选中项。',
    '它切换的是页面的主要区域；标签文字就是名称，图标对读屏软件隐藏。',
  ],
  Table: [
    '原生表格元素（`table`、`thead`、`th`、`td`），行列关系由浏览器报给读屏软件；用 `TableCaption` 给表格命名。',
    '可排序的列头用 `aria-sort`；可选择的行带复选框，表头的“全选”复选框在部分选中时是 `mixed`；按住 `Shift` 点击（或 `Shift+Space`）选中一个范围。',
  ],
  Tabs: [
    '基于 Radix Tabs：`role="tablist"` / `tab` / `tabpanel`，`aria-selected`、`aria-controls`；`←` `→`（竖排时 `↑` `↓`）移动，`Home` `End` 跳到两端，`Tab` 进入面板。',
    '用 `aria-label` 给 `TabsList` 命名；标签文字要简短，图标按钮要有名称。',
  ],
  Textarea: [
    '原生 `<textarea>`。必须有标签：`Field` 里的 `FieldLabel`，或 `aria-label`；`placeholder` 不能代替标签。`invalid` 会设置 `aria-invalid`，同时用文字说明错误。',
  ],
  TimePicker: [
    '触发器按钮打开一个带“时”“分”（以及上午 / 下午）三列滚轮的面板；每一列是 `role="spinbutton"`，带 `aria-valuenow` 和 `aria-valuetext`，`↑` `↓` 改变，`PageUp` / `PageDown` 一次大步，`Home` / `End` 到两端，`Esc` 关闭。',
    '给触发器一个名称（`Field` 或 `aria-label`）；列的名称和按钮文案用 `labels` 与 `locale` 本地化。',
  ],
  Toast: [
    '基于 Radix Toast：通知在 `role="status"` 的实时区域里读出；鼠标悬停或键盘聚焦在通知上时计时器暂停，`F8` 把焦点移到通知区域，`Esc` 关闭当前通知，向上滑动也可以关闭。',
    '提示的时间要够读完；包含操作按钮的通知用较长的 `duration`，重要的错误不要只用 Toast。',
  ],
  Toggle: [
    '基于 Radix Toggle：渲染成 `button`，带 `aria-pressed`，`Enter` / `Space` 切换。',
    '图标开关（`size="icon"`）必须有 `aria-label`，并且名称不要随状态变化（状态由 `aria-pressed` 表达）。',
  ],
  ToggleGroup: [
    '基于 Radix Toggle Group：单选时是 `role="radiogroup"`，多选时是 `role="group"`；方向键在项目间移动（焦点在组内循环），`Space` / `Enter` 切换。',
    '用 `aria-label` 给整组命名；图标项目要有 `aria-label`。',
  ],
  Toolbar: [
    '`role="toolbar"`，用 `aria-label` 命名；里面的按钮是原生 `<button>`，分隔线是 `role="separator"`。',
    '纯图标按钮必须有 `aria-label`；开关类按钮用 `aria-pressed` 表达状态。',
  ],
  Tooltip: [
    '基于 Radix Tooltip：悬停和键盘聚焦都会打开，`Esc` 关闭，内容通过 `aria-describedby` 关联到触发器。',
    '提示只能放补充说明，不能放必须看到的内容：触摸设备上没有悬停。图标按钮的名称应该用 `aria-label`，不要只靠 Tooltip。',
  ],
}
