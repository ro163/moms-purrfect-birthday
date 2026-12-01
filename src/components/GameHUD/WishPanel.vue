<script setup lang="ts">
import { content } from '@/data/content'
import { FIREFLY_TOTAL, LANTERN_TOTAL, useWishStore } from '@/stores/wish'

const wish = useWishStore()
const ar = (n: number) => n.toLocaleString('ar-EG')

const done = (i: number) => wish.stars.includes(`star-${i + 1}`)
function progress(i: number): string {
  if (done(i)) return ''
  if (i === 1) return `${ar(wish.lanterns.length)} / ${ar(LANTERN_TOTAL)}`
  if (i === 2) return `${ar(wish.fireflies.length)} / ${ar(FIREFLY_TOTAL)}`
  return ''
}
</script>

<template>
  <div class="panel">
    <div class="level">⭐ {{ content.wish.title }}</div>
    <div class="label">{{ content.ui.currentMission }}</div>
    <div class="objective">{{ wish.complete ? content.wish.objectiveDone : content.wish.objective }}</div>
    <ul>
      <li v-for="(c, i) in content.wish.challenges" :key="i" :class="{ done: done(i) }">
        <span class="s">{{ done(i) ? '⭐' : '☆' }}</span>
        <span class="t">{{ c }}</span>
        <small v-if="progress(i)">{{ progress(i) }}</small>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.panel {
  position: fixed;
  top: 16px;
  right: 16px;
  width: min(300px, 66vw);
  padding: 14px 18px 14px;
  border-radius: 22px;
  background: rgba(255, 244, 224, 0.9);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(216, 196, 245, 0.95);
  box-shadow: 0 10px 28px rgba(91, 63, 140, 0.22);
  color: #5b3f8c;
}
.level {
  font-weight: 800;
  font-size: 1.05rem;
}
.label {
  margin-top: 8px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #9b7bd4;
}
.objective {
  margin-top: 2px;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.5;
}
ul {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 5px;
}
li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 700;
}
li.done {
  opacity: 0.55;
  text-decoration: line-through;
}
.s {
  flex: none;
}
.t {
  flex: 1;
}
small {
  font-weight: 800;
  color: #9b7bd4;
}
</style>