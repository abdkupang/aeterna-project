<template>
  <footer class="bg-obsidian-950 text-aeterna-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Main Footer -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-12 py-16">
        <!-- Brand -->
        <div class="md:col-span-1">
          <div class="font-display text-3xl font-semibold tracking-widest text-white mb-4">AETERNA</div>
          <p class="font-body text-sm text-obsidian-400 leading-relaxed mb-6">
            Kualitas premium dalam setiap helai kain. Kami hadir untuk memenuhi kebutuhan pakaian polos dan custom sablon Anda.
          </p>
          <div class="flex gap-3">
            <a href="#" class="w-9 h-9 border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:border-aeterna-400 hover:text-aeterna-400 transition-colors">
              <span class="text-xs font-mono">IG</span>
            </a>
            <a href="#" class="w-9 h-9 border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:border-aeterna-400 hover:text-aeterna-400 transition-colors">
              <span class="text-xs font-mono">WA</span>
            </a>
            <a href="#" class="w-9 h-9 border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:border-aeterna-400 hover:text-aeterna-400 transition-colors">
              <span class="text-xs font-mono">TK</span>
            </a>
          </div>
        </div>

        <!-- Links -->
        <div>
          <h4 class="font-body text-xs uppercase tracking-widest text-obsidian-500 mb-5">Produk</h4>
          <ul class="space-y-3">
            <li v-for="link in productLinks" :key="link.label">
              <RouterLink :to="link.to" class="text-sm text-obsidian-400 hover:text-aeterna-300 transition-colors">{{ link.label }}</RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="font-body text-xs uppercase tracking-widest text-obsidian-500 mb-5">Informasi</h4>
          <ul class="space-y-3">
            <li v-for="link in infoLinks" :key="link.label">
              <a :href="link.href" class="text-sm text-obsidian-400 hover:text-aeterna-300 transition-colors">{{ link.label }}</a>
            </li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h4 class="font-body text-xs uppercase tracking-widest text-obsidian-500 mb-5">Kontak</h4>
          <ul class="space-y-3 text-sm text-obsidian-400">
            <li class="flex gap-2">
              <span class="shrink-0 text-aeterna-500">📍</span>
              <span>Jl. Batam Centre No. 1,<br />Batam, Kepulauan Riau 29461</span>
            </li>
            <li class="flex gap-2">
              <span class="shrink-0 text-aeterna-500">📞</span>
              <a href="tel:+62812345678" class="hover:text-aeterna-300 transition-colors">+62 812-345-6789</a>
            </li>
            <li class="flex gap-2">
              <span class="shrink-0 text-aeterna-500">✉️</span>
              <a href="mailto:hello@aeterna.id" class="hover:text-aeterna-300 transition-colors">hello@aeterna.id</a>
            </li>
            <li class="flex gap-2">
              <span class="shrink-0 text-aeterna-500">🕐</span>
              <span>Sen–Sab, 09.00–17.00 WIB</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-obsidian-800 py-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <p class="text-xs text-obsidian-600 font-mono">
          © {{ currentYear }} AETERNA. All rights reserved.
        </p>
        <div class="flex gap-6">
          <a href="#" class="text-xs text-obsidian-600 hover:text-obsidian-400 transition-colors">Kebijakan Privasi</a>
          <a href="#" class="text-xs text-obsidian-600 hover:text-obsidian-400 transition-colors">Syarat & Ketentuan</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()

const productLinks = [
  { label: 'Kaos Polos', to: '/catalog?category=kaos' },
  { label: 'Polo Shirt', to: '/catalog?category=polo' },
  { label: 'Hoodie', to: '/catalog?category=hoodie' },
  { label: 'Kemeja', to: '/catalog?category=kemeja' },
  { label: 'Custom Sablon', to: '/custom-print' },
]

const infoLinks = [
  { label: 'Tentang Kami', href: '#about' },
  { label: 'Panduan Ukuran', href: '#' },
  { label: 'Cara Pemesanan', href: '#' },
  { label: 'FAQ', href: '#' },
  { label: 'Lacak Pesanan', href: '/orders' },
]
</script>
