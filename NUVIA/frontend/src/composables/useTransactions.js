
import { ref } from 'vue'
import api from '../api/client'

export function useTransactions() {
  const transactions = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchTransactions(month = null) {
    loading.value = true
    error.value = ''

    try {
      const params = month ? { month } : {}
      const response = await api.get('/transactions', { params })

      transactions.value = response.data
      return response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Ошибка загрузки транзакций'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createTransaction(data) {
    error.value = ''

    try {
      const response = await api.post('/transactions', data)
      await fetchTransactions()
      return response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось создать операцию'
      throw e
    }
  }

  async function updateTransaction(id, data) {
    error.value = ''

    try {
      const response = await api.put(`/transactions/${id}`, data)
      await fetchTransactions()
      return response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось обновить операцию'
      throw e
    }
  }

  async function deleteTransaction(id) {
    error.value = ''

    try {
      await api.delete(`/transactions/${id}`)
      await fetchTransactions()
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось удалить операцию'
      throw e
    }
  }

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
  }
}
