<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 class="font-display text-4xl font-light text-obsidian-950 mb-8">Riwayat Pesanan</h1>

        <div v-if="loading" class="text-center py-20">
          <div class="w-8 h-8 border-2 border-aeterna-300 border-t-aeterna-700 rounded-full animate-spin mx-auto" />
        </div>

        <div v-else-if="orders.length === 0" class="text-center py-24 bg-white border border-aeterna-100">
          <p class="font-display text-2xl text-obsidian-400 mb-4">Belum Ada Pesanan</p>
          <p class="font-body text-sm text-obsidian-400 mb-8">Yuk mulai belanja produk-produk premium Aeterna!</p>
          <RouterLink to="/catalog" class="btn-primary">Lihat Katalog</RouterLink>
        </div>

        <div v-else class="space-y-4">
          <RouterLink v-for="order in orders" :key="order.id" :to="`/orders/${order.id}`"
            class="block bg-white border border-aeterna-100 p-5 hover:border-aeterna-300 transition-colors group">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-3 mb-1">
                  <span class="font-mono text-sm font-medium text-obsidian-900">{{ order.order_number }}</span>
                  <span :class="['badge text-[10px] uppercase tracking-widest', statusBadge(order.status)]">
                    {{ statusLabel(order.status) }}
                  </span>
                </div>
                <p class="font-body text-xs text-obsidian-400">
                  {{ formatDate(order.created_at) }} · {{ order.payment_method.toUpperCase() }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-mono text-base font-medium text-obsidian-900">{{ formatPrice(order.total) }}</p>
                <p :class="['font-mono text-[10px] uppercase tracking-widest', order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500']">
                  {{ order.payment_status === 'paid' ? 'Lunas' : 'Belum Bayar' }}
                </p>
              </div>
            </div>
            <div class="text-right mt-2">
              <span class="text-xs font-body text-aeterna-600 group-hover:underline">Lihat Detail →</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import api from '@/services/api'

const orders = ref([])
const loading = ref(true)

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

const statusLabel = (s) => ({
  pending: 'Menunggu', confirmed: 'Dikonfirmasi', processing: 'Diproses',
  shipped: 'Dikirim', delivered: 'Selesai', cancelled: 'Dibatalkan'
}[s] || s)

const statusBadge = (s) => ({
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}[s] || 'bg-gray-100 text-gray-700')

onMounted(async () => {
  try {
    const { data } = await api.get('/orders/my')
    orders.value = data.data
  } finally { loading.value = false }
})
</script>
