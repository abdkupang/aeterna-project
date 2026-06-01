<template>
  <RouterLink :to="`/product/${product.slug}`" class="product-card block group">
    <div class="overflow-hidden bg-aeterna-100 aspect-[3/4] relative">
      <img
        :src="product.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600'"
        :alt="product.name"
        class="product-image w-full h-full object-cover"
        loading="lazy"
      />
      <div class="absolute inset-0 bg-obsidian-950/0 group-hover:bg-obsidian-950/10 transition-colors duration-300" />

      <!-- Category Badge -->
      <div class="absolute top-3 left-3">
        <span class="badge bg-white/90 text-obsidian-600 uppercase tracking-wider text-[9px] px-2 py-1">
          {{ product.category }}
        </span>
      </div>

      <!-- Custom Badge -->
      <div v-if="product.is_customizable" class="absolute top-3 right-3">
        <span class="badge bg-aeterna-600 text-white uppercase tracking-wider text-[9px] px-2 py-1">
          Custom
        </span>
      </div>

      <!-- Quick Action -->
      <div class="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
        <div class="bg-obsidian-950 text-white text-xs font-body text-center py-3 tracking-wide">
          Lihat Detail →
        </div>
      </div>
    </div>

    <!-- Info -->
    <div class="pt-3 pb-1">
      <p class="font-body text-[10px] text-obsidian-400 uppercase tracking-widest mb-1">{{ product.category }}</p>
      <h3 class="font-display text-base font-medium text-obsidian-900 leading-tight mb-1 line-clamp-2 group-hover:text-aeterna-700 transition-colors">
        {{ product.name }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="font-mono text-sm text-obsidian-800">{{ formatPrice(product.base_price) }}</p>
        <p v-if="product.color_count > 0" class="text-[10px] font-body text-obsidian-400">
          {{ product.color_count }} warna
        </p>
      </div>
      <p v-if="product.total_stock === 0" class="text-xs font-body text-red-500 mt-1">Habis</p>
    </div>
  </RouterLink>
</template>

<script setup>
defineProps({ product: { type: Object, required: true } })

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price)
</script>
