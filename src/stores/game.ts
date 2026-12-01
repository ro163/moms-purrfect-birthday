import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { content } from '@/data/content'
import { villageMission } from '@/game/missions/village'
import { useDialogueStore } from './dialogue'

const SAVE_KEY = 'purrfect-birthday-save-v1'
const CHEST_STEP_ID = 'chest'

interface SaveData {
  introSeen: boolean
  stepIndex: number
  progress: number
  collected: string[]
  chestOpened: boolean
  pieces: number[]
}

function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<SaveData>
    return {
      introSeen: d.introSeen === true,
      stepIndex: typeof d.stepIndex === 'number' ? d.stepIndex : 0,
      progress: typeof d.progress === 'number' ? d.progress : 0,
      collected: Array.isArray(d.collected) ? d.collected.filter((x): x is string => typeof x === 'string') : [],
      chestOpened: d.chestOpened === true,
      pieces: Array.isArray(d.pieces) ? d.pieces.filter((x): x is number => typeof x === 'number') : [],
    }
  } catch {
    return null
  }
}

export const useGameStore = defineStore('game', () => {
  const dialogue = useDialogueStore()
  const mission = villageMission
  const saved = loadSave()

  // ---- الحالة المحفوظة ----
  const introSeen = ref(saved?.introSeen ?? false)
  const stepIndex = ref(Math.min(saved?.stepIndex ?? 0, mission.steps.length))
  const progress = ref(saved?.progress ?? 0)
  const collected = ref<string[]>(saved?.collected ?? [])
  const chestOpened = ref(saved?.chestOpened ?? false)
  const pieces = ref<number[]>(saved?.pieces ?? [])

  // ---- حالة مؤقتة (مش بتتحفظ) ----
  const rewardOpen = ref(false)

    const rewardData = ref<{ title: string; subtitle: string; body: string } | null>(null)
  let rewardCallback: (() => void) | null = null

  // ---- قيم محسوبة ----
  const currentStep = computed(() => mission.steps[stepIndex.value] ?? null)
  const missionComplete = computed(() => stepIndex.value >= mission.steps.length)
  const chestStepIndex = mission.steps.findIndex((s) => s.id === CHEST_STEP_ID)
  const chestVisible = computed(() => chestOpened.value || stepIndex.value >= chestStepIndex)
  const collectTotal = computed(() => mission.steps.find((s) => s.kind === 'collect')?.target ?? 0)
  const progressRatio = computed(() => {
    const step = currentStep.value
    return step ? Math.min(progress.value / step.target, 1) : 1
  })
  const progressCount = computed(() => {
    const step = currentStep.value
    return step ? Math.min(Math.floor(progress.value), step.target) : 0
  })

  // ---- الحفظ ----
  function saveNow() {
    try {
      const data: SaveData = {
        introSeen: introSeen.value,
        stepIndex: stepIndex.value,
        progress: progress.value,
        collected: collected.value,
        chestOpened: chestOpened.value,
        pieces: pieces.value,
      }
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    } catch {
      // لو التخزين مش متاح (مثلًا وضع خاص) بنكمّل من غير حفظ
    }
  }

  let saveTimer: number | undefined
  function scheduleSave() {
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(saveNow, 400)
  }
  watch([introSeen, stepIndex, progress, chestOpened], scheduleSave)
  watch([collected, pieces], scheduleSave, { deep: true })
  window.addEventListener('pagehide', saveNow)

  // ---- منطق اللعبة ----
  function completeStep() {
    const step = currentStep.value
    if (!step) return
    stepIndex.value++
    progress.value = 0

    const next = currentStep.value
    if (next?.kind === 'collect') {
      // لو جمعت كرات قبل ما توصل للخطوة دي، نحسبها
      progress.value = Math.min(collected.value.length, next.target)
    }

    if (step.afterDialogue) dialogue.start(step.afterDialogue)

    if (next?.kind === 'collect' && progress.value >= next.target) completeStep()
  }

  function startIntro() {
    if (introSeen.value) return
    dialogue.start(content.village.intro, () => {
      introSeen.value = true
    })
  }

  function addMovement(distance: number) {
    const step = currentStep.value
    if (step?.kind !== 'move') return
    progress.value += distance
    if (progress.value >= step.target) completeStep()
  }

  function collect(id: string): boolean {
    if (collected.value.includes(id)) return false
    collected.value.push(id)
    const step = currentStep.value
    if (step?.kind === 'collect') {
      progress.value = Math.min(collected.value.length, step.target)
      if (progress.value >= step.target) completeStep()
    }
    return true
  }

  function openChest() {
    if (!chestVisible.value || chestOpened.value) return
    chestOpened.value = true
    if (!pieces.value.includes(1)) pieces.value.push(1)
    if (currentStep.value?.id === CHEST_STEP_ID) {
      progress.value = 1
      completeStep()
    }
    // نستنى الغطا يتفتح والشعاع يطلع، وبعدين نظهر المكافأة
        window.setTimeout(() => {
      showReward(content.village.reward, () => dialogue.start(content.village.afterReward))
    }, 1500)
  }

    function showReward(data: { title: string; subtitle: string; body: string }, onClose?: () => void) {
    rewardData.value = data
    rewardCallback = onClose ?? null
    rewardOpen.value = true
  }

  function closeReward() {
    rewardOpen.value = false
    const cb = rewardCallback
    rewardCallback = null
    cb?.()
  }

  function resetProgress() {
    window.clearTimeout(saveTimer)
    introSeen.value = false
    stepIndex.value = 0
    progress.value = 0
    collected.value = []
    chestOpened.value = false
    pieces.value = []
    rewardOpen.value = false
    try {
      window.localStorage.removeItem(SAVE_KEY)
    } catch {
      // تجاهل
    }
  }

  return {
    mission,
    introSeen,
    stepIndex,
    progress,
    collected,
    chestOpened,
    pieces,
    rewardOpen,
    rewardData,
    currentStep,
    missionComplete,
    chestVisible,
    collectTotal,
    progressRatio,
    progressCount,
    startIntro,
    addMovement,
    collect,
    openChest,
    closeReward,
    showReward,
    resetProgress,
  }
})