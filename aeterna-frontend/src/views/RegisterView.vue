<template>
  <div class="min-h-screen bg-obsidian-950 flex">
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden">
      <img src="https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=1200&q=80" alt="Aeterna" class="absolute inset-0 w-full h-full object-cover opacity-40" />
      <div class="absolute inset-0 bg-gradient-to-br from-obsidian-950 via-obsidian-950/60 to-aeterna-900/40" />
      <div class="relative z-10 flex flex-col justify-between p-14">
        <RouterLink to="/" class="font-display text-3xl font-semibold tracking-widest text-white">AETERNA</RouterLink>
        <div>
          <h2 class="font-display text-4xl font-light text-white leading-tight mb-4">
            Bergabung<br />Bersama Kami
          </h2>
          <p class="font-body text-obsidian-400 text-sm leading-relaxed max-w-xs">
            Daftarkan diri dan nikmati pengalaman belanja pakaian premium dengan layanan custom sablon terbaik.
          </p>
        </div>
        <p class="font-mono text-xs text-obsidian-600">© {{ new Date().getFullYear() }} Aeterna.</p>
      </div>
    </div>

    <div class="flex-1 flex items-center justify-center px-6 py-12">
      <div class="w-full max-w-md">
        <RouterLink to="/" class="lg:hidden block font-display text-2xl font-semibold tracking-widest text-white mb-10">AETERNA</RouterLink>

        <div class="mb-8">
          <h1 class="font-display text-3xl font-light text-white mb-2">Buat Akun</h1>
          <p class="font-body text-sm text-obsidian-400">Sudah punya akun?
            <RouterLink to="/login" class="text-aeterna-400 hover:text-aeterna-300">Masuk sekarang</RouterLink>
          </p>
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="label text-obsidian-400">Nama Lengkap *</label>
            <input v-model="form.name" type="text" class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500" placeholder="Nama lengkap Anda" required />
            <p v-if="errors.name" class="text-xs text-red-400 mt-1">{{ errors.name }}</p>
          </div>
          <div>
            <label class="label text-obsidian-400">Email *</label>
            <input v-model="form.email" type="email" class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500" placeholder="email@contoh.com" required />
            <p v-if="errors.email" class="text-xs text-red-400 mt-1">{{ errors.email }}</p>
          </div>
          <div>
            <label class="label text-obsidian-400">No. Telepon</label>
            <input v-model="form.phone" type="tel" class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500" placeholder="08xx-xxxx-xxxx" />
          </div>
          <div>
            <label class="label text-obsidian-400">Password *</label>
            <div class="relative">
              <input :type="showPass ? 'text' : 'password'" v-model="form.password"
                class="input-field bg-obsidian-900 border-obsidian-700 text-white placeholder-obsidian-500 focus:border-aeterna-500 pr-10"
                placeholder="Minimal 6 karakter" required />
              <button type="button" @click="showPass = !showPass" class="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian-500 hover:text-obsidian-300 text-xs font-mono">
                {{ showPass ? 'SEMB' : 'LIHAT' }}
              </button>
            </div>
            <p v-if="errors.password" class="text-xs text-red-400 mt-1">{{ errors.password }}</p>
          </div>

          <p v-if="globalError" class="text-sm text-red-400 font-body bg-red-900/20 border border-red-800 px-4 py-3">{{ globalError }}</p>

          <button type="submit" :disabled="loading" class="btn-primary w-full justify-center py-4 text-sm bg-aeterna-700 hover:bg-aeterna-600 mt-2">
            <span v-if="loading" class="flex items-center gap-2">
              <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Mendaftar...
            </span>
            <span v-else>Buat Akun Gratis</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const showToast = inject('showToast')
const loading = ref(false)
const globalError = ref('')
const showPass = ref(false)
const form = reactive({ name: '', email: '', phone: '', password: '' })
const errors = reactive({})

function validate() {
  Object.keys(errors).forEach(k => delete errors[k])
  let v = true
  if (!form.name.trim()) { errors.name = 'Nama wajib diisi'; v = false }
  if (!form.email.trim()) { errors.email = 'Email wajib diisi'; v = false }
  if (form.password.length < 6) { errors.password = 'Password minimal 6 karakter'; v = false }
  return v
}

async function handleRegister() {
  if (!validate()) return
  globalError.value = ''
  loading.value = true
  try {
    await auth.register(form)
    router.push('/')
    showToast(`Selamat datang, ${auth.user?.name}! Akun berhasil dibuat.`, 'success')
  } catch (err) {
    globalError.value = err.response?.data?.message || 'Pendaftaran gagal. Coba lagi.'
  } finally { loading.value = false }
}
</script>
