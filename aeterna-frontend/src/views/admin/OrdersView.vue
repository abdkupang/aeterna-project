<template>
  <AdminLayout>
    <div class="space-y-5">
      <!-- Filters -->
      <div class="flex flex-wrap gap-3">
        <select v-model="filterStatus" @change="fetchOrders" class="input-field w-auto text-sm py-2">
          <option value="">Semua Status</option>
          <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
        <span class="font-mono text-xs text-obsidian-400 self-center">{{ pagination.total || 0 }} pesanan</span>
      </div>

      <!-- Table -->
      <div class="bg-white border border-aeterna-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-aeterna-100 bg-aeterna-50/50">
                <th class="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">No. Pesanan</th>
                <th class="text-left px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Pelanggan</th>
                <th class="text-right px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Total</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Status</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Bayar</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Tanggal</th>
                <th class="text-right px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-aeterna-50">
              <tr v-if="loading"><td colspan="7" class="text-center py-10"><div class="w-6 h-6 border-2 border-aeterna-200 border-t-aeterna-600 rounded-full animate-spin mx-auto"/></td></tr>
              <tr v-else-if="orders.length === 0"><td colspan="7" class="text-center py-10 font-body text-sm text-obsidian-400">Tidak ada pesanan.</td></tr>
              <tr v-for="order in orders" :key="order.id" class="hover:bg-aeterna-50/30 transition-colors">
                <td class="px-5 py-3 font-mono text-xs text-obsidian-700">{{ order.order_number }}</td>
                <td class="px-4 py-3">
                  <p class="font-body text-sm text-obsidian-800">{{ order.user_name }}</p>
                  <p class="font-mono text-[10px] text-obsidian-400">{{ order.user_email }}</p>
                </td>
                <td class="px-4 py-3 text-right font-mono text-sm text-obsidian-800">{{ formatPrice(order.total) }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="['badge text-[9px] uppercase tracking-widest', statusBadge(order.status)]">{{ statusLabel(order.status) }}</span>
                </td>
                <td class="px-4 py-3 text-center">
                  <span :class="['badge text-[9px] uppercase tracking-widest', order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600']">
                    {{ order.payment_status === 'paid' ? 'Lunas' : 'Belum' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center font-mono text-[10px] text-obsidian-400">{{ formatDate(order.created_at) }}</td>
                <td class="px-5 py-3 text-right">
                  <button @click="openDetail(order)" class="text-xs font-body text-aeterna-600 hover:underline">Detail</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <Teleport to="body">
      <div v-if="showDetail && selectedOrder" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
        <div class="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-5 border-b border-aeterna-100">
            <h2 class="font-display text-xl text-obsidian-900">{{ selectedOrder.order_number }}</h2>
            <button @click="showDetail = false" class="text-obsidian-400 hover:text-obsidian-700">✕</button>
          </div>
          <div class="p-5 space-y-5">
            <!-- Customer -->
            <div class="grid grid-cols-2 gap-4 text-sm font-body">
              <div><p class="label">Pelanggan</p><p class="text-obsidian-700">{{ selectedOrder.user_name }}</p></div>
              <div><p class="label">Email</p><p class="text-obsidian-700">{{ selectedOrder.user_email }}</p></div>
              <div><p class="label">Penerima</p><p class="text-obsidian-700">{{ selectedOrder.shipping_name }}</p></div>
              <div><p class="label">Telepon</p><p class="text-obsidian-700">{{ selectedOrder.shipping_phone }}</p></div>
              <div class="col-span-2"><p class="label">Alamat</p><p class="text-obsidian-700">{{ selectedOrder.shipping_address }}</p></div>
            </div>

            <!-- Items -->
            <div>
              <p class="label">Produk Dipesan</p>
              <div class="border border-aeterna-100 divide-y divide-aeterna-50">
                <div v-for="d in selectedOrder.details" :key="d.id" class="flex justify-between px-4 py-2.5 text-sm font-body">
                  <div>
                    <p class="text-obsidian-700">{{ d.product_name }}</p>
                    <p v-if="d.variant_info" class="font-mono text-[10px] text-obsidian-400">{{ d.variant_info }} · x{{ d.quantity }}</p>
                  </div>
                  <p class="font-mono text-obsidian-800">{{ formatPrice(d.subtotal) }}</p>
                </div>
              </div>
            </div>

            <!-- Update Status -->
            <div class="border-t border-aeterna-100 pt-4">
              <p class="label mb-3">Update Status Pesanan</p>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="label text-[10px]">Status Pesanan</label>
                  <select v-model="updateForm.status" class="input-field text-sm">
                    <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                  </select>
                </div>
                <div>
                  <label class="label text-[10px]">Status Pembayaran</label>
                  <select v-model="updateForm.payment_status" class="input-field text-sm">
                    <option value="unpaid">Belum Bayar</option>
                    <option value="paid">Lunas</option>
                    <option value="refunded">Dikembalikan</option>
                  </select>
                </div>
              </div>
              <button @click="handleUpdateOrder" :disabled="updatingOrder" class="btn-primary text-sm mt-3 px-5 py-2.5">
                {{ updatingOrder ? 'Menyimpan...' : 'Update Status' }}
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
const orders = ref([])
const loading = ref(true)
const pagination = ref({})
const filterStatus = ref('')
const showDetail = ref(false)
const selectedOrder = ref(null)
const updatingOrder = ref(false)
const updateForm = reactive({ status: '', payment_status: '' })

const statuses = [
  { value: 'pending', label: 'Menunggu' }, { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'processing', label: 'Diproses' }, { value: 'shipped', label: 'Dikirim' },
  { value: 'delivered', label: 'Selesai' }, { value: 'cancelled', label: 'Dibatalkan' },
]

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
const statusLabel = (s) => statuses.find(x => x.value === s)?.label || s
const statusBadge = (s) => ({ pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }[s] || '')

async function fetchOrders() {
  loading.value = true
  try {
    const params = { limit: 50 }
    if (filterStatus.value) params.status = filterStatus.value
    const { data } = await api.get('/admin/orders', { params })
    orders.value = data.data
    pagination.value = data.pagination
  } finally { loading.value = false }
}

async function openDetail(order) {
  const { data } = await api.get(`/admin/orders/${order.id}`)
  selectedOrder.value = data.data
  updateForm.status = data.data.status
  updateForm.payment_status = data.data.payment_status
  showDetail.value = true
}

async function handleUpdateOrder() {
  updatingOrder.value = true
  try {
    await api.put(`/admin/orders/${selectedOrder.value.id}/status`, updateForm)
    showToast('Status pesanan diperbarui', 'success')
    showDetail.value = false
    await fetchOrders()
  } catch { showToast('Gagal update status', 'error') }
  finally { updatingOrder.value = false }
}

onMounted(fetchOrders)
</script>
