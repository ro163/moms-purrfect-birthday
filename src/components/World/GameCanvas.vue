<script setup lang="ts">
import { useAttrs } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { qualitySettings } from '@/game/config/quality'
import RenderTuner from './RenderTuner.vue'

// بديل TresCanvas: بيطبّق إعدادات الجودة على كل المشاهد من مكان واحد
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const q = qualitySettings
</script>

<template>
  <TresCanvas v-bind="{ ...attrs, shadows: q.shadows, dpr: q.dpr, antialias: q.antialias }">
    <slot />
    <RenderTuner />
  </TresCanvas>
</template>