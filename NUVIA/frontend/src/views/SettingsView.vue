<script setup>
import { useAuthStore } from '../stores/auth'
import { locale,setLocale,t } from '../i18n'
const auth=useAuthStore()
</script>
<template>
  <div class="page-heading"><div><div class="eyebrow">NUVIA / PREFERENCES</div><h1>{{ t('settings') }}</h1><p>Настрой приложение под себя.</p></div></div>
  <section class="panel settings-panel"><h2>{{ t('profile') }}</h2><div class="profile-row"><div class="profile-avatar">{{ (auth.user?.name||'N').slice(0,1).toUpperCase() }}</div><div><strong>{{ auth.user?.name }}</strong><p>{{ auth.user?.email }}</p></div></div><div class="setting-row"><div><strong>Язык интерфейса</strong><small>Русский, қазақша, English</small></div><select :value="locale.value" @change="setLocale($event.target.value)"><option value="ru">Русский</option><option value="kk">Қазақша</option><option value="en">English</option></select></div><div class="setting-row"><div><strong>{{ t('currency') }}</strong><small>Валюта MVP по умолчанию</small></div><span class="category-pill">KZT · ₸</span></div></section>
  <section class="notice-panel"><strong>О данных и безопасности</strong><p>Данные операций и целей доступны только после авторизации и привязаны к аккаунту. Не вводи номера банковских карт, пароли от банков и другую секретную информацию.</p></section>
</template>
