<script setup lang="ts">
import { gsap } from "gsap"
import { WORKS } from "~/utils/portfolio/content"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

const props = defineProps<{
  active: boolean
}>()

const loop = [...WORKS, ...WORKS]
const { root } = usePanelReveal(() => props.active, { animateChildren: false })
const track = ref<HTMLElement | null>(null)
const compactQuery =
  typeof window === "undefined"
    ? null
    : window.matchMedia("(max-width: 700px), (max-aspect-ratio: 4/5)")

let offset = 0
let boost = 0
let moved = 0
let drag: { point: number; velocity: number } | null = null

function isCompact() {
  return compactQuery?.matches ?? false
}

function onTick() {
  if (!props.active || !track.value) return
  const first = track.value.children[0] as HTMLElement | undefined
  const nextLoop = track.value.children[WORKS.length] as HTMLElement | undefined
  if (!first || !nextLoop) return
  const compact = isCompact()
  const distance = compact
    ? nextLoop.offsetLeft - first.offsetLeft
    : nextLoop.offsetTop - first.offsetTop
  if (!distance) return
  if (!drag) {
    offset -= (prefersReducedMotion() ? 0 : 0.5) + boost
    boost *= 0.94
  }
  offset = ((offset % distance) - distance) % distance
  track.value.style.transform = compact
    ? `translateX(${offset}px)`
    : `translateY(${offset}px)`
}

function onWheel(event: WheelEvent) {
  event.preventDefault()
  event.stopPropagation()
  boost = Math.max(-60, Math.min(60, boost + event.deltaY * 0.08))
}

function onPointerDown(event: PointerEvent) {
  drag = { point: isCompact() ? event.clientX : event.clientY, velocity: 0 }
  moved = 0
  root.value?.setPointerCapture(event.pointerId)
}

function onPointerMove(event: PointerEvent) {
  if (!drag) return
  const point = isCompact() ? event.clientX : event.clientY
  const delta = point - drag.point
  drag.point = point
  drag.velocity = delta
  offset += delta
  moved += Math.abs(delta)
}

function onPointerUp() {
  if (!drag) return
  boost = Math.max(-60, Math.min(60, -drag.velocity * 1.2))
  drag = null
}

function onClickCapture(event: MouseEvent) {
  if (moved <= 6) return
  event.preventDefault()
  event.stopPropagation()
}

onMounted(() => {
  const column = root.value
  if (!column) return
  gsap.ticker.add(onTick)
  column.addEventListener("wheel", onWheel, { passive: false })
  column.addEventListener("pointerdown", onPointerDown)
  column.addEventListener("pointermove", onPointerMove)
  column.addEventListener("pointerup", onPointerUp)
  column.addEventListener("pointercancel", onPointerUp)
  column.addEventListener("click", onClickCapture, true)
})

onBeforeUnmount(() => {
  const column = root.value
  gsap.ticker.remove(onTick)
  column?.removeEventListener("wheel", onWheel)
  column?.removeEventListener("pointerdown", onPointerDown)
  column?.removeEventListener("pointermove", onPointerMove)
  column?.removeEventListener("pointerup", onPointerUp)
  column?.removeEventListener("pointercancel", onPointerUp)
  column?.removeEventListener("click", onClickCapture, true)
})
</script>

<template>
  <div ref="root" class="works-col" aria-label="Selected works">
    <div ref="track" class="track">
      <a
        v-for="(work, index) in loop"
        :key="`${work.index}-${index}`"
        class="card"
        :class="{ inv: (index % WORKS.length) % 3 === 1 }"
        href="#works"
        draggable="false"
        @click.prevent
      >
        <span>( {{ work.index }} )</span>
        <b>{{ work.title }}</b>
        <span>{{ work.stack }}</span>
      </a>
    </div>
  </div>
</template>
