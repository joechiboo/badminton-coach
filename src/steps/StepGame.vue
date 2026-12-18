<script setup>
import { computed, ref, watch } from 'vue'
import SideView from '../components/SideView.vue'
import { judge, simulate } from '../lib/flight.js'
import { longService } from '../lib/court.js'
import { HIT_AT } from '../lib/pose.js'
import { useClock } from '../lib/useClock.js'

const power = ref(3)
const angle = ref(30)
const speed = computed(() => 5 * 1.1 ** (power.value - 1))
const flight = computed(() => simulate({ speed: speed.value, angle: angle.value }))
const { time, playing, play, stop } = useClock()
const outcome = ref(null)
const best = ref({ low: 0, high: 0 })
const tries = ref(0)

// 換了力量或角度，就回到準備姿勢
watch([power, angle], () => {
  stop()
  time.value = 0
  outcome.value = null
})

function serve() {
  outcome.value = null
  play(HIT_AT + flight.value.duration + 0.15, {
    onEnd() {
      outcome.value = judge(flight.value)
      tries.value++
      const { kind, stars } = outcome.value
      if (kind) best.value = { ...best.value, [kind]: Math.max(best.value[kind], stars) }
    },
  })
}

const message = computed(() => {
  const o = outcome.value
  if (!o) return null
  if (o.result === 'net')
    return flight.value.netHeight < 0.9 || angle.value >= 40
      ? ['掛網了', '球飛得不夠高。力量加一點試試看。']
      : ['掛網了', '球太平了，碰到網子。角度往上調一點。']
  if (o.result === 'short') return ['太短了', '過網了，可是沒有飛過對面的前發球線。力量再多一點點。']
  if (o.result === 'long') return ['出界了', '球飛到底線外面了。力量小一點。']
  if (o.kind === 'high') {
    const doubles = flight.value.landing > longService('doubles') ? '不過雙打不能發這麼遠，會出界喔。' : ''
    return o.stars === 3
      ? ['漂亮的高遠球！', `從對手頭上飛過去，把他趕到最後面。單打這樣發很棒！${doubles}`]
      : ['好球，發得很遠！', '可是有點平，對手伸手就打得到。想拿三顆星，角度再往上一點。']
  }
  if (o.stars === 3) return ['完美的短球！', '又低又短，對手很難用力打。']
  if (o.close) return ['好球，有進！', '落點很棒，可是過網太高，對手會殺球。角度往下調一點。']
  return ['好球，有進！', '可是掉在場地中間，對手最好打。小力一點變短球，或大力一點變高遠球！']
})
</script>

<template>
  <div class="stack">
    <h2>發發看</h2>
    <p>調整力量和角度，把球發到黃色那一段。有兩種球可以拿三顆星：<b>又低又短的短球</b>，還有<b>又高又遠的高遠球</b>。兩種都試試看！</p>
    <SideView :flight="flight" :time="time" :aim="angle" :view-height="2.4" follow trail label="發球遊戲的側面畫面" />
    <div class="sliders">
      <label>
        <span>力量 <b>{{ power }}</b></span>
        <input v-model.number="power" type="range" min="1" max="20" :disabled="playing" />
        <span class="ends"><i>小力</i><i>大力</i></span>
      </label>
      <label>
        <span>往上的角度 <b>{{ angle }}°</b></span>
        <input v-model.number="angle" type="range" min="20" max="70" step="5" :disabled="playing" />
        <span class="ends"><i>平平的</i><i>高高的</i></span>
      </label>
    </div>
    <div class="row">
      <button class="main big" :disabled="playing" @click="serve">發球！</button>
      <span class="small">發了 {{ tries }} 球。短球最多 {{ best.low }} 顆星，高遠球最多 {{ best.high }} 顆星</span>
    </div>
    <div class="card result" aria-live="polite">
      <template v-if="message">
        <h3>
          {{ message[0] }}
          <span v-if="outcome.stars" class="stars" :aria-label="`${outcome.stars} 顆星`">{{ '★'.repeat(outcome.stars) }}{{ '☆'.repeat(3 - outcome.stars) }}</span>
        </h3>
        <p>{{ message[1] }}</p>
      </template>
      <p v-else>{{ playing ? '球飛出去了…' : '準備好就按「發球！」' }}</p>
    </div>
  </div>
</template>
