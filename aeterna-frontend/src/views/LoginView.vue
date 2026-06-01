<template>
  <div class="min-h-screen bg-obsidian-950 flex">
    <!-- Left branding panel -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden">
      <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&q=80" alt="Aeterna" class="absolute inset-0 w-full h-full object-cover opacity-50" />
      <div class="absolute inset-0 bg-gradient-to-br from-obsidian-950 via-obsidian-950/60 to-aeterna-950/80" />
      <div class="relative z-10 flex flex-col justify-between p-14">
        <RouterLink to="/" class="font-display text-3xl font-semibold tracking-widest text-white">AETERNA</RouterLink>
        <div>
          <h2 class="font-display text-4xl font-light text-white leading-tight mb-4">
            Selamat Datang<br />Kembali
          </h2>
          <p class="font-body text-obsidian-400 text-sm leading-relaxed max-w-xs">
            Masuk untuk melanjutkan pengalaman belanja premium Anda bersama Aeterna.
          </p>
        </div>
        <p class="font-mono text-xs text-obsidian-600">© {{ new Date().getFullYear() }} Aeterna. All rights reserved.</p>
      </div>
    </div>

    <!-- Right form panel -->
    <div class="flex-1 flex items-center justify-center px-6 py-12">
      <div class="w-full max-w-md">
        <!-- Mobile logo -->
        <RouterLink to="/" class="lg:hidden block font-display text-2xl font-semibold tracking-widest text-white mb-10">AETERNA</RouterLink>

        <div class="mb-8">
          <h1 class="font-display text-3xl font-light text-white mb-2">Masuk</h1>
          <p class="font-body text-sm text-obsidian-400">Belum punya akun?
            <RouterLink to="/register" class="text-aeterna-400 hover:text-aeterna-300 transition-colors">Daftar sekarang</RouterLink>
          </p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="label text-obsidian-400">Email</label>
            <input v-model="form.email" type="email" class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500" placeholder="email@contoh.com" required />
          </div>
          <div>
            <div class="flex justify-between items-center mb-2">
              <label class="label text-obsidian-400 mb-0">Password</label>
            </div>
            <div class="relative">
              <input :type="showPass ? 'text' : 'password'" v-model="form.password"
                class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500 pr-10"
                placeholder="Minimal 6 karakter" required />
              <button type="button" @click="showPass = !showPass" class="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian-500 hover:text-obsidian-300 text-xs font-mono">
                {{ showPass ? 'SEMB' : 'LIHAT' }}
              </button>
            </div>
          </div>

          <p v-if="error" class="text-sm text-red-400 font-body bg-red-900/20 border border-red-800 px-4 py-3">{{ error }}</p>

          <button type="submit" :disabled="loading" class="btn-primary w-full justify-center py-4 text-sm bg-aeterna-700 hover:bg-aeterna-600">
            <span v-if="loading" class="flex items-center gap-2">
              <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Masuk...
            </span>
            <span v-else>Masuk ke Akun</span>
          </button>
        </form>

        <!-- Demo credentials -->
        <div class="mt-8 border border-obsidian-800 p-4">
          <p class="font-mono text-[10px] text-obsidian-500 uppercase tracking-widest mb-3">Demo Akun</p>
          <div class="space-y-2">
            <button @click="fillDemo('admin@aeterna.id')" class="w-full text-left px-3 py-2 bg-obsidian-900 hover:bg-obsidian-800 transition-colors">
              <p class="font-mono text-xs text-aeterna-400">Admin → admin@aeterna.id</p>
            </button>
            <button @click="fillDemo('budi@example.com')" class="w-full text-left px-3 py-2 bg-obsidian-900 hover:bg-obsidian-800 transition-colors">
              <p class="font-mono text-xs text-obsidian-400">User → budi@example.com</p>
            </button>
          </div>
          <p class="font-mono text-[10px] text-obsidian-600 mt-2">Password: password</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const showToast = inject('showToast')
const loading = ref(false)
const error = ref('')
const showPass = ref(false)
const form = reactive({ email: '', password: '' })

function fillDemo(email) {
  form.email = email
  form.password = 'password'
}

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.email, form.password)
    const redirect = route.query.redirect || (auth.isAdmin ? '/admin' : '/')
    router.push(redirect)
    showToast(`Selamat datang, ${auth.user?.name}!`, 'success')
  } catch (err) {
    error.value = err.response?.data?.message || 'Login gagal. Periksa email dan password.'
  } finally { loading.value = false }
}
</script>
