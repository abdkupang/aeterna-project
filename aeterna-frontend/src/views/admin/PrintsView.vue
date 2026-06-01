<template>
  <AdminLayout>
    <div class="space-y-5">
      <div class="flex flex-wrap gap-3 items-center">
        <select v-model="filterStatus" @change="fetchPrints" class="input-field w-auto text-sm py-2">
          <option value="">Semua Status</option>
          <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
        <span class="font-mono text-xs text-obsidian-400">{{ pagination.total || 0 }} permintaan</span>
      </div>

      <div class="bg-white border border-aeterna-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-aeterna-100 bg-aeterna-50/50">
                <th class="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Pelanggan</th>
                <th class="text-left px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Teknik</th>
                <th class="text-left px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Posisi</th>
                <th class="text-right px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Qty</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Status</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Tanggal</th>
                <th class="text-right px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-aeterna-50">
              <tr v-if="loading"><td colspan="7" class="text-center py-10"><div class="w-6 h-6 border-2 border-aeterna-200 border-t-aeterna-600 rounded-full animate-spin mx-auto" /></td></tr>
              <tr v-else-if="prints.length === 0"><td colspan="7" class="text-center py-10 font-body text-sm text-obsidian-400">Tidak ada permintaan sablon.</td></tr>
              <tr v-for="print in prints" :key="print.id" class="hover:bg-aeterna-50/30">
                <td class="px-5 py-3">
                  <p class="font-body text-sm text-obsidian-800">{{ print.user_name }}</p>
                  <p class="font-mono text-[10px] text-obsidian-400">{{ print.user_email }}</p>
                </td>
                <td class="px-4 py-3 font-mono text-xs text-obsidian-700 uppercase">{{ print.print_technique }}</td>
                <td class="px-4 py-3 font-body text-xs text-obsidian-600 capitalize">{{ print.print_location }}</td>
                <td class="px-4 py-3 text-right font-mono text-sm text-obsidian-700">{{ print.quantity }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="['badge text-[9px] uppercase tracking-widest', statusBadge(print.status)]">{{ statusLabel(print.status) }}</span>
                </td>
                <td class="px-4 py-3 text-center font-mono text-[10px] text-obsidian-400">{{ formatDate(print.created_at) }}</td>
                <td class="px-5 py-3 text-right">
                  <button @click="openDetail(print)" class="text-xs font-body text-aeterna-600 hover:underline">Review</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Detail/Review Modal -->
    <Teleport to="body">
      <div v-if="showDetail && selected" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
        <div class="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-5 border-b border-aeterna-100">
            <h2 class="font-display text-xl text-obsidian-900">Review Sablon #{{ selected.id }}</h2>
            <button @click="showDetail = false" class="text-obsidian-400 hover:text-obsidian-700">✕</button>
          </div>
          <div class="p-5 space-y-4">
            <div class="grid grid-cols-2 gap-3 text-sm font-body">
              <div><p class="label">Pelanggan</p><p class="text-obsidian-700">{{ selected.user_name }}</p></div>
              <div><p class="label">Teknik</p><p class="text-obsidian-700 uppercase font-mono">{{ selected.print_technique }}</p></div>
              <div><p class="label">Posisi</p><p class="text-obsidian-700 capitalize">{{ selected.print_location }}</p></div>
              <div><p class="label">Jumlah</p><p class="text-obsidian-700 font-mono">{{ selected.quantity }} pcs</p></div>
              <div v-if="selected.product_name" class="col-span-2"><p class="label">Produk</p><p class="text-obsidian-700">{{ selected.product_name }}</p></div>
            </div>

            <div v-if="selected.design_notes">
              <p class="label">Keterangan Desain</p>
              <p class="font-body text-sm text-obsidian-700 leading-relaxed bg-aeterna-50 p-3">{{ selected.design_notes }}</p>
            </div>

            <div v-if="selected.design_file">
              <p class="label">File Desain</p>
              <a :href="selected.design_file" target="_blank" class="text-sm text-aeterna-600 hover:underline font-mono">
                📎 Lihat File
              </a>
            </div>

            <!-- Admin Form -->
            <div class="border-t border-aeterna-100 pt-4 space-y-3">
              <p class="label">Update Status</p>
              <div>
                <label class="label text-[10px]">Status</label>
                <select v-model="reviewForm.status" class="input-field text-sm">
                  <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                </select>
              </div>
              <div>
                <label class="label text-[10px]">Estimasi Harga (Rp)</label>
                <input v-model.number="reviewForm.estimated_price" type="number" class="input-field text-sm" />
              </div>
              <div>
                <label class="label text-[10px]">Catatan Admin</label>
                <textarea v-model="reviewForm.admin_notes" rows="3" class="input-field resize-none text-sm" placeholder="Catatan untuk pelanggan..." />
              </div>
              <button @click="handleReview" :disabled="reviewing" class="btn-primary text-sm px-5 py-2.5">
                {{ reviewing ? 'Menyimpan...' : 'Simpan Review' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </AdminLayout>
</template>

<script setup>
import { ref, reactive, onMounted, inject } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import api from '@/services/api'

const showToast = inject('showToast')
const prints = ref([])
const loading = ref(true)
const pagination = ref({})
const filterStatus = ref('')
const showDetail = ref(false)
const selected = ref(null)
const reviewing = ref(false)
const reviewForm = reactive({ status: '', estimated_price: '', admin_notes: '' })

const statuses = [
  { value: 'submitted', label: 'Dikirim' }, { value: 'reviewed', label: 'Direview' },
  { value: 'approved', label: 'Disetujui' }, { value: 'rejected', label: 'Ditolak' },
]

const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
const statusLabel = (s) => statuses.find(x => x.value === s)?.label || s
const statusBadge = (s) => ({ submitted: 'bg-blue-100 text-blue-700', reviewed: 'bg-purple-100 text-purple-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' }[s] || 'bg-gray-100 text-gray-600')

async function fetchPrints() {
  loading.value = true
  try {
    const params = { limit: 50 }
    if (filterStatus.value) params.status = filterStatus.value
    const { data } = await api.get('/admin/prints', { params })
    prints.value = data.data
    pagination.value = data.pagination
  } finally { loading.value = false }
}

function openDetail(print) {
  selected.value = print
  reviewForm.status = print.status
  reviewForm.estimated_price = print.estimated_price || ''
  reviewForm.admin_notes = print.admin_notes || ''
  showDetail.value = true
}

async function handleReview() {
  reviewing.value = true
  try {
    await api.put(`/admin/prints/${selected.value.id}/status`, reviewForm)
    showToast('Review berhasil disimpan', 'success')
    showDetail.value = false
    await fetchPrints()
  } catch { showToast('Gagal menyimpan review', 'error') }
  finally { reviewing.value = false }
}

onMounted(fetchPrints)
</script>
