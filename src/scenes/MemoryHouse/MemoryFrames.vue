<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { content } from '@/data/content'
import { useMemoryStore } from '@/stores/memory'
import { frameSlots } from './layout'
import { createLockedTexture, createMemoryTexture } from './textures'

const memory = useMemoryStore()
const locked = createLockedTexture()
const items = content.memory.memories.slice(0, frameSlots.length).map((m, i) => ({
  id: m.id,
  position: frameSlots[i].position,
  texture: createMemoryTexture(m),
}))

onBeforeUnmount(() => {
  locked.dispose()
  items.forEach((it) => it.texture.dispose())
})
</script>

<template>
  <TresGroup v-for="it in items" :key="it.id" :position="it.position">
    <!-- البرواز: بيلمع لما الذكرى ترجع -->
    <TresMesh>
      <TresBoxGeometry :args="[2.1, 2.1, 0.12]" />
      <TresMeshStandardMaterial
        color="#c98f6b"
        :roughness="0.6"
        emissive="#ffd98a"
        :emissive-intensity="memory.matched.includes(it.id) ? 0.5 : 0"
      />
    </TresMesh>
    <TresMesh :position="[0, 0, 0.07]">
      <TresPlaneGeometry :args="[1.75, 1.75]" />
      <TresMeshBasicMaterial :map="memory.matched.includes(it.id) ? it.texture : locked" />
    </TresMesh>
  </TresGroup>
</template>