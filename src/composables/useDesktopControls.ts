import { onBeforeUnmount, onMounted } from 'vue'
import { useInputStore } from '@/stores/input'

const LEFT = ['KeyA', 'ArrowLeft']
const RIGHT = ['KeyD', 'ArrowRight']
const UP = ['KeyW', 'ArrowUp']
const DOWN = ['KeyS', 'ArrowDown']
const MOVE_KEYS = [...LEFT, ...RIGHT, ...UP, ...DOWN]

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// كيبورد + ماوس/لمس (تدوير الكاميرا + zoom بالعجلة أو بصباعين + تفاعل بنقرة)
export function useDesktopControls() {
  const input = useInputStore()
  const pressed = new Set<string>()

  const has = (codes: string[]) => codes.some((c) => pressed.has(c))
  const updateVector = () => {
    input.keyboardX = (has(RIGHT) ? 1 : 0) - (has(LEFT) ? 1 : 0)
    input.keyboardY = (has(UP) ? 1 : 0) - (has(DOWN) ? 1 : 0)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (MOVE_KEYS.includes(e.code)) {
      e.preventDefault()
      pressed.add(e.code)
      updateVector()
    } else if ((e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
      input.requestInteract()
    }
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (MOVE_KEYS.includes(e.code)) {
      pressed.delete(e.code)
      updateVector()
    }
  }
  const onBlur = () => {
    pressed.clear()
    updateVector()
  }

  // مؤشرات اللمس/الماوس اللي على الـ canvas
  const pointers = new Map<number, { x: number; y: number }>()
  let dragId: number | null = null
  let startT = 0
  let moved = 0
  let pinching = false
  let lastDist = 0

  const pinchDistance = () => {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  const onPointerDown = (e: PointerEvent) => {
    if (!(e.target instanceof HTMLCanvasElement)) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1) {
      dragId = e.pointerId
      startT = performance.now()
      moved = 0
      pinching = false
    } else if (pointers.size === 2) {
      pinching = true // صباعين: zoom، ومفيش تدوير ولا تفاعل
      dragId = null
      lastDist = pinchDistance()
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const p = pointers.get(e.pointerId)
    if (!p) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY

    if (pinching) {
      if (pointers.size >= 2) {
        const d = pinchDistance()
        input.cameraDistance = clamp(input.cameraDistance - (d - lastDist) * 0.03, 6, 18)
        lastDist = d
      }
      return
    }
    if (e.pointerId !== dragId) return
    moved += Math.abs(dx) + Math.abs(dy)
    input.cameraYaw -= dx * 0.005
    input.cameraPitch = clamp(input.cameraPitch + dy * 0.005, 0.15, 1.25)
  }

  const onPointerUp = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return
    const wasDrag = e.pointerId === dragId
    pointers.delete(e.pointerId)
    if (wasDrag) {
      // نقرة/لمسة سريعة من غير سحب = تفاعل
      if (e.type === 'pointerup' && !pinching && moved < 8 && performance.now() - startT < 300) {
        input.requestInteract()
      }
      dragId = null
    }
    if (pointers.size === 0) pinching = false
  }

  const onWheel = (e: WheelEvent) => {
    input.cameraDistance = clamp(input.cameraDistance + e.deltaY * 0.01, 6, 18)
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('wheel', onWheel, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    window.removeEventListener('wheel', onWheel)
  })
}