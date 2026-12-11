export interface PortfolioSection {
  id: string
  text: string
  label: string
}

export interface WorkItem {
  index: string
  title: string
  stack: string
}

export interface ContactLink {
  label: string
  value: string
  href: string
  external?: boolean
}

export const SITE = {
  title: "Vasyl Shvets — Creative Dev",
  description:
    "Creative developer portfolio. Pixel headlines rearrange across intro, skills, selected works and contact.",
  brand: "VASYL SHVETS — CREATIVE DEV",
  cvHref: "/cv/Vasyl_Shvets_CV.pdf",
  track: "/audio/i-could-use-a-boost.mp3",
} as const

export const SECTIONS: readonly PortfolioSection[] = [
  { id: "intro", text: "hello,", label: "intro" },
  { id: "skills", text: "i build\nmotion", label: "skills" },
  { id: "works", text: "selected\nworks", label: "works" },
  { id: "contact", text: "say hi", label: "contact" },
]

export const WORKS: readonly WorkItem[] = [
  { index: "01", title: "[project one]", stack: "nuxt · gsap" },
  { index: "02", title: "[project two]", stack: "webgl · three.js" },
  { index: "03", title: "[project three]", stack: "vue · scrolltrigger" },
  { index: "04", title: "[project four]", stack: "nuxt · lenis" },
  { index: "05", title: "[project five]", stack: "gsap · splittext" },
  { index: "06", title: "[project six]", stack: "canvas · motion" },
]

export const SKILLS_SOURCE = `export default {
  core:   ['nuxt', 'vue', 'typescript'],
  motion: ['gsap', 'scrolltrigger', 'lenis'],
  webgl:  ['three.js', 'shaders', 'canvas'],
  craft:  ['figma → code', 'a11y', 'perf'],
}`

export const CONTACTS: readonly ContactLink[] = [
  {
    label: "telegram",
    value: "@your_handle",
    href: "https://t.me/your_handle",
    external: true,
  },
  {
    label: "email",
    value: "hello@your-domain.com",
    href: "mailto:hello@your-domain.com",
  },
  {
    label: "whatsapp",
    value: "+380 00 000 0000",
    href: "https://wa.me/380000000000",
    external: true,
  },
]

export function sectionNavLabel(section: PortfolioSection, index: number) {
  return `( ${String(index + 1).padStart(2, "0")} ) ${section.label.toUpperCase()}`
}
