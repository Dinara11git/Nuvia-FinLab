import { defineStore } from 'pinia'
import api from '../api/client'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('nuvia_token') || '',
    user: null,
    loading: false
  }),

  getters: {
    isAuthenticated: state => Boolean(state.token),
    isAdmin: state => state.user?.role === 'admin'
  },

  actions: {
    setSession(data) {
      this.token = data.access_token
      this.user = data.user

      localStorage.setItem('nuvia_token', data.access_token)
    },

    async register(payload) {
      this.loading = true

      try {
        const { data } = await api.post('/auth/register', payload)
        this.setSession(data)
        return data
      } finally {
        this.loading = false
      }
    },

    async login(payload) {
      this.loading = true

      try {
        const { data } = await api.post('/auth/login', payload)
        this.setSession(data)
        return data
      } finally {
        this.loading = false
      }
    },

    async loadMe() {
      if (!this.token) {
        this.user = null
        return null
      }

      try {
        const { data } = await api.get('/auth/me')
        this.user = data
        return data
      } catch (error) {
        this.logout()
        throw error
      }
    },

    logout() {
      this.token = ''
      this.user = null

      localStorage.removeItem('nuvia_token')
    }
  }
})