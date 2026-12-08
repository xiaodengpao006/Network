<script setup lang="ts">
import { computed } from 'vue';
import katex from 'katex';

const props = withDefaults(
  defineProps<{
    formula: string;
    displayMode?: boolean;
  }>(),
  {
    displayMode: false,
  }
);

const renderedHtml = computed(() => {
  if (!props.formula) return '';
  try {
    return katex.renderToString(props.formula.trim(), {
      displayMode: props.displayMode,
      throwOnError: false,
    });
  } catch {
    return props.formula;
  }
});
</script>

<template>
  <component
    :is="displayMode ? 'div' : 'span'"
    class="rk-math-text"
    :class="displayMode ? 'my-2 overflow-x-auto' : 'inline-block align-middle'"
    v-html="renderedHtml"
  />
</template>
