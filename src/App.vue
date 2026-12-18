<script setup>
import { computed, nextTick, ref } from 'vue'
import LessonList from './steps/LessonList.vue'
import StepCourt from './steps/StepCourt.vue'
import StepModes from './steps/StepModes.vue'
import StepWhere from './steps/StepWhere.vue'
import StepKeepUp from './steps/StepKeepUp.vue'
import StepMove from './steps/StepMove.vue'
import StepGame from './steps/StepGame.vue'
import StepTargets from './steps/StepTargets.vue'

const steps = [
  { id: 'court', name: '認識場地', view: StepCourt },
  { id: 'modes', name: '單打雙打', view: StepModes },
  { id: 'where', name: '站哪發哪', view: StepWhere },
  { id: 'keepup', name: '拍球暖身', view: StepKeepUp },
  { id: 'move', name: '學動作', view: StepMove },
  { id: 'targets', name: '發到哪裡', view: StepTargets },
  { id: 'game', name: '發發看', view: StepGame },
]
const fromHash = () => Math.max(0, steps.findIndex((s) => s.id === location.hash.slice(1)))
const index = ref(fromHash())
const step = computed(() => steps[index.value])
const listing = ref(location.hash === '#lessons') // 課程表
window.addEventListener('hashchange', async () => {
  index.value = fromHash()
  listing.value = location.hash === '#lessons'
  await nextTick()
  window.scrollTo(0, 0)
})
</script>

<template>
  <header>
    <div class="top">
      <div>
        <p class="brand">羽球教練</p>
        <h1>{{ listing ? '課程表' : '第一課：發球' }}</h1>
      </div>
      <a v-if="!listing" href="#lessons">全部課程</a>
    </div>
    <nav v-if="!listing" aria-label="課程步驟">
      <a v-for="(s, i) in steps" :key="s.id" :href="`#${s.id}`" :class="{ on: i === index }" :aria-current="i === index ? 'step' : undefined">
        <b>{{ i + 1 }}</b><span>{{ s.name }}</span>
      </a>
    </nav>
  </header>
  <main v-if="listing" class="list"><LessonList /></main>
  <main v-else><component :is="step.view" :key="step.id" /></main>
  <footer v-if="!listing">
    <a v-if="index > 0" :href="`#${steps[index - 1].id}`">上一步</a>
    <a v-if="index < steps.length - 1" class="next" :href="`#${steps[index + 1].id}`">下一步：{{ steps[index + 1].name }}</a>
    <a v-else class="next" href="#lessons">看看之後會學什麼</a>
  </footer>
</template>
