<script setup>
import { computed, onMounted, ref } from 'vue'
import CourtTop from '../components/CourtTop.vue'
import { sideForScore } from '../lib/court.js'
import { useClock } from '../lib/useClock.js'

const zh = { left: '左邊', right: '右邊' }
const quiz = ref(false)

// 示範
const score = ref(0)
const { time, play, stop } = useClock()
const FLY = 1.6
const WAIT = 0.7
const side = computed(() => sideForScore(score.value))
const progress = computed(() => Math.min(1, Math.max(0, (time.value - WAIT) / FLY)))
const serve = (auto = false) => play(WAIT + FLY, { auto })
function setScore(n) {
  score.value = n
  serve()
}
onMounted(() => serve(true))

// 小考：先點站哪，再點發去哪
const NEED = 3
const q = ref(0)
const stage = ref('near')
const marks = ref({})
const message = ref('')
const right = ref(0)
const clean = ref(true)
const answer = computed(() => sideForScore(q.value))

function ask() {
  let n
  do n = Math.floor(Math.random() * 15)
  while (n === q.value)
  q.value = n
  stage.value = 'near'
  marks.value = {}
  message.value = ''
  clean.value = true
}
function startQuiz() {
  stop()
  quiz.value = true
  right.value = 0
  ask()
}
function backToDemo() {
  quiz.value = false
  serve()
}
function pick(s) {
  const key = `${stage.value}-${s}`
  if (s !== answer.value) {
    clean.value = false
    marks.value = { ...marks.value, [key]: 'bad' }
    message.value =
      stage.value === 'near'
        ? `再想想：${q.value} 是${q.value % 2 ? '單數' : '雙數'}，要站哪一邊？`
        : '那一格在你的正前方。發球要斜斜的喔！'
    return
  }
  const kept = Object.fromEntries(Object.entries(marks.value).filter(([, v]) => v === 'ok'))
  marks.value = { ...kept, [key]: 'ok' }
  if (stage.value === 'near') {
    stage.value = 'far'
    message.value = `對，${q.value % 2 ? '單數' : '雙數'}站${zh[answer.value]}。`
  } else {
    stage.value = 'done'
    if (clean.value) right.value++
    message.value = clean.value ? '答對了！' : '這樣就對了。下一題試試一次答對。'
  }
}
</script>

<template>
  <div class="split">
    <CourtTop v-if="!quiz" players :from="side" :to="side" :progress="progress" />
    <CourtTop v-else :pick="stage === 'done' ? '' : stage" :marks="marks" @pick="pick" />

    <div v-if="!quiz" class="talk">
      <h2>站哪裡？發去哪裡？</h2>
      <p>看<b>自己的分數</b>就知道：</p>
      <ul class="rules">
        <li>0、2、4、6… <b>雙數站右邊</b></li>
        <li>1、3、5、7… <b>單數站左邊</b></li>
        <li>球都要發到對面<b>斜斜的</b>那一格</li>
      </ul>
      <div class="card score">
        <span>我的分數</span><strong>{{ score }}</strong>
        <span>{{ score % 2 ? '單數' : '雙數' }}，站{{ zh[side] }}</span>
      </div>
      <div class="row">
        <button class="main" @click="setScore(score === 14 ? 0 : score + 1)">得 1 分，再發一球</button>
        <button @click="serve()">重看一次</button>
      </div>
      <div class="row"><button @click="startQuiz">我會了，考考我</button></div>
    </div>

    <div v-else class="talk">
      <h2>考考你</h2>
      <p class="small">一次答對 {{ NEED }} 題就過關。答對了 {{ Math.min(right, NEED) }} 題</p>
      <div class="card score">
        <span>你現在</span><strong>{{ q }}</strong><span>分</span>
      </div>
      <p class="ask">
        {{ stage === 'near' ? '你要站哪一格？點下面的場地。' : stage === 'far' ? '球要發到哪一格？點上面的場地。' : right >= NEED ? '過關了！你知道怎麼站、怎麼發了。' : '' }}
      </p>
      <p class="feedback" aria-live="polite">{{ message }}</p>
      <div class="row">
        <button v-if="stage === 'done'" class="main" @click="ask">{{ right >= NEED ? '再玩一題' : '下一題' }}</button>
        <button @click="backToDemo">回去看動畫</button>
      </div>
    </div>
  </div>
</template>
