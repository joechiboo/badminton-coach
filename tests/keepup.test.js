import { expect, it } from 'vitest'
import { BEAT, faceOf, keepUpFrame } from '../src/lib/keepup.js'

it('每一下拍到球的瞬間，球剛好在拍面上', () => {
  for (const style of ['fore', 'back', 'alternate', 'crouch']) {
    for (let n = 0; n < 8; n++) {
      const f = keepUpFrame(style, n * BEAT)
      expect(f.hits).toBe(n + 1)
      expect(f.shuttle.y - f.pose.head.y).toBeCloseTo(0.06, 5)
    }
  }
})

it('球在空中時不會穿過球拍', () => {
  for (const style of ['fore', 'crouch']) {
    for (let t = 0; t < 8 * BEAT; t += 0.01) {
      const f = keepUpFrame(style, t)
      expect(f.shuttle.y).toBeGreaterThan(f.pose.head.y)
    }
  }
})

it('手心手背輪流', () => {
  expect([0, 1, 2, 3].map((n) => faceOf('alternate', n))).toEqual(['fore', 'back', 'fore', 'back'])
})
