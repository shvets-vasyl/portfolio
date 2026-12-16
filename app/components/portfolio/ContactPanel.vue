<script setup lang="ts">
import ScrambleText from "./ScrambleText.vue"
import { CONTACTS } from "~/utils/portfolio/content"

const props = defineProps<{
  active: boolean
}>()

const { root } = usePanelReveal(() => props.active, { animateChildren: true })

const labels = new Map<string, { scramble: () => void }>()

function setLabel(href: string, element: unknown) {
  if (element && typeof element === "object" && "scramble" in element) {
    labels.set(href, element as { scramble: () => void })
    return
  }
  labels.delete(href)
}
</script>

<template>
  <div ref="root" class="panel contact">
    <span>( 04 ) let’s talk</span>
    <a
      v-for="link in CONTACTS"
      :key="link.href"
      :href="link.href"
      :target="link.external ? '_blank' : undefined"
      :rel="link.external ? 'noopener' : undefined"
      @mouseenter="labels.get(link.href)?.scramble()"
    >
      <ScrambleText :ref="(el) => setLabel(link.href, el)" :text="link.label" />
      <span class="contact-value">{{ link.value }}<i class="ar">↗</i></span>
    </a>
  </div>
</template>
