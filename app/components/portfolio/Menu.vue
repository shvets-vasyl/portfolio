<script setup lang="ts">
import { gsap } from "gsap"
import { SECTIONS, SITE } from "~/utils/portfolio/content"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

const props = defineProps<{
  open: boolean
  themeLabel: string
}>()

const emit = defineEmits<{
  go: [index: number]
  toggleTheme: []
}>()

const root = ref<HTMLElement | null>(null)

watch(
  () => props.open,
  (isOpen) => {
    const element = root.value
    if (!element) return
    const items = [...element.children]
    gsap.killTweensOf([element, ...items])
    const reduced = prefersReducedMotion()
    if (isOpen) {
      gsap.set(element, { autoAlpha: 1 })
      gsap.fromTo(
        items,
        { xPercent: 30, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          stagger: reduced ? 0 : 0.06,
          duration: reduced ? 0.01 : 0.6,
          ease: "expo.out",
        }
      )
      return
    }
    gsap.to(element, {
      autoAlpha: 0,
      duration: reduced ? 0.01 : 0.3,
      ease: "steps(4)",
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

function sectionNumber(index: number) {
  return String(index + 1).padStart(2, "0")
}
</script>

<template>
  <div id="menu" ref="root" class="menu" role="dialog" aria-label="Menu">
    <a
      v-for="(section, index) in SECTIONS"
      :key="section.id"
      :href="`#${section.id}`"
      @click.prevent="emit('go', index)"
    >
      <span>( {{ sectionNumber(index) }} )</span>{{ section.label }}
    </a>
    <div class="menu-row">
      <a :href="SITE.cvHref" target="_blank" rel="noopener">CV ↗</a>
      <button type="button" @click="emit('toggleTheme')">{{ themeLabel }}</button>
    </div>
  </div>
</template>
