import confetti from 'canvas-confetti'

const BRAND = ['#0059ff', '#37b0ff', '#009bff', '#ffcf4a', '#ff7eb6', '#7ee0a4']
const GOLD = ['#ffcf4a', '#ffb800', '#fff1b8', '#ff9f1a', '#ffffff']

/** 뽑기 결과 컨페티. 대형 상품이면 더 오래, 금색으로 */
export function celebrate(big: boolean) {
  const base = { disableForReducedMotion: true, zIndex: 1000, ticks: 260 }
  const colors = big ? GOLD : BRAND

  // 가운데에서 한 번 크게 터짐
  confetti({ ...base, particleCount: big ? 140 : 110, spread: 90, startVelocity: 48, origin: { y: 0.55 }, colors })

  // 양옆 아래에서 대각선으로 쏘아 올림
  const sides = () => {
    confetti({ ...base, particleCount: big ? 50 : 40, angle: 60, spread: 60, startVelocity: 60, origin: { x: 0, y: 0.85 }, colors })
    confetti({ ...base, particleCount: big ? 50 : 40, angle: 120, spread: 60, startVelocity: 60, origin: { x: 1, y: 0.85 }, colors })
  }
  window.setTimeout(sides, 180)

  if (big) {
    // 대형 상품: 1.2초 동안 양옆에서 계속 뿌림
    // 40ms 간격 고정 (requestAnimationFrame이면 120Hz 화면에서 2배로 뿌려져 너무 많았음)
    const end = performance.now() + 1200
    const stream = () => {
      confetti({ ...base, particleCount: 5, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors })
      confetti({ ...base, particleCount: 5, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors })
      if (performance.now() < end) window.setTimeout(stream, 40)
    }
    window.setTimeout(stream, 400)
  }
}
