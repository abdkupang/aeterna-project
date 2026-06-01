<template>
  <nav :class="[
    'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
    scrolled ? 'bg-white/95 backdrop-blur-sm border-b border-aeterna-100 shadow-sm' : 'bg-transparent'
  ]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 md:h-20">
        <!-- Logo -->
        <RouterLink to="/" class="flex items-center gap-2">
          <span class="font-display text-2xl font-semibold tracking-widest" :class="scrolled ? 'text-obsidian-950' : logoColor">
            AETERNA
          </span>
        </RouterLink>

        <!-- Desktop Nav -->
        <div class="hidden md:flex items-center gap-8">
          <RouterLink to="/catalog" :class="navLinkClass">Katalog</RouterLink>
          <RouterLink to="/custom-print" :class="navLinkClass">Custom Sablon</RouterLink>
          <a href="#about" :class="navLinkClass">Tentang</a>
        </div>

        <!-- Right Actions -->
        <div class="flex items-center gap-3">
          <!-- Cart -->
          <RouterLink v-if="auth.isAuthenticated" to="/cart" class="relative p-2">
            <ShoppingBagIcon class="w-5 h-5" :class="scrolled ? 'text-obsidian-900' : iconColor" />
            <span v-if="cart.count > 0"
              class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-aeterna-600 text-white text-[9px] font-mono flex items-center justify-center rounded-full">
              {{ cart.count > 9 ? '9+' : cart.count }}
            </span>
          </RouterLink>

          <!-- Auth -->
          <div v-if="auth.isAuthenticated" class="relative group">
            <button class="flex items-center gap-2 p-2">
              <UserCircleIcon class="w-5 h-5" :class="scrolled ? 'text-obsidian-900' : iconColor" />
            </button>
            <div class="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <div class="bg-white border border-aeterna-100 shadow-lg min-w-[180px] py-1">
                <RouterLink v-if="auth.isAdmin" to="/admin" class="block px-4 py-2.5 text-xs font-mono font-medium text-aeterna-600 hover:bg-aeterna-50 uppercase tracking-widest">
                  Admin Panel
                </RouterLink>
                <RouterLink to="/profile" class="block px-4 py-2.5 text-sm text-obsidian-700 hover:bg-aeterna-50">Profil Saya</RouterLink>
                <RouterLink to="/orders" class="block px-4 py-2.5 text-sm text-obsidian-700 hover:bg-aeterna-50">Pesanan Saya</RouterLink>
                <div class="border-t border-aeterna-100 mt-1 pt-1">
                  <button @click="handleLogout" class="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                    Keluar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <template v-else>
            <RouterLink to="/login" :class="[
              'text-sm font-body font-medium transition-colors',
              scrolled ? 'text-obsidian-700 hover:text-aeterna-700' : `${iconColor} hover:opacity-80`
            ]">Masuk</RouterLink>
            <RouterLink to="/register" class="btn-primary text-xs px-4 py-2">Daftar</RouterLink>
          </template>

          <!-- Mobile menu button -->
          <button @click="mobileOpen = !mobileOpen" class="md:hidden p-2">
            <Bars3Icon v-if="!mobileOpen" class="w-5 h-5" :class="scrolled ? 'text-obsidian-900' : iconColor" />
            <XMarkIcon v-else class="w-5 h-5 text-obsidian-900" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Nav -->
    <Transition name="mobile-nav">
      <div v-if="mobileOpen" class="md:hidden bg-white border-t border-aeterna-100">
        <div class="px-4 py-4 flex flex-col gap-1">
          <RouterLink to="/catalog" class="block py-3 text-sm text-obsidian-700 border-b border-aeterna-100" @click="mobileOpen = false">Katalog</RouterLink>
          <RouterLink to="/custom-print" class="block py-3 text-sm text-obsidian-700 border-b border-aeterna-100" @click="mobileOpen = false">Custom Sablon</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" to="/orders" class="block py-3 text-sm text-obsidian-700 border-b border-aeterna-100" @click="mobileOpen = false">Pesanan</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" to="/profile" class="block py-3 text-sm text-obsidian-700 border-b border-aeterna-100" @click="mobileOpen = false">Profil</RouterLink>
          <RouterLink v-if="auth.isAdmin" to="/admin" class="block py-3 text-sm font-medium text-aeterna-600" @click="mobileOpen = false">Admin Panel</RouterLink>
          <button v-if="auth.isAuthenticated" @click="handleLogout" class="block w-full text-left py-3 text-sm text-red-600 mt-2">Keluar</button>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ShoppingBagIcon, UserCircleIcon, Bars3Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'

const props = defineProps({
  transparent: { type: Boolean, default: false },
  lightIcons: { type: Boolean, default: false },
})

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const scrolled = ref(false)
const mobileOpen = ref(false)

const logoColor = computed(() => props.lightIcons ? 'text-white' : 'text-obsidian-950')
const iconColor = computed(() => props.lightIcons ? 'text-white' : 'text-obsidian-900')
const navLinkClass = computed(() => [
  'text-sm font-body font-medium transition-colors',
  scrolled.value ? 'text-obsidian-700 hover:text-aeterna-700' : `${iconColor.value} hover:opacity-80`
])

const handleScroll = () => { scrolled.value = window.scrollY > 50 }
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  if (auth.isAuthenticated) cart.fetchCart()
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const handleLogout = () => {
  auth.logout()
  mobileOpen.value = false
  router.push('/')
}
</script>

<style>
.mobile-nav-enter-active, .mobile-nav-leave-active { transition: all 0.2s ease; }
.mobile-nav-enter-from, .mobile-nav-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
