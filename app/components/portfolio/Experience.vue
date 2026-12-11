<script setup lang="ts">
import { gsap } from "gsap"
import ContactPanel from "./ContactPanel.vue"
import Loader from "./Loader.vue"
import Menu from "./Menu.vue"
import ScrambleText from "./ScrambleText.vue"
import SkillsPanel from "./SkillsPanel.vue"
import WorksColumn from "./WorksColumn.vue"
import { SECTIONS, SITE, sectionNavLabel } from "~/utils/portfolio/content"
import { prefersReducedMotion } from "~/utils/portfolio/motion"

const canvasRef = ref<HTMLCanvasElement | null>(null)
const audioRef = ref<HTMLAudioElement | null>(null)
const showLoader = ref(true)
const menuOpen = ref(false)
const playText = ref<{ scramble: () => void } | null>(null)
const soundText = ref<{ scramble: () => void } | null>(null)
const cvText = ref<{ scramble: () => void } | null>(null)
const themeText = ref<{ scramble: () => void } | null>(null)
const menuText = ref<{ scramble: () => void } | null>(null)

const {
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
} = usePortfolioStage(canvasRef, menuOpen)
const { on: soundOn, setEnabled: setSound, toggle: toggleSound } = useSoundtrack(audioRef)
const { label: themeLabel, toggle: toggleTheme } = usePortfolioTheme(syncColors)

const soundLabel = computed(() => (soundOn.value ? "SOUND ON" : "SOUND OFF"))
const menuLabel = computed(() => (menuOpen.value ? "CLOSE" : "MENU"))

function onEnter(withSound: boolean) {
  if (withSound) setSound(true)
  playIntro()
  gsap.to(".portfolio .bar", {
    autoAlpha: 1,
    duration: prefersReducedMotion() ? 0.01 : 0.4,
    ease: "steps(4)",
    delay: prefersReducedMotion() ? 0 : 1.6,
  })
}

function onMenuNavigate(index: number) {
  menuOpen.value = false
  goTo(index)
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && menuOpen.value) menuOpen.value = false
}

onMounted(() => {
  gsap.set(".portfolio .bar", { autoAlpha: 0 })
  window.addEventListener("keydown", onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown)
  gsap.killTweensOf(".portfolio .bar")
})

useHead({
  title: SITE.title,
  htmlAttrs: { class: "portfolio-root" },
  meta: [
    { name: "description", content: SITE.description },
    { property: "og:title", content: SITE.title },
    { property: "og:description", content: SITE.description },
    { name: "twitter:title", content: SITE.title },
    { name: "twitter:description", content: SITE.description },
    {
      name: "theme-color",
      content: "#121212",
      media: "(prefers-color-scheme: dark)",
    },
  ],
})
</script>

<template>
  <div class="portfolio">
    <audio ref="audioRef" loop preload="auto" :src="SITE.track" />
    <div class="scroll">
      <div class="stage">
        <canvas ref="canvasRef" aria-hidden="true" />
        <Menu
          :open="menuOpen"
          :theme-label="themeLabel"
          @go="onMenuNavigate"
          @toggle-theme="toggleTheme()"
        />
        <WorksColumn :active="panel === 2" />
        <SkillsPanel :active="panel === 1" />
        <ContactPanel :active="panel === 3" />
        <h1 class="sr">{{ srTitle }}</h1>

        <header class="bar top">
          <span class="brand">
            {{ SITE.brand }}
            <a
              class="cv"
              :href="SITE.cvHref"
              target="_blank"
              rel="noopener"
              @mouseenter="cvText?.scramble()"
            >
              <span class="sq" />
              <ScrambleText ref="cvText" text="CV ↗" />
            </a>
            <button
              class="theme"
              type="button"
              @click="toggleTheme()"
              @mouseenter="themeText?.scramble()"
            >
              <ScrambleText ref="themeText" :text="themeLabel" />
            </button>
          </span>
          <nav>
            <a
              v-for="(section, index) in SECTIONS"
              :key="section.id"
              :href="`#${section.id}`"
              :class="{ on: sectionIndex === index }"
              :aria-current="sectionIndex === index ? 'true' : undefined"
              @click.prevent="goTo(index)"
            >
              <ScrambleText :text="sectionNavLabel(section, index)" />
            </a>
          </nav>
          <button
            class="menu-btn"
            type="button"
            :aria-expanded="menuOpen"
            aria-controls="menu"
            @click="menuOpen = !menuOpen"
            @mouseenter="menuText?.scramble()"
          >
            <span class="sq" />
            <ScrambleText ref="menuText" :text="menuLabel" />
          </button>
        </header>

        <footer class="bar bottom">
          <div class="dots" aria-label="Sections">
            <button
              v-for="(section, index) in SECTIONS"
              :key="section.id"
              type="button"
              :aria-label="section.label"
              :class="{ on: sectionIndex === index }"
              :aria-current="sectionIndex === index ? 'true' : undefined"
              @click="goTo(index)"
            />
          </div>
          <div class="controls">
            <span class="status" aria-live="polite">{{ statusLabel }}</span>
            <button
              type="button"
              :aria-pressed="soundOn"
              @click="toggleSound()"
              @mouseenter="soundText?.scramble()"
            >
              <ScrambleText ref="soundText" :text="soundLabel" />
            </button>
            <button
              id="btn"
              type="button"
              :aria-pressed="playing"
              @click="toggleGame()"
              @mouseenter="playText?.scramble()"
            >
              <span class="sq" />
              <ScrambleText ref="playText" :text="playLabel" />
            </button>
          </div>
        </footer>
      </div>
    </div>

    <Loader v-if="showLoader" @enter="onEnter" @finished="showLoader = false" />
  </div>
</template>
