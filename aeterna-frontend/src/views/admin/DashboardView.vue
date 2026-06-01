<template>
  <AdminLayout>
    <div class="space-y-6">
      <!-- Stats Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div v-for="stat in statCards" :key="stat.label" class="bg-white border border-aeterna-100 p-5">
          <p class="font-body text-xs text-obsidian-400 uppercase tracking-widest mb-2">{{ stat.label }}</p>
          <p class="font-mono text-2xl font-medium text-obsidian-900">{{ stat.value }}</p>
          <p v-if="stat.sub" :class="['font-mono text-[10px] mt-1', stat.subColor || 'text-obsidian-400']">{{ stat.sub }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Recent Orders -->
        <div class="lg:col-span-2 bg-white border border-aeterna-100 p-6">
          <div class="flex items-center justify-between mb-5">
            <h2 class="font-display text-xl text-obsidian-900">Pesanan Terbaru</h2>
            <RouterLink to="/admin/orders" class="text-xs font-body text-aeterna-600 hover:underline">Lihat Semua</RouterLink>
          </div>
          <div v-if="loading" class="space-y-3">
            <div v-for="n in 5" :key="n" class="h-12 bg-aeterna-50 animate-pulse" />
          </div>
          <div v-else class="divide-y divide-aeterna-50">
            <div v-for="order in recentOrders" :key="order.id" class="py-3 flex items-center justify-between gap-4">
              <div class="min-w-0">
                <p class="font-mono text-xs text-obsidian-700">{{ order.order_number }}</p>
                <p class="font-body text-xs text-obsidian-400 truncate">{{ order.user_name }}</p>
              </div>
              <span :class="['badge text-[9px] uppercase tracking-widest shrink-0', statusBadge(order.status)]">
                {{ statusLabel(order.status) }}
              </span>
              <p class="font-mono text-sm text-obsidian-800 shrink-0">{{ formatPrice(order.total) }}</p>
            </div>
          </div>
        </div>

        <!-- Monthly Sales -->
        <div class="bg-white border border-aeterna-100 p-6">
          <h2 class="font-display text-xl text-obsidian-900 mb-5">Penjualan Bulanan</h2>
          <div v-if="monthlySales.length" class="space-y-3">
            <div v-for="month in monthlySales" :key="month.month">
              <div class="flex justify-between text-xs font-mono mb-1">
                <span class="text-obsidian-500">{{ formatMonth(month.month) }}</span>
                <span class="text-obsidian-800">{{ formatPrice(month.revenue) }}</span>
              </div>
              <div class="h-1.5 bg-aeterna-100 rounded-full overflow-hidden">
                <div class="h-full bg-aeterna-600 rounded-full transition-all" :style="{ width: barWidth(month.revenue) }" />
              </div>
            </div>
          </div>
          <p v-else class="font-body text-xs text-obsidian-400">Belum ada data penjualan.</p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <RouterLink v-for="action in quickActions" :key="action.to" :to="action.to"
          class="bg-white border border-aeterna-100 p-5 flex flex-col gap-2 hover:border-aeterna-400 transition-colors group">
          <span class="text-2xl">{{ action.icon }}</span>
          <p class="font-body text-sm font-medium text-obsidian-700 group-hover:text-aeterna-700">{{ action.label }}</p>
          <p class="font-mono text-[10px] text-obsidian-400">{{ action.desc }}</p>
        </RouterLink>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import api from '@/services/api'

const loading = ref(true)
const stats = ref({})
const recentOrders = ref([])
const monthlySales = ref([])

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, notation: 'compact' }).format(p)
const formatMonth = (m) => new Date(m + '-01').toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })

const maxRevenue = computed(() => Math.max(...monthlySales.value.map(m => parseFloat(m.revenue)), 1))
const barWidth = (rev) => `${(parseFloat(rev) / maxRevenue.value) * 100}%`

const statCards = computed(() => [
  { label: 'Total Pesanan', value: stats.value.total_orders || 0 },
  { label: 'Pesanan Pending', value: stats.value.pending_orders || 0, sub: 'Perlu ditangani', subColor: 'text-orange-500' },
  { label: 'Total Revenue', value: formatPrice(stats.value.total_revenue || 0), sub: 'Dari pesanan lunas', subColor: 'text-green-600' },
  { label: 'Total Pengguna', value: stats.value.total_users || 0 },
  { label: 'Total Produk', value: stats.value.total_products || 0 },
  { label: 'Sablon Pending', value: stats.value.pending_prints || 0, sub: 'Perlu direview', subColor: 'text-blue-500' },
])

const statusLabel = (s) => ({ pending: 'Menunggu', confirmed: 'Dikonfirmasi', processing: 'Diproses', shipped: 'Dikirim', delivered: 'Selesai', cancelled: 'Dibatalkan' }[s] || s)
const statusBadge = (s) => ({ pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }[s] || '')

const quickActions = [
  { to: '/admin/products', icon: '➕', label: 'Tambah Produk', desc: 'Kelola katalog produk' },
  { to: '/admin/orders', icon: '📦', label: 'Kelola Pesanan', desc: 'Update status pesanan' },
  { to: '/admin/prints', icon: '🎨', label: 'Review Sablon', desc: 'Tinjau permintaan custom' },
  { to: '/admin/users', icon: '👥', label: 'Kelola User', desc: 'Manajemen pengguna' },
]

onMounted(async () => {
  try {
    const { data } = await api.get('/admin/dashboard')
    stats.value = data.data.stats
    recentOrders.value = data.data.recentOrders
    monthlySales.value = data.data.monthlySales
  } finally { loading.value = false }
})
</script>
