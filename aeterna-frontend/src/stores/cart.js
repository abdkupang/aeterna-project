import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'
import { useAuthStore } from './auth'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const loading = ref(false)

  const total = computed(() => items.value.reduce((sum, item) => {
    const price = parseFloat(item.base_price) + parseFloat(item.price_modifier || 0)
    return sum + price * item.quantity
  }, 0))

  const count = computed(() => items.value.reduce((n, i) => n + i.quantity, 0))

  async function fetchCart() {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) { items.value = []; return }
    loading.value = true
    try {
      const { data } = await api.get('/cart')
      items.value = data.data.items
    } finally {
      loading.value = false
    }
  }

  async function addToCart(product_id, variant_id, quantity = 1) {
    await api.post('/cart', { product_id, variant_id, quantity })
    await fetchCart()
  }

  async function updateItem(id, quantity) {
    await api.put(`/cart/${id}`, { quantity })
    await fetchCart()
  }

  async function removeItem(id) {
    await api.delete(`/cart/${id}`)
    await fetchCart()
  }

  async function clearCart() {
    await api.delete('/cart')
    items.value = []
  }

  return { items, loading, total, count, fetchCart, addToCart, updateItem, removeItem, clearCart }
})
