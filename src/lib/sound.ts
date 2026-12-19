import { useSyncExternalStore } from 'react'

const KEY = 'debris:sound'
const listeners = new Set<() => void>()
let ctx: AudioContext | null = null

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // ignore: preference just will not persist
  }
  listeners.forEach((l) => l())
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => true,
  )
}

type Tone = 'tap' | 'add' | 'confirm'

const TONES: Record<Tone, { freq: number; ms: number; gain: number }> = {
  tap: { freq: 1900, ms: 14, gain: 0.018 },
  add: { freq: 1250, ms: 26, gain: 0.03 },
  confirm: { freq: 880, ms: 60, gain: 0.03 },
}

/** Ultra-short synthesised tick. No audio files; silent when disabled or motion is reduced. */
export function tick(tone: Tone = 'tap'): void {
  if (!read()) return
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const { freq, ms, gain } = TONES[tone]
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    const now = ctx.currentTime
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + ms / 1000)
    amp.gain.setValueAtTime(0, now)
    amp.gain.linearRampToValueAtTime(gain, now + 0.002)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000)
    osc.connect(amp).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + ms / 1000 + 0.02)
  } catch {
    // Audio is a nicety; never let it break a click.
  }
}
