import { browser } from '$app/environment'
import { plainContentToSentences } from '$lib/utils'
import { getLocalStorageItem, setLocalStorageItem } from '$lib/utils/localStorage'

type PlayerState = 'playing' | 'paused' | 'stopped' | 'loading'

export interface SpeechVoice {
  uri: string
  name: string
  lang: string
}

function clampPlaybackRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1
  return Math.min(2, Math.max(0.5, rate))
}

function getVoiceId(voice: SpeechSynthesisVoice): string {
  return voice.voiceURI || voice.name
}

function getErrorMessage(error: string): string {
  switch (error) {
    case 'not-allowed':
      return 'Narration was blocked by the browser. Press play to start.'
    case 'language-unavailable':
    case 'voice-unavailable':
      return 'This voice is not available. Choose another voice.'
    case 'network':
      return 'This voice needs a network connection.'
    default:
      return 'Narration could not start. Try again or choose another voice.'
  }
}

export class SpeechPlayer {
  private static instance: SpeechPlayer | null
  private synth: SpeechSynthesis | null = null
  private rawVoices: SpeechSynthesisVoice[] = []
  private preferredVoiceURI = ''

  private state: PlayerState = $state('stopped')
  private errorState: string | null = $state(null)
  private rate: number = $state(1)
  private voices: SpeechVoice[] = $state([])
  private selectedVoice: string = $state('')

  private queue: string[] = $state([])
  private currentIndex: number = $state(0)
  private onEnded: (() => void) | null = null
  private activeUtterance: SpeechSynthesisUtterance | null = null
  private generation = 0

  private constructor() {
    if (!browser || typeof window.speechSynthesis === 'undefined') return

    this.synth = window.speechSynthesis
    this.rate = clampPlaybackRate(
      getLocalStorageItem('speechPlaybackRate', 1, (value) => parseFloat(value))
    )
    this.preferredVoiceURI = getLocalStorageItem('speechVoice', '')
    this.loadVoices()
    this.synth.addEventListener('voiceschanged', () => this.loadVoices())
  }

  static getInstance(): SpeechPlayer {
    if (!SpeechPlayer.instance) {
      SpeechPlayer.instance = new SpeechPlayer()
    }
    return SpeechPlayer.instance
  }

  get playbackState(): PlayerState {
    return this.state
  }

  get errorMessage(): string | null {
    return this.errorState
  }

  get playbackRate(): number {
    return this.rate
  }

  get availableVoices(): SpeechVoice[] {
    return this.voices
  }

  get selectedVoiceURI(): string {
    return this.selectedVoice
  }

  get selectedVoiceName(): string {
    return this.voices.find((voice) => voice.uri === this.selectedVoice)?.name ?? 'Voice'
  }

  get isSupported(): boolean {
    return this.synth !== null
  }

  private loadVoices(): void {
    if (!this.synth) return

    const rawVoices = this.synth.getVoices()
    this.rawVoices = rawVoices
    this.voices = rawVoices
      .map((voice) => ({
        uri: getVoiceId(voice),
        name: voice.name,
        lang: voice.lang
      }))
      .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name))

    if (!this.voices.some((voice) => voice.uri === this.selectedVoice)) {
      const fallback = this.pickDefaultVoice(rawVoices)
      this.selectedVoice = fallback ? getVoiceId(fallback) : ''
    }
  }

  private pickDefaultVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
    if (voices.length === 0) return undefined

    if (this.preferredVoiceURI) {
      const preferred = voices.find((voice) => getVoiceId(voice) === this.preferredVoiceURI)
      if (preferred) return preferred
    }

    const pageLang =
      typeof document !== 'undefined' ? (document.documentElement.lang || 'en').toLowerCase() : 'en'
    const normalizedLang = pageLang.replace('_', '-')
    const primaryLang = normalizedLang.split('-')[0]
    const matchesLang = (voice: SpeechSynthesisVoice) => {
      const voiceLang = voice.lang.toLowerCase().replace('_', '-')
      return voiceLang === normalizedLang || voiceLang.startsWith(primaryLang)
    }

    return (
      voices.find((voice) => voice.default && matchesLang(voice)) ??
      voices.find(matchesLang) ??
      voices.find((voice) => voice.default) ??
      voices[0]
    )
  }

  private resolveVoice(): SpeechSynthesisVoice | undefined {
    if (this.selectedVoice) {
      const voice = this.rawVoices.find((item) => getVoiceId(item) === this.selectedVoice)
      if (voice) return voice
    }
    return this.pickDefaultVoice(this.rawVoices)
  }

  private cancelSpeech(): void {
    this.generation += 1
    this.activeUtterance = null
    this.synth?.cancel()
  }

  private fail(message: string): void {
    this.activeUtterance = null
    this.queue = []
    this.currentIndex = 0
    this.onEnded = null
    this.state = 'stopped'
    this.errorState = message
  }

  private finish(): void {
    this.activeUtterance = null
    this.queue = []
    this.currentIndex = 0
    this.state = 'stopped'
    const callback = this.onEnded
    this.onEnded = null
    callback?.()
  }

  private speakCurrent(): void {
    if (!this.synth) {
      this.fail('This browser does not support narration.')
      return
    }

    const text = this.queue[this.currentIndex]
    if (!text) {
      this.finish()
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    const voice = this.resolveVoice()
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else if (typeof document !== 'undefined') {
      utterance.lang = document.documentElement.lang || 'en'
    }
    utterance.rate = this.rate

    const generation = this.generation

    utterance.onstart = () => {
      if (generation !== this.generation) return
      this.state = 'playing'
    }

    utterance.onend = () => {
      if (generation !== this.generation) return
      this.activeUtterance = null
      this.currentIndex += 1
      if (this.currentIndex >= this.queue.length) {
        this.finish()
      } else {
        this.speakCurrent()
      }
    }

    utterance.onerror = (event) => {
      if (generation !== this.generation) return
      if (event.error === 'canceled' || event.error === 'interrupted') return
      this.fail(getErrorMessage(String(event.error)))
    }

    this.activeUtterance = utterance
    try {
      this.synth.speak(utterance)
    } catch (error) {
      this.fail(error instanceof Error ? error.message : 'Narration could not start.')
    }
  }

  private restartIfActive(): void {
    if (this.state === 'stopped' || this.queue.length === 0) return

    const wasPaused = this.state === 'paused'
    this.cancelSpeech()

    if (wasPaused) {
      this.state = 'paused'
    } else {
      this.state = 'loading'
      this.speakCurrent()
    }
  }

  play = (text: string, onEndedCallback?: () => void) => {
    this.stop()

    if (!this.synth) {
      this.errorState = 'This browser does not support narration.'
      return
    }

    const sentences = plainContentToSentences(text)
    if (sentences.length === 0) {
      this.errorState = 'This chapter has no text to read.'
      return
    }

    this.onEnded = onEndedCallback ?? null
    this.queue = sentences
    this.currentIndex = 0
    this.state = 'loading'
    this.speakCurrent()
  }

  pause = () => {
    if (this.state !== 'playing' || !this.synth) return
    this.synth.pause()
    this.state = 'paused'
  }

  resume = () => {
    if (this.state !== 'paused' || !this.synth) return

    if (this.activeUtterance) {
      this.synth.resume()
      this.state = 'playing'
      return
    }

    if (this.synth.paused) this.synth.resume()
    this.state = 'loading'
    this.speakCurrent()
  }

  stop = () => {
    this.cancelSpeech()
    this.queue = []
    this.currentIndex = 0
    this.onEnded = null
    this.state = 'stopped'
    this.errorState = null
  }

  setPlaybackRate = (rate: number) => {
    const nextRate = clampPlaybackRate(rate)
    if (nextRate === this.rate) return

    this.rate = nextRate
    setLocalStorageItem('speechPlaybackRate', nextRate, String)
    this.restartIfActive()
  }

  setVoice = (voiceURI: string) => {
    if (!voiceURI) return

    const changed = voiceURI !== this.selectedVoice
    this.selectedVoice = voiceURI
    this.preferredVoiceURI = voiceURI
    setLocalStorageItem('speechVoice', voiceURI)
    if (changed) this.restartIfActive()
  }
}

export default SpeechPlayer
