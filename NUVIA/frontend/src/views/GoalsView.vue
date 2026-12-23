
<script setup>
import { ref, reactive, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { t } from '../i18n'
import { useGoals } from '../composables/useGoals'

const {
  goals: rows,
  loading,
  error,
  fetchGoals,
  createGoal,
  updateGoal,
  deleteGoal
} = useGoals()

const show = ref(false)
const editing = ref(null)

const form = reactive({
  title: '',
  target_amount: '',
  saved_amount: '0',
  target_date: ''
})

const money = (amount) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(Number(amount) || 0) + ' ₸'

function reset() {
  Object.assign(form, {
    title: '',
    target_amount: '',
    saved_amount: '0',
    target_date: ''
  })

  editing.value = null
}

function edit(goal) {
  editing.value = goal

  Object.assign(form, {
    title: goal.title,
    target_amount: goal.target_amount,
    saved_amount: goal.saved_amount,
    target_date: goal.target_date || ''
  })

  show.value = true
}

async function save() {
  try {
    const payload = {
      ...form,
      target_amount: Number(form.target_amount),
      saved_amount: Number(form.saved_amount),
      target_date: form.target_date || null
    }

    if (editing.value) {
      await updateGoal(editing.value.id, payload)
    } else {
      await createGoal(payload)
    }

    show.value = false
    reset()
  } catch (e) {
    console.error('Save error:', e)
  }
}

async function remove(id) {
  if (!confirm('Удалить финансовую цель?')) return

  try {
    await deleteGoal(id)
  } catch (e) {
    console.error('Delete error:', e)
  }
}

function progress(goal) {
  if (!Number(goal.target_amount)) return 0

  return Math.min(
    100,
    Math.round(
      (Number(goal.saved_amount) /
        Number(goal.target_amount)) * 100
    )
  )
}

function monthly(goal) {
  if (!goal.target_date) return null

  const months = Math.max(
    1,
    Math.ceil(
      (new Date(goal.target_date) - new Date()) /
      (1000 * 60 * 60 * 24 * 30.4375)
    )
  )

  return Math.max(
    0,
    (goal.target_amount - goal.saved_amount) / months
  )
}

onMounted(fetchGoals)
</script>

<template>
  <div class="page-heading">
    <div>
      <div class="eyebrow">NUVIA / FUTURE PLANS</div>
      <h1>{{ t('goals') }}</h1>
      <p>Большая цель становится ближе, когда у неё есть план.</p>
    </div>

    <button
      class="btn btn-primary"
      @click="reset(); show = true"
    >
      ＋ {{ t('addGoal') }}
    </button>
  </div>

  <p v-if="error" class="error">
    {{ error }}
  </p>

  <section v-if="show" class="panel form-panel">
    <div class="panel-heading">
      <h2>{{ editing ? t('edit') : t('addGoal') }}</h2>

      <button
        class="icon-button"
        @click="show = false"
      >
        ×
      </button>
    </div>

    <form class="form-grid" @submit.prevent="save">
      <label class="full-field">
        {{ t('title') }}

        <input
          v-model="form.title"
          required
          minlength="2"
          placeholder="Например, финансовая подушка"
        >
      </label>

      <label>
        {{ t('target') }}

        <input
          v-model="form.target_amount"
          type="number"
          min="1"
          required
        >
      </label>

      <label>
        {{ t('saved') }}

        <input
          v-model="form.saved_amount"
          type="number"
          min="0"
        >
      </label>

      <label>
        {{ t('targetDate') }}

        <input
          v-model="form.target_date"
          type="date"
        >
      </label>

      <div class="form-actions full-field">
        <button
          type="button"
          class="btn btn-ghost"
          @click="show = false"
        >
          {{ t('cancel') }}
        </button>

        <button
          type="submit"
          class="btn btn-primary"
        >
          {{ t('save') }}
        </button>
      </div>
    </form>
  </section>

  <div v-if="loading" class="panel empty-state">
    Загрузка целей...
  </div>

  <div
    v-else-if="rows.length > 0"
    class="goals-grid"
  >
    <article
      v-for="g in rows"
      :key="g.id"
      class="goal-card"
    >
      <div class="goal-card-top">
        <span class="goal-badge">
          ✦ FINANCIAL GOAL
        </span>

        <button
          class="icon-button"
          @click="edit(g)"
        >
          ···
        </button>
      </div>

      <h2>{{ g.title }}</h2>

      <div class="goal-amount">
        {{ money(g.saved_amount) }}
        <span>/ {{ money(g.target_amount) }}</span>
      </div>

      <div class="progress-track large">
        <span
          :style="{ width: progress(g) + '%' }"
        ></span>
      </div>

      <div class="goal-card-meta">
        <b>{{ progress(g) }}% выполнено</b>

        <span v-if="g.target_date">
          {{ g.target_date }}
        </span>
      </div>

      <div
        v-if="monthly(g) !== null"
        class="monthly-plan"
      >
        <small>{{ t('monthly') }}</small>

        <strong>{{ money(monthly(g)) }}</strong>

        <small>{{ t('goalHint') }}</small>
      </div>

      <div class="goal-card-actions">
        <RouterLink
          :to="`/goals/${g.id}`"
          class="text-button"
        >
          Подробнее →
        </RouterLink>

        <button
          class="text-button"
          @click="edit(g)"
        >
          {{ t('edit') }}
        </button>

        <button
          class="text-button danger-text"
          @click="remove(g.id)"
        >
          {{ t('delete') }}
        </button>
      </div>
    </article>
  </div>

  <div
    v-else-if="!loading"
    class="panel empty-state"
  >
    {{ t('noGoals') }}
  </div>
</template>
