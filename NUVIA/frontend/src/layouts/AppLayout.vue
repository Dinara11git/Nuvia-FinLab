<script setup>
import { useRouter, RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { locale, setLocale, t } from '../i18n'
const auth = useAuthStore()
const router = useRouter()
function logout() { auth.logout(); router.push('/login') }
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <RouterLink to="/" class="brand">nuvia<span>.</span></RouterLink>
      <div class="side-label">PERSONAL FINANCE</div>
      <nav class="side-nav">
        <RouterLink to="/">{{ t('dashboard') }}</RouterLink>
        <RouterLink to="/transactions">{{ t('transactions') }}</RouterLink>
        <RouterLink to="/budget">{{ t('budget') }}</RouterLink>
        <RouterLink to="/goals">{{ t('goals') }}</RouterLink>
        <RouterLink to="/settings">{{ t('settings') }}</RouterLink>
      </nav>
      <div class="sidebar-bottom">
        <div class="user-chip"><div class="user-avatar">{{ (auth.user?.name || 'N').slice(0,1).toUpperCase() }}</div><div><strong>{{ auth.user?.name || 'NUVIA user' }}</strong><small>{{ auth.user?.email }}</small></div></div>
        <button class="text-button" @click="logout">{{ t('logout') }} ↗</button>
      </div>
    </aside>
    <main class="main-area">
      <header class="topbar">
        <div class="topbar-brand">nuvia<span>.</span></div>
        <div class="topbar-actions">
          <select :value="locale.value" @change="setLocale($event.target.value)" aria-label="Language">
            <option value="ru">RU</option><option value="kk">ҚАЗ</option><option value="en">EN</option>
          </select>
          <div class="top-avatar">{{ (auth.user?.name || 'N').slice(0,1).toUpperCase() }}</div>
        </div>
      </header>
      <div class="page-wrap"><RouterView /></div>
      <footer class="app-footer">NUVIA · {{ new Date().getFullYear() }} <span>Твоё будущее начинается с тебя.</span></footer>
    </main>
  </div>
</template>
