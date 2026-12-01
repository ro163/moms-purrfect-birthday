<script setup lang="ts">
import { useDialogueStore } from '@/stores/dialogue'
import { useGameStore } from '@/stores/game'
import { useInteractionStore } from '@/stores/interaction'
import { useUiStore } from '@/stores/ui'

const interaction = useInteractionStore()
const dialogue = useDialogueStore()
const game = useGameStore()
const ui = useUiStore()
</script>

<template>
  <Transition name="pop">
    <div v-if="interaction.current && !dialogue.active && !game.rewardOpen && !ui.overlayOpen" class="prompt">
            <kbd>{{ ui.touchControls ? '👆' : 'E' }}</kbd>
      <span>{{ interaction.current.prompt }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.prompt {
  position: fixed;
  left: 50%;
  bottom: 70px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 22px 10px 16px;
  border-radius: 999px;
  background: rgba(255, 244, 224, 0.95);
  border: 2px solid #f4a6c6;
  box-shadow: 0 8px 24px rgba(91, 63, 140, 0.25);
  color: #5b3f8c;
  font-weight: 800;
  white-space: nowrap;
}
kbd {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #9b7bd4;
  color: #fff;
  font: inherit;
  font-size: 0.9rem;
}
.pop-enter-active,
.pop-leave-active {
  transition: all 0.25s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px) scale(0.92);
}
</style>