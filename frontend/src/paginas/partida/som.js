let contexto = null

/**
 * Toque curto de fim de rodada (arpejo de quatro notas), sintetizado no navegador:
 * sem arquivo de áudio para baixar ou licenciar. Sem Web Audio, fica em silêncio.
 * O navegador só libera o som depois de um clique na página (no telão, "Iniciar" já conta).
 */
export function tocarFimDeRodada() {
  const Contexto = window.AudioContext ?? window.webkitAudioContext
  if (!Contexto) return
  contexto ??= new Contexto()
  contexto.resume?.()
  const inicio = contexto.currentTime + 0.02
  // Dó, Mi, Sol, Dó (uma oitava acima)
  ;[523.25, 659.25, 783.99, 1046.5].forEach((frequencia, i) => {
    const oscilador = contexto.createOscillator()
    const volume = contexto.createGain()
    const t = inicio + i * 0.11
    oscilador.type = 'triangle'
    oscilador.frequency.value = frequencia
    volume.gain.setValueAtTime(0.0001, t)
    volume.gain.exponentialRampToValueAtTime(0.25, t + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
    oscilador.connect(volume).connect(contexto.destination)
    oscilador.start(t)
    oscilador.stop(t + 0.5)
  })
}
