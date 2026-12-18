<script setup>
import { computed } from 'vue'
import { COURT, HALF, serviceBox, boxCenter } from '../lib/court.js'
import Shuttle from './Shuttle.vue'

// 從天花板往下看的場地。自己在下面，所以畫面左右就是自己的左右。
const props = defineProps({
  mode: { type: String, default: 'singles' },
  highlight: { type: String, default: '' }, // net short center side back box tee
  from: { type: String, default: '' }, // 站哪一格 right / left
  to: { type: String, default: '' }, // 發到哪一格
  progress: { type: Number, default: -1 }, // 0–1 球飛到哪；-1 不畫球
  flip: Boolean, // 對手發球：發球格和目標格的顏色對調
  area: { type: Object, default: null }, // 打起來以後的界內範圍
  people: { type: Array, default: null }, // 自己指定場上的人；沒給就看 players
  spots: { type: Array, default: () => [] }, // 可以點的落點 { id, x, y, label, good }
  spot: { type: String, default: '' }, // 現在選的落點
  track: { type: Array, default: () => [] }, // 球飛過的路線（flight 的點）
  ballAt: { type: Object, default: null }, // 球現在的位置（flight 的點）
  players: Boolean,
  pick: { type: String, default: '' }, // near / far：這半邊的兩格可以點
  marks: { type: Object, default: () => ({}) }, // { 'near-right': 'ok' | 'bad' }
})
const emit = defineEmits(['pick', 'spot'])

const W = COURT.width / 2
const S = COURT.singlesWidth / 2
const L = COURT.line
const SS = COURT.shortService
const DL = HALF - COURT.doublesLongInset
const SIDES = ['left', 'right']
const other = { near: '我的', far: '對面的' }
const zh = { left: '左發球區', right: '右發球區' }

const box = (end, side) => serviceBox(end, side, props.mode)
const standAt = (end, side) => {
  const b = box(end, side)
  return { x: b.x + b.w / 2, y: end === 'near' ? SS + 0.95 : -SS - 1.5 }
}
const me = computed(() => standAt('near', props.from || 'right'))
const rival = computed(() => standAt('far', props.to || props.from || 'right'))
const landing = computed(() => {
  const c = boxCenter(box('far', props.to || 'right'))
  return { x: c.x, y: -SS - 0.55 }
})
// 側面座標的 x（離網子）對應俯視的 -y，z 對應俯視的 x
const trackPath = computed(() => props.track.map((p, i) => `${i ? 'L' : 'M'}${p.z.toFixed(3)} ${(-p.x).toFixed(3)}`).join(''))
const flying = computed(() => {
  const p = props.ballAt
  if (!p || !props.track.length) return null
  const a = props.track[0]
  const deg = (Math.atan2(-(p.x - a.x), p.z - a.z) * 180) / Math.PI
  return { x: p.z, y: -p.x, angle: p.t ? deg : -90, size: 2 + p.y * 0.5 }
})
const ball = computed(() => {
  if (props.progress < 0) return null
  const k = props.progress
  const a = { x: me.value.x, y: me.value.y - 0.45 }
  const b = landing.value
  const lift = Math.sin(Math.PI * k)
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    size: 2.6 + lift * 1.6,
    a,
  }
})
</script>

<template>
  <svg class="court" viewBox="-3.6 -7.25 7.2 14.5" role="group" aria-label="羽球場，從上往下看。我在下面，對手在上面。">
    <rect x="-3.6" y="-7.25" width="7.2" height="14.5" rx=".3" fill="#1c6b49" />
    <rect :x="-W" :y="-HALF" :width="COURT.width" :height="COURT.length" fill="#2a8f62" />

    <rect v-if="area" v-bind="area" fill="#ffd633cc" />
    <template v-for="end in ['near', 'far']" :key="end">
      <rect
        v-for="side in SIDES"
        :key="side"
        v-bind="{ x: box(end, side).x, y: box(end, side).y, width: box(end, side).w, height: box(end, side).h }"
        class="box"
        :class="{
          from: end === (flip ? 'far' : 'near') && (flip ? to : from) === side,
          to: end === (flip ? 'near' : 'far') && (flip ? from : to) === side,
          glow: highlight === 'box',
          can: pick === end,
          ok: marks[`${end}-${side}`] === 'ok',
          bad: marks[`${end}-${side}`] === 'bad',
        }"
        :tabindex="pick === end ? 0 : undefined"
        :role="pick === end ? 'button' : undefined"
        :aria-label="pick === end ? other[end] + zh[side] : undefined"
        @click="pick === end && emit('pick', side)"
        @keydown.enter="pick === end && emit('pick', side)"
        @keydown.space.prevent="pick === end && emit('pick', side)"
      />
    </template>

    <g class="lines" fill="#fff">
      <g :class="{ hot: highlight === 'side' }">
        <rect v-for="x in [-W, W - L, -S, S - L]" :key="x" :x="x" :y="-HALF" :width="L" :height="COURT.length" />
      </g>
      <g :class="{ hot: highlight === 'back' }">
        <rect v-for="y in [-HALF, HALF - L, -DL, DL - L]" :key="y" :x="-W" :y="y" :width="COURT.width" :height="L" />
      </g>
      <g :class="{ hot: highlight === 'short' }">
        <rect v-for="y in [-SS - L, SS]" :key="y" :x="-W" :y="y" :width="COURT.width" :height="L" />
      </g>
      <g :class="{ hot: highlight === 'center' }">
        <rect :x="-L / 2" :y="-HALF" :width="L" :height="HALF - SS" />
        <rect :x="-L / 2" :y="SS" :width="L" :height="HALF - SS" />
      </g>
    </g>
    <g :class="{ hot: highlight === 'net' }">
      <line :x1="-W - 0.15" :x2="W + 0.15" y1="0" y2="0" stroke="#fff" stroke-width=".13" />
      <line :x1="-W - 0.15" :x2="W + 0.15" y1="0" y2="0" stroke="#33414b" stroke-width=".13" stroke-dasharray=".05 .07" />
      <circle v-for="x in [-W, W]" :key="x" :cx="x" cy="0" r=".13" fill="#33414b" />
    </g>
    <g v-if="highlight === 'tee'" class="tee" fill="none" stroke="#ffd24a" stroke-width=".1">
      <circle cx="0" :cy="SS" r=".42" />
      <circle cx="0" :cy="-SS" r=".42" />
    </g>

    <g v-if="ball">
      <line :x1="ball.a.x" :y1="ball.a.y" :x2="landing.x" :y2="landing.y" stroke="#fff" stroke-width=".06" stroke-dasharray=".18 .16" />
      <circle :cx="landing.x" :cy="landing.y" r=".28" fill="none" stroke="#e0660a" stroke-width=".08" />
    </g>
    <g v-if="people" class="who">
      <g v-for="p in people" :key="p.id" class="move" :style="{ transform: `translate(${p.x}px, ${p.y}px)` }">
        <circle v-if="p.ring" r=".66" fill="none" stroke="#ffd24a" stroke-width=".14" />
        <circle r=".5" :fill="p.fill" stroke="#fff" stroke-width=".07" /><text y=".16">{{ p.name }}</text>
      </g>
    </g>
    <g v-else-if="players" class="who">
      <g class="move" :style="{ transform: `translate(${me.x}px, ${me.y}px)` }">
        <circle r=".46" fill="#e5484d" stroke="#fff" stroke-width=".07" /><text y=".16">我</text>
      </g>
      <g class="move" :style="{ transform: `translate(${rival.x}px, ${rival.y}px)` }">
        <circle r=".46" fill="#2b5fa8" stroke="#fff" stroke-width=".07" /><text y=".16">對手</text>
      </g>
    </g>
    <path v-if="trackPath" :d="trackPath" fill="none" stroke="#fff" stroke-width=".07" stroke-dasharray=".18 .14" />
    <g
      v-for="s in spots"
      :key="s.id"
      class="spot"
      :class="{ on: s.id === spot, no: !s.good }"
      :transform="`translate(${s.x} ${s.y})`"
      role="button"
      tabindex="0"
      :aria-label="`落點 ${s.label}`"
      @click="emit('spot', s.id)"
      @keydown.enter="emit('spot', s.id)"
      @keydown.space.prevent="emit('spot', s.id)"
    >
      <circle r=".3" />
      <text y=".14">{{ s.label }}</text>
    </g>
    <Shuttle v-if="flying" v-bind="flying" />
    <Shuttle v-if="ball" :x="ball.x" :y="ball.y" :angle="ball.angle" :size="ball.size" />
  </svg>
</template>

<style scoped>
.court {
  display: block;
  width: auto;
  max-width: 100%;
  height: min(64vh, 620px);
  margin: 0 auto;
}
.box {
  fill: transparent;
  transition: fill 0.2s;
}
.box.from {
  fill: #ffb0a3b0;
}
.box.to,
.box.glow {
  fill: #ffd633cc;
}
.box.can {
  fill: #ffffff2e;
  cursor: pointer;
}
.box.can:hover {
  fill: #ffffff55;
}
.box.can:focus-visible {
  outline: none;
  stroke: #ffd24a;
  stroke-width: 0.12;
}
.box.ok {
  fill: #ffd633cc;
}
.box.bad {
  fill: #20262bb0;
}
.lines .hot rect {
  fill: #ffd24a;
  stroke: #ffd24a;
  stroke-width: 0.1;
}
.hot,
.tee {
  animation: blink 0.9s ease-in-out 3;
}
g.hot > line:first-child {
  stroke: #ffd24a;
  stroke-width: 0.34;
}
.spot {
  cursor: pointer;
}
.spot circle {
  fill: #fff;
  stroke: #1d2b25;
  stroke-width: 0.05;
}
.spot text {
  font-size: 0.38px;
  font-weight: 700;
  text-anchor: middle;
  fill: #1d2b25;
}
.spot.no circle {
  fill: #ffd5d0;
}
.spot.on circle {
  fill: #e0660a;
  stroke: #fff;
  stroke-width: 0.08;
}
.spot.on text {
  fill: #fff;
}
.spot:focus-visible {
  outline: none;
}
.spot:focus-visible circle {
  stroke: #1f6fd1;
  stroke-width: 0.12;
}
.who text {
  font-size: 0.42px;
  font-weight: 700;
  fill: #fff;
  text-anchor: middle;
}
.move {
  transition: transform 0.6s ease;
}
@keyframes blink {
  50% {
    opacity: 0.35;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hot,
  .tee {
    animation: none;
  }
  .move {
    transition: none;
  }
}
</style>
