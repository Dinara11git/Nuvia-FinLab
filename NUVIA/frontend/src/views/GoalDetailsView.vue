<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api/client'

const route = useRoute()
const router = useRouter()

const goal = ref(null)
const loading = ref(true)
const error = ref('')

const money = (amount) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(amount) + ' ₸'

async function loadGoal() {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get(`/goals/${route.params.id}`)
    goal.value = response.data
  } catch (e) {
    error.value =
      e.response?.data?.detail || 'Не удалось загрузить цель'
  } finally {
    loading.value = false
  }
}

onMounted(loadGoal)
</script>

<template>
  <div class="page-heading">
    <div>
      <div class="eyebrow">NUVIA / GOAL DETAILS</div>
      <h1>Подробности цели</h1>
      <p>Отслеживайте свой прогресс и приближайтесь к мечте.</p>
    </div>

    <button class="btn btn-ghost" @click="router.push('/goals')">
      ← Назад
    </button>
  </div>

  <div v-if="loading" class="panel">
    Загрузка...
  </div>

  <div v-else-if="error" class="panel">
    <p class="error">{{ error }}</p>
  </div>

  <section v-else-if="goal" class="panel">
    <h2>{{ goal.title }}</h2>

    <div class="goal-amount">
      {{ money(goal.saved_amount) }}
      <span>/ {{ money(goal.target_amount) }}</span>
    </div>

    <div class="progress-track large">
      <span
        :style="{
          width: Math.min(
            100,
            goal.saved_amount / goal.target_amount * 100
          ) + '%'
        }"
      ></span>
    </div>

    <p>
      Выполнено:
      <strong>
        {{ Math.round(goal.saved_amount / goal.target_amount * 100) }}%
      </strong>
    </p>

    <p>Целевая дата: {{ goal.target_date || 'Не указана' }}</p>
  </section>
</template>