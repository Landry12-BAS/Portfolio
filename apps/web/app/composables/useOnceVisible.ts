// useOnceVisible: does something the first time an element comes well into view, such as starting a demo that is only
// worth watching from its beginning.
import { onBeforeUnmount, onMounted } from 'vue'
import type { Ref } from 'vue'

/** Runs `act` once, when half of the element is on the screen, or as much of it as fits. */
export function useOnceVisible(element: Ref<Element | null>, act: () => void): void {
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!element.value || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer?.disconnect()
      act()
    }, { threshold: 0.5 })
    observer.observe(element.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
}
