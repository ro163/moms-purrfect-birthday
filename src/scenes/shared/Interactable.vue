<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { useRenderLoop } from '@tresjs/core'
import { playerState } from '@/game/engine/playerState'
import { useInteractionStore } from '@/stores/interaction'

// نقطة تفاعل مخفية: لما رونا تقرب منها يظهر تلميح، وE بيطلق الحدث
const props = withDefaults(
  defineProps<{ id: string; x: number; z: number; radius?: number; prompt: string; enabled?: boolean }>(),
  { radius: 2.4, enabled: true },
)
const emit = defineEmits<{ interact: [] }>()

const interaction = useInteractionStore()
let near = false

const { onLoop } = useRenderLoop()
onLoop(() => {
  const d = Math.hypot(playerState.x - props.x, playerState.z - props.z)
  const should = props.enabled && d < props.radius
  if (should === near) return
  near = should
  if (near) interaction.register({ id: props.id, prompt: props.prompt, onInteract: () => emit('interact') })
  else interaction.unregister(props.id)
})

onBeforeUnmount(() => interaction.unregister(props.id))
</script>

<template>
  <TresGroup :position="[x, 0, z]" />
</template>