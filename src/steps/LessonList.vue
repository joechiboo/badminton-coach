<script setup>
import { lessons } from '../lib/lessons.js'
</script>

<template>
  <div class="stack">
    <p>先學會發球，再學怎麼跟別人<b>一來一往</b>打下去。每一課最後都有一個兩個人一起玩的對打任務！</p>
    <ol>
      <li v-for="l in lessons" :key="l.no" class="card" :class="{ locked: !l.open }">
        <b class="no">{{ l.no }}</b>
        <div>
          <h2>{{ l.name }} <span v-if="!l.open" class="tag">準備中</span></h2>
          <p><b>學什麼：</b>{{ l.learn }}</p>
          <p><b>對打任務：</b>{{ l.rally }}</p>
          <a v-if="l.open" class="go" href="#court">開始上課</a>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
ol {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  gap: 16px;
}
h2 {
  font-size: 1.15rem;
}
.no {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--court);
  color: #fff;
  font-size: 1.2rem;
}
.locked {
  background: transparent;
  border-style: dashed;
}
.locked .no {
  background: #dbe5df;
  color: var(--muted);
}
.tag {
  display: inline-block;
  padding: 0 10px;
  border-radius: 999px;
  background: #dbe5df;
  color: var(--ink);
  font-size: 0.8rem;
}
.go {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  margin-top: 10px;
  padding: 8px 18px;
  border: 2px solid #d9a400;
  border-radius: 12px;
  background: var(--sun);
  color: var(--ink);
  font-weight: 700;
  text-decoration: none;
}
</style>
