/**
 * A toast is not "outside" the dialog under it: a click on its Undo or close button must not
 * dismiss that dialog. Call it from a modal's `onPointerDownOutside` / `onInteractOutside`.
 */
export function ignoreToastTarget(event: { target: EventTarget | null; preventDefault(): void }) {
  if (event.target instanceof Element && event.target.closest('.lg-toast-viewport')) {
    event.preventDefault()
  }
}
