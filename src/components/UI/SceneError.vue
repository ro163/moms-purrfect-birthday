<script setup lang="ts">
import { content } from '@/data/content'

const props = defineProps<{ dismissible?: boolean }>()
const emit = defineEmits<{ dismiss: [] }>()

function reload() {
  window.location.reload()
}
</script>

<template>
  <div class="err" role="alert">
    <div class="face">😿</div>
    <p>{{ props.dismissible ? content.start.crashTitle : content.start.sceneError }}</p>
    <small>{{ content.start.crashText }}</small>
    <div class="row">
      <button @click="reload">{{ content.start.retry }}</button>
      <button v-if="props.dismissible" class="ghost" @click="emit('dismiss')">{{ content.start.crashContinue }}</button>
    </div>
  </div>
</template>

<style scoped>
.err {
  position: fixed;
  inset: 0;
  z-index: 130;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  padding: 20px;
  background: radial-gradient(circle at 50% 30%, #ffe6f2, #c9a7ef);
  color: #5b3f8c;
  text-align: center;
}
.face {
  font-size: 4.5rem;
}
p {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 800;
}
small {
  max-width: 340px;
  font-size: 0.95rem;
  font-weight: 600;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}
button {
  padding: 12px 30px;
  border: none;
  border-radius: 999px;
  font: inherit;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  cursor: pointer;
}
button.ghost {
  color: #5b3f8c;
  background: rgba(255, 244, 224, 0.95);
}
</style>