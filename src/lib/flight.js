// 羽球的飛行：重力加上跟速度平方成正比的空氣阻力。
// 座標：網子在 x = 0，發球的人在 x < 0，y 是離地高度，z 是左右（正的是自己的右邊）。單位公尺、秒。
import { COURT, longService } from './court.js'

const G = 9.81
const TERMINAL = 6.8 // 羽球落下的終端速度，約 6.8 m/s
const DT = 1 / 240

// 站在前發球線後面，球大約在肚子前面被打到
export const SERVER_X = -2.27
export const CONTACT = { x: SERVER_X + 0.46, y: 0.76 }

// angle 是往上的角度，yaw 是往右偏的角度（度）
export function simulate({ speed, angle, yaw = 0, from = CONTACT }) {
  const rad = (angle * Math.PI) / 180
  const side = Math.tan((yaw * Math.PI) / 180)
  const { x: x0, z: z0 = 0 } = from
  let { x, y } = from
  // 左右和前後的速度比例固定，所以 z 直接由 x 換算
  const zAt = (px) => z0 + (px - x0) * side
  const spread = Math.hypot(1, side)
  let vx = (speed * Math.cos(rad)) / spread
  let vy = speed * Math.sin(rad)
  let t = 0
  let netHeight = null
  const points = [{ t, x, y, z: z0, vx, vy }]
  while (y > 0 && t < 6) {
    const v = Math.hypot(vx * spread, vy)
    const k = (G * v) / (TERMINAL * TERMINAL)
    const px = x
    const py = y
    vx -= k * vx * DT
    vy -= (G + k * vy) * DT
    x += vx * DT
    y += vy * DT
    t += DT
    if (px < 0 && x >= 0) {
      netHeight = py + ((y - py) * -px) / (x - px)
      if (netHeight <= COURT.netCenter) {
        // 打到網子：沿著網子掉下來
        const z = zAt(0)
        points.push({ t, x: -0.04, y: netHeight, z, vx: 0, vy: 0 })
        const fall = Math.sqrt((2 * netHeight) / G)
        for (let s = DT; s < fall; s += DT) {
          points.push({ t: t + s, x: -0.06, y: netHeight - (G * s * s) / 2, z, vx: 0, vy: -1 })
        }
        points.push({ t: t + fall, x: -0.06, y: 0, z, vx: 0, vy: -1 })
        return { points, landing: -0.06, netHeight, hitNet: true, duration: t + fall }
      }
    }
    points.push({ t, x, y: Math.max(0, y), z: zAt(x), vx, vy })
  }
  return { points, landing: x, netHeight, hitNet: false, duration: t }
}

// 固定往上的角度，找出剛好落在 to 的力量
export function aimAt({ from, to, angle }) {
  const yaw = (Math.atan2(to.z - from.z, to.x - from.x) * 180) / Math.PI
  let lo = 3
  let hi = 80
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (simulate({ speed: mid, angle, yaw, from }).landing < to.x) lo = mid
    else hi = mid
  }
  return simulate({ speed: hi, angle, yaw, from })
}

export function at(flight, t) {
  const i = Math.min(flight.points.length - 1, Math.max(0, Math.round(t / DT)))
  return flight.points[i]
}

// 對手站的位置，以及他舉起拍子大約碰得到的高度
export const RIVAL_X = 3.1
const REACH = 2.6

// 判定發球。result：net 掛網、short 沒過前發球線、long 太遠、good 好球
// 好球有兩種拿滿三顆星的方式（kind）：
//   low  短球：過網低、落點貼著前發球線
//   high 高遠球：落在後發球線前 1 公尺內、飛過對手頭上碰不到的高度
export function judge(flight, mode = 'singles') {
  if (flight.hitNet) return { result: 'net', stars: 0 }
  if (flight.landing < COURT.shortService) return { result: 'short', stars: 0 }
  if (flight.landing > longService(mode)) return { result: 'long', stars: 0 }
  if (flight.landing >= longService(mode) - 1) {
    const over = flight.points.find((p) => p.x >= RIVAL_X).y > REACH
    return { result: 'good', kind: 'high', stars: over ? 3 : 2 }
  }
  const low = flight.netHeight - COURT.netCenter <= 0.35
  const close = flight.landing <= COURT.shortService + 1
  return { result: 'good', kind: 'low', low, close, stars: 1 + Number(low) + Number(close) }
}
