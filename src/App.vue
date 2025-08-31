<script setup>
import { RouterView } from 'vue-router'
import PageSpacing from '@/components/PageSpacing.vue'
</script>

<template>
  <div class="app-container">
    <PageSpacing>
      <RouterView />
    </PageSpacing>
  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
}
</style>
