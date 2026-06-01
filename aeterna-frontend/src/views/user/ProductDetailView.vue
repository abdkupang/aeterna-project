<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <!-- Loading -->
      <div v-if="loading" class="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div class="text-center">
          <div class="w-10 h-10 border-2 border-aeterna-300 border-t-aeterna-700 rounded-full animate-spin mx-auto mb-4" />
          <p class="font-body text-sm text-obsidian-400">Memuat produk...</p>
        </div>
      </div>

      <!-- Product Content -->
      <div v-else-if="product" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-xs font-mono text-obsidian-400 mb-8">
          <RouterLink to="/" class="hover:text-aeterna-600">Home</RouterLink>
          <span>/</span>
          <RouterLink to="/catalog" class="hover:text-aeterna-600">Katalog</RouterLink>
          <span>/</span>
          <span class="text-obsidian-700">{{ product.name }}</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <!-- Image Gallery -->
          <div class="space-y-3">
            <div class="aspect-square overflow-hidden bg-aeterna-100">
              <img :src="selectedImage" :alt="product.name" class="w-full h-full object-cover" />
            </div>
            <div class="flex gap-3 overflow-x-auto">
              <button
                v-for="(img, idx) in allImages"
                :key="idx"
                @click="selectedImage = img"
                :class="['w-20 h-20 shrink-0 overflow-hidden border-2 transition-colors', selectedImage === img ? 'border-obsidian-900' : 'border-transparent hover:border-aeterna-300']"
              >
                <img :src="img" :alt="`Image ${idx+1}`" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <!-- Product Info -->
          <div class="space-y-6">
            <div>
              <p class="font-mono text-xs text-aeterna-600 uppercase tracking-widest mb-2">{{ product.category }}</p>
              <h1 class="font-display text-3xl md:text-4xl font-light text-obsidian-950 mb-3">{{ product.name }}</h1>
              <p class="font-mono text-2xl text-obsidian-800">{{ formatPrice(currentPrice) }}</p>
            </div>

            <!-- Colors -->
            <div v-if="availableColors.length">
              <label class="label">Warna — <span class="normal-case font-normal text-obsidian-600">{{ selectedColor || 'Pilih warna' }}</span></label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="color in availableColors"
                  :key="color.color"
                  @click="selectedColor = color.color; selectedSize = ''"
                  :title="color.color"
                  :class="['w-8 h-8 border-2 rounded-full transition-all', selectedColor === color.color ? 'border-obsidian-900 scale-110' : 'border-aeterna-200 hover:border-obsidian-400']"
                  :style="{ backgroundColor: color.color_hex }"
                />
              </div>
            </div>

            <!-- Sizes -->
            <div v-if="availableSizes.length">
              <label class="label">Ukuran — <span class="normal-case font-normal text-obsidian-600">{{ selectedSize || 'Pilih ukuran' }}</span></label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="size in availableSizes"
                  :key="size.size"
                  @click="selectSize(size)"
                  :disabled="size.stock === 0"
                  :class="[
                    'w-12 h-12 border font-mono text-xs transition-all',
                    selectedSize === size.size ? 'bg-obsidian-950 text-white border-obsidian-950' : 'border-aeterna-200 text-obsidian-700 hover:border-obsidian-900',
                    size.stock === 0 ? 'opacity-40 cursor-not-allowed line-through' : ''
                  ]"
                >
                  {{ size.size }}
                </button>
              </div>
              <p v-if="selectedVariant" class="text-xs font-mono text-obsidian-400 mt-2">
                Stok: {{ selectedVariant.stock }} pcs
              </p>
            </div>

            <!-- Quantity -->
            <div>
              <label class="label">Jumlah</label>
              <div class="flex items-center gap-0 border border-aeterna-200 w-fit">
                <button @click="qty = Math.max(1, qty - 1)" class="w-10 h-10 flex items-center justify-center text-obsidian-600 hover:bg-aeterna-100 transition-colors font-mono">−</button>
                <span class="w-12 text-center font-mono text-sm">{{ qty }}</span>
                <button @click="qty = Math.min(maxQty, qty + 1)" class="w-10 h-10 flex items-center justify-center text-obsidian-600 hover:bg-aeterna-100 transition-colors font-mono">+</button>
              </div>
            </div>

            <!-- Add to Cart -->
            <div class="flex gap-3 pt-2">
              <button
                @click="handleAddToCart"
                :disabled="addingToCart || !canAddToCart"
                class="btn-primary flex-1 py-4 text-sm"
              >
                <span v-if="addingToCart">Menambahkan...</span>
                <span v-else>Tambah ke Keranjang</span>
              </button>
              <RouterLink v-if="product.is_customizable" to="/custom-print" class="btn-secondary px-5 py-4 text-sm">
                Custom
              </RouterLink>
            </div>

            <p v-if="!canAddToCart && (selectedColor || selectedSize)" class="text-xs text-red-500 font-body">
              Pilih warna dan ukuran terlebih dahulu
            </p>

            <!-- Description -->
            <div class="border-t border-aeterna-100 pt-6">
              <p class="font-body text-xs uppercase tracking-widest text-obsidian-400 mb-3">Deskripsi</p>
              <p class="font-body text-sm text-obsidian-600 leading-relaxed">{{ product.description }}</p>
            </div>

            <!-- Meta -->
            <div class="border-t border-aeterna-100 pt-4 space-y-2">
              <div class="flex gap-3 text-xs font-body">
                <span class="text-obsidian-400 w-24">Kategori</span>
                <span class="text-obsidian-700 capitalize">{{ product.category }}</span>
              </div>
              <div class="flex gap-3 text-xs font-body">
                <span class="text-obsidian-400 w-24">Custom Sablon</span>
                <span class="text-obsidian-700">{{ product.is_customizable ? 'Tersedia' : 'Tidak Tersedia' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Not Found -->
      <div v-else class="max-w-7xl mx-auto px-4 py-20 text-center">
        <p class="font-display text-3xl text-obsidian-300 mb-4">Produk Tidak Ditemukan</p>
        <RouterLink to="/catalog" class="btn-primary">Kembali ke Katalog</RouterLink>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'
import { useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const auth = useAuthStore()
const showToast = inject('showToast')

const product = ref(null)
const loading = ref(true)
const selectedColor = ref('')
const selectedSize = ref('')
const selectedVariant = ref(null)
const selectedImage = ref('')
const qty = ref(1)
const addingToCart = ref(false)

const allImages = computed(() => {
  if (!product.value) return []
  const imgs = [product.value.image].filter(Boolean)
  return imgs.length ? imgs : ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600']
})

const availableColors = computed(() => {
  if (!product.value?.variants) return []
  const seen = new Set()
  return product.value.variants.filter(v => {
    if (seen.has(v.color)) return false
    seen.add(v.color)
    return true
  })
})

const availableSizes = computed(() => {
  if (!product.value?.variants || !selectedColor.value) return []
  return product.value.variants.filter(v => v.color === selectedColor.value)
})

const maxQty = computed(() => selectedVariant.value?.stock || 99)

const currentPrice = computed(() => {
  const base = parseFloat(product.value?.base_price || 0)
  const mod = parseFloat(selectedVariant.value?.price_modifier || 0)
  return base + mod
})

const canAddToCart = computed(() => {
  if (!product.value?.variants?.length) return true
  return !!selectedVariant.value
})

function selectSize(sizeObj) {
  if (sizeObj.stock === 0) return
  selectedSize.value = sizeObj.size
  selectedVariant.value = product.value.variants.find(v => v.color === selectedColor.value && v.size === sizeObj.size)
}

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)

async function handleAddToCart() {
  if (!auth.isAuthenticated) { router.push('/login'); return }
  if (!canAddToCart.value) return

  addingToCart.value = true
  try {
    await cart.addToCart(product.value.id, selectedVariant.value?.id || null, qty.value)
    showToast('Produk berhasil ditambahkan ke keranjang!', 'success')
  } catch {
    showToast('Gagal menambahkan ke keranjang', 'error')
  } finally {
    addingToCart.value = false
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get(`/products/slug/${route.params.slug}`)
    product.value = data.data
    selectedImage.value = allImages.value[0]
  } finally {
    loading.value = false
  }
})
</script>
