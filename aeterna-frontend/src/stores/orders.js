import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useOrderStore = defineStore('orders', () => {
  const orders = ref([])
  const order = ref(null)
  const pagination = ref({})
  const loading = ref(false)

  async function fetchMyOrders(params = {}) {
    loading.value = true
    try {
      const { data } = await api.get('/orders/my', { params })
      orders.value = data.data
      pagination.value = data.pagination
    } finally { loading.value = false }
  }

  async function fetchOrderById(id) {
    const { data } = await api.get(`/orders/my/${id}`)
    order.value = data.data
    return data.data
  }

  async function createOrder(payload) {
    const { data } = await api.post('/orders', payload)
    return data.data
  }

  // Admin
  async function fetchAllOrders(params = {}) {
    loading.value = true
    try {
      const { data } = await api.get('/admin/orders', { params })
      orders.value = data.data
      pagination.value = data.pagination
    } finally { loading.value = false }
  }

  async function fetchAdminOrderById(id) {
    const { data } = await api.get(`/admin/orders/${id}`)
    order.value = data.data
    return data.data
  }

  async function updateOrderStatus(id, payload) {
    const { data } = await api.put(`/admin/orders/${id}/status`, payload)
    return data.data
  }

  async function fetchDashboard() {
    const { data } = await api.get('/admin/dashboard')
    return data.data
  }

  return {
    orders, order, pagination, loading,
    fetchMyOrders, fetchOrderById, createOrder,
    fetchAllOrders, fetchAdminOrderById, updateOrderStatus, fetchDashboard,
  }
})
