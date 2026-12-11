import { gsap } from "gsap"
import { toValue, type MaybeRefOrGetter } from "vue"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

interface PanelRevealOptions {
  animateChildren: boolean
  onShow?: () => void
}

export function usePanelReveal(
  active: MaybeRefOrGetter<boolean>,
  options: PanelRevealOptions
) {
  const root = ref<HTMLElement | null>(null)

  function targets(element: HTMLElement) {
    return options.animateChildren ? [...element.children] : [element]
  }

  watch(
    () => toValue(active),
    (isActive) => {
      const element = root.value
      if (!element) return
      const nodes = targets(element)
      gsap.killTweensOf([element, ...nodes])
      const reduced = prefersReducedMotion()

      if (isActive) {
        gsap.set(element, { autoAlpha: 1, x: 0, yPercent: 0 })
        gsap.fromTo(
          nodes,
          { xPercent: 130, autoAlpha: 0 },
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: reduced ? 0 : 0.9,
            ease: "expo.out",
            stagger: reduced ? 0 : 0.12,
          }
        )
        options.onShow?.()
        return
      }

      gsap.to(element, {
        autoAlpha: 0,
        x: 60,
        duration: reduced ? 0 : 0.35,
        ease: "power2.in",
      })
    }
  )

  onMounted(() => {
    if (root.value) gsap.set(root.value, { autoAlpha: 0 })
  })

  onBeforeUnmount(() => {
    const element = root.value
    if (!element) return
    gsap.killTweensOf([element, ...element.children])
  })

  return { root }
}
