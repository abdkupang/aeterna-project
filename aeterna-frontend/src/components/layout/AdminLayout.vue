<template>
  <div class="min-h-screen bg-aeterna-50 flex">
    <!-- Sidebar -->
    <aside :class="[
      'fixed inset-y-0 left-0 z-40 flex flex-col bg-obsidian-950 transition-all duration-300',
      sidebarOpen ? 'w-64' : 'w-16'
    ]">
      <!-- Logo -->
      <div class="flex items-center gap-3 px-4 h-16 border-b border-obsidian-800">
        <span class="font-display text-xl text-white tracking-widest shrink-0">Æ</span>
        <Transition name="fade">
          <span v-if="sidebarOpen" class="font-display text-sm text-aeterna-300 tracking-widest whitespace-nowrap">AETERNA</span>
        </Transition>
      </div>

      <!-- Admin badge -->
      <div v-if="sidebarOpen" class="px-4 py-3 border-b border-obsidian-800">
        <span class="badge bg-aeterna-800 text-aeterna-300 uppercase tracking-widest text-[9px]">Admin Panel</span>
      </div>

      <!-- Nav Links -->
      <nav class="flex-1 py-4 overflow-y-auto">
        <div class="space-y-0.5 px-2">
          <RouterLink v-for="item in navItems" :key="item.to" :to="item.to"
            class="flex items-center gap-3 px-3 py-2.5 rounded-sm text-obsidian-400 hover:bg-obsidian-800 hover:text-white transition-colors group"
            active-class="bg-aeterna-800/50 !text-aeterna-300">
            <component :is="item.icon" class="w-5 h-5 shrink-0" />
            <Transition name="fade">
              <span v-if="sidebarOpen" class="text-sm font-body whitespace-nowrap">{{ item.label }}</span>
            </Transition>
          </RouterLink>
        </div>
      </nav>

      <!-- User & toggle -->
      <div class="border-t border-obsidian-800 p-4">
        <div class="flex items-center gap-3 mb-3">
          <UserCircleIcon class="w-7 h-7 text-obsidian-400 shrink-0" />
          <Transition name="fade">
            <div v-if="sidebarOpen" class="min-w-0">
              <p class="text-xs font-body text-white truncate">{{ auth.user?.name }}</p>
              <p class="text-[10px] font-mono text-obsidian-500 truncate">{{ auth.user?.email }}</p>
            </div>
          </Transition>
        </div>
        <button @click="sidebarOpen = !sidebarOpen" class="flex items-center gap-2 text-obsidian-500 hover:text-white transition-colors">
          <ChevronDoubleLeftIcon v-if="sidebarOpen" class="w-4 h-4" />
          <ChevronDoubleRightIcon v-else class="w-4 h-4" />
          <Transition name="fade">
            <span v-if="sidebarOpen" class="text-xs font-body">Sembunyikan</span>
          </Transition>
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <div :class="['flex-1 flex flex-col transition-all duration-300', sidebarOpen ? 'ml-64' : 'ml-16']">
      <!-- Top bar -->
      <header class="sticky top-0 z-30 h-16 bg-white border-b border-aeterna-100 flex items-center justify-between px-6">
        <h1 class="font-display text-xl text-obsidian-900">{{ pageTitle }}</h1>
        <div class="flex items-center gap-3">
          <RouterLink to="/" class="text-xs text-obsidian-500 hover:text-obsidian-900 transition-colors font-body">
            ← Lihat Toko
          </RouterLink>
          <button @click="handleLogout" class="text-xs text-red-500 hover:text-red-700 font-body">Keluar</button>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 p-6 overflow-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  HomeIcon, CubeIcon, ShoppingCartIcon, UsersIcon,
  PrinterIcon, ChartBarIcon, UserCircleIcon,
  ChevronDoubleLeftIcon, ChevronDoubleRightIcon
} from '@heroicons/vue/24/outline'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const sidebarOpen = ref(true)

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: HomeIcon },
  { to: '/admin/products', label: 'Produk', icon: CubeIcon },
  { to: '/admin/orders', label: 'Pesanan', icon: ShoppingCartIcon },
  { to: '/admin/users', label: 'Pengguna', icon: UsersIcon },
  { to: '/admin/prints', label: 'Desain Sablon', icon: PrinterIcon },
]

const pageTitle = computed(() => {
  const titles = {
    'admin-dashboard': 'Dashboard',
    'admin-products': 'Manajemen Produk',
    'admin-orders': 'Manajemen Pesanan',
    'admin-users': 'Manajemen Pengguna',
    'admin-prints': 'Desain Sablon',
  }
  return titles[route.name] || 'Admin'
})

const handleLogout = () => { auth.logout(); router.push('/') }
</script>

<style>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
