
<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { t } from '../i18n'
import { useBudgets } from '../composables/useBudgets'

const {
  budgets,
  budgetSummary: data,
  loading,
  saving,
  error,
  fetchBudgets,
  createBudget,
  updateBudget,
  deleteBudget: removeBudget
} = useBudgets()

const category = ref('')
const amount = ref('')
const editingId = ref(null)

const overallAmount = ref('')
const overallEditingId = ref(null)

const month = new Date().toISOString().slice(0, 7)

const money = (value) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(Number(value) || 0) + ' ₸'

const categories = computed(() =>
  data.value?.categories || []
)

const overallBudget = computed(() =>
  budgets.value.find(item => item.category === '__overall__') || null
)

const statusText = (status) => {
  if (status === 'exceeded') return 'Лимит превышен'
  if (status === 'warning') return 'Осталось меньше 20%'
  return 'В пределах бюджета'
}

const progressWidth = (value) =>
  Math.min(Number(value) || 0, 100) + '%'

async function loadData() {
  try {
    await fetchBudgets(month)
    overallAmount.value = overallBudget.value?.amount || ''
  } catch (e) {
    message.error(error.value || 'Не удалось загрузить бюджет')
  }
}

function resetForm() {
  category.value = ''
  amount.value = ''
  editingId.value = null
}

async function saveCategoryBudget() {
  if (!category.value.trim() || Number(amount.value) <= 0) {
    message.warning('Укажи категорию и сумму больше нуля')
    return
  }

  const payload = {
    month,
    category: category.value.trim(),
    amount: Number(amount.value)
  }

  try {
    if (editingId.value) {
      await updateBudget(editingId.value, payload)
      message.success('Лимит обновлён')
    } else {
      await createBudget(payload)
      message.success('Лимит добавлен')
    }

    resetForm()
    await loadData()
  } catch (e) {
    message.error(error.value || 'Не удалось сохранить бюджет')
  }
}

function editCategoryBudget(item) {
  category.value = item.category
  amount.value = item.limit
  editingId.value = item.budget_id
}

async function deleteBudget(id) {
  try {
    await removeBudget(id, month)
    message.success('Лимит удалён')
    await loadData()
  } catch (e) {
    message.error(error.value || 'Не удалось удалить бюджет')
  }
}

async function saveOverallBudget() {
  if (Number(overallAmount.value) <= 0) {
    message.warning('Укажи сумму общего лимита больше нуля')
    return
  }

  const payload = {
    month,
    category: '__overall__',
    amount: Number(overallAmount.value)
  }

  try {
    if (overallEditingId.value) {
      await updateBudget(overallEditingId.value, payload)
      message.success('Общий лимит обновлён')
    } else {
      await createBudget(payload)
      message.success('Общий лимит установлен')
    }

    overallEditingId.value = null
    await loadData()
  } catch (e) {
    message.error(error.value || 'Не удалось сохранить общий лимит')
  }
}

function editOverallBudget() {
  overallAmount.value = overallBudget.value?.amount || ''
  overallEditingId.value = overallBudget.value?.id || null
}

async function removeOverallBudget() {
  if (!overallBudget.value) return

  try {
    await removeBudget(overallBudget.value.id, month)
    overallEditingId.value = null
    overallAmount.value = ''
    message.success('Общий лимит удалён')
    await loadData()
  } catch (e) {
    message.error(error.value || 'Не удалось удалить общий лимит')
  }
}

onMounted(loadData)
</script>

<template>
  <div class="budget-page">
    <div class="page-heading">
      <div>
        <div class="eyebrow">NUVIA / SPENDING PLAN</div>
        <h1>{{ t('budget') }}</h1>
        <p>Планируй расходы и следи за своими финансовыми лимитами.</p>
      </div>

      <div class="month-label">{{ month }}</div>
    </div>

    <div v-if="loading" class="budget-message">
      Загрузка бюджета...
    </div>

    <div v-else-if="data" class="budget-content">
      <section class="budget-summary">
        <div class="summary-card">
          <span class="eyebrow">РАСХОДЫ ЗА МЕСЯЦ</span>
          <strong>{{ money(data.total_expenses) }}</strong>
          <span class="summary-description">Фактические расходы</span>
        </div>

        <div class="summary-card">
          <span class="eyebrow">ОБЩИЙ ЛИМИТ</span>
          <strong>
            {{ overallBudget ? money(overallBudget.amount) : 'Не задан' }}
          </strong>
          <span class="summary-description">
            {{ overallBudget ? statusText(data.overall_status) : 'Установи лимит на месяц' }}
          </span>
        </div>

        <div class="summary-card">
          <span class="eyebrow">ИСПОЛЬЗОВАНО</span>
          <strong>
            {{ overallBudget ? data.overall_progress + '%' : '—' }}
          </strong>
          <span class="summary-description">От общего лимита</span>
        </div>
      </section>

      <section class="budget-panel">
        <div class="panel-title">
          <div>
            <h2>Общий лимит расходов</h2>
            <p>Максимальная сумма расходов за месяц</p>
          </div>
        </div>

        <form class="budget-form overall-form" @submit.prevent="saveOverallBudget">
          <input
            v-model="overallAmount"
            type="number"
            min="1"
            step="1"
            placeholder="Например, 300000"
            required
          />

          <a-button type="primary" html-type="submit" :loading="saving">
            {{ overallBudget ? 'Сохранить изменения' : 'Установить лимит' }}
          </a-button>

          <a-button
            v-if="overallBudget"
            @click="editOverallBudget"
          >
            Изменить
          </a-button>

          <a-popconfirm
            v-if="overallBudget"
            title="Удалить общий лимит расходов?"
            ok-text="Удалить"
            cancel-text="Отмена"
            @confirm="removeOverallBudget"
          >
            <a-button danger>Удалить</a-button>
          </a-popconfirm>
        </form>

        <div v-if="overallBudget" class="budget-progress">
          <div class="progress-heading">
            <span>
              {{ money(data.total_expenses) }} из
              {{ money(overallBudget.amount) }}
            </span>
            <strong>{{ data.overall_progress }}%</strong>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              :class="data.overall_status"
              :style="{ width: progressWidth(data.overall_progress) }"
            ></div>
          </div>

          <div
            v-if="data.overall_status !== 'normal'"
            class="status-message"
            :class="data.overall_status"
          >
            {{ statusText(data.overall_status) }}
          </div>
        </div>
      </section>

      <section class="budget-panel">
        <div class="panel-title">
          <div>
            <h2>Лимиты по категориям</h2>
            <p>Установи максимальную сумму для каждой категории расходов</p>
          </div>
        </div>

        <form class="budget-form" @submit.prevent="saveCategoryBudget">
          <input
            v-model="category"
            type="text"
            maxlength="60"
            placeholder="Категория, например: Продукты"
            required
          />

          <input
            v-model="amount"
            type="number"
            min="1"
            step="1"
            placeholder="Лимит в ₸"
            required
          />

          <a-button type="primary" html-type="submit" :loading="saving">
            {{ editingId ? 'Сохранить' : 'Добавить лимит' }}
          </a-button>

          <a-button v-if="editingId" @click="resetForm">
            Отмена
          </a-button>
        </form>

        <div v-if="categories.length" class="category-list">
          <div
            v-for="item in categories"
            :key="item.category"
            class="category-item"
          >
            <div class="category-heading">
              <div>
                <strong>{{ item.category }}</strong>
                <span class="category-spent">
                  {{ money(item.amount) }}
                  <template v-if="item.limit">
                    из {{ money(item.limit) }}
                  </template>
                </span>
              </div>

              <div class="category-actions">
                <a-button
                  v-if="item.budget_id"
                  type="link"
                  @click="editCategoryBudget(item)"
                >
                  Изменить
                </a-button>

                <a-popconfirm
                  v-if="item.budget_id"
                  title="Удалить лимит этой категории?"
                  ok-text="Удалить"
                  cancel-text="Отмена"
                  @confirm="deleteBudget(item.budget_id)"
                >
                  <a-button type="link" danger>
                    Удалить
                  </a-button>
                </a-popconfirm>
              </div>
            </div>

            <template v-if="item.limit">
              <div class="progress-heading">
                <span>{{ statusText(item.status) }}</span>
                <strong>{{ item.progress }}%</strong>
              </div>

              <div class="progress-track">
                <div
                  class="progress-fill"
                  :class="item.status"
                  :style="{ width: progressWidth(item.progress) }"
                ></div>
              </div>

              <div
                v-if="item.status !== 'normal'"
                class="status-message"
                :class="item.status"
              >
                {{ statusText(item.status) }}
              </div>
            </template>

            <div v-else class="no-limit">
              Лимит не установлен
            </div>
          </div>
        </div>

        <a-empty
          v-else
          description="Пока нет расходов или лимитов по категориям."
        />
      </section>
    </div>

    <div v-else class="budget-message">
      {{ error || 'Не удалось загрузить данные' }}
    </div>
  </div>
</template>

<style scoped>
.budget-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.page-heading h1 {
  margin: 8px 0;
}

.page-heading p,
.panel-title p {
  color: var(--muted, #888);
  margin: 0;
}

.month-label {
  padding: 10px 16px;
  border: 1px solid var(--border, #ddd);
  border-radius: 12px;
  font-weight: 600;
}

.budget-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.summary-card,
.budget-panel {
  background: var(--panel, #fff);
  border: 1px solid var(--border, #e5e5e5);
  border-radius: 18px;
  padding: 22px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.summary-card strong {
  font-size: 26px;
}

.summary-description,
.category-spent {
  color: var(--muted, #888);
  font-size: 13px;
}

.panel-title {
  margin-bottom: 20px;
}

.panel-title h2 {
  margin: 0 0 7px;
  font-size: 19px;
}

.budget-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.budget-form input {
  flex: 1 1 180px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--border, #ddd);
  border-radius: 10px;
  background: var(--input-bg, transparent);
  color: inherit;
  font: inherit;
}

.budget-progress {
  margin-top: 18px;
}

.progress-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 9px;
  font-size: 13px;
}

.progress-track {
  width: 100%;
  height: 9px;
  overflow: hidden;
  background: var(--border, #e8e8e8);
  border-radius: 20px;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
  background: #4b9b75;
  transition: width 0.3s ease;
}

.progress-fill.warning {
  background: #e4a33e;
}

.progress-fill.exceeded {
  background: #d9534f;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.category-item {
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border, #eee);
}

.category-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.category-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 13px;
}

.category-heading > div:first-child {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.category-actions {
  display: flex;
  gap: 8px;
}

.status-message {
  margin-top: 9px;
  font-size: 13px;
}

.status-message.warning {
  color: #c48a2c;
}

.status-message.exceeded {
  color: #d9534f;
}

.no-limit {
  color: var(--muted, #888);
  font-size: 13px;
}

.budget-message {
  padding: 25px;
  color: var(--muted, #888);
  text-align: center;
}

@media (max-width: 700px) {
  .budget-summary {
    grid-template-columns: 1fr;
  }

  .category-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
