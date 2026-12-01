<script setup lang="ts">
withDefaults(defineProps<{ size?: number; locked?: boolean }>(), { size: 28, locked: false })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 100 100" :class="{ locked }" aria-hidden="true">
    <defs>
      <linearGradient id="gem-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffd6ec" />
        <stop offset="1" stop-color="#9b7bd4" />
      </linearGradient>
    </defs>
    <polygon points="50,6 86,34 50,94 14,34" fill="url(#gem-grad)" />
    <polygon points="50,6 86,34 50,40 14,34" fill="#ffffff" opacity="0.55" />
    <polygon points="14,34 50,40 50,94" fill="#5b3f8c" opacity="0.18" />
    <polygon points="86,34 50,40 50,94" fill="#ffffff" opacity="0.14" />
  </svg>
</template>

<style scoped>
svg {
  display: block;
  overflow: visible;
}
.locked {
  filter: grayscale(1) opacity(0.4);
}
</style>