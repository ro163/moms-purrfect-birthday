<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MemoryItem } from '@/data/content'
import { assetUrl } from '@/game/engine/assets'

// بتعرض صورة الذكرى لو موجودة، وغير كده الإيموجي المؤقت
const props = defineProps<{ memory: MemoryItem }>()

const failed = ref(false)
watch(() => props.memory.id, () => (failed.value = false))
const src = computed(() => (props.memory.image && !failed.value ? assetUrl(props.memory.image) : null))
</script>

<template>
  <div class="photo">
    <img v-if="src" :src="src" :alt="memory.title" draggable="false" @error="failed = true" />
    <span v-else class="emoji">{{ memory.emoji }}</span>
  </div>
</template>

<style scoped>
.photo {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: linear-gradient(135deg, #fde8f1, #d8c4f5);
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.emoji {
  font-size: var(--emoji, 2.6rem);
  line-height: 1;
}
</style>