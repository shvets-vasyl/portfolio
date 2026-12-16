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
    : window.matchMedia("(max-width: 1023px)")

let offset = 0
let boost = 0
let moved = 0
let pressedHref: string | null = null
let suppressClick = false
let drag: { point: number; velocity: number } | null = null

const TAP_LIMIT = 10

function isCompact() {
  return compactQuery?.matches ?? false
}

watch(
  () => props.active,
  (isActive) => {
    if (isActive) return
    drag = null
    boost = 0
  }
)

function onTick() {
  if (!props.active || !track.value || !root.value) return
  const compact = isCompact()
  const width = compact ? `${root.value.clientWidth}px` : "100%"
  const first = track.value.children[0] as HTMLElement | undefined
  if (first && first.style.width !== width) {
    for (const card of track.value.children) {
      ;(card as HTMLElement).style.width = width
    }
  }
  const nextLoop = track.value.children[WORKS.length] as HTMLElement | undefined
  if (!first || !nextLoop) return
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
  if (!props.active) return
  event.preventDefault()
  event.stopPropagation()
  boost = Math.max(-60, Math.min(60, boost + event.deltaY * 0.08))
}

function onPointerDown(event: PointerEvent) {
  if (!props.active || event.button !== 0) return
  suppressClick = false
  drag = { point: isCompact() ? event.clientX : event.clientY, velocity: 0 }
  moved = 0
  const target = event.target
  const link = target instanceof Element ? target.closest("a") : null
  pressedHref = link instanceof HTMLAnchorElement ? link.href : null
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
  const href = pressedHref
  const tapped = moved <= TAP_LIMIT && href
  boost = Math.max(-60, Math.min(60, -drag.velocity * 1.2))
  drag = null
  pressedHref = null
  if (!tapped || !href) return
  suppressClick = true
  window.open(href, "_blank", "noopener,noreferrer")
}

function onClickCapture(event: MouseEvent) {
  if (!suppressClick && moved <= TAP_LIMIT) return
  suppressClick = false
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
        :key="`${work.href}-${index}`"
        class="card"
        :href="work.href"
        target="_blank"
        rel="noopener noreferrer"
        draggable="false"
      >
        <img :src="work.image" :alt="work.title" draggable="false" />
      </a>
    </div>
  </div>
</template>
