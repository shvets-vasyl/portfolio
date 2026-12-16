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

  function stop(element: HTMLElement) {
    const nodes = targets(element)
    gsap.killTweensOf([element, ...nodes])
    return nodes
  }

  watch(
    () => toValue(active),
    (isActive) => {
      const element = root.value
      if (!element) return
      const nodes = stop(element)
      const reduced = prefersReducedMotion()

      if (isActive) {
        gsap.set(element, {
          autoAlpha: 1,
          x: 0,
          yPercent: 0,
          pointerEvents: "auto",
        })
        // The works column slides itself. Skills and contact slide their children.
        // Only children fade with autoAlpha, so a later hide of the root cannot
        // lose a fight with this tween and leave the panel on screen.
        gsap.fromTo(
          nodes,
          options.animateChildren ? { xPercent: 130, autoAlpha: 0 } : { xPercent: 130 },
          {
            xPercent: 0,
            ...(options.animateChildren ? { autoAlpha: 1 } : {}),
            duration: reduced ? 0 : 0.9,
            ease: "expo.out",
            stagger: reduced ? 0 : 0.12,
            overwrite: "auto",
            immediateRender: true,
          }
        )
        options.onShow?.()
        return
      }

      const instant = reduced || document.body.classList.contains("play")
      gsap.set(element, { pointerEvents: "none" })
      gsap.to(element, {
        autoAlpha: 0,
        x: 60,
        duration: instant ? 0 : 0.35,
        ease: "power2.in",
        overwrite: true,
      })
    }
  )

  onMounted(() => {
    if (root.value) gsap.set(root.value, { autoAlpha: 0, pointerEvents: "none" })
  })

  onBeforeUnmount(() => {
    const element = root.value
    if (!element) return
    gsap.killTweensOf([element, ...element.children])
  })

  return { root }
}
