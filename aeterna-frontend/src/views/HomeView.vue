<template>
  <div class="min-h-screen">
    <Navbar :transparent="true" :light-icons="true" />

    <!-- Hero Section -->
    <section class="relative min-h-screen flex items-center overflow-hidden bg-obsidian-950">
      <!-- Background -->
      <div class="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1600&q=80"
          alt="Hero Background"
          class="w-full h-full object-cover opacity-30"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-obsidian-950 via-obsidian-950/80 to-transparent" />
      </div>

      <!-- Floating elements -->
      <div class="absolute top-1/4 right-1/4 w-64 h-64 border border-aeterna-700/20 rounded-full animate-float" />
      <div class="absolute bottom-1/3 right-1/3 w-32 h-32 border border-aeterna-600/15 rounded-full animate-float" style="animation-delay:2s" />

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div class="max-w-2xl">
          <!-- Eyebrow -->
          <div class="flex items-center gap-3 mb-8 animate-fade-up">
            <div class="w-12 h-px bg-aeterna-500" />
            <span class="font-mono text-xs text-aeterna-400 uppercase tracking-[0.3em]">Est. 2020 · Batam, Indonesia</span>
          </div>

          <!-- Headline -->
          <h1 class="font-display text-5xl md:text-7xl font-light text-white leading-[1.1] mb-6 animate-fade-up animate-delay-100">
            Pakaian Yang
            <br />
            <em class="text-aeterna-400 not-italic">Abadi</em> Dalam
            <br />
            Setiap Detail
          </h1>

          <p class="font-body text-obsidian-400 text-lg leading-relaxed mb-10 animate-fade-up animate-delay-200">
            Koleksi premium baju polos & jasa sablon custom dengan material terbaik.
            Dari satu potong hingga ribuan — kualitas tidak pernah berkompromi.
          </p>

          <!-- CTAs -->
          <div class="flex flex-wrap gap-4 animate-fade-up animate-delay-300">
            <RouterLink to="/catalog" class="btn-primary px-8 py-4 text-sm tracking-wide">
              Jelajahi Koleksi
            </RouterLink>
            <RouterLink to="/custom-print" class="btn-secondary px-8 py-4 text-sm tracking-wide border-white/30 text-white hover:bg-white hover:text-obsidian-950">
              Order Custom
            </RouterLink>
          </div>

          <!-- Stats -->
          <div class="flex gap-12 mt-16 animate-fade-up animate-delay-400">
            <div v-for="stat in stats" :key="stat.label">
              <p class="font-display text-3xl text-white font-light">{{ stat.value }}</p>
              <p class="font-body text-xs text-obsidian-500 uppercase tracking-widest mt-1">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div class="w-px h-10 bg-aeterna-700" />
        <span class="font-mono text-[10px] text-obsidian-600 uppercase tracking-widest">Scroll</span>
      </div>
    </section>

    <!-- Category Showcase -->
    <section class="py-24 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <p class="font-mono text-xs text-aeterna-600 uppercase tracking-widest mb-3">Koleksi Kami</p>
            <h2 class="section-title">Temukan Gaya<br /><em class="text-aeterna-600 not-italic">Anda</em></h2>
          </div>
          <RouterLink to="/catalog" class="mt-4 md:mt-0 btn-ghost text-aeterna-700 font-medium underline underline-offset-4">
            Lihat Semua →
          </RouterLink>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <RouterLink
            v-for="cat in categories"
            :key="cat.slug"
            :to="`/catalog?category=${cat.slug}`"
            class="group relative overflow-hidden aspect-[3/4] bg-aeterna-100"
          >
            <img :src="cat.image" :alt="cat.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div class="absolute inset-0 bg-gradient-to-t from-obsidian-950/70 via-transparent to-transparent" />
            <div class="absolute bottom-0 left-0 right-0 p-4">
              <p class="font-display text-xl text-white">{{ cat.name }}</p>
              <p class="font-mono text-[10px] text-aeterna-300 uppercase tracking-widest">{{ cat.count }}</p>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="py-24 bg-aeterna-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-14">
          <p class="font-mono text-xs text-aeterna-600 uppercase tracking-widest mb-3">Pilihan Terbaik</p>
          <h2 class="section-title">Produk Unggulan</h2>
        </div>

        <div v-if="loadingProducts" class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div v-for="n in 4" :key="n" class="aspect-[3/4] bg-aeterna-200 animate-pulse" />
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <ProductCard v-for="product in featuredProducts" :key="product.id" :product="product" />
        </div>

        <div class="text-center mt-12">
          <RouterLink to="/catalog" class="btn-secondary inline-flex">
            Lihat Semua Produk
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Custom Print Section -->
    <section class="py-24 bg-obsidian-950 relative overflow-hidden">
      <div class="absolute top-0 right-0 w-96 h-96 bg-aeterna-900/20 rounded-full blur-3xl" />

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p class="font-mono text-xs text-aeterna-500 uppercase tracking-widest mb-4">Jasa Sablon</p>
            <h2 class="font-display text-4xl md:text-5xl font-light text-white leading-tight mb-6">
              Ekspresikan Diri
              <br />
              <em class="text-aeterna-400 not-italic">Dengan Desain</em>
              <br />
              Anda Sendiri
            </h2>
            <p class="font-body text-obsidian-400 leading-relaxed mb-8">
              Dari logo bisnis hingga karya seni personal, tim sablon kami siap mewujudkan
              visi Anda ke atas kain. Dengan teknologi cetak terkini dan bahan tinta berkualitas tinggi.
            </p>

            <div class="grid grid-cols-2 gap-4 mb-10">
              <div v-for="technique in techniques" :key="technique.name" class="border border-obsidian-700 p-4">
                <p class="font-display text-base text-aeterna-400 mb-1">{{ technique.name }}</p>
                <p class="font-body text-xs text-obsidian-500">{{ technique.desc }}</p>
              </div>
            </div>

            <RouterLink to="/custom-print" class="btn-primary px-8 py-4">
              Mulai Desain Custom →
            </RouterLink>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="aspect-square overflow-hidden">
              <img src="https://images.unsplash.com/photo-1594938298603-c8148c4b4f7a?w=600" alt="Sablon" class="w-full h-full object-cover" />
            </div>
            <div class="aspect-square overflow-hidden mt-8">
              <img src="https://images.unsplash.com/photo-1558171813-0069f6fdf06e?w=600" alt="Custom" class="w-full h-full object-cover" />
            </div>
            <div class="aspect-square overflow-hidden">
              <img src="https://images.unsplash.com/photo-1622520547461-5ce3e10caa85?w=600" alt="Print" class="w-full h-full object-cover" />
            </div>
            <div class="aspect-square overflow-hidden mt-8 bg-aeterna-900 flex items-center justify-center">
              <div class="text-center">
                <p class="font-display text-4xl text-aeterna-400 font-light">3+</p>
                <p class="font-body text-xs text-obsidian-400 uppercase tracking-widest mt-1">Teknik Cetak</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Us -->
    <section class="py-24 bg-white" id="about">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <p class="font-mono text-xs text-aeterna-600 uppercase tracking-widest mb-3">Mengapa Aeterna</p>
          <h2 class="section-title">Komitmen Kami<br />Untuk Anda</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div v-for="benefit in benefits" :key="benefit.title" class="text-center group">
            <div class="w-16 h-16 border border-aeterna-200 flex items-center justify-center mx-auto mb-5 group-hover:border-aeterna-500 group-hover:bg-aeterna-50 transition-all">
              <span class="text-2xl">{{ benefit.icon }}</span>
            </div>
            <h3 class="font-display text-xl text-obsidian-900 mb-3">{{ benefit.title }}</h3>
            <p class="font-body text-sm text-obsidian-500 leading-relaxed">{{ benefit.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section class="py-24 bg-aeterna-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-14">
          <p class="font-mono text-xs text-aeterna-600 uppercase tracking-widest mb-3">Testimoni</p>
          <h2 class="section-title">Kata Mereka</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="testi in testimonials" :key="testi.name"
            class="bg-white border border-aeterna-100 p-8 relative">
            <div class="font-display text-6xl text-aeterna-200 absolute top-4 right-6 leading-none">"</div>
            <div class="flex gap-1 mb-4">
              <span v-for="i in 5" :key="i" class="text-aeterna-400 text-sm">★</span>
            </div>
            <p class="font-body text-obsidian-600 leading-relaxed mb-6 italic">"{{ testi.text }}"</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-aeterna-200 flex items-center justify-center">
                <span class="font-display text-aeterna-700 font-semibold">{{ testi.name[0] }}</span>
              </div>
              <div>
                <p class="font-body text-sm font-medium text-obsidian-900">{{ testi.name }}</p>
                <p class="font-body text-xs text-obsidian-400">{{ testi.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-24 bg-aeterna-700 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10 bg-grain bg-repeat" />
      <div class="max-w-3xl mx-auto px-4 text-center relative">
        <h2 class="font-display text-4xl md:text-5xl font-light text-white mb-6 leading-tight">
          Siap Memulai<br />Perjalanan Anda?
        </h2>
        <p class="font-body text-aeterna-200 mb-10 text-lg">
          Ribuan pelanggan sudah mempercayai Aeterna. Sekarang giliran Anda.
        </p>
        <div class="flex flex-wrap gap-4 justify-center">
          <RouterLink to="/catalog" class="bg-white text-aeterna-800 font-body font-medium text-sm px-8 py-4 hover:bg-aeterna-50 transition-colors">
            Lihat Katalog
          </RouterLink>
          <RouterLink to="/register" class="border border-white text-white font-body font-medium text-sm px-8 py-4 hover:bg-white/10 transition-colors">
            Daftar Sekarang
          </RouterLink>
        </div>
      </div>
    </section>

    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
import ProductCard from '@/components/ui/ProductCard.vue'
import api from '@/services/api'

const featuredProducts = ref([])
const loadingProducts = ref(true)

onMounted(async () => {
  try {
    const { data } = await api.get('/products', { params: { limit: 4 } })
    featuredProducts.value = data.data
  } finally {
    loadingProducts.value = false
  }
})

const stats = [
  { value: '5.000+', label: 'Pelanggan Puas' },
  { value: '50+', label: 'Pilihan Warna' },
  { value: '3 Hari', label: 'Pengiriman Cepat' },
]

const categories = [
  { slug: 'kaos', name: 'Kaos Polos', count: '20+ Pilihan', image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600' },
  { slug: 'polo', name: 'Polo Shirt', count: '10+ Pilihan', image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600' },
  { slug: 'hoodie', name: 'Hoodie', count: '8+ Pilihan', image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600' },
  { slug: 'kemeja', name: 'Kemeja', count: '12+ Pilihan', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600' },
]

const techniques = [
  { name: 'Sablon Manual', desc: 'Untuk desain sederhana, hasil tajam dan tahan lama' },
  { name: 'DTG (Direct)', desc: 'Full color, detail tinggi untuk desain kompleks' },
  { name: 'Bordir', desc: 'Kesan premium untuk logo dan nama' },
  { name: 'Vinyl HTV', desc: 'Warna solid, ideal untuk huruf & angka' },
]

const benefits = [
  { icon: '🧵', title: 'Bahan Premium', desc: 'Kami hanya menggunakan cotton combed berkualitas tinggi yang nyaman dan tahan lama untuk semua jenis kegiatan.' },
  { icon: '🎨', title: 'Warna Beragam', desc: 'Tersedia lebih dari 50 pilihan warna untuk setiap jenis produk, memastikan Anda mendapatkan warna yang tepat.' },
  { icon: '⚡', title: 'Produksi Cepat', desc: 'Proses produksi efisien dengan target selesai 3-7 hari kerja. Ekspres tersedia untuk kebutuhan mendesak.' },
  { icon: '✅', title: 'Quality Control', desc: 'Setiap produk melewati pemeriksaan kualitas ketat sebelum dikirimkan kepada Anda.' },
  { icon: '🚚', title: 'Pengiriman Aman', desc: 'Produk dikemas dengan rapi dan aman. Tersedia layanan pengiriman ke seluruh Indonesia.' },
  { icon: '💬', title: 'Support 24/7', desc: 'Tim customer service kami siap membantu Anda dari senin hingga sabtu, pagi hingga malam.' },
]

const testimonials = [
  { name: 'Rendra Wijaya', role: 'Owner Distro Batam', text: 'Sudah 3 tahun berlangganan di Aeterna untuk stok kaos distro saya. Kualitas konsisten dan harga sangat kompetitif. Highly recommended!' },
  { name: 'Lisa Paramitha', role: 'Event Organizer', text: 'Pesan seragam acara 500 pcs di Aeterna. Sablon rapi, tidak luntur, dan pengiriman tepat waktu. Pasti balik lagi!' },
  { name: 'Bimo Prakoso', role: 'Brand Owner', text: 'Coba custom DTG untuk merchandise brand saya. Hasilnya jauh melebihi ekspektasi! Detail desain sangat tajam dan warna akurat.' },
]
</script>
