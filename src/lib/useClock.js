import { onBeforeUnmount, ref } from 'vue'

// 動畫時鐘：play(秒數) 從 0 跑到底。動畫就是教學內容，所以使用者自己按的一律播；
// 自動播放的（auto）遇到系統設定「減少動態效果」才直接跳到結尾。
export function useClock() {
  const time = ref(0)
  const playing = ref(false)
  let raf = 0
  let finish = null

  function stop() {
    cancelAnimationFrame(raf)
    playing.value = false
    finish = null
  }
  function play(duration, { rate = 1, auto = false, onEnd } = {}) {
    stop()
    finish = onEnd
    const done = () => {
      time.value = duration
      playing.value = false
      const cb = finish
      finish = null
      cb?.()
    }
    if (auto && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return done()
    time.value = 0
    playing.value = true
    let start = null
    const tick = (now) => {
      start ??= now
      const t = ((now - start) / 1000) * rate
      if (t >= duration) return done()
      time.value = t
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  onBeforeUnmount(stop)
  return { time, playing, play, stop }
}
