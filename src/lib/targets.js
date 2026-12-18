// 推薦的發球弧度和落點。從自己的右邊發到斜對面。
// 落點：x 是離網子多遠，z 是左右（負的是畫面左邊）。
import { CONTACT, RIVAL_X, aimAt } from './flight.js'

const short = { ...CONTACT, z: 0.35 }
const deep = { x: -2.9, y: 0.8, z: 0.5 } // 發高遠球站後面一點

export const RIVAL = { x: RIVAL_X, z: -1.95 }

export const targets = [
  {
    id: 'tee', no: '1', good: true, name: '短球到 T 字點', tag: '先練這個', mode: 'singles',
    from: short, to: { x: 2.25, z: -0.35 }, angle: 38,
    arc: '貼著網子過去，過網時只比網子高一個手掌。',
    why: '這裡離你最近，最容易發準。球又低又短，對手只能從下面往上打，沒辦法用力殺球。',
  },
  {
    id: 'corner', no: '2', good: true, name: '短球到外面角落', tag: '第 1 個會了再練', mode: 'singles',
    from: short, to: { x: 2.3, z: -2.3 }, angle: 32,
    arc: '一樣低低的，可是要飛斜一點、遠一點。',
    why: '對手要往旁邊跑才接得到。不要每次都發這裡，偶爾用才有效。',
  },
  {
    id: 'flick', no: '3', good: true, name: '雙打偷襲後面', tag: '進階', mode: 'doubles',
    from: short, to: { x: 5.5, z: -0.8 }, angle: 43,
    arc: '從對手頭上飛過去，掉在雙打後面那條線前面。',
    why: '準備動作跟短球一模一樣，最後才突然加力。對手以為是短球衝上來，就會來不及退後。',
  },
  {
    id: 'high', no: '4', good: true, name: '單打高遠球', tag: '學會正手再練', mode: 'singles', stance: 'finish',
    from: deep, to: { x: 6.35, z: -0.7 }, angle: 47,
    arc: '飛得又高又遠，最後幾乎直直掉下來，落在底線前面。',
    why: '把對手趕到最後面，他離網子很遠，就不容易得分。落點靠近中線，對手能打的角度比較小。',
  },
  {
    id: 'under', no: '×', good: false, name: '太短：沒過線', tag: '這樣會失誤', mode: 'singles',
    from: short, to: { x: 1.5, z: -0.5 }, angle: 44,
    arc: '過網了，可是掉在前發球線的前面。',
    why: '球一定要「過線」才算。沒過線就是失誤，對手直接得 1 分。',
  },
  {
    id: 'pop', no: '×', good: false, name: '太高：送給對手', tag: '這樣會被殺球', mode: 'singles',
    from: short, to: { x: 3.3, z: -0.85 }, angle: 50,
    arc: '高高地飄過網子，慢慢掉在對手面前。',
    why: '落點有進，可是對手可以等在那裡，從上面用力往下殺！',
  },
].map((t) => {
  const flight = aimAt(t)
  return { ...t, flight, apex: Math.max(...flight.points.map((p) => p.y)) }
})
