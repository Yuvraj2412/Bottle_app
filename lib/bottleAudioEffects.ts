// Gentle procedural Web Audio SFX for popping a bottle cork and unrolling parchment
export function playCorkPopSound(): void {
  if (typeof window === 'undefined') return
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    // Soft resonant cork "thwop" pitch drop + tiny air pop
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045)
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.11)

    oscGain.gain.setValueAtTime(0.001, now)
    oscGain.gain.linearRampToValueAtTime(0.22, now + 0.025)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.13)

    // Brief parchment paper whisper burst right after pop
    const bufLen = Math.floor(ctx.sampleRate * 0.16)
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf

    const hp = ctx.createBiquadFilter()
    hp.type = 'bandpass'
    hp.frequency.value = 1800
    hp.Q.value = 0.9

    const nGain = ctx.createGain()
    nGain.gain.value = 0.14

    noise.connect(hp)
    hp.connect(nGain)
    nGain.connect(ctx.destination)
    noise.start(now + 0.06)

    window.setTimeout(() => {
      void ctx.close().catch(() => {})
    }, 450)
  } catch {
    // Ignore autoplay or Web Audio blocks silently
  }
}
