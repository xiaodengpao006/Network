<script setup lang="ts">
import { useRoute } from 'vue-router';
import { Construction } from 'lucide-vue-next';

const route = useRoute();
</script>

<template>
  <div class="rounded-2xl p-8 sm:p-10 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 text-center max-w-xl mx-auto mt-8">
    <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center mb-4">
      <Construction class="w-6 h-6" />
    </div>
    <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-3">
      {{ route.meta.phase || '迁移中' }}
    </span>
    <h1 class="text-xl font-bold">{{ route.meta.title }}</h1>
    <p class="text-sm text-slate-500 dark:text-slate-400 mt-2">
      {{ route.meta.desc || '该模块将在后续阶段从旧版平滑迁移至 Vue 3 + TypeScript 单文件组件。' }}
    </p>
  </div>
</template>
