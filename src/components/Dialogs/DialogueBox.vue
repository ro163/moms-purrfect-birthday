<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useDialogueStore } from '@/stores/dialogue'
import { playSfx } from '@/game/audio/engine'

const dialogue = useDialogueStore()
const shown = ref('')

let timer: number | undefined
let chars: string[] = []
let pos = 0

function stop() {
  if (timer !== undefined) {
    window.clearInterval(timer)
    timer = undefined
  }
}

function finish() {
  stop()
  shown.value = chars.join('')
  dialogue.setTypingDone(true)
}

function begin() {
  stop()
  const line = dialogue.current
  if (!line) {
    shown.value = ''
    return
  }
  chars = Array.from(line.text) // بنقسم بالحروف الحقيقية عشان الإيموجي ما تتكسرش
  pos = 0
  shown.value = ''
  timer = window.setInterval(() => {
    pos++
        if (pos % 3 === 0) playSfx('blip')
    shown.value = chars.slice(0, pos).join('')
    if (pos >= chars.length) finish()
  }, 28)
}

watch(() => dialogue.lineId, begin, { immediate: true })
watch(
  () => dialogue.revealTick,
  () => {
    if (dialogue.active && !dialogue.typingDone) finish()
  },
)
onBeforeUnmount(stop)
</script>

<template>
  <Transition name="dlg">
    <div
      v-if="dialogue.active && dialogue.current"
      class="dialogue"
            :class="{ letter: !!dialogue.current.variant }"
      @click.stop="dialogue.advance()"
    >
           <div v-if="dialogue.current.variant" class="letter-icon" aria-hidden="true">
                {{ dialogue.current.variant === 'wish' ? '⭐' : dialogue.current.variant === 'thanks' ? '🕯️' : '💌' }}
      </div>
      <div v-else class="avatar" aria-hidden="true">
        <span class="ear l"></span>
        <span class="ear r"></span>
        <span class="eye l"></span>
        <span class="eye r"></span>
        <span class="cheek l"></span>
        <span class="cheek r"></span>
        <span class="nose"></span>
      </div>

      <div class="body">
        <div class="speaker">{{ dialogue.current.speaker }}</div>
        <p class="text">{{ shown }}</p>
      </div>

      <div v-if="dialogue.typingDone" class="next">▼</div>
    </div>
  </Transition>
</template>

<style scoped>
.dialogue {
  position: fixed;
  left: 50%;
  bottom: 56px;
  transform: translateX(-50%);
  width: min(720px, 92vw);
  min-height: 112px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 22px;
  border-radius: 28px;
  background: rgba(255, 244, 224, 0.96);
  border: 3px solid #d8c4f5;
  box-shadow: 0 14px 40px rgba(91, 63, 140, 0.3);
  color: #5b3f8c;
  cursor: pointer;
  pointer-events: auto;
  user-select: none;
  z-index: 20;
}

.avatar {
  position: relative;
  flex: none;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid #f4a6c6;
  box-shadow: 0 4px 12px rgba(244, 166, 198, 0.4);
}
.ear {
  position: absolute;
  top: -14px;
  width: 0;
  height: 0;
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  border-bottom: 22px solid #fff;
  filter: drop-shadow(0 -2px 0 #f4a6c6);
}
.ear.l {
  left: 6px;
  transform: rotate(-14deg);
}
.ear.r {
  right: 6px;
  transform: rotate(14deg);
}
.eye {
  position: absolute;
  top: 26px;
  width: 9px;
  height: 13px;
  border-radius: 50%;
  background: #5b3f8c;
}
.eye.l {
  left: 17px;
}
.eye.r {
  right: 17px;
}
.cheek {
  position: absolute;
  top: 40px;
  width: 11px;
  height: 7px;
  border-radius: 50%;
  background: #f9c6d9;
}
.cheek.l {
  left: 7px;
}
.cheek.r {
  right: 7px;
}
.nose {
  position: absolute;
  top: 38px;
  left: 50%;
  width: 7px;
  height: 5px;
  margin-left: -3.5px;
  border-radius: 50%;
  background: #f4a6c6;
}

.body {
  flex: 1;
  min-width: 0;
}
.speaker {
  font-weight: 800;
  font-size: 0.95rem;
  color: #9b7bd4;
  margin-bottom: 2px;
}
.text {
  margin: 0;
  font-size: 1.15rem;
  line-height: 1.75;
  font-weight: 600;
  min-height: 3.5em;
}

.next {
  align-self: flex-end;
  font-size: 0.9rem;
  color: #f4a6c6;
  animation: bounce 1s ease-in-out infinite;
}
@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(5px);
  }
}

.dlg-enter-active,
.dlg-leave-active {
  transition: all 0.28s ease;
}
.dlg-enter-from,
.dlg-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(24px);
}

@media (max-width: 520px) {
  .dialogue {
    padding: 14px 16px;
    gap: 12px;
  }
  .avatar {
    width: 54px;
    height: 54px;
  }
  .text {
    font-size: 1rem;
  }
}

.dialogue.letter {
  background: rgba(255, 240, 246, 0.97);
  border-color: #f4a6c6;
}
.dialogue.letter .speaker {
  color: #e0578f;
}
.letter-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid #f4a6c6;
  font-size: 2.2rem;
  animation: bounce 1.6s ease-in-out infinite;
}

</style>