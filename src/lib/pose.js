// 反手發短球的側面姿勢。單位公尺，以兩腳中間為 x = 0，面向右邊（網子）。
// hand：拿拍的手；head：拍頭中心；off：拿球的手；lean：身體前傾
const lerp = (a, b, k) => a + (b - a) * k
const mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) })

export const POSES = {
  grip: { hand: { x: 0.36, y: 0.96 }, head: { x: 0.58, y: 1.31 }, off: { x: 0.3, y: 0.78 }, lean: 0 },
  hold: { hand: { x: 0.36, y: 1.08 }, head: { x: 0.41, y: 0.7 }, off: { x: 0.53, y: 0.84 }, lean: 0 },
  back: { hand: { x: 0.31, y: 1.07 }, head: { x: 0.25, y: 0.7 }, off: { x: 0.53, y: 0.84 }, lean: 0 },
  hit: { hand: { x: 0.37, y: 1.08 }, head: { x: 0.43, y: 0.71 }, off: { x: 0.5, y: 0.88 }, lean: 0.01 },
  through: { hand: { x: 0.41, y: 1.07 }, head: { x: 0.74, y: 0.89 }, off: { x: 0.34, y: 0.86 }, lean: 0.03 },
  // 正手發完高遠球，拍子順勢揮到上面
  finish: { hand: { x: 0.26, y: 1.3 }, head: { x: 0.1, y: 1.72 }, off: { x: 0.3, y: 1.0 }, lean: 0.03 },
  up: { hand: { x: 0.4, y: 1.05 }, head: { x: 0.64, y: 1.4 }, off: { x: 0.28, y: 0.86 }, lean: 0 },
}

// 揮拍時間表（秒）。HIT_AT 是打到球的瞬間，球從這時候開始飛。
export const HIT_AT = 0.75
const SWING = [
  [0, 'hold'],
  [0.15, 'hold'],
  [0.6, 'back'],
  [HIT_AT, 'hit'],
  [0.95, 'through'],
  [1.5, 'up'],
]

export function blend(a, b, k) {
  const s = k * k * (3 - 2 * k)
  return {
    hand: mix(a.hand, b.hand, s),
    head: mix(a.head, b.head, s),
    off: mix(a.off, b.off, s),
    lean: lerp(a.lean, b.lean, s),
  }
}

export function swingPose(t) {
  if (t <= 0) return POSES.hold
  for (let i = 1; i < SWING.length; i++) {
    const [t1, name] = SWING[i]
    const [t0, prev] = SWING[i - 1]
    if (t <= t1) return blend(POSES[prev], POSES[name], (t - t0) / (t1 - t0))
  }
  return POSES.up
}

// 兩段式手臂：給肩膀和手的位置，算出手肘在哪
export function elbow(shoulder, hand, upper, lower, bend) {
  const dx = hand.x - shoulder.x
  const dy = hand.y - shoulder.y
  const d = Math.min(Math.hypot(dx, dy), upper + lower - 0.001)
  const a = (upper * upper - lower * lower + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, upper * upper - a * a)) * bend
  return { x: shoulder.x + (a * dx - h * dy) / d, y: shoulder.y + (a * dy + h * dx) / d }
}
