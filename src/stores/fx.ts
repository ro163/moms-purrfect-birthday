import { defineStore } from 'pinia'
import { ref } from 'vue'

// مؤثرات عامة: أي حد يقدر يطلب كونفتي
export const useFxStore = defineStore('fx', () => {
  const burstId = ref(0)
  const burstPower = ref(1)

  function confetti(power = 1) {
    burstPower.value = power
    burstId.value++
  }

  return { burstId, burstPower, confetti }
})