import { gsap } from "gsap"
import type { Ref } from "vue"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

/** Looped track from /audio, faded in and out instead of the old generated pad. */
export function useSoundtrack(audioRef: Ref<HTMLAudioElement | null>) {
  const on = ref(false)
  const fade = { value: 0 }

  function setEnabled(value: boolean) {
    const audio = audioRef.value
    if (!audio) return
    on.value = value
    gsap.killTweensOf(fade)
    fade.value = audio.volume

    if (value) {
      void audio.play().catch(() => {})
      gsap.to(fade, {
        value: 0.7,
        duration: prefersReducedMotion() ? 0.01 : 2,
        ease: "none",
        onUpdate: () => {
          audio.volume = fade.value
        },
      })
      return
    }

    gsap.to(fade, {
      value: 0,
      duration: 0.4,
      ease: "none",
      onUpdate: () => {
        audio.volume = fade.value
      },
      onComplete: () => {
        if (!on.value) audio.pause()
      },
    })
  }

  function toggle() {
    setEnabled(!on.value)
  }

  onMounted(() => {
    if (audioRef.value) audioRef.value.volume = 0
  })

  onBeforeUnmount(() => {
    gsap.killTweensOf(fade)
    audioRef.value?.pause()
  })

  return { on, setEnabled, toggle }
}
