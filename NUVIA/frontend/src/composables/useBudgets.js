
import { ref } from 'vue'
import api from '../api/client'

function currentMonth() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function useBudgets() {
  const budgets = ref([])
  const budgetSummary = ref(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  async function fetchBudgets(month = currentMonth()) {
    loading.value = true
    error.value = ''

    try {
      const [budgetsResponse, summaryResponse] = await Promise.all([
        api.get('/budgets', { params: { month } }),
        api.get('/dashboard/budget')
      ])

      budgets.value = budgetsResponse.data
      budgetSummary.value = summaryResponse.data

      return {
        budgets: budgets.value,
        summary: budgetSummary.value
      }
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось загрузить бюджет'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createBudget(payload) {
    saving.value = true
    error.value = ''

    try {
      const { data } = await api.post('/budgets', payload)
      await fetchBudgets(payload.month)
      return data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось создать бюджет'
      throw e
    } finally {
      saving.value = false
    }
  }

  async function updateBudget(id, payload) {
    saving.value = true
    error.value = ''

    try {
      const { data } = await api.put(`/budgets/${id}`, payload)
      await fetchBudgets(payload.month)
      return data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось обновить бюджет'
      throw e
    } finally {
      saving.value = false
    }
  }

  async function deleteBudget(id, month = currentMonth()) {
    saving.value = true
    error.value = ''

    try {
      await api.delete(`/budgets/${id}`)
      await fetchBudgets(month)
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось удалить бюджет'
      throw e
    } finally {
      saving.value = false
    }
  }

  return {
    budgets,
    budgetSummary,
    loading,
    saving,
    error,
    fetchBudgets,
    createBudget,
    updateBudget,
    deleteBudget
  }
}
