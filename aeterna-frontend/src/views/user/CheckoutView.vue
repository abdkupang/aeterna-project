<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 class="font-display text-4xl font-light text-obsidian-950 mb-8">Checkout</h1>

        <div v-if="cart.items.length === 0" class="text-center py-20">
          <p class="font-display text-2xl text-obsidian-400 mb-4">Keranjang Kosong</p>
          <RouterLink to="/catalog" class="btn-primary">Mulai Belanja</RouterLink>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <!-- Shipping Form -->
          <div class="lg:col-span-3 space-y-6">
            <div class="bg-white border border-aeterna-100 p-6">
              <h2 class="font-display text-xl text-obsidian-900 mb-5">Informasi Pengiriman</h2>
              <div class="space-y-4">
                <div>
                  <label class="label">Nama Penerima *</label>
                  <input v-model="form.shipping_name" type="text" class="input-field" placeholder="Nama lengkap penerima" />
                  <p v-if="errors.shipping_name" class="text-xs text-red-500 mt-1">{{ errors.shipping_name }}</p>
                </div>
                <div>
                  <label class="label">No. Telepon *</label>
                  <input v-model="form.shipping_phone" type="tel" class="input-field" placeholder="08xx-xxxx-xxxx" />
                  <p v-if="errors.shipping_phone" class="text-xs text-red-500 mt-1">{{ errors.shipping_phone }}</p>
                </div>
                <div>
                  <label class="label">Alamat Lengkap *</label>
                  <textarea v-model="form.shipping_address" rows="3" class="input-field resize-none" placeholder="Jl. Nama Jalan No. X, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos" />
                  <p v-if="errors.shipping_address" class="text-xs text-red-500 mt-1">{{ errors.shipping_address }}</p>
                </div>
                <div>
                  <label class="label">Catatan Pesanan</label>
                  <textarea v-model="form.notes" rows="2" class="input-field resize-none" placeholder="Catatan tambahan untuk penjual (opsional)" />
                </div>
              </div>
            </div>

            <!-- Payment Method -->
            <div class="bg-white border border-aeterna-100 p-6">
              <h2 class="font-display text-xl text-obsidian-900 mb-5">Metode Pembayaran</h2>
              <div class="space-y-3">
                <label v-for="pm in paymentMethods" :key="pm.value"
                  :class="['flex items-center gap-4 p-4 border cursor-pointer transition-colors', form.payment_method === pm.value ? 'border-obsidian-900 bg-aeterna-50' : 'border-aeterna-200 hover:border-aeterna-400']">
                  <input type="radio" :value="pm.value" v-model="form.payment_method" class="accent-aeterna-600" />
                  <div>
                    <p class="font-body text-sm font-medium text-obsidian-800">{{ pm.label }}</p>
                    <p class="font-body text-xs text-obsidian-400">{{ pm.desc }}</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="lg:col-span-2">
            <div class="bg-white border border-aeterna-100 p-6 sticky top-24">
              <h2 class="font-display text-xl text-obsidian-900 mb-4">Ringkasan</h2>

              <!-- Items -->
              <div class="space-y-3 mb-5 max-h-60 overflow-y-auto">
                <div v-for="item in cart.items" :key="item.id" class="flex gap-3">
                  <img :src="item.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=100'"
                    :alt="item.name" class="w-12 h-12 object-cover bg-aeterna-100 shrink-0" />
                  <div class="flex-1 min-w-0">
                    <p class="font-body text-xs text-obsidian-700 line-clamp-1">{{ item.name }}</p>
                    <p v-if="item.size" class="font-mono text-[10px] text-obsidian-400">{{ item.size }}/{{ item.color }}</p>
                    <p class="font-mono text-xs text-obsidian-600 mt-0.5">x{{ item.quantity }}</p>
                  </div>
                  <p class="font-mono text-xs text-obsidian-800 shrink-0">
                    {{ formatPrice((parseFloat(item.base_price) + parseFloat(item.price_modifier || 0)) * item.quantity) }}
                  </p>
                </div>
              </div>

              <div class="border-t border-aeterna-100 pt-4 space-y-2.5 mb-5">
                <div class="flex justify-between text-sm font-body">
                  <span class="text-obsidian-500">Subtotal</span>
                  <span>{{ formatPrice(cart.total) }}</span>
                </div>
                <div class="flex justify-between text-sm font-body">
                  <span class="text-obsidian-500">Ongkos Kirim</span>
                  <span>{{ formatPrice(15000) }}</span>
                </div>
                <div class="border-t border-aeterna-100 pt-2.5 flex justify-between font-body">
                  <span class="font-medium text-obsidian-800">Total Pembayaran</span>
                  <span class="font-mono font-semibold text-obsidian-950">{{ formatPrice(cart.total + 15000) }}</span>
                </div>
              </div>

              <button @click="handleCheckout" :disabled="submitting" class="btn-primary w-full justify-center py-3.5 text-sm">
                <span v-if="submitting" class="flex items-center gap-2">
                  <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </span>
                <span v-else>Buat Pesanan →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const cart = useCartStore()
const auth = useAuthStore()
const showToast = inject('showToast')
const submitting = ref(false)

const form = reactive({
  shipping_name: auth.user?.name || '',
  shipping_phone: auth.user?.phone || '',
  shipping_address: auth.user?.address || '',
  payment_method: 'transfer',
  notes: '',
})

const errors = reactive({})

const paymentMethods = [
  { value: 'transfer', label: 'Transfer Bank', desc: 'BCA, Mandiri, BNI, BRI — konfirmasi setelah transfer' },
  { value: 'cod', label: 'Bayar di Tempat (COD)', desc: 'Hanya untuk area Batam & sekitarnya' },
]

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)

function validate() {
  Object.keys(errors).forEach(k => delete errors[k])
  let valid = true
  if (!form.shipping_name.trim()) { errors.shipping_name = 'Nama penerima wajib diisi'; valid = false }
  if (!form.shipping_phone.trim()) { errors.shipping_phone = 'Nomor telepon wajib diisi'; valid = false }
  if (!form.shipping_address.trim()) { errors.shipping_address = 'Alamat pengiriman wajib diisi'; valid = false }
  return valid
}

async function handleCheckout() {
  if (!validate()) return
  submitting.value = true
  try {
    const { data } = await api.post('/orders', form)
    showToast('Pesanan berhasil dibuat!', 'success')
    router.push(`/orders/${data.data.id}`)
  } catch (err) {
    showToast(err.response?.data?.message || 'Gagal membuat pesanan', 'error')
  } finally {
    submitting.value = false
  }
}

onMounted(() => cart.fetchCart())
</script>
