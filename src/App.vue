<script setup lang="ts">
import { defineAsyncComponent, onErrorCaptured, ref, watchEffect } from 'vue'
import type { Component } from 'vue'
import HudOverlay from '@/components/GameHUD/HudOverlay.vue'
import DialogueBox from '@/components/Dialogs/DialogueBox.vue'
import RewardModal from '@/components/Dialogs/RewardModal.vue'
import AlbumView from '@/components/Dialogs/AlbumView.vue'
import FinaleOverlay from '@/components/Dialogs/FinaleOverlay.vue'
import MemoryMatch from '@/components/Games/MemoryMatch.vue'
import TouchControls from '@/components/Controls/TouchControls.vue'
import PauseMenu from '@/components/Controls/PauseMenu.vue'
import AudioHooks from '@/components/Controls/AudioHooks.vue'
import LevelTransition from '@/components/UI/LevelTransition.vue'
import ConfettiOverlay from '@/components/UI/ConfettiOverlay.vue'
import PerfOverlay from '@/components/UI/PerfOverlay.vue'
import StartScreen from '@/components/UI/StartScreen.vue'
import SceneError from '@/components/UI/SceneError.vue'
import { sceneLoaders } from '@/scenes/loaders'
import { useAppStore } from '@/stores/app'
import { useAudioStore } from '@/stores/audio'
import { useLevelStore } from '@/stores/level'
import type { LevelId } from '@/stores/level'
import { useUiStore } from '@/stores/ui'

// كل مستوى بيتحمّل لوحده. ولو فشل التحميل بتظهر شاشة خطأ لطيفة
const scenes = Object.fromEntries(
  (Object.keys(sceneLoaders) as LevelId[]).map((id) => [
    id,
    defineAsyncComponent({ loader: sceneLoaders[id], errorComponent: SceneError, timeout: 30000 }),
  ]),
) as Record<LevelId, Component>

const app = useAppStore()
const level = useLevelStore()
const ui = useUiStore()
useAudioStore() // بيحمّل إعدادات الصوت المحفوظة

// لو حصل خطأ غير متوقع في أي مكوّن: بنعرض شاشة لطيفة بدل ما اللعبة تقف من غير سبب
const crashed = ref(false)
onErrorCaptured((err) => {
  console.error('[app] unexpected error:', err)
  crashed.value = true
  return false
})

// كلاس على الصفحة كلها عشان الـ CSS يظبط أماكن العناصر مع أزرار اللمس
watchEffect(() => {
  document.documentElement.classList.toggle('touch-ui', ui.touchControls)
})
</script>

<template>
  <template v-if="app.started">
    <component :is="scenes[level.current]" :key="level.current" />
    <HudOverlay />
    <DialogueBox />
    <AlbumView />
    <MemoryMatch />
    <RewardModal />
    <FinaleOverlay />
    <TouchControls />
    <PauseMenu />
    <AudioHooks />
    <LevelTransition />
  </template>
  <StartScreen />
  <ConfettiOverlay />
  <PerfOverlay />
  <SceneError v-if="crashed" dismissible @dismiss="crashed = false" />
</template>