import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('aeterna_user') || 'null'))
  const token = ref(localStorage.getItem('aeterna_token') || null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    user.value = data.data.user
    token.value = data.data.token
    localStorage.setItem('aeterna_token', data.data.token)
    localStorage.setItem('aeterna_user', JSON.stringify(data.data.user))
    return data
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload)
    user.value = data.data.user
    token.value = data.data.token
    localStorage.setItem('aeterna_token', data.data.token)
    localStorage.setItem('aeterna_user', JSON.stringify(data.data.user))
    return data
  }

  async function fetchProfile() {
    const { data } = await api.get('/auth/profile')
    user.value = data.data
    localStorage.setItem('aeterna_user', JSON.stringify(data.data))
  }

  async function updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload)
    user.value = data.data
    localStorage.setItem('aeterna_user', JSON.stringify(data.data))
    return data
  }

  async function changePassword(payload) {
    const { data } = await api.put('/auth/change-password', payload)
    return data
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('aeterna_token')
    localStorage.removeItem('aeterna_user')
  }

  return { user, token, isAuthenticated, isAdmin, login, register, fetchProfile, updateProfile, changePassword, logout }
})
