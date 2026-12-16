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
  const compactQuery =
    typeof window === "undefined" ? null : window.matchMedia("(max-width: 1023px)")

  function targets(element: HTMLElement) {
    return options.animateChildren ? [...element.children] : [element]
  }

  function risesOnMobile() {
    return !options.animateChildren && (compactQuery?.matches ?? false)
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
      const rise = risesOnMobile()

      if (isActive) {
        gsap.set(element, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          xPercent: 0,
          yPercent: 0,
          pointerEvents: "auto",
        })
        // The works column slides itself. Skills and contact slide their children.
        // On a phone the works column rises from below. Only children fade with
        // autoAlpha, so a later hide of the root cannot leave the panel on screen.
        gsap.fromTo(
          nodes,
          rise
            ? { yPercent: 110 }
            : options.animateChildren
              ? { xPercent: 130, autoAlpha: 0 }
              : { xPercent: 130 },
          {
            xPercent: 0,
            yPercent: 0,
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
        x: rise ? 0 : 60,
        y: rise ? 40 : 0,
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
