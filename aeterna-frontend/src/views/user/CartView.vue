<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 class="font-display text-4xl font-light text-obsidian-950 mb-8">Keranjang Belanja</h1>

        <div v-if="cart.loading" class="text-center py-20">
          <div class="w-8 h-8 border-2 border-aeterna-300 border-t-aeterna-700 rounded-full animate-spin mx-auto" />
        </div>

        <div v-else-if="cart.items.length === 0" class="text-center py-24">
          <div class="w-20 h-20 bg-aeterna-100 flex items-center justify-center mx-auto mb-5">
            <ShoppingBagIcon class="w-8 h-8 text-aeterna-400" />
          </div>
          <p class="font-display text-2xl text-obsidian-400 mb-4">Keranjang Kosong</p>
          <p class="font-body text-sm text-obsidian-400 mb-8">Belum ada produk yang ditambahkan ke keranjang.</p>
          <RouterLink to="/catalog" class="btn-primary">Mulai Belanja</RouterLink>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Items -->
          <div class="lg:col-span-2 space-y-4">
            <div v-for="item in cart.items" :key="item.id" class="bg-white border border-aeterna-100 p-5 flex gap-4">
              <RouterLink :to="`/product/${item.slug}`" class="w-20 h-20 bg-aeterna-100 shrink-0 overflow-hidden">
                <img :src="item.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=200'" :alt="item.name" class="w-full h-full object-cover" />
              </RouterLink>

              <div class="flex-1 min-w-0">
                <RouterLink :to="`/product/${item.slug}`">
                  <h3 class="font-body font-medium text-sm text-obsidian-900 hover:text-aeterna-700 transition-colors line-clamp-2">{{ item.name }}</h3>
                </RouterLink>
                <p v-if="item.size || item.color" class="font-mono text-xs text-obsidian-400 mt-1">
                  {{ item.size }} / {{ item.color }}
                </p>
                <p class="font-mono text-sm text-obsidian-700 mt-1">
                  {{ formatPrice(parseFloat(item.base_price) + parseFloat(item.price_modifier || 0)) }}
                </p>

                <div class="flex items-center justify-between mt-3">
                  <div class="flex items-center border border-aeterna-200">
                    <button @click="updateQty(item, item.quantity - 1)" class="w-8 h-8 flex items-center justify-center text-obsidian-500 hover:bg-aeterna-50 font-mono text-sm">−</button>
                    <span class="w-8 text-center font-mono text-xs">{{ item.quantity }}</span>
                    <button @click="updateQty(item, item.quantity + 1)" class="w-8 h-8 flex items-center justify-center text-obsidian-500 hover:bg-aeterna-50 font-mono text-sm">+</button>
                  </div>
                  <button @click="removeItem(item.id)" class="text-xs text-red-400 hover:text-red-600 font-body transition-colors">Hapus</button>
                </div>
              </div>

              <div class="text-right shrink-0">
                <p class="font-mono text-sm font-medium text-obsidian-900">
                  {{ formatPrice((parseFloat(item.base_price) + parseFloat(item.price_modifier || 0)) * item.quantity) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="lg:col-span-1">
            <div class="bg-white border border-aeterna-100 p-6 sticky top-24">
              <h2 class="font-display text-xl text-obsidian-900 mb-5">Ringkasan Pesanan</h2>

              <div class="space-y-3 mb-5">
                <div class="flex justify-between text-sm font-body">
                  <span class="text-obsidian-500">Subtotal ({{ cart.count }} item)</span>
                  <span class="text-obsidian-800">{{ formatPrice(cart.total) }}</span>
                </div>
                <div class="flex justify-between text-sm font-body">
                  <span class="text-obsidian-500">Ongkos Kirim</span>
                  <span class="text-obsidian-800">{{ formatPrice(15000) }}</span>
                </div>
                <div class="border-t border-aeterna-100 pt-3 flex justify-between font-body">
                  <span class="text-obsidian-700 font-medium">Total</span>
                  <span class="font-mono font-semibold text-obsidian-900">{{ formatPrice(cart.total + 15000) }}</span>
                </div>
              </div>

              <RouterLink to="/checkout" class="btn-primary w-full justify-center py-3.5 text-sm">
                Lanjut ke Pembayaran →
              </RouterLink>

              <RouterLink to="/catalog" class="btn-ghost w-full justify-center mt-3 text-xs text-obsidian-500">
                ← Lanjut Belanja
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
import { inject, onMounted } from 'vue'
import { ShoppingBagIcon } from '@heroicons/vue/24/outline'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import { useCartStore } from '@/stores/cart'

const cart = useCartStore()
const showToast = inject('showToast')

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)

async function updateQty(item, qty) {
  try {
    await cart.updateItem(item.id, qty)
  } catch { showToast('Gagal mengupdate keranjang', 'error') }
}

async function removeItem(id) {
  try {
    await cart.removeItem(id)
    showToast('Item dihapus dari keranjang')
  } catch { showToast('Gagal menghapus item', 'error') }
}

onMounted(() => cart.fetchCart())
</script>
