<script setup>
import { computed, ref } from 'vue'
import CourtTop from '../components/CourtTop.vue'
import { COURT, HALF, sideForScore } from '../lib/court.js'
import { newGame, serveInfo, winRally } from '../lib/doubles.js'

const tabs = [
  { id: 'singles', name: '單打（1 對 1）' },
  { id: 'doubles', name: '雙打（2 對 2）' },
  { id: 'order', name: '進階：雙打換誰發球' },
]
const tab = ref('singles')
const phase = ref('serve') // serve 發球時 / rally 打起來以後
const mode = computed(() => (tab.value === 'singles' ? 'singles' : 'doubles'))

const info = {
  singles: {
    serve: ['發球區：窄窄長長', '左右看裡面的邊線，後面可以到最後的底線。所以單打可以發短球，也可以發又高又遠的球。'],
    rally: ['打起來以後：還是窄窄長長', '整場都用裡面的邊線，兩邊的細長條不能用。只有你一個人，要前後跑得快。'],
  },
  doubles: {
    serve: ['發球區：寬寬短短', '左右看外面的邊線，可是後面只能到「倒數第二條」線。發太遠會出界，所以雙打最常發短球。'],
    rally: ['打起來以後：整個場地都能用', '球一發過去，後面那條就不算了，打到最後的底線都是界內。兩個人要分工，一起守全場。'],
  },
}

const me = '#e5484d'
const foe = '#2b5fa8'
const X = 1.35
const people = computed(() => {
  if (tab.value === 'order') return orderPeople.value
  const rally = phase.value === 'rally'
  if (mode.value === 'singles')
    return rally
      ? [{ id: 'A', name: '我', x: 0, y: 3.7, fill: me }, { id: 'C', name: '對手', x: 0, y: -3.7, fill: foe }]
      : [{ id: 'A', name: '我', x: 0.75, y: 2.6, fill: me }, { id: 'C', name: '對手', x: -X, y: -3.6, fill: foe }]
  return [
    { id: 'A', name: '我', x: rally ? X : 0.75, y: rally ? 3.9 : 2.6, fill: me },
    { id: 'B', name: '隊友', x: rally ? -X : -0.7, y: rally ? 3.9 : 4.2, fill: me },
    { id: 'C', name: '對手', x: -X, y: rally ? -3.9 : -2.9, fill: foe },
    { id: 'D', name: '對手', x: X, y: rally ? -3.9 : -4.4, fill: foe },
  ]
})

// 打起來以後的界內範圍
const area = computed(() => {
  if (tab.value === 'order' || phase.value === 'serve') return null
  const w = mode.value === 'singles' ? COURT.singlesWidth : COURT.width
  return { x: -w / 2, y: -HALF, width: w, height: COURT.length }
})

// 進階：誰發球
const game = ref(newGame())
const last = ref('')
const names = { A: '我', B: '隊友', C: '小藍', D: '小天' }
const now = computed(() => serveInfo(game.value))
const orderPeople = computed(() => {
  const list = []
  for (const team of ['us', 'them']) {
    for (const side of ['right', 'left']) {
      const id = game.value[team][side]
      const sx = (side === 'right' ? 1 : -1) * (team === 'us' ? 1 : -1)
      list.push({ id, name: names[id], x: sx * X, y: (team === 'us' ? 1 : -1) * 3.2, fill: team === 'us' ? me : foe, ring: id === now.value.server })
    }
  }
  return list.sort((a, b) => a.id.localeCompare(b.id))
})
const why = computed(() => {
  const g = game.value
  const score = g[g.serving].score
  const who = g.serving === 'us' ? '我們' : '對手'
  return `${who}有 ${score} 分，是${score % 2 ? '單數' : '雙數'}，所以由站${sideForScore(score) === 'right' ? '右邊' : '左邊'}的「${names[now.value.server]}」發給斜對面的「${names[now.value.receiver]}」。`
})
function win(team) {
  game.value = winRally(game.value, team)
  const who = team === 'us' ? '我們' : '對手'
  last.value = game.value.swapped ? `${who}發球又得分：兩個人左右互換，同一個人繼續發。` : `${who}把發球權搶過來了：站的位置不用換。`
}
function reset() {
  game.value = newGame()
  last.value = ''
}

// 從下往上發時，from 是我這邊；對手發球時兩格一樣是對角線，只是方向相反
const boxes = computed(() => {
  if (tab.value === 'order') {
    const s = now.value.side
    return { from: s, to: s, flip: game.value.serving === 'them' }
  }
  return phase.value === 'serve' ? { from: 'right', to: 'right', flip: false } : { from: '', to: '', flip: false }
})
</script>

<template>
  <div class="split">
    <CourtTop :mode="mode" :from="boxes.from" :to="boxes.to" :flip="boxes.flip" :area="area" :people="people" />
    <div class="talk">
      <h2>單打和雙打，線不一樣！</h2>
      <div class="chips">
        <button v-for="t in tabs" :key="t.id" :class="{ on: t.id === tab }" :aria-pressed="t.id === tab" @click="tab = t.id">{{ t.name }}</button>
      </div>

      <template v-if="tab !== 'order'">
        <div class="chips">
          <button :class="{ on: phase === 'serve' }" :aria-pressed="phase === 'serve'" @click="phase = 'serve'">發球的時候</button>
          <button :class="{ on: phase === 'rally' }" :aria-pressed="phase === 'rally'" @click="phase = 'rally'">打起來以後</button>
        </div>
        <div class="card" aria-live="polite">
          <h3>{{ info[tab][phase][0] }}</h3>
          <p>{{ info[tab][phase][1] }}</p>
        </div>
        <table>
          <thead>
            <tr><th></th><th>單打</th><th>雙打</th></tr>
          </thead>
          <tbody>
            <tr><th>發球區</th><td>窄、長</td><td>寬、短</td></tr>
            <tr><th>打起來以後</th><td>窄、長</td><td>寬、長（全場）</td></tr>
            <tr><th>場地寬</th><td>5.18 公尺</td><td>6.1 公尺</td></tr>
          </tbody>
        </table>
        <p class="small">黃色就是球可以落下的地方。</p>
      </template>

      <template v-else>
        <div class="card score">
          <span>我們</span><strong>{{ game.us.score }}</strong><span>比</span><strong>{{ game.them.score }}</strong><span>對手</span>
        </div>
        <div aria-live="polite">
          <p v-if="last"><b>{{ last }}</b></p>
          <p>{{ why }}</p>
        </div>
        <div class="row">
          <button class="main" @click="win('us')">我們得分</button>
          <button class="main" @click="win('them')">對手得分</button>
          <button @click="reset">從 0 比 0 開始</button>
        </div>
        <ul class="rules">
          <li>看<b>發球那一隊</b>的分數：雙數右邊發，單數左邊發</li>
          <li>自己發球又得分，<b>才</b>左右互換</li>
          <li>黃色圈圈是現在發球的人</li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
table {
  border-collapse: collapse;
  width: 100%;
  background: var(--panel);
}
th,
td {
  padding: 6px 10px;
  border: 2px solid var(--line);
  text-align: left;
}
</style>
