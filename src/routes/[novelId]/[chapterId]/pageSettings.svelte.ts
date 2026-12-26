import { browser } from '$app/environment'

export interface PageSettings {
  fontSize: number
  lineHeight: number
  theme: TTheme
  infiniteReading: boolean
}

export interface ReaderTheme {
  label: string
  background: string
  color: string
  muted: string
  rule: string
  accent: string
}

export const themes = {
  default: {
    label: 'Paper',
    background: '#f6f1e6',
    color: '#1b1c18',
    muted: '#5f594d',
    rule: '#d6ccb9',
    accent: '#b8321d'
  },
  dark: {
    label: 'Ink',
    background: '#141513',
    color: '#e9e5da',
    muted: '#a8a498',
    rule: '#34362f',
    accent: '#f58a6c'
  },
  night: {
    label: 'Night',
    background: '#16232f',
    color: '#e2eaf0',
    muted: '#a3b5c4',
    rule: '#2c4052',
    accent: '#ff967a'
  },
  amber: {
    label: 'Amber',
    background: '#282218',
    color: '#f0e2c4',
    muted: '#c2b08d',
    rule: '#4b3d28',
    accent: '#f3a34a'
  },
  twilight: {
    label: 'Twilight',
    background: '#1c1e2f',
    color: '#d8def8',
    muted: '#a8afd4',
    rule: '#373d60',
    accent: '#a6b2ff'
  },
  sepia: {
    label: 'Sepia',
    background: '#efe2c9',
    color: '#3b2c1e',
    muted: '#6b5842',
    rule: '#d4c1a2',
    accent: '#a3311c'
  },
  mint: {
    label: 'Mint',
    background: '#e9f2ea',
    color: '#1d3a2d',
    muted: '#516b5d',
    rule: '#bfd4c4',
    accent: '#1f6a4a'
  },
  lavender: {
    label: 'Lavender',
    background: '#f0ebfa',
    color: '#34284e',
    muted: '#695c83',
    rule: '#d2c7e5',
    accent: '#5f45a0'
  },
  sand: {
    label: 'Sand',
    background: '#f2ecdf',
    color: '#3d3324',
    muted: '#6f624e',
    rule: '#d7cab2',
    accent: '#8f5210'
  },
  eink: {
    label: 'E-ink',
    background: '#fbfbf7',
    color: '#22231f',
    muted: '#5f6159',
    rule: '#d3d4cb',
    accent: '#22231f'
  }
} as const satisfies Record<string, ReaderTheme>

export type TTheme = keyof typeof themes

const defaultSettings: PageSettings = {
  fontSize: 1.125,
  lineHeight: 1.65,
  theme: 'default',
  infiniteReading: false
}

function isValidTheme(value: unknown): value is TTheme {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(themes, value)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

const minFontSize = 0.875
const maxFontSize = 1.75
const minLineHeight = 1.2
const maxLineHeight = 2.4

function getDefaultSettings(): PageSettings {
  const theme: TTheme =
    browser && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default'
  return { ...defaultSettings, theme }
}

function normalizeFontSize(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return defaultSettings.fontSize
  }
  const rem = raw > 3 ? raw / 16 : raw
  return clamp(rem, minFontSize, maxFontSize)
}

function getStoredSettings(): PageSettings {
  if (!browser) {
    return { ...defaultSettings }
  }

  const stored = localStorage.getItem('pageSettings')
  if (!stored) {
    return getDefaultSettings()
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return getDefaultSettings()
    }
    const storedSettings = parsed as Record<string, unknown>
    const theme = isValidTheme(storedSettings.theme) ? storedSettings.theme : defaultSettings.theme
    const fontSize = normalizeFontSize(storedSettings.fontSize)
    const rawLineHeight = storedSettings.lineHeight
    const lineHeight =
      typeof rawLineHeight === 'number' && Number.isFinite(rawLineHeight)
        ? clamp(rawLineHeight, minLineHeight, maxLineHeight)
        : defaultSettings.lineHeight
    const infiniteReading =
      typeof storedSettings.infiniteReading === 'boolean'
        ? storedSettings.infiniteReading
        : defaultSettings.infiniteReading
    return { fontSize, lineHeight, theme, infiniteReading }
  } catch {
    return getDefaultSettings()
  }
}

function saveSettings(settings: PageSettings): void {
  if (browser) {
    localStorage.setItem('pageSettings', JSON.stringify(settings))
  }
}

function createPageSettings() {
  let settings = $state<PageSettings>(getStoredSettings())

  return {
    get value() {
      return settings
    },
    set value(newSettings: PageSettings) {
      settings = newSettings
      saveSettings(settings)
    },
    get fontSize() {
      return settings.fontSize
    },
    set fontSize(value: number) {
      settings.fontSize = value
      saveSettings(settings)
    },
    get lineHeight() {
      return settings.lineHeight
    },
    set lineHeight(value: number) {
      settings.lineHeight = value
      saveSettings(settings)
    },
    get theme() {
      return settings.theme
    },
    set theme(value: TTheme) {
      settings.theme = value
      saveSettings(settings)
    },
    get infiniteReading() {
      return settings.infiniteReading
    },
    set infiniteReading(value: boolean) {
      settings.infiniteReading = value
      saveSettings(settings)
    },
    reset() {
      settings = { ...defaultSettings }
      saveSettings(settings)
    }
  }
}

export const pageSettings = createPageSettings()
