// Names the sheet a page change grows from (packages/ui, base.css): of all the coloured sheets on a page, the one whose
// link was pressed becomes the head of the next page. Two sheets with one name would cancel the transition, so every
// other one gives its name up.

/** The part of the page that holds the pressed link, when the link leads to another page of the site. */
function sheetPressed(event: MouseEvent): Element | null {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin || link.pathname === location.pathname) return null
  return link.closest('[data-sheet]')
}

export default defineNuxtPlugin(() => {
  document.addEventListener('click', (event) => {
    const pressed = sheetPressed(event)
    if (!pressed) return
    for (const sheet of document.querySelectorAll<HTMLElement>('[data-sheet]')) {
      sheet.style.viewTransitionName = sheet === pressed ? 'sheet' : 'none'
    }
  }, { capture: true })
})
