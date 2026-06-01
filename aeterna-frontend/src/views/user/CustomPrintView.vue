<template>
  <div class="min-h-screen bg-aeterna-50">
    <Navbar />
    <div class="pt-20">
      <!-- Hero -->
      <div class="bg-obsidian-950 py-14 px-4">
        <div class="max-w-7xl mx-auto">
          <p class="font-mono text-xs text-aeterna-500 uppercase tracking-widest mb-2">Jasa Sablon Custom</p>
          <h1 class="font-display text-4xl md:text-5xl font-light text-white">Wujudkan Desain Anda</h1>
        </div>
      </div>

      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Form -->
          <div class="lg:col-span-2">
            <div class="bg-white border border-aeterna-100 p-6 space-y-5">
              <h2 class="font-display text-2xl text-obsidian-900">Form Permintaan Sablon</h2>

              <!-- Product selection -->
              <div>
                <label class="label">Pilih Produk</label>
                <select v-model="form.product_id" class="input-field">
                  <option value="">Pilih produk (opsional)</option>
                  <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
                </select>
              </div>

              <!-- Print Location -->
              <div>
                <label class="label">Posisi Sablon *</label>
                <div class="grid grid-cols-3 gap-2">
                  <button v-for="loc in locations" :key="loc.value"
                    @click="form.print_location = loc.value"
                    :class="['p-3 border text-xs font-body text-center transition-colors', form.print_location === loc.value ? 'border-obsidian-900 bg-aeterna-50 text-obsidian-900' : 'border-aeterna-200 text-obsidian-500 hover:border-aeterna-400']">
                    {{ loc.label }}
                  </button>
                </div>
              </div>

              <!-- Print Technique -->
              <div>
                <label class="label">Teknik Sablon *</label>
                <div class="grid grid-cols-2 gap-3">
                  <div v-for="tech in techniques" :key="tech.value"
                    @click="form.print_technique = tech.value"
                    :class="['border p-4 cursor-pointer transition-colors', form.print_technique === tech.value ? 'border-obsidian-900 bg-aeterna-50' : 'border-aeterna-200 hover:border-aeterna-400']">
                    <p class="font-body text-sm font-medium text-obsidian-800">{{ tech.label }}</p>
                    <p class="font-body text-xs text-obsidian-400 mt-1">{{ tech.desc }}</p>
                    <p class="font-mono text-xs text-aeterna-600 mt-2">{{ tech.price }}</p>
                  </div>
                </div>
              </div>

              <!-- Quantity -->
              <div>
                <label class="label">Jumlah (pcs) *</label>
                <input v-model.number="form.quantity" type="number" min="1" class="input-field" placeholder="Minimum 1 pcs" />
              </div>

              <!-- Design Upload -->
              <div>
                <label class="label">Upload Desain</label>
                <div
                  @click="$refs.fileInput.click()"
                  @dragover.prevent
                  @drop.prevent="handleDrop"
                  :class="['border-2 border-dashed p-8 text-center cursor-pointer transition-colors', dragOver ? 'border-aeterna-500 bg-aeterna-50' : 'border-aeterna-200 hover:border-aeterna-400']">
                  <input ref="fileInput" type="file" class="hidden" accept=".jpg,.jpeg,.png,.pdf,.ai,.psd" @change="handleFileSelect" />
                  <div v-if="selectedFile">
                    <p class="font-mono text-sm text-aeterna-700">📎 {{ selectedFile.name }}</p>
                    <p class="font-body text-xs text-obsidian-400 mt-1">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</p>
                    <button @click.stop="selectedFile = null" class="text-xs text-red-400 mt-2 hover:text-red-600">Hapus file</button>
                  </div>
                  <div v-else>
                    <p class="font-body text-sm text-obsidian-500">Klik atau drag & drop file desain</p>
                    <p class="font-mono text-xs text-obsidian-400 mt-1">JPG, PNG, PDF, AI, PSD — Maks 5MB</p>
                  </div>
                </div>
              </div>

              <!-- Notes -->
              <div>
                <label class="label">Keterangan Desain *</label>
                <textarea v-model="form.design_notes" rows="4" class="input-field resize-none"
                  placeholder="Jelaskan desain yang Anda inginkan: warna, ukuran, detail khusus, referensi, dll." />
              </div>

              <button @click="handleSubmit" :disabled="submitting" class="btn-primary w-full justify-center py-4 text-sm">
                <span v-if="submitting" class="flex items-center gap-2">
                  <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Mengirim Permintaan...
                </span>
                <span v-else>Kirim Permintaan Sablon →</span>
              </button>
            </div>

            <!-- My Prints -->
            <div v-if="myPrints.length" class="mt-8 bg-white border border-aeterna-100 p-6">
              <h2 class="font-display text-xl text-obsidian-900 mb-4">Permintaan Sablon Saya</h2>
              <div class="space-y-3">
                <div v-for="print in myPrints" :key="print.id" class="flex items-center justify-between p-3 border border-aeterna-100">
                  <div>
                    <p class="font-body text-sm text-obsidian-700">{{ print.print_technique.toUpperCase() }} · {{ print.print_location }}</p>
                    <p class="font-mono text-xs text-obsidian-400 mt-1">{{ print.quantity }} pcs · {{ formatDate(print.created_at) }}</p>
                  </div>
                  <div class="text-right">
                    <span :class="['badge text-[10px] uppercase tracking-widest', statusBadge(print.status)]">{{ statusLabel(print.status) }}</span>
                    <p v-if="print.estimated_price" class="font-mono text-xs text-aeterna-600 mt-1">
                      Est. {{ formatPrice(print.estimated_price) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Info Panel -->
          <div class="space-y-5">
            <div class="bg-obsidian-950 p-5 text-white">
              <h3 class="font-display text-lg mb-4">Alur Pemesanan</h3>
              <ol class="space-y-3">
                <li v-for="(step, i) in orderSteps" :key="i" class="flex gap-3">
                  <span class="font-mono text-aeterna-500 text-sm shrink-0 w-5">{{ i+1 }}.</span>
                  <p class="font-body text-xs text-obsidian-300 leading-relaxed">{{ step }}</p>
                </li>
              </ol>
            </div>

            <div class="bg-white border border-aeterna-100 p-5">
              <h3 class="font-display text-lg text-obsidian-900 mb-4">Estimasi Harga</h3>
              <div class="space-y-3 text-xs font-body">
                <div v-for="est in estimates" :key="est.label" class="flex justify-between">
                  <span class="text-obsidian-500">{{ est.label }}</span>
                  <span class="font-mono text-obsidian-700">{{ est.price }}</span>
                </div>
              </div>
              <p class="text-[10px] font-mono text-obsidian-400 mt-4">*Harga dapat berubah sesuai kompleksitas desain</p>
            </div>

            <div class="border border-aeterna-200 p-5">
              <h3 class="font-display text-lg text-obsidian-900 mb-3">Format File</h3>
              <div class="flex flex-wrap gap-2">
                <span v-for="fmt in ['AI', 'PSD', 'PDF', 'PNG', 'JPG']" :key="fmt"
                  class="badge bg-aeterna-100 text-aeterna-700 font-mono">{{ fmt }}</span>
              </div>
              <p class="font-body text-xs text-obsidian-400 mt-3 leading-relaxed">
                Untuk hasil terbaik, gunakan file vektor (AI/PDF) atau PNG dengan resolusi minimal 300 DPI.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, inject } from 'vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import api from '@/services/api'

const showToast = inject('showToast')
const products = ref([])
const myPrints = ref([])
const submitting = ref(false)
const selectedFile = ref(null)
const dragOver = ref(false)
const fileInput = ref(null)

const form = reactive({
  product_id: '',
  print_location: 'front',
  print_technique: 'sablon',
  quantity: 1,
  design_notes: '',
})

const locations = [
  { value: 'front', label: 'Depan' },
  { value: 'back', label: 'Belakang' },
  { value: 'both', label: 'Depan & Belakang' },
  { value: 'chest', label: 'Dada Kiri' },
  { value: 'sleeve_left', label: 'Lengan Kiri' },
  { value: 'sleeve_right', label: 'Lengan Kanan' },
]

const techniques = [
  { value: 'sablon', label: 'Sablon Manual', desc: 'Plastisol / rubber, tahan lama', price: 'Rp 3.000–8.000/pcs' },
  { value: 'dtg', label: 'DTG (Direct to Garment)', desc: 'Full color, detail tinggi', price: 'Rp 35.000–75.000/pcs' },
  { value: 'bordir', label: 'Bordir', desc: 'Premium, kesan mewah', price: 'Rp 15.000–50.000/pcs' },
  { value: 'vinyl', label: 'Vinyl HTV', desc: 'Warna solid, angka/huruf', price: 'Rp 5.000–20.000/pcs' },
]

const orderSteps = [
  'Isi form permintaan dan upload desain Anda',
  'Tim kami akan me-review dalam 1x24 jam',
  'Anda menerima estimasi harga dan waktu produksi',
  'Konfirmasi dan lakukan pembayaran',
  'Produksi dimulai (3-14 hari kerja)',
  'Produk dikirimkan ke alamat Anda',
]

const estimates = [
  { label: 'Sablon (50 pcs)', price: 'Rp 3.000–5.000/pcs' },
  { label: 'DTG (10 pcs)', price: 'Rp 50.000–75.000/pcs' },
  { label: 'Bordir (25 pcs)', price: 'Rp 20.000–35.000/pcs' },
  { label: 'Vinyl (50 pcs)', price: 'Rp 8.000–15.000/pcs' },
]

function handleFileSelect(e) { selectedFile.value = e.target.files[0] }
function handleDrop(e) { selectedFile.value = e.dataTransfer.files[0] }

const formatPrice = (p) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const statusLabel = (s) => ({ draft: 'Draft', submitted: 'Dikirim', reviewed: 'Direview', approved: 'Disetujui', rejected: 'Ditolak' }[s] || s)
const statusBadge = (s) => ({ submitted: 'bg-blue-100 text-blue-700', reviewed: 'bg-purple-100 text-purple-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' }[s] || 'bg-gray-100 text-gray-600')

async function handleSubmit() {
  if (!form.design_notes.trim()) { showToast('Keterangan desain wajib diisi', 'error'); return }
  submitting.value = true
  try {
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v) })
    if (selectedFile.value) fd.append('design_file', selectedFile.value)

    await api.post('/prints', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    showToast('Permintaan sablon berhasil dikirim!', 'success')

    // Reset
    form.product_id = ''
    form.print_location = 'front'
    form.print_technique = 'sablon'
    form.quantity = 1
    form.design_notes = ''
    selectedFile.value = null

    loadPrints()
  } catch (err) {
    showToast(err.response?.data?.message || 'Gagal mengirim permintaan', 'error')
  } finally { submitting.value = false }
}

async function loadPrints() {
  const { data } = await api.get('/prints/my')
  myPrints.value = data.data
}

onMounted(async () => {
  const { data } = await api.get('/products', { params: { limit: 50 } })
  products.value = data.data
  await loadPrints()
})
</script>
