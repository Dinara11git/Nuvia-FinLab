
<script setup>
import { onMounted } from 'vue'
import StatCard from '../components/StatCard.vue'
import { t } from '../i18n'
import { useDashboard } from '../composables/useDashboard'

const {
  data,
  loading,
  error,
  advice,
  fetchDashboard
} = useDashboard()

const money = (n) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(Number(n) || 0) + ' ₸'

onMounted(async () => {
  try {
    await fetchDashboard()
  } catch (e) {
    console.error('Dashboard loading error:', e)
  }
})
</script>

<template>
  <div v-if="loading && !data" class="loading-state">
    {{ t('loading') }}
  </div>

  <div v-else-if="data">
    <div class="page-heading">
      <div>
        <div class="eyebrow">NUVIA / OVERVIEW</div>
        <h1>{{ t('welcome') }}</h1>
        <p>{{ t('subtitle') }}</p>
      </div>

      <RouterLink to="/transactions" class="btn btn-primary">
        ＋ {{ t('addTransaction') }}
      </RouterLink>
    </div>

    <div v-if="error" class="error">
      {{ error }}
    </div>

    <div class="stats-grid">
      <StatCard
        :label="t('income')"
        :value="money(data.income)"
        note="За текущий месяц"
        icon="↗"
      />

      <StatCard
        :label="t('expenses')"
        :value="money(data.expenses)"
        note="За текущий месяц"
        tone="peach"
        icon="↘"
      />

      <StatCard
        :label="t('balance')"
        :value="money(data.balance)"
        note="Доходы минус расходы"
        tone="cream"
        icon="◈"
      />

      <StatCard
        :label="t('savings')"
        :value="data.savings_rate + '%'"
        note="От дохода за месяц"
        tone="lavender"
        icon="✳"
      />
    </div>

    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>{{ t('recent') }}</h2>
            <p>Последняя финансовая активность</p>
          </div>

          <RouterLink to="/transactions" class="inline-link">
            {{ t('allTransactions') }} ↗
          </RouterLink>
        </div>

        <div
          v-if="data.recent_transactions.length"
          class="transaction-list"
        >
          <div
            v-for="x in data.recent_transactions"
            :key="x.id"
            class="transaction-row"
          >
            <div class="transaction-symbol" :class="x.type">
              {{ x.type === 'income' ? '↗' : '↘' }}
            </div>

            <div class="transaction-info">
              <strong>{{ x.category }}</strong>
              <small>{{ x.description || x.date }}</small>
            </div>

            <b :class="x.type">
              {{ x.type === 'income' ? '+' : '−' }}{{ money(x.amount) }}
            </b>
          </div>
        </div>

        <div v-else class="empty-state">
          {{ t('noData') }}
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>{{ t('goalsProgress') }}</h2>
            <p>Двигайся к важному шаг за шагом</p>
          </div>

          <RouterLink to="/goals" class="inline-link">
            Все ↗
          </RouterLink>
        </div>

        <div v-if="data.goals.length" class="goal-list">
          <div
            v-for="g in data.goals.slice(0, 3)"
            :key="g.id"
            class="goal-mini"
          >
            <div class="goal-line">
              <strong>{{ g.title }}</strong>
              <b>{{ g.progress }}%</b>
            </div>

            <div class="progress-track">
              <span :style="{ width: g.progress + '%' }"></span>
            </div>

            <small>
              {{ money(g.saved_amount) }} из
              {{ money(g.target_amount) }}
            </small>
          </div>
        </div>

        <div v-else class="empty-state">
          {{ t('noGoals') }}
          <RouterLink to="/goals" class="inline-link">
            Добавить цель ↗
          </RouterLink>
        </div>
      </section>
    </div>

    <section class="panel insights">
      <div class="panel-heading">
        <div>
          <h2>{{ t('adviceTitle') }}</h2>
          <p>Небольшие шаги для более ясного бюджета</p>
        </div>

        <span class="insight-mark">✦</span>
      </div>

      <ul v-if="advice.length">
        <li v-for="a in advice" :key="a">
          {{ a }}
        </li>
      </ul>

      <p v-else class="muted">
        {{ t('adviceEmpty') }}
      </p>
    </section>
  </div>

  <div v-else class="loading-state">
    {{ error || t('loading') }}
  </div>
</template>
