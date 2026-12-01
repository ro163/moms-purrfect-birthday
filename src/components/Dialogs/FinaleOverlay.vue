<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { content } from '@/data/content'
import MemoryPhoto from '@/components/UI/MemoryPhoto.vue'
import { useCastleStore } from '@/stores/castle'
import { useFxStore } from '@/stores/fx'

const castle = useCastleStore()
const fx = useFxStore()
const photos = content.castle.photos
const f = content.castle.finale

const idx = ref(0)
let auto: number | undefined

const hearts = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 0.45) % 6,
  dur: 7 + (i % 5),
  size: 18 + ((i * 7) % 22),
}))

function stopAuto() {
  if (auto !== undefined) {
    window.clearInterval(auto)
    auto = undefined
  }
}
function startAuto() {
  stopAuto()
  if (photos.length > 1) {
    auto = window.setInterval(() => {
      idx.value = (idx.value + 1) % photos.length
    }, 5000)
  }
}
function go(d: number) {
  idx.value = (idx.value + d + photos.length) % photos.length
  startAuto()
}
function toPhotos() {
  castle.setStage(photos.length > 0 ? 'photos' : 'letter')
}

watch(
  [() => castle.finaleOpen, () => castle.finaleStage],
  ([open, stage]) => {
    stopAuto()
    if (!open) return
    if (stage === 'title') fx.confetti(1.6)
    if (stage === 'photos') {
      idx.value = 0
      startAuto()
    }
    if (stage === 'letter') fx.confetti(0.6)
    if (stage === 'end') fx.confetti(1)
  },
  { immediate: true },
)
onBeforeUnmount(stopAuto)
</script>

<template>
  <Transition name="fin">
    <div v-if="castle.finaleOpen" class="overlay" role="dialog" aria-modal="true">
      <span
        v-for="(h, i) in hearts"
        :key="i"
        class="heart"
        :style="{ left: h.left + '%', animationDelay: h.delay + 's', animationDuration: h.dur + 's', fontSize: h.size + 'px' }"
        >💗</span
      >

      <Transition name="st" mode="out-in">
        <div :key="castle.finaleStage" class="stage">
          <!-- العنوان -->
          <template v-if="castle.finaleStage === 'title'">
            <div class="cake">🎂</div>
            <h1>{{ f.title }}</h1>
            <p class="sub">{{ f.subtitle }}</p>
            <button class="btn" @click="toPhotos">{{ f.toPhotos }}</button>
          </template>

          <!-- الصور -->
          <template v-else-if="castle.finaleStage === 'photos'">
            <h2>{{ f.photosTitle }}</h2>
            <Transition name="ph" mode="out-in">
              <div :key="idx" class="slide">
                <div class="polaroid">
                  <div class="pic"><MemoryPhoto :memory="photos[idx]" /></div>
                  <div class="cap">{{ photos[idx].title }}</div>
                </div>
                <p class="caption">{{ photos[idx].caption }}</p>
              </div>
            </Transition>
            <div class="nav">
              <button class="ghost" @click="go(-1)">{{ f.prev }}</button>
              <div class="dots">
                <span v-for="(p, i) in photos" :key="p.id" :class="{ on: i === idx }"></span>
              </div>
              <button class="ghost" @click="go(1)">{{ f.next }}</button>
            </div>
            <button class="btn" @click="castle.setStage('letter')">{{ f.toLetter }}</button>
          </template>

          <!-- الجواب -->
          <template v-else-if="castle.finaleStage === 'letter'">
            <div class="paper">
              <h2 class="lt">{{ f.letterTitle }}</h2>
              <p v-for="(p, i) in f.letter" :key="i" class="line" :style="{ animationDelay: 0.5 + i * 0.9 + 's' }">
                {{ p }}
              </p>
              <p class="line sign" :style="{ animationDelay: 0.5 + f.letter.length * 0.9 + 's' }">{{ f.signature }}</p>
            </div>
            <button class="btn" @click="castle.setStage('end')">{{ f.done }}</button>
          </template>

          <!-- النهاية -->
          <template v-else>
            <div class="cake">🐾</div>
            <h1 class="small">{{ f.endTitle }}</h1>
            <p class="sub">{{ f.endText }}</p>
            <div class="row">
              <button class="btn" @click="castle.closeFinale()">{{ f.back }}</button>
              <button class="ghost big" @click="castle.setStage('letter')">{{ f.again }}</button>
              <button v-if="photos.length > 0" class="ghost big" @click="toPhotos">{{ f.photosAgain }}</button>
            </div>
          </template>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 16px;
  overflow: hidden;
  background: radial-gradient(circle at 50% 30%, #ffd6ec 0, #e3b9f2 45%, #8a6bd0 100%);
  color: #5b3f8c;
}

.stage {
  position: relative;
  z-index: 1;
  width: min(640px, 100%);
  max-height: 100%;
  display: grid;
  justify-items: center;
  gap: 14px;
  text-align: center;
}

.cake {
  font-size: clamp(4rem, 16vw, 7rem);
  animation: float 3s ease-in-out infinite;
  filter: drop-shadow(0 8px 14px rgba(91, 63, 140, 0.35));
}
h1 {
  margin: 0;
  font-size: clamp(2rem, 8vw, 3.6rem);
  font-weight: 800;
  line-height: 1.4;
  color: #fff;
  text-shadow: 0 4px 18px rgba(91, 63, 140, 0.55);
}
h1.small {
  font-size: clamp(1.6rem, 6vw, 2.6rem);
}
h2 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 3px 12px rgba(91, 63, 140, 0.5);
}
.sub {
  margin: 0;
  max-width: 460px;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.8;
  color: #fff;
  text-shadow: 0 2px 10px rgba(91, 63, 140, 0.45);
}

.btn,
.ghost {
  padding: 12px 32px;
  border: none;
  border-radius: 999px;
  font: inherit;
  font-weight: 800;
  font-size: 1.05rem;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.btn {
  color: #fff;
  background: linear-gradient(135deg, #f4a6c6, #9b7bd4);
  box-shadow: 0 8px 20px rgba(91, 63, 140, 0.45);
}
.ghost {
  padding: 8px 18px;
  font-size: 0.95rem;
  color: #5b3f8c;
  background: rgba(255, 244, 224, 0.9);
}
.ghost.big {
  padding: 12px 26px;
  font-size: 1.02rem;
}
.btn:hover,
.ghost:hover {
  transform: translateY(-2px) scale(1.03);
}
.btn:focus-visible,
.ghost:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

/* الصور */
.slide {
  display: grid;
  justify-items: center;
  gap: 10px;
}
.polaroid {
  width: min(320px, 70vw);
  padding: 12px 12px 6px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 16px 40px rgba(91, 63, 140, 0.4);
  transform: rotate(-2deg);
  --emoji: 6rem;
}
.pic {
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
}
.cap {
  padding: 8px 0 4px;
  font-size: 1.15rem;
  font-weight: 800;
}
.caption {
  margin: 0;
  max-width: 420px;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.8;
  color: #fff;
  text-shadow: 0 2px 10px rgba(91, 63, 140, 0.5);
}
.nav {
  display: flex;
  align-items: center;
  gap: 14px;
}
.dots {
  display: flex;
  gap: 6px;
}
.dots span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
}
.dots span.on {
  background: #fff;
  transform: scale(1.3);
}

/* الجواب */
.paper {
  width: 100%;
  max-height: 68vh;
  overflow-y: auto;
  padding: 24px 26px 28px;
  border-radius: 18px;
  background: #fffaf0;
  border: 3px solid #f4a6c6;
  box-shadow: 0 18px 46px rgba(91, 63, 140, 0.4);
  text-align: right;
}
.lt {
  margin: 0 0 12px;
  color: #9b7bd4;
  text-shadow: none;
  font-size: 1.5rem;
}
.line {
  margin: 0 0 12px;
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 2;
  opacity: 0;
  animation: fade 0.9s ease forwards;
}
.sign {
  margin-top: 18px;
  text-align: left;
  font-weight: 800;
  color: #e0578f;
}

.heart {
  position: absolute;
  bottom: -40px;
  opacity: 0;
  animation: rise linear infinite;
}

@keyframes rise {
  0% {
    transform: translateY(0) scale(0.7);
    opacity: 0;
  }
  15% {
    opacity: 0.9;
  }
  100% {
    transform: translateY(-115vh) scale(1.2);
    opacity: 0;
  }
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
@keyframes fade {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fin-enter-active,
.fin-leave-active {
  transition: opacity 0.5s ease;
}
.fin-enter-from,
.fin-leave-to {
  opacity: 0;
}
.st-enter-active,
.st-leave-active,
.ph-enter-active,
.ph-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.st-enter-from,
.st-leave-to,
.ph-enter-from,
.ph-leave-to {
  opacity: 0;
  transform: translateY(14px);
}
</style>