const THEME_KEY = "theme"

export function applyStoredTheme() {
  if (typeof window === "undefined") return
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === "dark" || stored === "light") {
      document.documentElement.dataset.theme = stored
    }
  } catch {
    // Storage can be blocked; the system scheme still applies.
  }
}

export function isDarkTheme() {
  const explicit = document.documentElement.dataset.theme
  if (explicit === "dark" || explicit === "light") return explicit === "dark"
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

export function usePortfolioTheme(onChange?: () => void) {
  const label = ref("DARK")
  let media: MediaQueryList | null = null

  function refresh() {
    if (typeof document === "undefined") return
    label.value = isDarkTheme() ? "LIGHT" : "DARK"
  }

  function onScheme() {
    if (!document.documentElement.dataset.theme) refresh()
  }

  function toggle() {
    const next = isDarkTheme() ? "light" : "dark"
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Ignore storage failures; the toggle still applies for this visit.
    }
    refresh()
    onChange?.()
  }

  onMounted(() => {
    refresh()
    media = window.matchMedia("(prefers-color-scheme: dark)")
    media.addEventListener("change", onScheme)
  })

  onBeforeUnmount(() => {
    media?.removeEventListener("change", onScheme)
  })

  return { label, toggle }
}
