<script setup>
import { computed, onMounted, ref } from 'vue'
import Kid from '../components/Kid.vue'
import Shuttle from '../components/Shuttle.vue'
import { BEAT, faceOf, keepUpFrame } from '../lib/keepup.js'
import { addRecord, records } from '../lib/practice.js'
import { useClock } from '../lib/useClock.js'

const styles = [
  { id: 'fore', name: '手心朝上', goal: 10, text: '手心朝上，像端盤子一樣。把球輕輕往上拍，拍到頭的上面一點點就好。' },
  { id: 'back', name: '手背朝上', goal: 10, text: '把拍子翻過來，手背朝上。大拇指平平按在握把下面，用它往上推。等一下反手發球就是這樣用力！' },
  { id: 'alternate', name: '輪流拍', goal: 10, text: '手心一下、手背一下。趁球還在空中，快快把拍子翻過來。' },
  { id: 'crouch', name: '邊拍邊蹲', goal: 5, text: '一邊拍球，一邊慢慢蹲下去，再慢慢站起來。眼睛一直看著球。' },
]
const BEATS = 8
const index = ref(0)
const style = computed(() => styles[index.value])
const { time, playing, play } = useClock()
const frame = computed(() => keepUpFrame(style.value.id, time.value))
const face = computed(() => (faceOf(style.value.id, frame.value.hits - 1) === 'back' ? '手背' : '手心'))
const watch = (auto = false) => play(BEATS * BEAT - 0.001, { auto })
onMounted(() => watch(true))

const count = ref(0)
const level = computed(() => `keepup-${style.value.id}`)
const best = computed(() => Math.max(0, ...records.value.filter((r) => r.level === level.value).map((r) => r.hits)))
const message = ref('')
const saved = ref(true)

function choose(i) {
  index.value = i
  count.value = 0
  message.value = ''
  watch()
}
function dropped() {
  const n = count.value
  const before = best.value
  saved.value = addRecord({ level: level.value, hits: n })
  const pass = n >= style.value.goal
  message.value = `連續 ${n} 下！${n > before && before > 0 ? '破紀錄了！' : ''}${pass ? (index.value < styles.length - 1 ? '過關，可以試下一招。' : '四招都會了，去學發球吧！') : '掉了沒關係，再來一次。'}`
  count.value = 0
}
</script>

<template>
  <div class="split">
    <svg class="stage" viewBox="-.75 -2.15 1.9 2.4" role="img" :aria-label="`小朋友拍球不落地：${style.name}`">
      <rect x="-.75" y="-2.15" width="1.9" height="2.15" fill="#dff1f7" />
      <rect x="-.75" y="0" width="1.9" height=".25" fill="#2a8f62" />
      <Kid :pose="frame.pose" :bend="frame.bend" :crouch="frame.crouch" />
      <Shuttle :x="frame.shuttle.x" :y="-frame.shuttle.y" :angle="frame.shuttle.angle" />
      <text x="-.66" y="-1.86" class="num">{{ frame.hits }}</text>
      <text x="-.66" y="-1.68" class="face">{{ face }}</text>
    </svg>

    <div class="talk">
      <h2>拍球不落地</h2>
      <p>把球一直往上拍，不要讓它掉下來。這樣手就會認識球拍，發球就不容易揮空！</p>
      <div class="chips">
        <button v-for="(s, i) in styles" :key="s.id" :class="{ on: i === index }" :aria-pressed="i === index" @click="choose(i)">{{ i + 1 }}. {{ s.name }}</button>
      </div>
      <div class="card">
        <h3>第 {{ index + 1 }} 招：{{ style.name }}</h3>
        <p>{{ style.text }}</p>
        <div class="row again"><button :disabled="playing" @click="watch()">再看一次動畫</button></div>
      </div>
      <div class="card">
        <h3>換你拍！目標連續 {{ style.goal }} 下</h3>
        <p class="small">請大人幫忙，拍到一下就按一下。</p>
        <div class="score">
          <span>現在</span><strong>{{ count }}</strong><span>下，最多 {{ best }} 下</span>
        </div>
        <div class="row">
          <button class="main big" @click="count++">拍到了</button>
          <button class="big" :disabled="!count" @click="dropped">球掉了</button>
        </div>
        <p class="feedback" aria-live="polite">{{ message }}</p>
        <p v-if="!saved" class="small">這次的成績沒有存起來（瀏覽器不讓網頁存資料）。</p>
      </div>
      <details class="card">
        <summary>一直掉怎麼辦？</summary>
        <p>手往前握，握在靠近拍頭的地方，會比較好控制。</p>
        <p>還是太難，就先用氣球練習。氣球飄得慢，比較好打到。</p>
        <p>每個人要離遠一點，不要打到別人。</p>
      </details>
    </div>
  </div>
</template>

<style scoped>
.stage {
  display: block;
  width: auto;
  max-width: 100%;
  height: min(62vh, 460px);
  margin: 0 auto;
  border-radius: 14px;
}
@media (max-width: 640px) {
  .stage {
    height: 38vh;
  }
}
.num {
  font-size: 0.34px;
  font-weight: 700;
  fill: #1f7a52;
}
.face {
  font-size: 0.13px;
  font-weight: 700;
  fill: #1d2b25;
}
.again {
  margin-top: 10px;
}
.feedback {
  margin-top: 8px;
}
</style>
