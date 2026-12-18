// 雙打的發球順序。us 是我們（下方），them 是對手（上方）。
// right / left 記錄現在誰站在自己那隊的右邊、左邊。
import { sideForScore } from './court.js'

export const newGame = () => ({
  us: { score: 0, right: 'A', left: 'B' },
  them: { score: 0, right: 'C', left: 'D' },
  serving: 'us',
  swapped: false,
})

const rival = (team) => (team === 'us' ? 'them' : 'us')

// 發球隊的分數決定從哪一邊發；站在那一邊的人發，對角線的人接
export function serveInfo(g) {
  const side = sideForScore(g[g.serving].score)
  return { side, server: g[g.serving][side], receiver: g[rival(g.serving)][side] }
}

export function winRally(g, team) {
  const t = { ...g[team], score: g[team].score + 1 }
  const keep = g.serving === team
  // 只有「自己發球又得分」的那一隊才左右互換
  if (keep) [t.right, t.left] = [t.left, t.right]
  return { ...g, [team]: t, serving: team, swapped: keep }
}
