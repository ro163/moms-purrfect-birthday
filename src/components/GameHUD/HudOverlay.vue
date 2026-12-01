<script setup lang="ts">
import { content } from '@/data/content'
import { useCastleStore } from '@/stores/castle'
import { useDialogueStore } from '@/stores/dialogue'
import { useGameStore } from '@/stores/game'
import { useGardenStore } from '@/stores/garden'
import { useLevelStore } from '@/stores/level'
import { useMemoryStore } from '@/stores/memory'
import { useUiStore } from '@/stores/ui'
import { useWishStore } from '@/stores/wish'
import MissionPanel from './MissionPanel.vue'
import GardenPanel from './GardenPanel.vue'
import MemoryPanel from './MemoryPanel.vue'
import WishPanel from './WishPanel.vue'
import CastlePanel from './CastlePanel.vue'
import HeartCompass from './HeartCompass.vue'
import PiecesTracker from './PiecesTracker.vue'
import InteractPrompt from './InteractPrompt.vue'

const ui = useUiStore()
const game = useGameStore()
const garden = useGardenStore()
const memory = useMemoryStore()
const wish = useWishStore()
const castle = useCastleStore()
const level = useLevelStore()
const dialogue = useDialogueStore()

// زرار للتجربة بس: بيظهر وإنتي بتطوّري ومش هيظهر في النسخة النهائية
const isDev = import.meta.env.DEV

function resetAll() {
  if (window.confirm(content.ui.resetConfirm)) {
    game.resetProgress()
    garden.resetProgress()
    memory.resetProgress()
    wish.resetProgress()
    castle.resetProgress()
    level.resetProgress()
    window.location.reload()
  }
}
</script>

<template>
  <div class="hud">
    <MissionPanel v-if="level.current === 'village'" />
    <GardenPanel v-else-if="level.current === 'love-garden'" />
    <MemoryPanel v-else-if="level.current === 'memory-house'" />
    <WishPanel v-else-if="level.current === 'wish-island'" />
    <CastlePanel v-else-if="level.current === 'birthday-castle'" />
    <HeartCompass v-if="level.current === 'love-garden' && garden.introSeen && !garden.complete" />
    <PiecesTracker />
    <InteractPrompt />

    <Transition name="pop">
      <div v-if="ui.toast" class="toast">{{ ui.toast }}</div>
    </Transition>

        <div v-if="!dialogue.active && !ui.touchControls" class="hint">{{ content.ui.hint }}</div>

    <button v-if="isDev" class="dev" @click="resetAll">{{ content.ui.resetDev }}</button>
  </div>
</template>

<style scoped>
.hud {
  position: fixed;
  inset: 0;
  pointer-events: none;
  user-select: none;
  color: #5b3f8c;
}

.toast {
  position: absolute;
  top: 16%;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 26px;
  border-radius: 999px;
  background: rgba(255, 244, 224, 0.94);
  box-shadow: 0 8px 24px rgba(91, 63, 140, 0.25);
  font-size: 1.25rem;
  font-weight: 800;
  white-space: nowrap;
}

.hint {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  max-width: 92vw;
  padding: 8px 18px;
  border-radius: 999px;
  background: rgba(255, 244, 224, 0.75);
  backdrop-filter: blur(6px);
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
}

.dev {
  position: absolute;
  bottom: 14px;
  left: 14px;
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  background: rgba(91, 63, 140, 0.8);
  color: #fff;
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
  pointer-events: auto;
}

.pop-enter-active,
.pop-leave-active {
  transition: all 0.25s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px) scale(0.9);
}
</style>