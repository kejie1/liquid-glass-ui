/** The component's category (from its stories' title), shown as a tag under the page title. */
export function ComponentCategory({ label }: { label: string }) {
  return (
    <span className="not-prose -mt-2 mb-2 inline-flex rounded-full border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-secondary-foreground">
      {label}
    </span>
  )
}
