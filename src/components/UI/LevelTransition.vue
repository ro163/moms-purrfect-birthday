<script setup lang="ts">
import gsap from 'gsap'
import { useLevelStore } from '@/stores/level'

const level = useLevelStore()

function onEnter(el: Element, done: () => void) {
  gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: done })
  const title = el.querySelector('.title')
  if (title) {
    gsap.fromTo(
      title,
      { scale: 0.7, y: 24, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.9, delay: 0.3, ease: 'back.out(1.7)' },
    )
  }
}

function onLeave(el: Element, done: () => void) {
  gsap.to(el, { opacity: 0, duration: 0.7, ease: 'power2.in', onComplete: done })
}
</script>

<template>
  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <div v-if="level.overlay" class="veil">
      <div class="title">{{ level.overlayTitle }}</div>
      <div class="dots"><span></span><span></span><span></span></div>
    </div>
  </Transition>
</template>

<style scoped>
.veil {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-content: center;
  gap: 18px;
  text-align: center;
  background: radial-gradient(circle at 50% 40%, #fde8f1, #d8c4f5 70%, #b79be6);
  color: #5b3f8c;
  pointer-events: auto;
}
.title {
  font-size: clamp(2rem, 7vw, 3.6rem);
  font-weight: 800;
  text-shadow: 0 4px 18px rgba(255, 255, 255, 0.8);
}
.dots {
  display: flex;
  gap: 10px;
  justify-content: center;
}
.dots span {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #f4a6c6;
  animation: dot 1s ease-in-out infinite;
}
.dots span:nth-child(2) {
  animation-delay: 0.15s;
}
.dots span:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes dot {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-9px);
    opacity: 1;
  }
}
</style>