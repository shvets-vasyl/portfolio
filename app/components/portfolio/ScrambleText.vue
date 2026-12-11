<script setup lang="ts">
const props = defineProps<{
  text: string
}>()

const SCRAMBLE = "▓▒░█■"
const html = ref("")
let timer = 0

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

function renderPlain(value: string) {
  html.value = escapeHtml(value)
}

function stop() {
  if (!timer) return
  window.clearInterval(timer)
  timer = 0
}

function scramble() {
  if (timer || typeof window === "undefined") return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const original = props.text
  let count = 0
  timer = window.setInterval(() => {
    count += Math.max(1, original.length / 9)
    html.value = [...original]
      .map((char, index) => {
        const shown =
          index < count || char === " "
            ? char
            : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]!
        return `<span class="gc">${escapeHtml(shown)}</span>`
      })
      .join("")
    if (count >= original.length) {
      stop()
      renderPlain(original)
    }
  }, 35)
}

watch(
  () => props.text,
  (value) => {
    stop()
    renderPlain(value)
  },
  { immediate: true }
)

onBeforeUnmount(stop)
defineExpose({ scramble })
</script>

<template>
  <span class="scramble" @mouseenter="scramble" v-html="html" />
</template>
