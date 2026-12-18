<script setup>
import { computed, ref } from 'vue'
import SideView from '../components/SideView.vue'
import ThumbGrip from '../components/ThumbGrip.vue'
import { simulate } from '../lib/flight.js'
import { HIT_AT } from '../lib/pose.js'
import { useClock } from '../lib/useClock.js'

const moves = [
  { pose: 'grip', name: '按', title: '大拇指按一個讚', text: '大拇指平平按在握把寬的那一面，其他手指輕輕包住，不要捏很緊。拿拍子那邊的腳站前面。' },
  { pose: 'hold', name: '拿', title: '球拿在拍子前面', text: '拍頭朝下。另一隻手捏住羽毛，球頭對著拍子，放在肚子前面。' },
  { pose: 'back', name: '拉', title: '往後拉一點點', text: '拍子只要往肚子拉一點點就好，不用大力揮。' },
  { pose: 'through', name: '推', title: '往前推出去', text: '用大拇指把拍子往前推，直接打手上的球，不用先把球丟起來。推完把拍子舉起來，準備接下一球。' },
]
const flight = simulate({ speed: 8.6, angle: 40 })
// 寬螢幕把鏡頭拉遠一點，圖才不會高到把說明擠出畫面
const narrow = window.matchMedia('(max-width: 640px)').matches
const TOTAL = HIT_AT + flight.duration + 0.4
const index = ref(0)
const { time, playing, play, stop } = useClock()
const watching = ref(false)
const move = computed(() => moves[index.value])

function show(i) {
  stop()
  watching.value = false
  index.value = i
}
function watchIt(rate) {
  watching.value = true
  play(TOTAL, { rate })
}
</script>

<template>
  <div class="stack">
    <h2>反手發短球：按、拿、拉、推</h2>
    <SideView
      :flight="flight"
      :time="time"
      :pose="watching ? '' : move.pose"
      :view-width="watching ? 6.4 : narrow ? 3.4 : 5.4"
      :view-height="watching ? 2.6 : 2.1"
      :start-x="watching ? -3 : -3.1"
      trail
      label="小朋友反手發短球的側面動作"
    />
    <div class="chips">
      <button v-for="(m, i) in moves" :key="m.name" :class="{ on: !watching && i === index }" :aria-pressed="!watching && i === index" @click="show(i)">{{ i + 1 }}. {{ m.name }}</button>
      <button class="main" @click="watchIt(1)">看整個動作</button>
      <button @click="watchIt(0.25)">慢動作</button>
    </div>
    <div v-if="!watching" class="card move" aria-live="polite">
      <div>
        <h3>{{ move.title }}</h3>
        <p>{{ move.text }}</p>
      </div>
      <ThumbGrip v-if="index === 0" />
    </div>
    <div v-else class="card">
      <h3>看球飛的樣子</h3>
      <p>好的短球會<b>低低地</b>從網子上面過去，一過前發球線就掉下來，對手很難用力打。</p>
      <p v-if="!playing" class="small">沒看清楚？按「慢動作」再看一次。</p>
    </div>
    <details class="card">
      <summary>為什麼先學反手，不是正手？</summary>
      <p><b>反手：</b>球拿在拍子前面，輕輕推就打得到，不容易揮空。</p>
      <p><b>正手：</b>要先放開球，再揮拍去打正在掉下來的球。太早或太晚都會打不到，所以比較難。</p>
      <p>正手可以把球發得又高又遠，單打很好用，之後也會學。如果反手一直推不過網，先用正手發也可以！</p>
    </details>
  </div>
</template>

<style scoped>
.move {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.move > div {
  flex: 1 1 240px;
}
.move > svg {
  flex: 0 1 240px;
}
</style>
