<script setup>
// 羽球。原點在球頭，angle 是球頭指的方向（度，畫面座標）。
defineProps({ x: Number, y: Number, angle: { type: Number, default: 0 }, size: { type: Number, default: 1 } })
</script>
<template>
  <g :transform="`translate(${x} ${y}) rotate(${angle}) scale(${size})`">
    <path d="M-.02 -.028 L-.15 -.075 Q-.17 0 -.15 .075 L-.02 .028Z" fill="#fff" stroke="#4b5a66" stroke-width=".009" />
    <path d="M-.03 -.012 L-.155 -.03 M-.03 .012 L-.155 .03 M-.09 -.052 Q-.1 0 -.09 .052" fill="none" stroke="#9fb0bc" stroke-width=".008" />
    <path d="M-.025 -.032 H0 A.032 .032 0 0 1 0 .032 H-.025Z" fill="#f08a24" stroke="#8a4505" stroke-width=".007" />
  </g>
</template>
