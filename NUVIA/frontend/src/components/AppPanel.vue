
<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <section class="panel app-panel">
    <header class="panel-heading">
      <div>
        <slot name="header">
          <h2>{{ title }}</h2>
          <p v-if="subtitle" class="muted">{{ subtitle }}</p>
        </slot>
      </div>

      <div class="panel-actions">
        <slot name="actions"></slot>
      </div>
    </header>

    <div class="app-panel-content">
      <slot>
        <a-empty description="Нет содержимого" />
      </slot>
    </div>

    <footer v-if="$slots.footer" class="app-panel-footer">
      <slot name="footer"></slot>
    </footer>
  </section>
</template>

<style scoped>
.app-panel {
  width: 100%;
}

.app-panel-content {
  min-width: 0;
}

.app-panel-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
