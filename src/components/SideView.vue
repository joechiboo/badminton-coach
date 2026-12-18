<script setup>
import { computed } from 'vue'
import { COURT, longService } from '../lib/court.js'
import { SERVER_X, CONTACT, at } from '../lib/flight.js'
import { HIT_AT, POSES, swingPose } from '../lib/pose.js'
import Kid from './Kid.vue'
import Shuttle from './Shuttle.vue'

// 從場邊看過去的畫面。time 是揮拍開始後幾秒；pose 有給就定格在那個姿勢。
const props = defineProps({
  flight: { type: Object, required: true },
  time: { type: Number, default: 0 },
  pose: { type: String, default: '' },
  viewWidth: { type: Number, default: 6.4 },
  viewHeight: { type: Number, default: 2.9 },
  startX: { type: Number, default: -3 },
  still: { type: Object, default: null }, // { pose, x }：人不動，time 從球離開拍子開始算
  rival: { type: Number, default: null }, // 對手站在離網子多遠
  mode: { type: String, default: 'singles' },
  labelScale: { type: Number, default: () => (window.matchMedia('(max-width: 640px)').matches ? 0.036 : 0.021) }, // 字的大小，佔畫面寬度的比例
  follow: Boolean,
  trail: Boolean,
  aim: { type: Number, default: null },
  label: { type: String, default: '羽球發球側面圖' },
})

const body = computed(() => props.still?.pose ?? (props.pose ? POSES[props.pose] : swingPose(props.time)))
// 定格在「推」的時候，球已經離開拍子了
const flown = computed(() => props.still ? Math.max(0.001, props.time) : (props.pose ? (props.pose === 'through' ? 0.12 : -1) : props.time - HIT_AT))

const shuttle = computed(() => {
  if (flown.value < 0) {
    const o = body.value.off
    return { x: SERVER_X + o.x - 0.06, y: o.y - 0.1, angle: 128 }
  }
  const p = at(props.flight, flown.value)
  const heading = (Math.atan2(-p.vy, p.vx) * 180) / Math.PI
  // 打到的是球頭，所以剛離開拍子時球會翻一圈，變成球頭在前面
  const flip = Math.max(0, 1 - flown.value / 0.12)
  return { x: p.x, y: Math.max(0.04, p.y), angle: heading + 170 * flip }
})

const trailPath = computed(() => {
  if (!props.trail || flown.value <= 0) return ''
  return props.flight.points
    .filter((p, i) => p.t <= flown.value && i % 4 === 0)
    .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(3)} ${(-p.y).toFixed(3)}`)
    .join('')
})

// 球飛太高時把鏡頭拉遠，球才不會跑出畫面
const zoom = computed(() => (props.follow ? Math.max(1, (shuttle.value.y + 0.3) / (props.viewHeight - 0.35)) : 1))
const width = computed(() => props.viewWidth * zoom.value)
const height = computed(() => props.viewHeight * zoom.value)

const far = computed(() => longService(props.mode))
// 鏡頭拉遠時，球和路線跟著放大，才看得清楚
const thick = computed(() => (props.still ? Math.max(1, width.value / 7) : 1))
const font = computed(() => width.value * props.labelScale)
const floor = computed(() => Math.max(0.35, 0.16 + font.value * 1.4))
const textY = computed(() => 0.15 + font.value)

const camX = computed(() => {
  if (!props.follow) return props.startX
  const max = Math.max(7.3, shuttle.value.x + 0.6) - width.value
  return Math.min(Math.max(props.startX, shuttle.value.x - width.value * 0.62), Math.max(props.startX, max))
})

const aimArrow = computed(() => {
  if (props.aim === null || flown.value >= 0) return null
  const r = (props.aim * Math.PI) / 180
  const tip = { x: CONTACT.x + Math.cos(r) * 0.85, y: -(CONTACT.y + Math.sin(r) * 0.85) }
  return { tip, deg: -props.aim }
})
const strings = Array.from({ length: 9 }, (_, i) => -COURT.netCenter + 0.1 + i * 0.08)
</script>

<template>
  <svg
    class="side"
    :viewBox="`${camX} ${floor - height} ${width} ${height}`"
    role="img"
    :aria-label="label"
  >
    <rect x="-9" y="-9" width="24" height="9" fill="#dff1f7" />
    <rect x="-9" y="0" width="24" height="3" fill="#2a8f62" />
    <!-- 發球要落在這一段 -->
    <rect :x="COURT.shortService" y="0" :width="far - COURT.shortService" height=".13" fill="#ffd24a" />
    <rect :x="-COURT.shortService - 0.02" y="0" width=".05" height=".13" fill="#fff" />
    <rect :x="COURT.shortService" y="0" width=".05" height=".13" fill="#fff" />
    <rect :x="far - 0.05" y="0" width=".05" height=".13" fill="#fff" />
    <text :x="-COURT.shortService - 0.1" :y="textY" :font-size="font" class="lbl" text-anchor="middle">前發球線</text>
    <text v-if="camX + width > COURT.shortService + font * 10 && far - COURT.shortService > font * 14" :x="COURT.shortService + 0.1" :y="textY" :font-size="font" class="lbl">球要落在黃色這一段</text>
    <text v-if="camX + width >= far" :x="far" :y="textY" :font-size="font" class="lbl" text-anchor="end">{{ mode === 'doubles' ? '雙打後發球線' : '底線' }}</text>

    <!-- 網子 -->
    <line x1="0" x2="0" y1="0" :y2="-COURT.netCenter" stroke="#54636e" stroke-width=".035" />
    <g stroke="#8496a3" stroke-width=".01">
      <line v-for="y in strings" :key="y" x1="-.045" x2=".045" :y1="y" :y2="y" />
    </g>
    <rect x="-.05" :y="-COURT.netCenter" width=".1" height=".075" fill="#fff" stroke="#54636e" stroke-width=".012" />

    <path v-if="trailPath" :d="trailPath" fill="none" stroke="#e0660a" :stroke-width="0.035 * thick" :stroke-dasharray="`${0.07 * thick} ${0.06 * thick}`" stroke-linecap="round" />

    <g v-if="rival !== null" :transform="`translate(${rival} 0) scale(-1 1)`"><Kid :pose="POSES.up" shirt="#2b5fa8" /></g>
    <g :transform="`translate(${still?.x ?? SERVER_X} 0)`"><Kid :pose="body" /></g>

    <g v-if="aimArrow" stroke="#e0660a" fill="#e0660a">
      <line :x1="CONTACT.x" :y1="-CONTACT.y" :x2="aimArrow.tip.x" :y2="aimArrow.tip.y" stroke-width=".035" stroke-dasharray=".08 .05" />
      <path d="M.12 0 L-.04 -.07 V.07Z" stroke="none" :transform="`translate(${aimArrow.tip.x} ${aimArrow.tip.y}) rotate(${aimArrow.deg})`" />
    </g>
    <Shuttle :x="shuttle.x" :y="-shuttle.y" :angle="shuttle.angle" :size="thick" />
    <circle v-if="flown < 0" :cx="SERVER_X + body.off.x" :cy="-body.off.y" r=".042" fill="#c98d62" />
  </svg>
</template>

<style scoped>
.side {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 14px;
}
.lbl {
  font-weight: 700;
  fill: #fff;
}
</style>
