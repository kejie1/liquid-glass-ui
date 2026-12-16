import defaultMdxComponents from 'fumadocs-ui/mdx'
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion'
import { Callout } from 'fumadocs-ui/components/callout'
import { Step, Steps } from 'fumadocs-ui/components/steps'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import type { MDXComponents } from 'mdx/types'
import { ComponentPreview } from './preview'
import { PropsTable } from './props-table'
import { CoreFiles } from './core-files'
import { ComponentCategory } from './component-category'
import { CollapsibleCode } from './collapsible-code'
import { DocsPre } from './code-block'

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Accordion,
    Accordions,
    Callout,
    Step,
    Steps,
    Tab,
    Tabs,
    ComponentPreview,
    PropsTable,
    CoreFiles,
    ComponentCategory,
    CollapsibleCode,
    // Code blocks with the library's glass copy button.
    pre: DocsPre,
    ...components,
  } satisfies MDXComponents
}

export const useMDXComponents = getMDXComponents

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}
