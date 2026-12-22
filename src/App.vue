
<template>
  <main
    class="fixed inset-0 w-full h-full flex flex-col justify-center items-center bg-bgcolor overflow-hidden"
  >
    <!-- Timer -->
    <div
      class="flex items-baseline justify-center whitespace-nowrap russo-one-regular text-primary"
    >
      <!-- Minutes : Seconds -->
      <div
        class="grid grid-cols-[repeat(5,1ch)] justify-items-center text-[20vw] leading-none"
      >
        <span v-for="(char, i) in formattedMainTime" :key="i">
          {{ char }}
        </span>
      </div>

      <!-- Centiseconds -->
      <div
        class="grid grid-cols-[repeat(3,1ch)] justify-items-center text-[8vw] leading-none"
      >
        <span v-for="(char, i) in '.' + formattedMilliTime" :key="i">
          {{ char }}
        </span>
      </div>
    </div>

    <!-- Status -->
    <div
      class="absolute top-8 text-sm tracking-[0.3em] uppercase text-white opacity-60"
    >
      {{ status ? 'Running' : elapsed > 0 ? 'Paused' : 'Ready' }}
    </div>

    <!-- Controls -->
    <div
      class="absolute w-full bottom-0 flex justify-center items-center gap-5 p-6"
    >
      <!-- Reset -->
      <button
        class="w-16 aspect-square rounded-full bg-amber-50/60 text-black uppercase text-xs font-bold"
        @click="reset"
      >
        Reset
      </button>

      <!-- Start / Stop -->
      <button
        class="w-20 aspect-square rounded-full bg-primary text-black uppercase text-sm font-bold"
        @click="toggleTimer"
      >
        {{ status ? 'Stop' : 'Start' }}
      </button>

      <div
        class="w-16 aspect-square rounded-full flex justify-center items-center bg-amber-50/60 text-black uppercase text-xs font-bold"
      >
        D
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

// Timer state
const status = ref(false)
const elapsed = ref(0)
const now = ref(0)

// Internal timer
let startedAt = 0
let interval = null

// Calculate elapsed time
const currentElapsed = computed(() => {
  if (!status.value) return elapsed.value

  return elapsed.value + (now.value - startedAt)
})

// Format MM:SS
const formattedMainTime = computed(() => {
  const time = Math.max(0, currentElapsed.value)

  const minutes = Math.floor(time / 60000)
  const seconds = Math.floor((time % 60000) / 1000)

  const pad = (num) => String(num).padStart(2, '0')

  return `${pad(minutes)}:${pad(seconds)}`
})

// Format centiseconds
const formattedMilliTime = computed(() => {
  const time = Math.max(0, currentElapsed.value)

  return String(Math.floor((time % 1000) / 10)).padStart(2, '0')
})

// Update display
const updateTimer = () => {
  now.value = performance.now()
}

// Start / Stop
const toggleTimer = () => {
  if (status.value) {
    // Stop
    elapsed.value += performance.now() - startedAt

    status.value = false
    clearInterval(interval)
    interval = null
  } else {
    // Start / Resume
    startedAt = performance.now()
    now.value = startedAt

    status.value = true
    interval = setInterval(updateTimer, 10)
  }
}

// Reset
const reset = () => {
  clearInterval(interval)
  interval = null

  status.value = false
  elapsed.value = 0
  now.value = 0
}

// Cleanup
onUnmounted(() => {
  clearInterval(interval)
})
</script>
