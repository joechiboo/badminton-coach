// 拍球不落地的動畫：每隔 BEAT 秒拍到一次球。單位公尺、秒。
const G = 9.81
const RISE = 0.85 // 球往上飛多高
export const BEAT = 2 * Math.sqrt((2 * RISE) / G)
const CONTACT_Y = 0.95
const HEAD_X = 0.68
const smooth = (k) => {
  const c = Math.min(1, Math.max(0, k))
  return c * c * (3 - 2 * c)
}

// 第 n 下用哪一面拍。alternate 是手心手背輪流
export const faceOf = (style, n) => (style === 'back' || (style === 'alternate' && n % 2 === 1) ? 'back' : 'fore')

// 蹲下再站起來，四拍一輪
const crouchAt = (style, t) => (style === 'crouch' ? 0.11 * (1 - Math.cos((2 * Math.PI * t) / (4 * BEAT))) : 0)

export function keepUpFrame(style, t) {
  const n = Math.floor(t / BEAT + 1e-9)
  const p = Math.max(0, t / BEAT - n)
  const crouch = crouchAt(style, t)
  const from = CONTACT_Y - crouchAt(style, n * BEAT)
  const to = CONTACT_Y - crouchAt(style, (n + 1) * BEAT)
  // 拍完往上送一點，再放低等球，碰球時正好往上
  const lift = p < 0.15 ? 0.09 * smooth(p / 0.15) : p < 0.75 ? 0.09 - 0.19 * smooth((p - 0.15) / 0.6) : -0.1 + 0.1 * smooth((p - 0.75) / 0.25)
  const y = CONTACT_Y - crouch + lift
  // 換面：球在空中時手肘從一邊轉到另一邊
  const dir = (i) => (faceOf(style, i) === 'back' ? 1 : -1)
  const bend = dir(n) + (dir(n + 1) - dir(n)) * smooth((p - 0.25) / 0.4)
  return {
    hits: n + 1,
    crouch,
    bend,
    pose: {
      hand: { x: HEAD_X - 0.4, y: y - 0.02 },
      head: { x: HEAD_X, y },
      off: { x: 0.24, y: 0.72 - crouch },
      lean: 0,
    },
    shuttle: {
      x: HEAD_X,
      y: from + (to - from) * p + 4 * RISE * p * (1 - p) + 0.06,
      // 球頭永遠朝著飛的方向：往上時朝上，過了最高點翻過來朝下
      angle: -90 + 180 * smooth((p - 0.42) / 0.2),
    },
  }
}
