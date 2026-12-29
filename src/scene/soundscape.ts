// Pure Web Audio API pentatonic soundscape for tactile reserve interactions.
// Zero external asset downloads; initializes lazily on first user gesture.

const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5]

let ctx: AudioContext | null = null
let muted = false
let noteCursor = 0

function clampPan(pan: number) {
  return Math.max(-0.8, Math.min(0.8, pan))
}

export function setSoundMuted(m: boolean) {
  muted = m
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    return ctx
  } catch {
    return null
  }
}

function connectOut(c: AudioContext, node: AudioNode, pan = 0) {
  if (typeof c.createStereoPanner === 'function') {
    const panner = c.createStereoPanner()
    panner.pan.value = clampPan(pan)
    node.connect(panner)
    panner.connect(c.destination)
  } else {
    node.connect(c.destination)
  }
}

function pickFreq(noteIdx?: number) {
  if (typeof noteIdx === 'number') {
    return scale[((noteIdx % scale.length) + scale.length) % scale.length]
  }
  const f = scale[noteCursor % scale.length]
  noteCursor = (noteCursor + 1) % scale.length
  return f
}

export function playWaterPluck(pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const f = pickFreq()
  const osc = c.createOscillator()
  const sub = c.createOscillator()
  const gain = c.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(f * 0.86, now)
  osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.085)
  osc.frequency.exponentialRampToValueAtTime(f, now + 0.22)

  sub.type = 'triangle'
  sub.frequency.setValueAtTime(f * 0.5, now)

  const subGain = c.createGain()
  subGain.gain.setValueAtTime(0.24, now)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.14, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)

  osc.connect(gain)
  sub.connect(subGain)
  subGain.connect(gain)
  connectOut(c, gain, pan)

  osc.start(now)
  sub.start(now)
  osc.stop(now + 0.36)
  sub.stop(now + 0.36)
}

export function playWoodKnock(noteIdx?: number, pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const f = pickFreq(noteIdx) * 0.75
  const osc = c.createOscillator()
  const over = c.createOscillator()
  const gain = c.createGain()
  const overGain = c.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(f * 1.05, now)
  osc.frequency.exponentialRampToValueAtTime(f, now + 0.03)

  over.type = 'sine'
  over.frequency.setValueAtTime(f * 2.75, now)
  overGain.gain.setValueAtTime(0.22, now)
  overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.15, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)

  osc.connect(gain)
  over.connect(overGain)
  overGain.connect(gain)
  connectOut(c, gain, pan)

  osc.start(now)
  over.start(now)
  osc.stop(now + 0.3)
  over.stop(now + 0.12)
}

export function playBellChime(noteIdx?: number, pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const f = pickFreq(noteIdx)
  const freqs = [f, f * 2.004, f * 3.01]
  const weights = [0.11, 0.04, 0.018]
  const decays = [0.65, 0.42, 0.26]

  freqs.forEach((hz, i) => {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(hz, now)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(weights[i], now + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, now + decays[i])
    osc.connect(g)
    connectOut(c, g, pan)
    osc.start(now)
    osc.stop(now + decays[i] + 0.03)
  })
}

export function playWindWhoosh(pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const dur = 0.45
  const bufLen = Math.floor(c.sampleRate * dur)
  const buffer = c.createBuffer(1, bufLen, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1

  const src = c.createBufferSource()
  src.buffer = buffer

  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.6
  filter.frequency.setValueAtTime(550, now)
  filter.frequency.exponentialRampToValueAtTime(1600, now + 0.18)
  filter.frequency.exponentialRampToValueAtTime(480, now + dur)

  const gain = c.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.09, now + 0.09)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

  src.connect(filter)
  filter.connect(gain)
  connectOut(c, gain, pan)
  src.start(now)
  src.stop(now + dur + 0.02)

  // Two soft pentatonic breeze sparkles
  window.setTimeout(() => playBellChime(5, pan - 0.15), 70)
  window.setTimeout(() => playBellChime(7, pan + 0.15), 180)
}

export function playBerryPop(pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(380, now)
  osc.frequency.exponentialRampToValueAtTime(680, now + 0.075)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.13, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
  osc.connect(gain)
  connectOut(c, gain, pan)
  osc.start(now)
  osc.stop(now + 0.16)
  window.setTimeout(() => playBellChime(undefined, pan), 55)
}

export function playXylophoneCascade(pan = 0) {
  const start = noteCursor
  playWoodKnock(start, pan - 0.12)
  window.setTimeout(() => playWoodKnock(start + 2, pan), 110)
  window.setTimeout(() => playWoodKnock(start + 4, pan + 0.12), 220)
  noteCursor = (start + 3) % scale.length
}

export function playChickChirp(high = false, pan = 0) {
  const c = getCtx()
  if (!c) return
  const chirp = (offset: number, startHz: number, endHz: number) => {
    const t0 = c.currentTime + offset
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(startHz, t0)
    osc.frequency.exponentialRampToValueAtTime(endHz, t0 + 0.055)
    osc.frequency.exponentialRampToValueAtTime(endHz * 0.92, t0 + 0.09)
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.linearRampToValueAtTime(0.085, t0 + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095)
    osc.connect(gain)
    connectOut(c, gain, pan)
    osc.start(t0)
    osc.stop(t0 + 0.11)
  }
  const base = high ? 1560 : 1380
  const peak = high ? 2040 : 1780
  chirp(0, base, peak)
  chirp(0.115, base * 1.06, peak * 1.05)
}

export function playGravelStep(pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const dur = 0.068
  const len = Math.floor(c.sampleRate * dur)
  const buffer = c.createBuffer(1, len, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) {
    const env = Math.sin((i / len) * Math.PI)
    data[i] = (Math.random() * 2 - 1) * env
  }
  const src = c.createBufferSource()
  src.buffer = buffer

  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.15
  const jitter = 0.9 + Math.random() * 0.22
  filter.frequency.setValueAtTime(1220 * jitter, now)
  filter.frequency.exponentialRampToValueAtTime(680 * jitter, now + dur)

  const gain = c.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.055, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

  src.connect(filter)
  filter.connect(gain)
  connectOut(c, gain, pan)
  src.start(now)
  src.stop(now + dur + 0.02)
}

export type FeedSoundKind = 'default' | 'chicks' | 'cats' | 'eagle' | 'horses'

export function playCatMeow(deep = false, pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const tri = c.createOscillator()
  const g = c.createGain()
  const triG = c.createGain()
  const f0 = deep ? 360 : 540
  const peak = deep ? 500 : 820
  const end = deep ? 280 : 480

  osc.type = 'sine'
  osc.frequency.setValueAtTime(f0, now)
  osc.frequency.exponentialRampToValueAtTime(peak, now + 0.11)
  osc.frequency.exponentialRampToValueAtTime(end, now + 0.34)

  tri.type = 'triangle'
  tri.frequency.setValueAtTime(f0 * 2, now)
  tri.frequency.exponentialRampToValueAtTime(peak * 2, now + 0.11)
  tri.frequency.exponentialRampToValueAtTime(end * 1.92, now + 0.34)
  triG.gain.setValueAtTime(0.22, now)

  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(deep ? 0.08 : 0.07, now + 0.045)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36)

  osc.connect(g)
  tri.connect(triG)
  triG.connect(g)
  connectOut(c, g, pan)
  osc.start(now)
  tri.start(now)
  osc.stop(now + 0.38)
  tri.stop(now + 0.38)
}

export function playHorseWhinny(pan = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime
  const osc = c.createOscillator()
  const lfo = c.createOscillator()
  const lfoG = c.createGain()
  const g = c.createGain()

  osc.type = 'triangle'
  osc.frequency.setValueAtTime(520, now)
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.12)
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.42)

  lfo.type = 'sine'
  lfo.frequency.setValueAtTime(18, now)
  lfoG.gain.setValueAtTime(34, now)
  lfo.connect(lfoG)
  lfoG.connect(osc.frequency)

  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(0.075, now + 0.04)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46)

  osc.connect(g)
  connectOut(c, g, pan)
  lfo.start(now)
  osc.start(now)
  lfo.stop(now + 0.48)
  osc.stop(now + 0.48)
}

export function playFeedSequence(kind: FeedSoundKind = 'default', pan = 0) {
  const c = getCtx()
  if (!c) return

  // Soft toss upward pop
  const now = c.currentTime
  const toss = c.createOscillator()
  const tossG = c.createGain()
  toss.type = 'sine'
  toss.frequency.setValueAtTime(320, now)
  toss.frequency.exponentialRampToValueAtTime(640, now + 0.085)
  tossG.gain.setValueAtTime(0.0001, now)
  tossG.gain.linearRampToValueAtTime(0.09, now + 0.012)
  tossG.gain.exponentialRampToValueAtTime(0.0001, now + 0.095)
  toss.connect(tossG)
  connectOut(c, tossG, pan)
  toss.start(now)
  toss.stop(now + 0.11)

  const munchPop = (delayMs: number, pitchScale: number) => {
    window.setTimeout(() => {
      const ctx2 = getCtx()
      if (!ctx2) return
      const t0 = ctx2.currentTime
      const osc = ctx2.createOscillator()
      const gain = ctx2.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(460 * pitchScale, t0)
      osc.frequency.exponentialRampToValueAtTime(260 * pitchScale, t0 + 0.06)
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.009)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.068)
      osc.connect(gain)
      connectOut(ctx2, gain, pan)
      osc.start(t0)
      osc.stop(t0 + 0.08)

      const len = Math.floor(ctx2.sampleRate * 0.045)
      const buf = ctx2.createBuffer(1, len, ctx2.sampleRate)
      const ch = buf.getChannelData(0)
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI)
      const nsrc = ctx2.createBufferSource()
      nsrc.buffer = buf
      const flt = ctx2.createBiquadFilter()
      flt.type = 'bandpass'
      flt.Q.value = 1.4
      flt.frequency.setValueAtTime(1600 * pitchScale, t0)
      const ng = ctx2.createGain()
      ng.gain.setValueAtTime(0.045, t0)
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045)
      nsrc.connect(flt)
      flt.connect(ng)
      connectOut(ctx2, ng, pan)
      nsrc.start(t0)
      nsrc.stop(t0 + 0.05)
    }, delayMs)
  }

  munchPop(520, 1.0)
  munchPop(820, 1.08)
  munchPop(1120, 0.96)

  window.setTimeout(() => {
    if (kind === 'chicks') {
      playChickChirp(true, pan + 0.12)
      window.setTimeout(() => playChickChirp(false, pan - 0.12), 140)
    } else if (kind === 'cats') {
      playCatMeow(false, pan - 0.14)
      window.setTimeout(() => playCatMeow(false, pan + 0.14), 190)
    } else if (kind === 'eagle') {
      playCatMeow(true, pan)
    } else if (kind === 'horses') {
      playHorseWhinny(pan)
    } else {
      playBellChime(4, pan)
      window.setTimeout(() => playBellChime(6, pan), 110)
    }
  }, 1680)
}



