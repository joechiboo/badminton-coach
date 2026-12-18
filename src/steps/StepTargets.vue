<script setup>
import { computed, onMounted, ref } from 'vue'
import CourtTop from '../components/CourtTop.vue'
import SideView from '../components/SideView.vue'
import { COURT } from '../lib/court.js'
import { at } from '../lib/flight.js'
import { POSES } from '../lib/pose.js'
import { RIVAL, targets } from '../lib/targets.js'
import { useClock } from '../lib/useClock.js'

const id = ref('tee')
const target = computed(() => targets.find((t) => t.id === id.value))
const { time, play } = useClock()
const watch = (auto = false) => play(target.value.flight.duration + 0.1, { auto })
function choose(next) {
  id.value = next
  watch()
}
onMounted(() => watch(true))

const ball = computed(() => at(target.value.flight, time.value))
const track = computed(() => target.value.flight.points.filter((p, i) => p.t <= time.value && i % 4 === 0))
const spots = targets.map((t) => ({ id: t.id, x: t.flight.points.at(-1).z, y: -t.flight.landing, label: t.no, good: t.good }))
const people = computed(() => [
  { id: 'me', name: '我', x: target.value.from.z, y: -target.value.from.x + 0.45, fill: '#e5484d' },
  { id: 'rival', name: '對手', x: RIVAL.z, y: -RIVAL.x - 0.35, fill: '#2b5fa8' },
])

// 鏡頭依球飛的高度拉遠，畫面比例固定，換落點時版面才不會跳
const ASPECT = 2.5
const width = computed(() => Math.max(7, (target.value.apex + 1.2) * ASPECT))
const still = computed(() => ({
  pose: POSES[target.value.stance ?? 'up'],
  x: target.value.from.x - 0.46,
}))
const over = computed(() => Math.round((target.value.flight.netHeight - COURT.netCenter) * 100))
const past = computed(() => Math.round((target.value.flight.landing - COURT.shortService) * 100))
const depth = computed(() => (past.value < 0 ? `差 ${-past.value} 公分才到前發球線` : past.value < 100 ? `過前發球線 ${past.value} 公分` : `過前發球線 ${(past.value / 100).toFixed(1)} 公尺`))
</script>

<template>
  <div class="split">
    <CourtTop :mode="target.mode" to="right" :people="people" :spots="spots" :spot="id" :track="track" :ball-at="ball" @spot="choose" />
    <div class="talk">
      <h2>發到哪裡最好？</h2>
      <p>短球最好掉在前發球線<b>後面一點點</b>。一定要過線，可是只過一點點！</p>
      <div class="chips pickers">
        <button v-for="t in targets" :key="t.id" :class="{ on: t.id === id, no: !t.good }" :aria-pressed="t.id === id" @click="choose(t.id)">{{ t.no }} {{ t.name }}</button>
      </div>
      <SideView
        :flight="target.flight"
        :time="time"
        :still="still"
        :rival="RIVAL.x"
        :mode="target.mode"
        :start-x="-3.9"
        :view-width="width"
        :view-height="width / ASPECT"
        :label-scale="0.032"
        trail
        :label="`從旁邊看：${target.name}，${target.arc}`"
      />
      <div class="card" :class="{ warn: !target.good }" aria-live="polite">
        <h3>{{ target.name }} <span class="tag">{{ target.tag }}</span></h3>
        <p><b>弧度：</b>{{ target.arc }}</p>
        <p><b>{{ target.good ? '為什麼好：' : '為什麼不好：' }}</b>{{ target.why }}</p>
        <p class="small">過網時比網子高 {{ over }} 公分，{{ depth }}。</p>
      </div>
      <div class="row"><button class="main" @click="watch()">再看一次</button></div>
    </div>
  </div>
</template>

<style scoped>
.tag {
  display: inline-block;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--sun);
  font-size: 0.85rem;
}
.warn .tag {
  background: #ffd5d0;
}
@media (max-width: 640px) {
  .pickers {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .pickers button {
    padding: 6px;
    font-size: 0.9rem;
  }
}
.chips button.no:not(.on) {
  border-color: #d98a82;
}
</style>
