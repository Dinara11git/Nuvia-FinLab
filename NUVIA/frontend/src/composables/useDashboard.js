
import { ref, computed } from 'vue'
import api from '../api/client'

export function useDashboard() {
  const data = ref(null)
  const budget = ref(null)
  const loading = ref(false)
  const error = ref('')

  async function fetchDashboard() {
    loading.value = true
    error.value = ''

    try {
      const [summaryResponse, budgetResponse] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/budget')
      ])

      data.value = summaryResponse.data
      budget.value = budgetResponse.data

      return data.value
    } catch (e) {
      error.value =
        e.response?.data?.detail || 'Не удалось загрузить данные'
      throw e
    } finally {
      loading.value = false
    }
  }

  const advice = computed(() => {
    if (!data.value) return []

    const result = []
    const d = data.value

    if (d.income === 0) {
      result.push(
        'Добавь доход за этот месяц, чтобы NUVIA могла рассчитать финансовую картину.'
      )
    }

    if (d.income > 0 && d.expenses / d.income > 0.8) {
      result.push(
        'Расходы занимают большую часть дохода. Проверь необязательные категории и выбери комфортный лимит.'
      )
    }

    if (d.income > 0 && d.savings_rate >= 20) {
      result.push(
        'Хороший темп: остаток после расходов составляет не менее 20% дохода.'
      )
    }

    if (d.goals.length === 0) {
      result.push(
        'Создай первую цель — например, финансовую подушку, обучение или путешествие.'
      )
    }

    return result
  })

  return {
    data,
    budget,
    loading,
    error,
    advice,
    fetchDashboard
  }
}
