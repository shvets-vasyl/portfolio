import { gsap } from "gsap"
import type { Ref } from "vue"
import { applyStoredTheme } from "~/composables/usePortfolioTheme"
import { SECTIONS } from "~/utils/portfolio/content"
import {
  LINE_HEIGHT,
  lineWidth,
  sampleText,
  type GridPoint,
} from "~/utils/portfolio/glyphs"
import { prefersReducedMotion } from "~/utils/portfolio/motion"
import { PORTRAIT, PORTRAIT_RADIUS } from "~/utils/portfolio/portrait"
import {
  createSnake,
  GAME_KEYS,
  queueTurn,
  stepSnake,
  type SnakeState,
} from "~/utils/portfolio/snake"

const NAV_KEYS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
}

interface Particle {
  delay: number
  arc: number
  sx: number
  sy: number
}

function padPoints(points: GridPoint[], count: number) {
  const padded = points.slice()
  if (!points.length) {
    while (padded.length < count) padded.push([0, 0])
    return padded
  }
  while (padded.length < count) {
    padded.push(points[Math.floor(Math.random() * points.length)]!)
  }
  return padded
}

export function usePortfolioStage(
  canvasRef: Ref<HTMLCanvasElement | null>,
  menuOpen?: Ref<boolean>
) {
  const sectionIndex = ref(0)
  const statusLabel = ref("")
  const srTitle = ref("Vasyl Shvets — hello")
  const playing = ref(false)
  const panel = ref(-1)
  const playLabel = ref("▶ PLAY GAME")

  const lenis = useState<{ stop: () => void; start: () => void } | null>("lenis")
  const motion = { progress: 0, intro: 0 }
  const morphEase = gsap.parseEase("power3.inOut")

  const stage = {
    at: 0,
    busy: true,
    entered: false,
    mobile: false,
    cell: 10,
    dpr: 1,
    count: 0,
    ink: "#121212",
    accent: "#D4FF3A",
    lastIndex: -1,
    targets: [] as GridPoint[][],
    particles: [] as Particle[],
    snake: null as SnakeState | null,
  }

  let ctx: CanvasRenderingContext2D | null = null
  let snakeFrame = 0
  let unlockCall: gsap.core.Tween | null = null
  let motionToken = 0
  let resizeTimer = 0
  let touchStartY = 0
  let touchStartX = 0
  let lenisStopped = false

  function clear() {
    if (!ctx) return
    ctx.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0)
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }

  function square(x: number, y: number, color: string, radius: number) {
    if (!ctx) return
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(x - radius),
      Math.round(y - radius),
      Math.round(radius * 2),
      Math.round(radius * 2)
    )
  }

  function syncSection(index: number) {
    const section = SECTIONS[index]
    if (!section) return
    statusLabel.value = ""
    sectionIndex.value = index
    srTitle.value = `Vasyl Shvets — ${section.text.replace("\n", " ")}`
  }

  function drawPortrait(blend: number, intro: number) {
    if (!ctx) return
    const rowCount = PORTRAIT.length
    const colCount = PORTRAIT[0]?.length ?? 0
    const cols = Math.floor(window.innerWidth / stage.cell)
    const rows = Math.floor(window.innerHeight / stage.cell)
    const originX = stage.mobile
      ? Math.round((cols - colCount) / 2)
      : cols - colCount - Math.max(1, Math.round(cols * 0.05))
    const originY = stage.mobile
      ? Math.round(rows * 0.5)
      : Math.round((rows - rowCount) / 2)

    PORTRAIT.forEach((row, y) => {
      const reveal = Math.max(
        0,
        Math.min(1, 1 - (blend * 1.8 - ((rowCount - y) / rowCount) * 0.5))
      )
      if (!reveal) return
      for (let x = 0; x < colCount; x++) {
        const shade = Number(row[x])
        if (!shade) continue
        const size =
          stage.cell *
          (PORTRAIT_RADIUS[shade] ?? 0) *
          reveal *
          Math.max(0, Math.min(1, intro * 2 - 1))
        ctx!.rect(
          Math.round((originX + x + 0.5) * stage.cell - size),
          Math.round((originY + y + 0.5) * stage.cell - size),
          Math.round(size * 2),
          Math.round(size * 2)
        )
      }
    })
  }

  function draw() {
    if (stage.snake || !ctx) return
    const progress = motion.progress
    const segment = Math.min(Math.floor(progress), SECTIONS.length - 2)
    const blend = progress - segment
    const from = stage.targets[segment]
    const to = stage.targets[segment + 1]
    if (!from || !to) return

    const morph = prefersReducedMotion()
      ? blend > 0.5
        ? 1
        : 0
      : Math.min(1, Math.max(0, (blend - 0.2) / 0.6))
    const radius = stage.cell * 0.38
    const intro = motion.intro

    clear()
    ctx.fillStyle = stage.ink
    ctx.beginPath()

    for (let index = 0; index < stage.count; index++) {
      const particle = stage.particles[index]
      const start = from[index]
      const end = to[index]
      if (!particle || !start || !end) continue
      const t = morphEase(Math.min(1, Math.max(0, (morph - particle.delay) / 0.6)))
      const arc = Math.sin(t * Math.PI)
      let x = (start[0] + (end[0] - start[0]) * t + 0.5) * stage.cell + arc * particle.arc
      let y =
        (start[1] + (end[1] - start[1]) * t + 0.5) * stage.cell - arc * particle.arc * 0.5
      let scale = 1
      if (intro < 1) {
        const settle = morphEase(Math.min(1, Math.max(0, (intro - particle.delay) / 0.6)))
        const scatterX = (particle.sx + 0.5) * stage.cell
        const scatterY = (particle.sy + 0.5) * stage.cell
        x = scatterX + (x - scatterX) * settle
        y = scatterY + (y - scatterY) * settle
        scale = Math.min(1, settle * 2.5)
      }
      const sized = radius * scale
      if (sized > 0.3) {
        ctx.rect(
          Math.round(x - sized),
          Math.round(y - sized),
          Math.round(sized * 2),
          Math.round(sized * 2)
        )
      }
    }

    if (segment === 0) drawPortrait(blend, intro)
    ctx.fill()

    const index = Math.round(progress)
    if (index !== stage.lastIndex) {
      stage.lastIndex = index
      syncSection(index)
    }
  }

  function publishScore() {
    const snake = stage.snake
    if (!snake) return
    statusLabel.value = snake.over
      ? `game over — score ${snake.score} · space to restart`
      : `snake — score ${String(snake.score).padStart(2, "0")} · arrows / wasd`
  }

  function frame(timestamp: number) {
    const snake = stage.snake
    if (!snake || !ctx) return
    if (timestamp - snake.lastTick > Math.max(55, 95 - snake.score * 2)) {
      snake.lastTick = timestamp
      const score = snake.score
      const over = snake.over
      stepSnake(snake)
      if (snake.over !== over || snake.score !== score) publishScore()
    }
    clear()
    const radius = stage.cell * 0.38
    const origin = stage.cell / 2
    snake.body.forEach((segment) => {
      square(
        segment[0] * stage.cell + origin,
        segment[1] * stage.cell + origin,
        stage.ink,
        radius
      )
    })
    square(
      snake.food[0] * stage.cell + origin,
      snake.food[1] * stage.cell + origin,
      stage.ink,
      radius + 1
    )
    square(
      snake.food[0] * stage.cell + origin,
      snake.food[1] * stage.cell + origin,
      stage.accent,
      radius - 1
    )
    snakeFrame = requestAnimationFrame(frame)
  }

  function cancelNavigation() {
    motionToken += 1
    unlockCall?.kill()
    gsap.killTweensOf(motion)
  }

  function startGame() {
    if (stage.mobile || !ctx) return
    const alreadyRunning = stage.snake !== null
    cancelNavigation()
    motion.progress = stage.at
    motion.intro = 1
    stage.busy = true
    const cols = Math.floor(window.innerWidth / stage.cell)
    const rows = Math.floor(window.innerHeight / stage.cell)
    stage.snake = createSnake(cols, rows)
    document.body.classList.add("play")
    playing.value = true
    panel.value = -1
    playLabel.value = "ESC — EXIT"
    publishScore()
    if (!alreadyRunning) snakeFrame = requestAnimationFrame(frame)
  }

  function endGame() {
    const wasPlaying = stage.snake !== null
    stage.snake = null
    document.body.classList.remove("play")
    playing.value = false
    playLabel.value = "▶ PLAY GAME"
    if (!wasPlaying) return
    stage.busy = false
    stage.lastIndex = -1
    draw()
    panel.value = stage.at
  }

  function toggleGame() {
    if (stage.snake) endGame()
    else startGame()
  }

  function goTo(index: number) {
    const next = Math.max(0, Math.min(SECTIONS.length - 1, index))
    if (stage.snake || stage.busy || menuOpen?.value || next === stage.at) return
    const section = SECTIONS[next]
    if (!section) return

    const token = ++motionToken
    unlockCall?.kill()
    gsap.killTweensOf(motion)
    stage.busy = true
    const from = stage.at
    stage.at = next
    panel.value = -1
    window.history.replaceState(null, "", `#${section.id}`)

    const reduced = prefersReducedMotion()
    const distance = Math.abs(next - from)
    gsap.to(motion, {
      progress: next,
      duration: reduced ? 0.01 : Math.min(2.4, 1.1 + 0.4 * (distance - 1)),
      ease: "none",
      delay: reduced ? 0 : 0.25,
      overwrite: "auto",
      onUpdate: draw,
      onComplete: () => {
        if (token !== motionToken || stage.snake) return
        draw()
        panel.value = next
        unlockCall = gsap.delayedCall(reduced ? 0 : 0.45, () => {
          if (token !== motionToken || stage.snake) return
          stage.busy = false
        })
      },
    })
  }

  function playIntro() {
    if (stage.entered) return
    stage.entered = true
    const token = ++motionToken
    const reduced = prefersReducedMotion()
    gsap.to(motion, {
      intro: 1,
      duration: reduced ? 0.01 : 1.5,
      ease: "none",
      delay: reduced ? 0 : 0.5,
      overwrite: "auto",
      onUpdate: draw,
      onComplete: () => {
        if (token !== motionToken || stage.snake) return
        stage.busy = false
        draw()
        panel.value = stage.at
      },
    })
  }

  function build() {
    if (stage.snake) endGame()
    const canvas = canvasRef.value
    if (!canvas) return
    ctx = canvas.getContext("2d")
    if (!ctx) return

    stage.dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = Math.floor(width * stage.dpr)
    canvas.height = Math.floor(height * stage.dpr)

    const maxGlyphWidth = Math.max(
      ...SECTIONS.flatMap((section) =>
        section.text.split("\n").map((line) => lineWidth(line))
      )
    )
    const maxLines = Math.max(
      ...SECTIONS.map((section) => section.text.split("\n").length)
    )
    stage.mobile = window.matchMedia("(max-width: 1023px)").matches
    if (!stage.mobile && menuOpen?.value) menuOpen.value = false
    const fit = stage.mobile
      ? Math.min(
          (width * 0.86) / maxGlyphWidth,
          (height * 0.34) / (maxLines * LINE_HEIGHT)
        )
      : Math.min(
          (width * 0.56) / maxGlyphWidth,
          (height * 0.62) / (maxLines * LINE_HEIGHT)
        )
    stage.cell = Math.max(4, Math.floor(fit))
    document.documentElement.style.setProperty("--cell", `${stage.cell}px`)

    const cols = Math.floor(width / stage.cell)
    const rows = Math.floor(height / stage.cell)
    const centerY = stage.mobile ? rows * 0.3 : rows / 2
    const reduced = prefersReducedMotion()
    const sampled = SECTIONS.map((section) => sampleText(section.text, cols, centerY))
    stage.count = Math.max(...sampled.map((points) => points.length))
    stage.targets = sampled.map((points) => padPoints(points, stage.count))
    stage.particles = Array.from({ length: stage.count }, () => ({
      delay: reduced ? 0 : Math.random() * 0.4,
      arc: reduced ? 0 : (Math.random() - 0.5) * stage.cell * 16,
      sx: cols / 2 + (Math.random() - 0.5) * 4,
      sy: rows / 2 + (Math.random() - 0.5) * 3,
    }))

    readColors()
    stage.lastIndex = -1
    draw()
  }

  function readColors() {
    const styles = getComputedStyle(document.documentElement)
    stage.ink = styles.getPropertyValue("--ink").trim() || "#121212"
    stage.accent = styles.getPropertyValue("--accent").trim() || "#D4FF3A"
  }

  function syncColors() {
    readColors()
    if (!stage.snake) draw()
  }

  function onWheel(event: WheelEvent) {
    if (stage.snake) return
    event.preventDefault()
    if (Math.abs(event.deltaY) < 20) return
    goTo(stage.at + Math.sign(event.deltaY))
  }

  function onKeyDown(event: KeyboardEvent) {
    const snake = stage.snake
    if (snake) {
      if (event.key === "Escape") {
        endGame()
        return
      }
      const direction = GAME_KEYS[event.key] ?? GAME_KEYS[event.key.toLowerCase()]
      if (direction) {
        event.preventDefault()
        queueTurn(snake, direction[0], direction[1])
        return
      }
      if (snake.over && (event.key === " " || event.key === "Enter")) {
        event.preventDefault()
        startGame()
      }
      return
    }

    const step = NAV_KEYS[event.key]
    if (!step) return
    event.preventDefault()
    goTo(stage.at + step)
  }

  function onTouchStart(event: TouchEvent) {
    touchStartY = event.touches[0]?.clientY ?? 0
    touchStartX = event.touches[0]?.clientX ?? 0
  }

  function onTouchMove(event: TouchEvent) {
    if (event.cancelable) event.preventDefault()
  }

  function onTouchEnd(event: TouchEvent) {
    if (stage.snake) return
    const endY = event.changedTouches[0]?.clientY
    const endX = event.changedTouches[0]?.clientX
    if (endY === undefined || endX === undefined) return
    const deltaY = touchStartY - endY
    const deltaX = touchStartX - endX
    if (Math.abs(deltaY) > 40 && Math.abs(deltaY) > Math.abs(deltaX)) {
      goTo(stage.at + Math.sign(deltaY))
    }
  }

  function onResize() {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(build, 150)
  }

  const colorScheme =
    typeof window === "undefined"
      ? null
      : window.matchMedia("(prefers-color-scheme: dark)")

  watch(playing, (isPlaying) => {
    document.body.classList.toggle("play", isPlaying)
  })

  onMounted(() => {
    if (lenis.value) {
      lenis.value.stop()
      lenisStopped = true
    }

    const hashed = SECTIONS.findIndex(
      (section) => `#${section.id}` === window.location.hash
    )
    if (hashed > 0) {
      stage.at = hashed
      motion.progress = hashed
    }

    applyStoredTheme()
    build()
    window.addEventListener("resize", onResize)
    colorScheme?.addEventListener("change", build)
    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: false })
    window.addEventListener("touchend", onTouchEnd)
  })

  onBeforeUnmount(() => {
    window.removeEventListener("resize", onResize)
    colorScheme?.removeEventListener("change", build)
    window.removeEventListener("wheel", onWheel)
    window.removeEventListener("keydown", onKeyDown)
    window.removeEventListener("touchstart", onTouchStart)
    window.removeEventListener("touchmove", onTouchMove)
    window.removeEventListener("touchend", onTouchEnd)
    window.clearTimeout(resizeTimer)
    if (snakeFrame) cancelAnimationFrame(snakeFrame)
    stage.snake = null
    unlockCall?.kill()
    gsap.killTweensOf(motion)
    document.body.classList.remove("play")
    if (lenisStopped) lenis.value?.start()
  })

  return {
    sectionIndex,
    statusLabel,
    srTitle,
    playing,
    panel,
    playLabel,
    goTo,
    playIntro,
    toggleGame,
    syncColors,
  }
}
