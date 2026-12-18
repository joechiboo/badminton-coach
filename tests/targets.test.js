import { expect, it } from 'vitest'
import { COURT, serviceBox } from '../src/lib/court.js'
import { judge, simulate } from '../src/lib/flight.js'
import { targets } from '../src/lib/targets.js'

const get = (id) => targets.find((t) => t.id === id)
const over = (t) => t.flight.netHeight - COURT.netCenter

it('推薦的落點都在斜對面的發球區裡', () => {
  for (const t of targets.filter((x) => x.good)) {
    const b = serviceBox('far', 'right', t.mode)
    const end = t.flight.points.at(-1)
    expect(judge(t.flight, t.mode).result, t.id).toBe('good')
    expect(end.z).toBeGreaterThan(b.x)
    expect(end.z).toBeLessThan(b.x + b.w)
  }
})

it('短球過網高度在 10 到 20 公分（新北市教材的建議）', () => {
  for (const id of ['tee', 'corner']) {
    expect(over(get(id))).toBeGreaterThan(0.1)
    expect(over(get(id))).toBeLessThan(0.2)
  }
})

it('兩個不好的例子：一個沒過線，一個有進但太高', () => {
  expect(judge(get('under').flight).result).toBe('short')
  expect(judge(get('pop').flight).result).toBe('good')
  expect(over(get('pop'))).toBeGreaterThan(0.8)
})

it('短球和單打高遠球都能拿三顆星，太高的短球不行', () => {
  expect(judge(get('tee').flight)).toMatchObject({ kind: 'low', stars: 3 })
  expect(judge(get('high').flight)).toMatchObject({ kind: 'high', stars: 3 })
  expect(judge(get('pop').flight).stars).toBe(1)
})

it('遊戲裡力量 20、角度 50 是三顆星的高遠球，但雙打會出界', () => {
  const f = simulate({ speed: 5 * 1.1 ** 19, angle: 50 })
  expect(judge(f)).toMatchObject({ kind: 'high', stars: 3 })
  expect(judge(f, 'doubles').result).toBe('long')
})
