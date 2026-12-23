<script setup>
import { reactive, watch } from 'vue'
import { t } from '../i18n'
const props = defineProps({ initial: { type: Object, default: null } })
const emit = defineEmits(['save','cancel'])
const today = new Date().toISOString().slice(0,10)
const form = reactive({ type:'expense', amount:'', category:'Еда', description:'', date:today })
watch(() => props.initial, v => { Object.assign(form, v ? {...v, amount:String(v.amount)} : {type:'expense',amount:'',category:'Еда',description:'',date:today}) }, {immediate:true})
const categories = ['Еда','Транспорт','Жильё','Здоровье','Образование','Покупки','Развлечения','Зарплата','Фриланс','Другое']
function submit(){ emit('save', {...form, amount:Number(form.amount)}) }
</script>
<template>
  <form class="form-grid" @submit.prevent="submit">
    <label>{{ t('type') }}<select v-model="form.type"><option value="income">{{ t('incomeType') }}</option><option value="expense">{{ t('expenseType') }}</option></select></label>
    <label>{{ t('amount') }}<input v-model="form.amount" type="number" min="1" step="0.01" required placeholder="25000"></label>
    <label>{{ t('category') }}<select v-model="form.category"><option v-for="c in categories" :key="c">{{ c }}</option></select></label>
    <label>{{ t('date') }}<input v-model="form.date" type="date" required></label>
    <label class="full-field">{{ t('description') }}<input v-model="form.description" maxlength="240" :placeholder="t('description')"></label>
    <div class="form-actions full-field"><button type="button" class="btn btn-ghost" @click="emit('cancel')">{{ t('cancel') }}</button><button class="btn btn-primary">{{ t('save') }}</button></div>
  </form>
</template>
