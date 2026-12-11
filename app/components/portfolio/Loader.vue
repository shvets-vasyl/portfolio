<script setup lang="ts">
import { gsap } from "gsap"
import ScrambleText from "./ScrambleText.vue"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

const emit = defineEmits<{
  enter: [withSound: boolean]
  finished: []
}>()

const root = ref<HTMLElement | null>(null)
const enterText = ref<{ scramble: () => void } | null>(null)
const progress = ref(0)
const filled = ref(0)
const ready = ref(false)
let left = false

const percent = computed(() => `${String(progress.value).padStart(3, "0")}%`)

function leave(withSound: boolean) {
  if (left || !root.value) return
  left = true
  emit("enter", withSound)
  gsap.to(root.value, {
    autoAlpha: 0,
    duration: prefersReducedMotion() ? 0.01 : 0.45,
    ease: "steps(5)",
    onComplete: () => emit("finished"),
  })
}

onMounted(() => {
  const state = { value: 0 }
  gsap.to(state, {
    value: 100,
    duration: prefersReducedMotion() ? 0.1 : 1.4,
    ease: "power2.inOut",
    onUpdate: () => {
      progress.value = state.value | 0
      filled.value = (state.value / 100) * 12
    },
    onComplete: () => {
      const fonts = document.fonts?.ready ?? Promise.resolve()
      const timeout = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 2500)
      })
      void Promise.race([fonts, timeout]).then(() => {
        ready.value = true
      })
    },
  })
})
</script>

<template>
  <div ref="root" class="loader" role="dialog" aria-label="Loading">
    <template v-if="!ready">
      <div class="loader-bars" aria-hidden="true">
        <i v-for="bar in 12" :key="bar" :class="{ filled: bar - 1 < filled }" />
      </div>
      <span class="loader-progress">{{ percent }}</span>
    </template>
    <template v-else>
      <button
        class="enter"
        type="button"
        @click="leave(true)"
        @mouseenter="enterText?.scramble()"
      >
        <ScrambleText ref="enterText" text="[ ENTER ]" />
      </button>
      <button class="mute" type="button" @click="leave(false)">
        enter without sound
      </button>
    </template>
  </div>
</template>
