<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="flex items-center gap-4 mb-8">
          <RouterLink to="/orders" class="text-sm font-body text-obsidian-400 hover:text-obsidian-700">← Kembali</RouterLink>
          <h1 class="font-display text-3xl font-light text-obsidian-950">Detail Pesanan</h1>
        </div>

        <div v-if="loading" class="text-center py-20">
          <div class="w-8 h-8 border-2 border-aeterna-300 border-t-aeterna-700 rounded-full animate-spin mx-auto" />
        </div>

        <div v-else-if="order" class="space-y-5">
          <!-- Status Card -->
          <div class="bg-white border border-aeterna-100 p-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <p class="font-mono text-lg font-medium text-obsidian-950">{{ order.order_number }}</p>
                <p class="font-body text-xs text-obsidian-400 mt-1">{{ formatDate(order.created_at) }}</p>
              </div>
              <span :class="['badge text-xs uppercase tracking-widest px-3 py-1.5', statusBadge(order.status)]">
                {{ statusLabel(order.status) }}
              </span>
            </div>

            <!-- Progress Steps -->
            <div class="relative flex justify-between mt-4">
              <div class="absolute top-4 left-0 right-0 h-0.5 bg-aeterna-100 z-0" />
              <div class="absolute top-4 left-0 h-0.5 bg-aeterna-500 z-0 transition-all" :style="{ width: progressWidth }" />
              <div v-for="step in steps" :key="step.key"
                class="relative z-10 flex flex-col items-center gap-2">
                <div :class="['w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors',
                  isStepDone(step.key) ? 'bg-aeterna-600 border-aeterna-600' : 'bg-white border-aeterna-200']">
                  <span v-if="isStepDone(step.key)" class="text-white text-xs">✓</span>
                  <span v-else class="text-aeterna-300 text-xs">●</span>
                </div>
                <p class="font-mono text-[9px] uppercase tracking-widest text-obsidian-400 text-center hidden sm:block">{{ step.label }}</p>
              </div>
            </div>
          </div>

          <!-- Items -->
          <div class="bg-white border border-aeterna-100 p-6">
            <h2 class="font-display text-lg text-obsidian-900 mb-4">Produk yang Dipesan</h2>
            <div class="space-y-4">
              <div v-for="detail in order.details" :key="detail.id" class="flex gap-4 py-3 border-b border-aeterna-50 last:border-0">
                <div class="w-14 h-14 bg-aeterna-100 shrink-0 flex items-center justify-center">
                  <span class="font-mono text-xs text-aeterna-400">{{ detail.quantity }}x</span>
                </div>
                <div class="flex-1">
                  <p class="font-body text-sm font-medium text-obsidian-800">{{ detail.product_name }}</p>
                  <p v-if="detail.variant_info" class="font-mono text-xs text-obsidian-400">{{ detail.variant_info }}</p>
                  <p class="font-mono text-xs text-obsidian-600 mt-1">{{ formatPrice(detail.unit_price) }} / pcs</p>
                </div>
                <p class="font-mono text-sm font-medium text-obsidian-900">{{ formatPrice(detail.subtotal) }}</p>
              </div>
            </div>
          </div>

          <!-- Shipping & Payment -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="bg-white border border-aeterna-100 p-5">
              <h3 class="font-display text-base text-obsidian-900 mb-3">Pengiriman</h3>
              <p class="font-body text-sm font-medium text-obsidian-800">{{ order.shipping_name }}</p>
              <p class="font-mono text-xs text-obsidian-500 mt-1">{{ order.shipping_phone }}</p>
              <p class="font-body text-xs text-obsidian-500 mt-2 leading-relaxed">{{ order.shipping_address }}</p>
            </div>
            <div class="bg-white border border-aeterna-100 p-5">
              <h3 class="font-display text-base text-obsidian-900 mb-3">Pembayaran</h3>
              <div class="space-y-2 text-sm font-body">
                <div class="flex justify-between">
                  <span class="text-obsidian-500">Subtotal</span>
                  <span class="font-mono">{{ formatPrice(order.subtotal) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-obsidian-500">Ongkir</span>
                  <span class="font-mono">{{ formatPrice(order.shipping_cost) }}</span>
                </div>
                <div class="flex justify-between font-medium border-t border-aeterna-100 pt-2">
                  <span>Total</span>
                  <span class="font-mono text-obsidian-950">{{ formatPrice(order.total) }}</span>
                </div>
                <div class="flex justify-between text-xs mt-2">
                  <span class="text-obsidian-400">Status Bayar</span>
                  <span :class="order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500'" class="font-mono uppercase">
                    {{ order.payment_status === 'paid' ? 'Lunas' : 'Belum Bayar' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="order.notes" class="bg-white border border-aeterna-100 p-5">
            <h3 class="font-display text-base text-obsidian-900 mb-2">Catatan</h3>
            <p class="font-body text-sm text-obsidian-600">{{ order.notes }}</p>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import api from '@/services/api'

const route = useRoute()
const order = ref(null)
const loading = ref(true)

const steps = [
  { key: 'pending', label: 'Pesan' },
  { key: 'confirmed', label: 'Konfirmasi' },
  { key: 'processing', label: 'Proses' },
  { key: 'shipped', label: 'Kirim' },
  { key: 'delivered', label: 'Selesai' },
]

const stepOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

const isStepDone = (key) => {
  if (!order.value) return false
  const cur = stepOrder.indexOf(order.value.status)
  const step = stepOrder.indexOf(key)
  return step <= cur
}

const progressWidth = computed(() => {
  if (!order.value) return '0%'
  const idx = stepOrder.indexOf(order.value.status)
  return `${(idx / (stepOrder.length - 1)) * 100}%`
})

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const statusLabel = (s) => ({ pending: 'Menunggu', confirmed: 'Dikonfirmasi', processing: 'Diproses', shipped: 'Dikirim', delivered: 'Selesai', cancelled: 'Dibatalkan' }[s] || s)
const statusBadge = (s) => ({ pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }[s] || 'bg-gray-100 text-gray-700')

onMounted(async () => {
  try {
    const { data } = await api.get(`/orders/my/${route.params.id}`)
    order.value = data.data
  } finally { loading.value = false }
})
</script>
