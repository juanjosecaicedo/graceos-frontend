import confetti from "canvas-confetti"

export function launchBirthdayConfetti() {
  const duration = 5000
  const end = Date.now() + duration
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }
  const rand = (min: number, max: number) => Math.random() * (max - min) + min
  const interval = window.setInterval(() => {
    const left = end - Date.now()
    if (left <= 0) return clearInterval(interval)
    const particleCount = 50 * (left / duration)
    confetti({ ...defaults, particleCount, origin: { x: rand(0.1, 0.3), y: Math.random() - 0.2 } })
    confetti({ ...defaults, particleCount, origin: { x: rand(0.7, 0.9), y: Math.random() - 0.2 } })
  }, 250)
}
