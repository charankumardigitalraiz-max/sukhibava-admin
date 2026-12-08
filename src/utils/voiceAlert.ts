const VOICE_STORAGE_KEY = 'sukhibava_admin_voice_enabled'

const NATURAL_INDIAN_ENGLISH_PATTERN = /(neerja|prabhat|heera|ravi|india|en[-_]in)/i

let cachedVoices: SpeechSynthesisVoice[] = []

const loadVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const list = window.speechSynthesis.getVoices()
  if (list.length > 0) {
    cachedVoices = list
  }
  return cachedVoices
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

const pickClearEnglishVoice = (): SpeechSynthesisVoice | undefined => {
  const voices = loadVoices()
  if (!voices.length) return undefined

  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  if (!englishVoices.length) return undefined

  return (
    englishVoices.find((v) => /heera/i.test(v.name)) ||
    englishVoices.find(
      (v) =>
        v.lang.toLowerCase().replace('_', '-') === 'en-in' &&
        /natural|online|google/i.test(v.name)
    ) ||
    englishVoices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'en-in') ||
    englishVoices.find((v) => NATURAL_INDIAN_ENGLISH_PATTERN.test(v.name)) ||
    englishVoices.find((v) => /natural|online|google/i.test(v.name)) ||
    englishVoices[0]
  )
}

export const isVoiceAlertEnabled = (): boolean => {
  try {
    const raw = localStorage.getItem(VOICE_STORAGE_KEY)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export const setVoiceAlertEnabled = (enabled: boolean): void => {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, String(enabled))
  } catch {
    // Ignore storage errors
  }
  if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

const playSoftChime = (): void => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.23)
    setTimeout(() => {
      void ctx.close().catch(() => undefined)
    }, 300)
  } catch {
    // Ignore Web Audio errors if blocked before user gesture
  }
}

export const speakAlert = (text: string): void => {
  if (!text.trim() || !isVoiceAlertEnabled()) return
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  try {
    playSoftChime()
    const synth = window.speechSynthesis
    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickClearEnglishVoice()
    if (voice) {
      utterance.voice = voice
      console.log('[VoiceAlert] Speaking with:', voice.name, voice.lang)
    }
    utterance.rate = 0.95
    utterance.pitch = 1.15
    utterance.volume = 1.0
    utterance.lang = 'en-IN'

    setTimeout(() => {
      synth.speak(utterance)
    }, 350)
  } catch (err) {
    console.warn('[VoiceAlert] Speech failed:', err)
  }
}
