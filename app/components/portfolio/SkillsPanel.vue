<script setup lang="ts">
import { gsap } from "gsap"
import { SKILLS_SOURCE } from "~/utils/portfolio/content"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

const props = defineProps<{
  active: boolean
}>()

const codeText = ref("")
let tween: gsap.core.Tween | null = null

function typeSkills() {
  tween?.kill()
  codeText.value = ""
  const state = { n: 0 }
  const reduced = prefersReducedMotion()
  tween = gsap.to(state, {
    n: SKILLS_SOURCE.length,
    duration: reduced ? 0 : 2.4,
    ease: "none",
    delay: reduced ? 0 : 0.4,
    onUpdate: () => {
      codeText.value = SKILLS_SOURCE.slice(0, state.n | 0)
    },
  })
}

const { root } = usePanelReveal(() => props.active, {
  animateChildren: true,
  onShow: typeSkills,
})

onBeforeUnmount(() => tween?.kill())
</script>

<template>
  <div ref="root" class="panel skills">
    <span>( 02 ) skills.config.ts</span>
    <pre class="skills-code">{{ codeText }}</pre>
  </div>
</template>
