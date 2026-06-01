<template>
  <AdminLayout>
    <div class="space-y-5">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p class="font-mono text-xs text-obsidian-400">{{ pagination.total || 0 }} produk terdaftar</p>
        </div>
        <button @click="openCreate" class="btn-primary text-sm px-5 py-2.5">+ Tambah Produk</button>
      </div>

      <!-- Table -->
      <div class="bg-white border border-aeterna-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-aeterna-100">
                <th class="text-left px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Produk</th>
                <th class="text-left px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Kategori</th>
                <th class="text-right px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Harga</th>
                <th class="text-center px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Status</th>
                <th class="text-right px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-obsidian-400">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-aeterna-50">
              <tr v-if="loading"><td colspan="5" class="text-center py-10"><div class="w-6 h-6 border-2 border-aeterna-200 border-t-aeterna-600 rounded-full animate-spin mx-auto"/></td></tr>
              <tr v-else-if="products.length === 0"><td colspan="5" class="text-center py-10 font-body text-sm text-obsidian-400">Belum ada produk.</td></tr>
              <tr v-for="p in products" :key="p.id" class="hover:bg-aeterna-50/50 transition-colors">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-3">
                    <img :src="p.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=80'" class="w-10 h-10 object-cover bg-aeterna-100" />
                    <div>
                      <p class="font-body text-sm font-medium text-obsidian-800 line-clamp-1">{{ p.name }}</p>
                      <p class="font-mono text-[10px] text-obsidian-400">{{ p.slug }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3 font-mono text-xs text-obsidian-600 capitalize">{{ p.category }}</td>
                <td class="px-4 py-3 text-right font-mono text-sm text-obsidian-800">{{ formatPrice(p.base_price) }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="['badge text-[9px] uppercase tracking-widest', p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600']">
                    {{ p.is_active ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td class="px-5 py-3 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button @click="openEdit(p)" class="text-xs font-body text-aeterna-600 hover:underline">Edit</button>
                    <button @click="openVariants(p)" class="text-xs font-body text-blue-500 hover:underline">Varian</button>
                    <button @click="confirmDelete(p)" class="text-xs font-body text-red-400 hover:underline">Hapus</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Product Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
        <div class="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-5 border-b border-aeterna-100">
            <h2 class="font-display text-xl text-obsidian-900">{{ editingId ? 'Edit Produk' : 'Tambah Produk' }}</h2>
            <button @click="showModal = false" class="text-obsidian-400 hover:text-obsidian-700 text-lg">✕</button>
          </div>
          <div class="p-5 space-y-4">
            <div>
              <label class="label">Nama Produk *</label>
              <input v-model="form.name" type="text" class="input-field" />
            </div>
            <div>
              <label class="label">Kategori *</label>
              <select v-model="form.category" class="input-field">
                <option v-for="cat in categories" :key="cat.value" :value="cat.value">{{ cat.label }}</option>
              </select>
            </div>
            <div>
              <label class="label">Harga Dasar (Rp) *</label>
              <input v-model.number="form.base_price" type="number" class="input-field" />
            </div>
            <div>
              <label class="label">URL Gambar</label>
              <input v-model="form.image" type="url" class="input-field" placeholder="https://..." />
            </div>
            <div>
              <label class="label">Deskripsi</label>
              <textarea v-model="form.description" rows="3" class="input-field resize-none" />
            </div>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" v-model="form.is_active" class="accent-aeterna-600" />
                <span class="font-body text-sm text-obsidian-700">Aktif</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" v-model="form.is_customizable" class="accent-aeterna-600" />
                <span class="font-body text-sm text-obsidian-700">Bisa Custom</span>
              </label>
            </div>
          </div>
          <div class="flex gap-3 p-5 border-t border-aeterna-100">
            <button @click="handleSave" :disabled="saving" class="btn-primary text-sm">{{ saving ? 'Menyimpan...' : 'Simpan' }}</button>
            <button @click="showModal = false" class="btn-secondary text-sm">Batal</button>
          </div>
        </div>
      </div>

      <!-- Variants Modal -->
      <div v-if="showVariants" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
        <div class="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-5 border-b border-aeterna-100">
            <h2 class="font-display text-xl text-obsidian-900">Varian: {{ selectedProduct?.name }}</h2>
            <button @click="showVariants = false" class="text-obsidian-400 hover:text-obsidian-700">✕</button>
          </div>
          <div class="p-5">
            <!-- Add variant form -->
            <div class="border border-aeterna-100 p-4 mb-4">
              <p class="font-mono text-xs uppercase tracking-widest text-obsidian-400 mb-3">Tambah Varian</p>
              <div class="grid grid-cols-2 gap-3">
                <div><label class="label">Ukuran</label><input v-model="varForm.size" class="input-field text-sm" placeholder="S, M, L, XL" /></div>
                <div><label class="label">Warna</label><input v-model="varForm.color" class="input-field text-sm" placeholder="Hitam, Putih..." /></div>
                <div><label class="label">Hex Warna</label><input v-model="varForm.color_hex" type="color" class="input-field h-10" /></div>
                <div><label class="label">Stok</label><input v-model.number="varForm.stock" type="number" class="input-field text-sm" /></div>
                <div><label class="label">Modifier Harga</label><input v-model.number="varForm.price_modifier" type="number" class="input-field text-sm" placeholder="0" /></div>
                <div><label class="label">SKU</label><input v-model="varForm.sku" class="input-field text-sm" /></div>
              </div>
              <button @click="handleAddVariant" :disabled="savingVariant" class="btn-primary text-xs mt-3 px-4 py-2">
                {{ savingVariant ? 'Menyimpan...' : '+ Tambah Varian' }}
              </button>
            </div>

            <!-- Variants List -->
            <div class="overflow-x-auto">
              <table class="w-full text-xs font-mono">
                <thead><tr class="border-b border-aeterna-100">
                  <th class="text-left py-2 px-2 text-obsidian-400">Ukuran</th>
                  <th class="text-left py-2 px-2 text-obsidian-400">Warna</th>
                  <th class="text-right py-2 px-2 text-obsidian-400">Stok</th>
                  <th class="text-right py-2 px-2 text-obsidian-400">Modifier</th>
                  <th class="text-right py-2 px-2 text-obsidian-400">Aksi</th>
                </tr></thead>
                <tbody class="divide-y divide-aeterna-50">
                  <tr v-for="v in selectedProduct?.variants" :key="v.id" class="hover:bg-aeterna-50">
                    <td class="py-2 px-2">{{ v.size }}</td>
                    <td class="py-2 px-2 flex items-center gap-2">
                      <span class="w-4 h-4 rounded-full border border-aeterna-200 shrink-0" :style="{ background: v.color_hex }" />
                      {{ v.color }}
                    </td>
                    <td class="py-2 px-2 text-right" :class="v.stock === 0 ? 'text-red-500' : 'text-obsidian-700'">{{ v.stock }}</td>
                    <td class="py-2 px-2 text-right text-obsidian-600">{{ v.price_modifier > 0 ? '+' : '' }}{{ formatPrice(v.price_modifier) }}</td>
                    <td class="py-2 px-2 text-right">
                      <button @click="deleteVariant(v.id)" class="text-red-400 hover:text-red-600">Hapus</button>
                    </td>
                  </tr>
                </tbody>
              </table>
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
const products = ref([])
const loading = ref(true)
const pagination = ref({})
const showModal = ref(false)
const showVariants = ref(false)
const saving = ref(false)
const savingVariant = ref(false)
const editingId = ref(null)
const selectedProduct = ref(null)

const form = reactive({ name: '', category: 'kaos', base_price: 0, image: '', description: '', is_active: true, is_customizable: true })
const varForm = reactive({ size: '', color: '', color_hex: '#000000', stock: 0, price_modifier: 0, sku: '' })

const categories = [
  { value: 'kaos', label: 'Kaos' }, { value: 'polo', label: 'Polo Shirt' },
  { value: 'kemeja', label: 'Kemeja' }, { value: 'hoodie', label: 'Hoodie' },
  { value: 'jaket', label: 'Jaket' }, { value: 'tote_bag', label: 'Tote Bag' }, { value: 'other', label: 'Lainnya' },
]

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)

async function fetchProducts() {
  loading.value = true
  try {
    const { data } = await api.get('/products', { params: { limit: 50 } })
    products.value = data.data
    pagination.value = data.pagination
  } finally { loading.value = false }
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', category: 'kaos', base_price: 0, image: '', description: '', is_active: true, is_customizable: true })
  showModal.value = true
}

function openEdit(p) {
  editingId.value = p.id
  Object.assign(form, { name: p.name, category: p.category, base_price: p.base_price, image: p.image || '', description: p.description || '', is_active: !!p.is_active, is_customizable: !!p.is_customizable })
  showModal.value = true
}

async function openVariants(p) {
  const { data } = await api.get(`/products/${p.id}`)
  selectedProduct.value = data.data
  showVariants.value = true
}

async function handleSave() {
  saving.value = true
  try {
    if (editingId.value) {
      await api.put(`/products/${editingId.value}`, form)
      showToast('Produk berhasil diupdate', 'success')
    } else {
      await api.post('/products', form)
      showToast('Produk berhasil ditambahkan', 'success')
    }
    showModal.value = false
    await fetchProducts()
  } catch { showToast('Gagal menyimpan produk', 'error') }
  finally { saving.value = false }
}

async function confirmDelete(p) {
  if (!confirm(`Nonaktifkan produk "${p.name}"?`)) return
  try {
    await api.delete(`/products/${p.id}`)
    showToast('Produk dinonaktifkan', 'success')
    await fetchProducts()
  } catch { showToast('Gagal menghapus produk', 'error') }
}

async function handleAddVariant() {
  if (!varForm.size || !varForm.color) { showToast('Ukuran dan warna wajib diisi', 'error'); return }
  savingVariant.value = true
  try {
    await api.post('/products/variants/create', { ...varForm, product_id: selectedProduct.value.id })
    showToast('Varian ditambahkan', 'success')
    Object.assign(varForm, { size: '', color: '', color_hex: '#000000', stock: 0, price_modifier: 0, sku: '' })
    await openVariants(selectedProduct.value)
  } catch { showToast('Gagal menambahkan varian', 'error') }
  finally { savingVariant.value = false }
}

async function deleteVariant(id) {
  if (!confirm('Hapus varian ini?')) return
  try {
    await api.delete(`/products/variants/${id}`)
    showToast('Varian dihapus', 'success')
    await openVariants(selectedProduct.value)
  } catch { showToast('Gagal menghapus varian', 'error') }
}

onMounted(fetchProducts)
</script>
