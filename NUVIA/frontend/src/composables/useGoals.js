
import { ref } from 'vue'
import api from '../api/client'

export function useGoals() {
  const goals = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchGoals() {
    loading.value = true
    error.value = ''

    try {
      const response = await api.get('/goals')
      goals.value = response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Ошибка загрузки целей'
    } finally {
      loading.value = false
    }
  }

  async function createGoal(data) {
    error.value = ''

    try {
      const response = await api.post('/goals', data)
      await fetchGoals()
      return response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось создать цель'
      throw e
    }
  }

  async function updateGoal(id, data) {
    error.value = ''

    try {
      const response = await api.put(`/goals/${id}`, data)
      await fetchGoals()
      return response.data
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось обновить цель'
      throw e
    }
  }

  async function deleteGoal(id) {
    error.value = ''

    try {
      await api.delete(`/goals/${id}`)
      await fetchGoals()
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось удалить цель'
      throw e
    }
  }

  return {
    goals,
    loading,
    error,
    fetchGoals,
    createGoal,
    updateGoal,
    deleteGoal
  }
}
