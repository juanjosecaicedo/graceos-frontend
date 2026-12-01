let lastSoundPlayedAt = 0;

/**
 * Reproduce un tono de notificación suave y elegante utilizando la Web Audio API.
 * No requiere archivos externos, garantizando compatibilidad y cero latencia.
 */
export function playNotificationSound(): void {
  if (typeof window === 'undefined') return;

  const nowMs = Date.now();
  if (nowMs - lastSoundPlayedAt < 400) {
    return;
  }
  lastSoundPlayedAt = nowMs;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()

    // Si el contexto está suspendido (políticas de autoplay), intentamos reanudarlo
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    const now = ctx.currentTime

    // Nota 1 (C6 - 1046.5 Hz)
    const osc1 = ctx.createOscillator()
    const gain1 = ctx.createGain()

    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(1046.5, now)

    gain1.gain.setValueAtTime(0, now)
    gain1.gain.linearRampToValueAtTime(0.2, now + 0.02)
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

    osc1.connect(gain1)
    gain1.connect(ctx.destination)

    osc1.start(now)
    osc1.stop(now + 0.25)

    // Nota 2 más aguda y brillante (E6 - 1318.5 Hz)
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()

    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(1318.5, now + 0.1)

    gain2.gain.setValueAtTime(0, now + 0.1)
    gain2.gain.linearRampToValueAtTime(0.25, now + 0.12)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45)

    osc2.connect(gain2)
    gain2.connect(ctx.destination)

    osc2.start(now + 0.1)
    osc2.stop(now + 0.45)

    // Limpieza del contexto
    setTimeout(() => {
      ctx.close().catch(() => {})
    }, 600)
  } catch (err) {
    console.warn('No se pudo reproducir el sonido de notificación:', err)
  }
}
