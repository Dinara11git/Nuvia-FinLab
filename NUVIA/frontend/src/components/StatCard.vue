<script setup>
defineProps({ label: String, value: String, note: String, tone: { type: String, default: 'mint' }, icon: String })
</script>
<template>
  <article class="stat-card" :class="tone">
    <div class="stat-top"><span>{{ label }}</span><span class="stat-icon">{{ icon || '↗' }}</span></div>
    <strong>{{ value }}</strong><small>{{ note }}</small>
  </article>
</template>
