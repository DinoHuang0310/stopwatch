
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
        class="grid grid-cols-[repeat(5,1ch)] justify-items-center text-[20vw] portrait:text-[22vw] leading-none"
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
      class="absolute w-full -bottom-6 flex justify-center items-center gap-2 portrait:gap-1"
    >
      <!-- Reset -->
      <button
        class="w-28 aspect-square rounded-full bg-secondary text-bgcolor uppercase text-xs font-bold mt-6"
        @click="reset"
      >
        Reset
      </button>

      <!-- Start / Stop -->
      <button
        class="relative flex justify-center items-center w-32 aspect-square rounded-full bg-primary text-bgcolor uppercase text-sm font-bold"
        @click="toggleTimer"
      >
        <!-- Start -->
        <svg
          v-if="!status"
          viewBox="0 0 24 24"
          class="w-12 h-12 fill-current"
        >
          <path
            d="M6 3.5L20 12L6 20.5V3.5Z"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
        </svg>

        <!-- Pause -->
        <svg
          v-else
          viewBox="0 0 24 24"
          class="w-10 h-10 fill-current"
        >
          <rect x="5" y="4" width="5" height="16" rx="1" />
          <rect x="14" y="4" width="5" height="16" rx="1" />
        </svg>
        <!-- {{ status ? 'Stop' : 'Start' }} -->
      </button>

      <div
        class="w-28 aspect-square rounded-full flex justify-center items-center bg-secondary text-black uppercase text-xs font-bold mt-6"
      >
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 2328 2500"
          width="40%"
          height="40%"
          :class="{ 'dino-running': status }"
        >
          <g>
            <path
              fill="#101820"
              d="M1286.5,2039.8v-114.5h117v-117.1h113.4v-172h117v-402.6h95.1V1347h135.3v-248.9h-230.4V885.8h460.7V750.4
              h-347.4v-95.2H2325V117.1h-117V0h-939.7v117.1h-113.4v750.4h-117V981H866v117.1H694.1v117.1h-117v113.5H365v-117.1H251.7v-113.5
              h-117V867.5H3v710.1h113.4v117.1h117v113.5h113.4v117.1h117v113.5L1286.5,2039.8z M1520.5,307.5h-138.9V168.4h138.9V307.5z"
            />

            <rect
              x="1381.6"
              y="168.4"
              fill="#9fa19a"
              width="138.9"
              height="139.1"
            />
          </g>

          <!-- 第一隻腳 -->
          <polygon
            class="dino-leg leg-one"
            fill="#101820"
            points="1037.8,2154.9 1154.9,2154.9 1154.9,2499 1403.5,2499 1403.5,2367.2 1286.5,2367.2 1286.5,2038.8 1037.8,2038.8"
          />

          <!-- 第二隻腳 -->
          <polygon
            class="dino-leg leg-two"
            fill="#101820"
            points="825.8,2499 825.8,2367.2 712.4,2367.2 712.4,2268.4 825.8,2268.4 825.8,2154.9 942.8,2154.9 942.8,2038.8 577.1,2038.8 577.1,2499"
          />
        </svg>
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

<style>
.dino-leg {
  transform-box: view-box;
  transform: translateY(0);
}

/* 第一隻腳 */
.dino-running .leg-one {
  animation: leg-one-step 0.24s steps(1, end) infinite;
}

/* 第二隻腳 */
.dino-running .leg-two {
  animation: leg-two-step 0.24s steps(1, end) infinite;
}

@keyframes leg-one-step {
  0%, 49.9% {
    transform: translateY(0);
  }

  50%, 100% {
    transform: translateY(-180px);
  }
}

@keyframes leg-two-step {
  0%, 49.9% {
    transform: translateY(-180px);
  }

  50%, 100% {
    transform: translateY(0);
  }
}
</style>