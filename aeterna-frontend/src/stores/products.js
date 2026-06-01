import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useProductStore = defineStore('products', () => {
  const products = ref([])
  const product = ref(null)
  const pagination = ref({})
  const loading = ref(false)

  async function fetchProducts(params = {}) {
    loading.value = true
    try {
      const { data } = await api.get('/products', { params })
      products.value = data.data
      pagination.value = data.pagination
    } finally {
      loading.value = false
    }
  }

  async function fetchProductBySlug(slug) {
    loading.value = true
    try {
      const { data } = await api.get(`/products/slug/${slug}`)
      product.value = data.data
      return data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchProductById(id) {
    const { data } = await api.get(`/products/${id}`)
    return data.data
  }

  async function createProduct(payload) {
    const { data } = await api.post('/products', payload)
    return data.data
  }

  async function updateProduct(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload)
    return data.data
  }

  async function deleteProduct(id) {
    await api.delete(`/products/${id}`)
  }

  async function createVariant(payload) {
    const { data } = await api.post('/products/variants/create', payload)
    return data.data
  }

  async function updateVariant(id, payload) {
    const { data } = await api.put(`/products/variants/${id}`, payload)
    return data.data
  }

  async function deleteVariant(id) {
    await api.delete(`/products/variants/${id}`)
  }

  return {
    products, product, pagination, loading,
    fetchProducts, fetchProductBySlug, fetchProductById,
    createProduct, updateProduct, deleteProduct,
    createVariant, updateVariant, deleteVariant,
  }
})
