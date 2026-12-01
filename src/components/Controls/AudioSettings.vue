<script setup lang="ts">
import { content } from '@/data/content'
import { useAudioStore } from '@/stores/audio'

const audio = useAudioStore()
</script>

<template>
  <div class="aud">
    <button class="mute" @click="audio.muted = !audio.muted">
      {{ audio.muted ? content.menu.soundOff : content.menu.soundOn }}
    </button>
    <label>
      <span>🎵 {{ content.menu.music }}</span>
      <input v-model.number="audio.musicVolume" type="range" min="0" max="1" step="0.05" :disabled="audio.muted" />
    </label>
    <label>
      <span>🔔 {{ content.menu.sfx }}</span>
      <input v-model.number="audio.sfxVolume" type="range" min="0" max="1" step="0.05" :disabled="audio.muted" />
    </label>
  </div>
</template>

<style scoped>
.aud {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 3px 10px rgba(91, 63, 140, 0.12);
}
.mute {
  padding: 8px 10px;
  border: none;
  border-radius: 12px;
  background: #f6edff;
  color: #5b3f8c;
  font: inherit;
  font-weight: 800;
  text-align: right;
  cursor: pointer;
}
label {
  display: grid;
  gap: 4px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #5b3f8c;
}
input[type='range'] {
  width: 100%;
  accent-color: #9b7bd4;
}
input:disabled {
  opacity: 0.4;
}
</style>