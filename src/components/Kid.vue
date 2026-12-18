<script setup>
import { computed } from 'vue'
import { elbow } from '../lib/pose.js'

// 面向右邊的小朋友。原點在兩腳中間的地面，單位公尺。
const props = defineProps({
  pose: { type: Object, required: true }, // { hand, head, off, lean }，見 lib/pose.js
  bend: { type: Number, default: 1 }, // 拿拍的手肘：1 往上抬（反手）、-1 往下（正手）
  shirt: { type: String, default: '#e5484d' },
  crouch: { type: Number, default: 0 }, // 蹲低幾公尺
})

const limb = (a, j, b) => `M${a.x} ${-a.y}L${j.x} ${-j.y}L${b.x} ${-b.y}`
const shoulder = computed(() => ({ x: 0.02 + props.pose.lean, y: 1.07 - props.crouch }))
const arm = computed(() => limb(shoulder.value, elbow(shoulder.value, props.pose.hand, 0.23, 0.22, props.bend), props.pose.hand))
const offArm = computed(() => limb(shoulder.value, elbow(shoulder.value, props.pose.off, 0.29, 0.27, -1), props.pose.off))
const leg = (hipX, ankleX) => {
  const hip = { x: hipX, y: 0.62 - props.crouch }
  const ankle = { x: ankleX, y: 0.05 }
  return limb(hip, elbow(hip, ankle, 0.3, 0.3, 1), ankle)
}
const frontLeg = computed(() => leg(0.02, 0.11))
const backLeg = computed(() => leg(-0.02, -0.17))
const racket = computed(() => {
  const { hand, head } = props.pose
  return {
    len: Math.hypot(head.x - hand.x, head.y - hand.y),
    deg: (Math.atan2(-(head.y - hand.y), head.x - hand.x) * 180) / Math.PI,
  }
})
</script>

<template>
  <g stroke-linecap="round" stroke-linejoin="round">
    <path :d="backLeg" stroke="#c98d62" stroke-width=".11" fill="none" />
    <path d="M-.2 -.035 H-.06" stroke="#2b4a78" stroke-width=".075" />
    <path :d="offArm" stroke="#c98d62" stroke-width=".075" fill="none" />
    <path :d="frontLeg" stroke="#eab083" stroke-width=".115" fill="none" />
    <path d="M.08 -.035 H.22" stroke="#34588f" stroke-width=".08" />
    <g :transform="`translate(0 ${crouch})`">
      <path :d="`M-.13 -.58 L${pose.lean - 0.11} -1.1 Q${pose.lean + 0.02} -1.17 ${pose.lean + 0.14} -1.1 L.13 -.58Z`" :fill="shirt" />
      <path d="M-.14 -.64 H.14 L.17 -.43 H-.15Z" fill="#26406b" />
      <g :transform="`translate(${pose.lean + 0.04} -1.33)`">
        <circle r=".17" fill="#eab083" />
        <path d="M.1 -.145 A.175 .175 0 1 0 -.13 .115 Q-.1 -.02 -.02 -.06 Q.08 -.07 .1 -.145Z" fill="#3a2a22" />
        <circle cx=".095" cy="-.005" r=".02" fill="#26201c" />
        <path d="M.08 .075 Q.115 .095 .145 .065" stroke="#8c3f2a" stroke-width=".015" fill="none" />
      </g>
    </g>
    <g :transform="`translate(${pose.hand.x} ${-pose.hand.y}) rotate(${racket.deg})`">
      <line x1="-.1" x2=".06" y1="0" y2="0" stroke="#26201c" stroke-width=".045" />
      <line x1=".06" :x2="racket.len - 0.12" y1="0" y2="0" stroke="#5d6b76" stroke-width=".02" />
      <ellipse :cx="racket.len" cy="0" rx=".13" ry=".055" fill="#ffffffb0" stroke="#1f6fd1" stroke-width=".022" />
    </g>
    <path :d="arm" stroke="#eab083" stroke-width=".08" fill="none" />
    <circle :cx="pose.hand.x" :cy="-pose.hand.y" r=".05" fill="#eab083" />
  </g>
</template>
