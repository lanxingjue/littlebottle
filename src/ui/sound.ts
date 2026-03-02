let ctx: AudioContext | null = null
let sampleAudio: HTMLAudioElement | null = null
const SAMPLE_URL = '/sounds/pour.mp3'

function ensureCtx() {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  return ctx!
}

function tryPlaySample(): boolean {
  try {
    if (!sampleAudio) {
      sampleAudio = new Audio(SAMPLE_URL)
      sampleAudio.preload = 'auto'
    }
    const a = sampleAudio.cloneNode(true) as HTMLAudioElement
    a.volume = 0.6
    a.play().catch(() => {})
    return true
  } catch {
    return false
  }
}

export function playPour() {
  if (tryPlaySample()) return
  const c = ensureCtx()
  const dur = 0.28
  const bufferSize = 2 * c.sampleRate * dur
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < buffer.length; i++) {
    const t = i / c.sampleRate
    const white = Math.random() * 2 - 1
    // simple pink-ish noise approximation
    const pink = (white + (Math.random() * 2 - 1) * 0.5 + (Math.random() * 2 - 1) * 0.25) / 1.75
    const env = Math.exp(-t * 4)
    data[i] = pink * env * 0.6
  }
  const src = c.createBufferSource()
  src.buffer = buffer
  // band-limit to a gentle sand hiss
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 900
  bp.Q.value = 0.7
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1800
  const gain = c.createGain()
  const now = c.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02) // gentle attack
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur) // smooth release
  src.connect(bp).connect(lp).connect(gain).connect(c.destination)
  src.start()
}

export function playCelebrate() {
  const c = ensureCtx()
  const now = c.currentTime
  const freqs = [523.25, 659.25, 783.99, 1046.5]
  freqs.forEach((f, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, now + i * 0.05)
    g.gain.exponentialRampToValueAtTime(0.15, now + i * 0.05 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.35)
    o.connect(g).connect(c.destination)
    o.start(now + i * 0.05)
    o.stop(now + i * 0.05 + 0.4)
  })
}
