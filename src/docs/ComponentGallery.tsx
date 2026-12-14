import { t, useLocale } from '../../.storybook/i18n'

/**
 * The component grid on the docs landing page. The one-line blurbs are in i18n/ui.json
 * (`gallery.<name>`, `gallery.group.<title>`), in both languages. Every card links to the component's docs page;
 * the id follows Storybook's rule (`<category>-<name>--docs`, lower-cased, spaces to dashes),
 * so a new component only needs a line here and a blurb in i18n/ui.json.
 */
const GROUPS: {
  title: string
  items: [name: string, category?: string][]
}[] = [
  {
    title: 'Controls',
    items: [
      ['Button'],
      ['Badge'],
      ['Checkbox'],
      ['CheckboxGroup'],
      ['Input'],
      ['NumberField'],
      ['RadioGroup'],
      ['SearchField'],
      ['Select'],
      ['Slider'],
      ['Stepper'],
      ['Switch'],
      ['Tabs'],
      ['Textarea'],
      ['Toggle'],
      ['ToggleGroup'],
    ],
  },
  {
    title: 'Forms',
    items: [
      ['Field'],
      ['Fieldset'],
      ['Form'],
      ['Autocomplete'],
      ['Combobox'],
      ['MultiSelect'],
      ['OTPField'],
      ['DatePicker'],
      ['TimePicker'],
    ],
  },
  {
    title: 'Content',
    items: [
      ['List'],
      ['Table'],
      ['Accordion'],
      ['Collapsible'],
      ['Avatar'],
      ['Empty'],
      ['ScrollArea'],
      ['Separator'],
    ],
  },
  {
    title: 'Navigation',
    items: [
      ['TabBar'],
      ['Toolbar'],
      ['NavigationBar'],
      ['NavigationMenu'],
      ['Menubar'],
      ['Breadcrumb'],
      ['Pagination'],
      ['PageControl'],
    ],
  },
  {
    title: 'Overlays',
    items: [
      ['Dialog'],
      ['Sheet'],
      ['Drawer'],
      ['ActionSheet'],
      ['Popover'],
      ['Popover tail'],
      ['Tooltip'],
      ['PreviewCard'],
      ['DropdownMenu'],
      ['ContextMenu'],
      ['Toast'],
    ],
  },
  {
    title: 'Status',
    items: [['Progress'], ['Meter'], ['ActivityIndicator'], ['Skeleton']],
  },
  {
    title: 'Material & Layout',
    items: [
      ['GlassSurface', 'Material'],
      ['Card', 'Layout'],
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
  const locale = useLocale()
  return (
    <div className="lg-gallery">
      <style>{CSS}</style>
      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3>
            {group.title}
            {locale === 'zh' ? <small>{t(`gallery.group.${group.title}`, locale)}</small> : null}
          </h3>
          <ul>
            {group.items.map(([name, category]) => (
              <li key={name}>
                <a href={`?path=/docs/${slug(category ?? group.title)}-${slug(name)}--docs`}>
                  <strong>{name}</strong>
                  <span>{t(`gallery.${name}`, locale)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
