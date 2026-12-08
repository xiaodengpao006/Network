<script setup lang="ts">
import { computed } from 'vue';
import { renderMarkdown } from '@/utils/markdown';

const props = withDefaults(
  defineProps<{
    content: string;
    breaks?: boolean;
  }>(),
  {
    breaks: true,
  }
);

const html = computed(() => renderMarkdown(props.content, { breaks: props.breaks }));
</script>

<template>
  <div class="rk-prose text-sm leading-relaxed" v-html="html" />
</template>
