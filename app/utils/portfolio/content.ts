export interface PortfolioSection {
  id: string
  text: string
  label: string
}

export interface WorkItem {
  title: string
  href: string
  image: string
}

export interface ContactLink {
  label: string
  value: string
  href: string
  external?: boolean
}

export const SITE = {
  title: "Vasyl Shvets — Creative Dev",
  description: "Creative developer portfolio.",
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
  {
    title: "Nabil Issa",
    href: "https://nabilissa.com/",
    image: "/images/work/nabil_issa_awwwards_cover_6098db66e1.png",
  },
  {
    title: "HILIGHT",
    href: "https://hilight.design/",
    image: "/images/work/hilight_edd5ce12de.webp",
  },
  {
    title: "YODEZEEN",
    href: "https://yodezeen.com/",
    image: "/images/work/yodezeen_1_aba36a0ce3.webp",
  },
  {
    title: "DOGADOGA",
    href: "https://dogadoga.agency/",
    image: "/images/work/doggadogga.webp",
  },
  {
    title: "BOTTEGA53",
    href: "https://www.bottega53.com/",
    image: "/images/work/bottega53_awwwards_cover_1600x1200_2a8a1f41ad.png",
  },
  {
    title: "IF AN A-BOMB FALLS",
    href: "https://if-an-a-bomb-falls.com/",
    image: "/images/work/If_an_A_bomb_falls_725fda5980.webp",
  },
  {
    title: "DIGITAL PRODUCER",
    href: "https://13322566869.com/",
    image: "/images/work/437664983_22f85cfd91.webp",
  },
  {
    title: "TANYA TIMAL",
    href: "https://tanyatimal.com/",
    image: "/images/work/Timal_204d0b10c9.webp",
  },
  {
    title: "JUNKINEERING",
    href: "https://www.junkineering.io/",
    image: "/images/work/Junkeenering_5d69d2baae.webp",
  },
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
    value: "@frontvs",
    href: "https://t.me/frontvs",
    external: true,
  },
  {
    label: "email",
    value: "vasyl.shvets.chanel@gmail.com",
    href: "mailto:vasyl.shvets.chanel@gmail.com",
  },
  {
    label: "whatsapp",
    value: "+380 68 719 0606",
    href: "https://wa.me/380687190606",
    external: true,
  },
]

export function sectionNavLabel(section: PortfolioSection, index: number) {
  return `( ${String(index + 1).padStart(2, "0")} ) ${section.label.toUpperCase()}`
}
