<script setup>
import { computed, ref } from 'vue'
import CourtTop from '../components/CourtTop.vue'

const parts = [
  { id: 'net', name: '網子', text: '球要從網子上面飛過去。網子中間高 152 公分，比大部分三年級的小朋友還高！' },
  { id: 'short', name: '前發球線', text: '發球的人要站在這條線後面。球也要飛過對面的這條線，才算好球。' },
  { id: 'center', name: '中線', text: '把場地分成左邊和右邊。發球前要先看自己該站哪一邊。' },
  { id: 'box', name: '發球區', text: '亮起來的四格就是發球區。你站在一格裡，把球發到對面斜斜的那一格。' },
  { id: 'tee', name: 'T 字點', text: '前發球線和中線碰在一起，像一個 T。發短球就站在 T 字點旁邊，離網子最近，也最好發。' },
  { id: 'side', name: '邊線', text: '左右兩邊各有兩條。一個人打（單打）看裡面那條，兩個人一隊（雙打）看外面那條。' },
  { id: 'back', name: '底線', text: '單打發球最遠可以到最後面那條。雙打發球比較短，只能到它前面那一條。' },
]
const current = ref('net')
const seen = ref(new Set(['net']))
const part = computed(() => parts.find((p) => p.id === current.value))
function show(id) {
  current.value = id
  seen.value = new Set([...seen.value, id])
}
</script>

<template>
  <div class="split">
    <CourtTop :key="current" :highlight="current" />
    <div class="talk">
      <h2>先認識場地</h2>
      <p>想像你從天花板往下看，你站在下面這一半。按按看，每個地方叫什麼名字？</p>
      <div class="chips">
        <button v-for="p in parts" :key="p.id" :class="{ on: p.id === current, seen: seen.has(p.id) }" :aria-pressed="p.id === current" @click="show(p.id)">
          {{ p.name }}
        </button>
      </div>
      <div class="card" aria-live="polite">
        <h3>{{ part.name }}</h3>
        <p>{{ part.text }}</p>
      </div>
      <p class="small">{{ seen.size === parts.length ? '全部都認識了，去下一步吧！' : `認識了 ${seen.size} 個，還有 ${parts.length - seen.size} 個` }}</p>
    </div>
  </div>
</template>
