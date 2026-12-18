import { describe, expect, it } from 'vitest'
import { boxCenter, serviceBox, sideForScore } from '../src/lib/court.js'
import { CONTACT, judge, simulate } from '../src/lib/flight.js'

describe('發球站位', () => {
  it('雙數站右邊、單數站左邊', () => {
    expect([0, 1, 2, 7, 14].map(sideForScore)).toEqual(['right', 'left', 'right', 'left', 'right'])
  })
  it('自己的右邊在畫面右邊，對手的右邊在畫面左邊，所以是對角線', () => {
    for (const side of ['right', 'left']) {
      const a = boxCenter(serviceBox('near', side))
      const b = boxCenter(serviceBox('far', side))
      expect(Math.sign(a.x)).toBe(side === 'right' ? 1 : -1)
      expect(Math.sign(b.x)).toBe(-Math.sign(a.x))
      expect(a.y > 0 && b.y < 0).toBe(true)
    }
  })
  it('單打發球區窄而長，雙打寬而短', () => {
    const s = serviceBox('far', 'right', 'singles')
    const d = serviceBox('far', 'right', 'doubles')
    expect([s.w, s.h].map((n) => +n.toFixed(2))).toEqual([2.59, 4.72])
    expect([d.w, d.h].map((n) => +n.toFixed(2))).toEqual([3.05, 3.96])
  })
})

describe('發球飛行', () => {
  const r = (speed, angle) => judge(simulate({ speed, angle })).result
  it('四種結果都打得出來', () => {
    expect(r(6, 40)).toBe('net')
    expect(r(8, 50)).toBe('short')
    expect(r(8.6, 40)).toBe('good')
    expect(r(30, 40)).toBe('long')
  })
  it('示範的短球是三顆星', () => {
    expect(judge(simulate({ speed: 8.6, angle: 40 })).stars).toBe(3)
  })
  it('擊球點低於規則上限 1.15 公尺', () => {
    expect(CONTACT.y).toBeLessThan(1.15)
  })
  it('遊戲滑桿範圍內，每種角度的結果只會從掛網、太短、好球變到出界', () => {
    const order = { net: 0, short: 1, good: 2, long: 3 }
    for (let angle = 40; angle <= 60; angle += 5) {
      const seq = Array.from({ length: 20 }, (_, i) => order[r(5 * 1.1 ** i, angle)])
      const tail = seq.slice(seq.lastIndexOf(0) + 1)
      expect(tail).toEqual([...tail].sort((a, b) => a - b))
      expect(seq).toContain(2)
    }
  })
})
