<template>
  <AdminLayout>
    <div class="space-y-5">
      <div class="flex flex-wrap gap-3 items-center">
        <input v-model="search" @keyup.enter="fetchUsers" type="text" placeholder="Cari nama atau email..." class="input-field w-64 text-sm py-2" />
        <select v-model="filterRole" @change="fetchUsers" class="input-field w-auto text-sm py-2">
          <option value="">Semua Role</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button @click="fetchUsers" class="btn-primary text-sm px-4 py-2">Cari</button>
        <span class="font-mono text-xs text-obsidian-400">{{ pagination.total || 0 }} pengguna</span>
      </div>

      <div class="bg-white border border-aeterna-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-aeterna-100 bg-aeterna-50/50">
                <th class="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Pengguna</th>
                <th class="text-left px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Telepon</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Pesanan</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Role</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Bergabung</th>
                <th class="text-right px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-aeterna-50">
              <tr v-if="loading"><td colspan="6" class="text-center py-10"><div class="w-6 h-6 border-2 border-aeterna-200 border-t-aeterna-600 rounded-full animate-spin mx-auto" /></td></tr>
              <tr v-else-if="users.length === 0"><td colspan="6" class="text-center py-10 font-body text-sm text-obsidian-400">Tidak ada pengguna.</td></tr>
              <tr v-for="user in users" :key="user.id" class="hover:bg-aeterna-50/30">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 bg-aeterna-200 flex items-center justify-center shrink-0">
                      <span class="font-display text-aeterna-700 text-sm font-semibold">{{ user.name[0] }}</span>
                    </div>
                    <div>
                      <p class="font-body text-sm font-medium text-obsidian-800">{{ user.name }}</p>
                      <p class="font-mono text-[10px] text-obsidian-400">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3 font-mono text-xs text-obsidian-600">{{ user.phone || '-' }}</td>
                <td class="px-4 py-3 text-center font-mono text-sm text-obsidian-700">{{ user.order_count }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="['badge text-[9px] uppercase tracking-widest', user.role === 'admin' ? 'bg-aeterna-100 text-aeterna-700' : 'bg-gray-100 text-gray-600']">{{ user.role }}</span>
                </td>
                <td class="px-4 py-3 text-center font-mono text-[10px] text-obsidian-400">{{ formatDate(user.created_at) }}</td>
                <td class="px-5 py-3 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button @click="toggleRole(user)" class="text-xs font-body text-aeterna-600 hover:underline">
                      {{ user.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin' }}
                    </button>
                    <button @click="confirmDeleteUser(user)" class="text-xs font-body text-red-400 hover:underline">Hapus</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import api from '@/services/api'

const showToast = inject('showToast')
const users = ref([])
const loading = ref(true)
const pagination = ref({})
const search = ref('')
const filterRole = ref('')

const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })

async function fetchUsers() {
  loading.value = true
  try {
    const params = { limit: 50 }
    if (search.value) params.search = search.value
    if (filterRole.value) params.role = filterRole.value
    const { data } = await api.get('/admin/users', { params })
    users.value = data.data
    pagination.value = data.pagination
  } finally { loading.value = false }
}

async function toggleRole(user) {
  const newRole = user.role === 'admin' ? 'user' : 'admin'
  if (!confirm(`Ubah role ${user.name} menjadi ${newRole}?`)) return
  try {
    await api.put(`/admin/users/${user.id}/role`, { role: newRole })
    showToast('Role berhasil diubah', 'success')
    await fetchUsers()
  } catch { showToast('Gagal mengubah role', 'error') }
}

async function confirmDeleteUser(user) {
  if (!confirm(`Hapus pengguna "${user.name}"? Aksi ini tidak dapat dibatalkan.`)) return
  try {
    await api.delete(`/admin/users/${user.id}`)
    showToast('Pengguna berhasil dihapus', 'success')
    await fetchUsers()
  } catch { showToast('Gagal menghapus pengguna', 'error') }
}

onMounted(fetchUsers)
</script>
