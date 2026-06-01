<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 class="font-display text-4xl font-light text-obsidian-950 mb-8">Profil Saya</h1>

        <div class="grid grid-cols-1 gap-5">
          <!-- Avatar & Info -->
          <div class="bg-white border border-aeterna-100 p-6">
            <div class="flex items-center gap-5 mb-6">
              <div class="w-16 h-16 bg-aeterna-200 flex items-center justify-center rounded-none">
                <span class="font-display text-2xl text-aeterna-700 font-semibold">{{ auth.user?.name?.[0] || 'U' }}</span>
              </div>
              <div>
                <h2 class="font-display text-xl text-obsidian-900">{{ auth.user?.name }}</h2>
                <p class="font-mono text-xs text-obsidian-400">{{ auth.user?.email }}</p>
                <span class="badge bg-aeterna-100 text-aeterna-700 mt-1 uppercase text-[9px] tracking-widest">{{ auth.user?.role }}</span>
              </div>
            </div>

            <!-- Edit Profile Form -->
            <div v-if="editMode" class="space-y-4">
              <div>
                <label class="label">Nama Lengkap</label>
                <input v-model="form.name" type="text" class="input-field" />
              </div>
              <div>
                <label class="label">No. Telepon</label>
                <input v-model="form.phone" type="tel" class="input-field" />
              </div>
              <div>
                <label class="label">Alamat</label>
                <textarea v-model="form.address" rows="3" class="input-field resize-none" />
              </div>
              <div class="flex gap-3">
                <button @click="handleUpdateProfile" :disabled="saving" class="btn-primary text-sm">
                  {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
                </button>
                <button @click="editMode = false" class="btn-secondary text-sm">Batal</button>
              </div>
            </div>

            <div v-else class="space-y-3">
              <div class="grid grid-cols-2 gap-4 text-sm font-body">
                <div>
                  <p class="text-obsidian-400 text-xs uppercase tracking-widest mb-1">Telepon</p>
                  <p class="text-obsidian-700">{{ auth.user?.phone || '-' }}</p>
                </div>
                <div>
                  <p class="text-obsidian-400 text-xs uppercase tracking-widest mb-1">Email</p>
                  <p class="text-obsidian-700">{{ auth.user?.email }}</p>
                </div>
                <div class="col-span-2">
                  <p class="text-obsidian-400 text-xs uppercase tracking-widest mb-1">Alamat</p>
                  <p class="text-obsidian-700">{{ auth.user?.address || '-' }}</p>
                </div>
              </div>
              <button @click="startEdit" class="btn-secondary text-sm mt-3">Edit Profil</button>
            </div>
          </div>

          <!-- Change Password -->
          <div class="bg-white border border-aeterna-100 p-6">
            <h2 class="font-display text-xl text-obsidian-900 mb-4">Ganti Password</h2>
            <div class="space-y-4">
              <div>
                <label class="label">Password Saat Ini</label>
                <input v-model="passForm.current_password" type="password" class="input-field" />
              </div>
              <div>
                <label class="label">Password Baru</label>
                <input v-model="passForm.new_password" type="password" class="input-field" />
              </div>
              <div>
                <label class="label">Konfirmasi Password Baru</label>
                <input v-model="passForm.confirm_password" type="password" class="input-field" />
                <p v-if="passError" class="text-xs text-red-500 mt-1">{{ passError }}</p>
              </div>
              <button @click="handleChangePassword" :disabled="savingPass" class="btn-primary text-sm">
                {{ savingPass ? 'Mengubah...' : 'Ubah Password' }}
              </button>
            </div>
          </div>

          <!-- Quick links -->
          <div class="bg-white border border-aeterna-100 p-5">
            <h2 class="font-display text-xl text-obsidian-900 mb-4">Aktivitas</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <RouterLink to="/orders" class="border border-aeterna-200 p-4 text-center hover:border-aeterna-500 transition-colors group">
                <p class="font-mono text-xl text-aeterna-600 mb-1">📦</p>
                <p class="font-body text-xs text-obsidian-600 group-hover:text-aeterna-700">Pesanan Saya</p>
              </RouterLink>
              <RouterLink to="/custom-print" class="border border-aeterna-200 p-4 text-center hover:border-aeterna-500 transition-colors group">
                <p class="font-mono text-xl text-aeterna-600 mb-1">🎨</p>
                <p class="font-body text-xs text-obsidian-600 group-hover:text-aeterna-700">Custom Sablon</p>
              </RouterLink>
              <RouterLink to="/cart" class="border border-aeterna-200 p-4 text-center hover:border-aeterna-500 transition-colors group">
                <p class="font-mono text-xl text-aeterna-600 mb-1">🛒</p>
                <p class="font-body text-xs text-obsidian-600 group-hover:text-aeterna-700">Keranjang</p>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, inject } from 'vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const showToast = inject('showToast')
const editMode = ref(false)
const saving = ref(false)
const savingPass = ref(false)
const passError = ref('')

const form = reactive({ name: '', phone: '', address: '' })
const passForm = reactive({ current_password: '', new_password: '', confirm_password: '' })

function startEdit() {
  form.name = auth.user?.name || ''
  form.phone = auth.user?.phone || ''
  form.address = auth.user?.address || ''
  editMode.value = true
}

async function handleUpdateProfile() {
  saving.value = true
  try {
    await auth.updateProfile(form)
    editMode.value = false
    showToast('Profil berhasil diperbarui!', 'success')
  } catch { showToast('Gagal memperbarui profil', 'error') }
  finally { saving.value = false }
}

async function handleChangePassword() {
  passError.value = ''
  if (passForm.new_password !== passForm.confirm_password) {
    passError.value = 'Password baru tidak cocok'
    return
  }
  if (passForm.new_password.length < 6) {
    passError.value = 'Password minimal 6 karakter'
    return
  }
  savingPass.value = true
  try {
    await auth.changePassword({ current_password: passForm.current_password, new_password: passForm.new_password })
    passForm.current_password = ''
    passForm.new_password = ''
    passForm.confirm_password = ''
    showToast('Password berhasil diubah!', 'success')
  } catch (err) {
    passError.value = err.response?.data?.message || 'Gagal mengubah password'
  } finally { savingPass.value = false }
}
</script>
