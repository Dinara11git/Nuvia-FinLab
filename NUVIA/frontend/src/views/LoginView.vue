<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { t } from '../i18n'
const auth=useAuthStore(), router=useRouter()
const mode=ref('login'), error=ref(''), busy=ref(false)
const form=reactive({name:'',email:'',password:''})
async function submit(){
  error.value=''; busy.value=true
  try {
    if(mode.value==='register') await auth.register(form)
    else await auth.login({email:form.email,password:form.password})
    router.push('/')
  } catch(e){ error.value=e.response?.data?.detail || t('invalid') }
  finally{busy.value=false}
}
</script>
<template>
  <div class="auth-page">
    <div class="auth-decoration"><div class="brand brand-light">nuvia<span>.</span></div><div class="auth-quote">Твои деньги.<br><em>Твои цели.</em><br>Твой путь.</div><p>Персональный финансовый навигатор</p></div>
    <div class="auth-panel">
      <div class="auth-card">
        <RouterLink to="/" class="brand mobile-brand">nuvia<span>.</span></RouterLink>
        <div class="eyebrow">WELCOME TO NUVIA</div>
        <h1>{{ mode==='login' ? t('login') : t('register') }}</h1>
        <p class="muted">{{ t('authHint') }}</p>
        <form @submit.prevent="submit" class="form-grid auth-form">
          <label v-if="mode==='register'">{{ t('name') }}<input v-model="form.name" required minlength="2" autocomplete="name"></label>
          <label class="full-field">{{ t('email') }}<input v-model="form.email" type="email" required autocomplete="email"></label>
          <label class="full-field">{{ t('password') }}<input v-model="form.password" type="password" required minlength="8" autocomplete="current-password"></label>
          <p v-if="error" class="error full-field">{{ error }}</p>
          <button class="btn btn-primary full-field" :disabled="busy">{{ busy ? t('loading') : (mode==='login' ? t('login') : t('register')) }}</button>
        </form>
        <button class="text-button switch-mode" @click="mode=mode==='login'?'register':'login';error=''">
          {{ mode==='login' ? 'Нет аккаунта? Создать' : 'Уже есть аккаунт? Войти' }}
        </button>
      </div>
    </div>
  </div>
</template>
