<template>
  <div id="app-root">
    <RouterView />
    <!-- Toast Notification -->
    <Transition name="toast">
      <div v-if="toast.visible" :class="[
        'fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 shadow-lg max-w-sm',
        toast.type === 'success' ? 'bg-obsidian-950 text-white' :
        toast.type === 'error' ? 'bg-red-600 text-white' :
        'bg-aeterna-600 text-white'
      ]">
        <span class="text-sm font-body">{{ toast.message }}</span>
        <button @click="toast.visible = false" class="ml-auto opacity-70 hover:opacity-100">✕</button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { reactive, provide } from 'vue'

const toast = reactive({ visible: false, message: '', type: 'success', timer: null })

const showToast = (message, type = 'success', duration = 3000) => {
  if (toast.timer) clearTimeout(toast.timer)
  toast.message = message
  toast.type = type
  toast.visible = true
  toast.timer = setTimeout(() => { toast.visible = false }, duration)
}

provide('showToast', showToast)
</script>

<style>
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(100%); }
</style>
