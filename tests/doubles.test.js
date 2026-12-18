import { expect, it } from 'vitest'
import { newGame, serveInfo, winRally } from '../src/lib/doubles.js'

// 對照 BWF Shuttle Time 教師手冊第 93 頁的雙打發球範例
it('雙打發球順序跟 BWF 手冊的範例一致', () => {
  let g = newGame()
  const log = []
  const note = () => {
    const s = serveInfo(g)
    log.push(`${g.us.score}-${g.them.score} ${s.side} ${s.server}>${s.receiver}`)
  }
  note()
  for (const w of ['us', 'them', 'us', 'them', 'them', 'us', 'us']) {
    g = winRally(g, w)
    note()
  }
  expect(log).toEqual([
    '0-0 right A>C',
    '1-0 left A>D',
    '1-1 left D>A',
    '2-1 right B>C',
    '2-2 right C>B',
    '2-3 left C>A',
    '3-3 left A>C',
    '4-3 right A>D',
  ])
})
