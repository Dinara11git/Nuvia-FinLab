
<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { t } from '../i18n'
import TransactionForm from '../components/TransactionForm.vue'
import AppPanel from '../components/AppPanel.vue'
import { useTransactions } from '../composables/useTransactions'

const {
  transactions: rows,
  loading,
  error,
  fetchTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} = useTransactions()

const show = ref(false)
const editing = ref(null)

const money = (amount) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(Number(amount) || 0) + ' ₸'

function edit(row) {
  editing.value = { ...row }
  show.value = true
}

async function save(payload) {
  try {
    if (editing.value) {
      await updateTransaction(editing.value.id, payload)
      message.success('Операция успешно обновлена')
    } else {
      await createTransaction(payload)
      message.success('Операция успешно добавлена')
    }

    show.value = false
    editing.value = null
  } catch (e) {
    message.error('Не удалось сохранить операцию')
  }
}

async function remove(id) {
  try {
    await deleteTransaction(id)
    message.success('Операция удалена')
  } catch (e) {
    message.error('Не удалось удалить операцию')
  }
}

onMounted(fetchTransactions)
</script>

<template>
  <div class="page-heading">
    <div>
      <div class="eyebrow">NUVIA / MONEY FLOW</div>
      <h1>{{ t('transactions') }}</h1>
      <p>Записывай доходы и расходы, чтобы видеть реальную картину.</p>
    </div>

    <a-button
      type="primary"
      size="large"
      @click="editing = null; show = true"
    >
      + {{ t('addTransaction') }}
    </a-button>
  </div>

  <a-alert
    v-if="error"
    type="error"
    show-icon
    :message="error"
    style="margin-bottom: 20px"
  />

  <section v-if="show" class="panel form-panel">
    <div class="panel-heading">
      <h2>{{ editing ? t('edit') : t('addTransaction') }}</h2>

      <a-button type="text" danger @click="show = false">
        Закрыть
      </a-button>
    </div>

    <TransactionForm
      :initial="editing"
      @save="save"
      @cancel="show = false"
    />
  </section>

  <AppPanel
    title="Все операции"
    subtitle="История ваших доходов и расходов"
  >
    <template #actions>
      <span class="muted">{{ rows.length }} записей</span>
    </template>

    <div v-if="loading" class="empty-state">
      Загрузка транзакций...
    </div>

    <div v-else-if="rows.length" class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t('date') }}</th>
            <th>{{ t('category') }}</th>
            <th>{{ t('description') }}</th>
            <th>{{ t('amount') }}</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td>{{ r.date }}</td>

            <td>
              <span class="category-pill">
                {{ r.category }}
              </span>
            </td>

            <td>{{ r.description || '—' }}</td>

            <td :class="r.type">
              <b>
                {{ r.type === 'income' ? '+' : '−' }}{{ money(r.amount) }}
              </b>
            </td>

            <td class="row-actions">
              <a-button type="link" @click="edit(r)">
                {{ t('edit') }}
              </a-button>

              <a-popconfirm
                title="Удалить эту операцию?"
                ok-text="Удалить"
                cancel-text="Отмена"
                @confirm="remove(r.id)"
              >
                <a-button type="link" danger>
                  {{ t('delete') }}
                </a-button>
              </a-popconfirm>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <a-empty
      v-else
      description="Пока нет операций. Добавь первую операцию."
    />

    <template #footer>
      <span class="muted">
        NUVIA — контроль финансов в одном месте.
      </span>
    </template>
  </AppPanel>
</template>
