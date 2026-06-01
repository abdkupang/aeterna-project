<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <!-- Header -->
      <div class="bg-obsidian-950 py-14 px-4">
        <div class="max-w-7xl mx-auto">
          <p class="font-mono text-xs text-aeterna-500 uppercase tracking-widest mb-2">Koleksi Aeterna</p>
          <h1 class="font-display text-4xl md:text-5xl font-light text-white">Katalog Produk</h1>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="flex flex-col lg:flex-row gap-8">
          <!-- Sidebar Filters -->
          <aside class="lg:w-56 shrink-0">
            <div class="bg-white border border-aeterna-100 p-5 sticky top-24">
              <h3 class="font-body text-xs uppercase tracking-widest text-obsidian-500 mb-4">Filter</h3>

              <!-- Category -->
              <div class="mb-6">
                <p class="font-body text-xs uppercase tracking-widest text-obsidian-400 mb-3">Kategori</p>
                <div class="space-y-2">
                  <label v-for="cat in categoryOptions" :key="cat.value" class="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" :value="cat.value" v-model="filters.category"
                      class="accent-aeterna-600" @change="applyFilters" />
                    <span class="font-body text-sm text-obsidian-700 group-hover:text-aeterna-700 transition-colors">{{ cat.label }}</span>
                  </label>
                </div>
              </div>

              <!-- Sort -->
              <div class="mb-6">
                <p class="font-body text-xs uppercase tracking-widest text-obsidian-400 mb-3">Urutkan</p>
                <select v-model="filters.sort" @change="applyFilters"
                  class="input-field text-xs py-2">
                  <option value="newest">Terbaru</option>
                  <option value="price_asc">Harga: Rendah ke Tinggi</option>
                  <option value="price_desc">Harga: Tinggi ke Rendah</option>
                  <option value="name_asc">Nama A-Z</option>
                </select>
              </div>

              <button @click="resetFilters" class="w-full btn-ghost text-xs text-obsidian-500 border border-aeterna-200 py-2">
                Reset Filter
              </button>
            </div>
          </aside>

          <!-- Products Grid -->
          <main class="flex-1">
            <!-- Search Bar -->
            <div class="flex gap-3 mb-6">
              <input v-model="filters.search" @keyup.enter="applyFilters" type="text"
                placeholder="Cari produk..." class="input-field flex-1" />
              <button @click="applyFilters" class="btn-primary px-5 text-sm">Cari</button>
            </div>

            <!-- Info bar -->
            <div class="flex items-center justify-between mb-5">
              <p class="font-mono text-xs text-obsidian-500">
                {{ pagination.total || 0 }} produk ditemukan
              </p>
              <p v-if="filters.category" class="badge bg-aeterna-100 text-aeterna-700 capitalize">
                {{ filters.category }} ✕
                <button @click="filters.category = ''; applyFilters()" class="ml-1" />
              </p>
            </div>

            <!-- Loading -->
            <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 gap-5">
              <div v-for="n in 6" :key="n" class="aspect-[3/4] bg-aeterna-200 animate-pulse rounded-sm" />
            </div>

            <!-- Empty -->
            <div v-else-if="products.length === 0" class="text-center py-20">
              <p class="font-display text-3xl text-obsidian-300 mb-3">Tidak Ada Produk</p>
              <p class="font-body text-sm text-obsidian-400">Coba ubah filter pencarian Anda</p>
              <button @click="resetFilters" class="btn-secondary mt-5 text-sm">Reset Filter</button>
            </div>

            <!-- Products -->
            <div v-else class="grid grid-cols-2 md:grid-cols-3 gap-5">
              <ProductCard v-for="product in products" :key="product.id" :product="product" />
            </div>

            <!-- Pagination -->
            <div v-if="pagination.totalPages > 1" class="flex justify-center gap-2 mt-10">
              <button v-for="page in pagination.totalPages" :key="page"
                @click="goToPage(page)"
                :class="[
                  'w-9 h-9 font-mono text-xs transition-colors',
                  currentPage === page ? 'bg-obsidian-950 text-white' : 'border border-aeterna-200 text-obsidian-600 hover:border-obsidian-900'
                ]">
                {{ page }}
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import ProductCard from '@/components/ui/ProductCard.vue'
import api from '@/services/api'

const route = useRoute()
const router = useRouter()

const products = ref([])
const loading = ref(false)
const pagination = ref({})
const currentPage = ref(1)

const filters = reactive({
  category: route.query.category || '',
  search: route.query.search || '',
  sort: 'newest',
})

const categoryOptions = [
  { value: '', label: 'Semua Kategori' },
  { value: 'kaos', label: 'Kaos' },
  { value: 'polo', label: 'Polo Shirt' },
  { value: 'kemeja', label: 'Kemeja' },
  { value: 'hoodie', label: 'Hoodie' },
  { value: 'jaket', label: 'Jaket' },
  { value: 'tote_bag', label: 'Tote Bag' },
]

async function fetchProducts() {
  loading.value = true
  try {
    const params = { page: currentPage.value, limit: 12, sort: filters.sort }
    if (filters.category) params.category = filters.category
    if (filters.search) params.search = filters.search

    const { data } = await api.get('/products', { params })
    products.value = data.data
    pagination.value = data.pagination
  } finally {
    loading.value = false
  }
}

function applyFilters() { currentPage.value = 1; fetchProducts() }

function resetFilters() {
  filters.category = ''
  filters.search = ''
  filters.sort = 'newest'
  currentPage.value = 1
  fetchProducts()
}

function goToPage(page) { currentPage.value = page; fetchProducts() }

onMounted(fetchProducts)
</script>
