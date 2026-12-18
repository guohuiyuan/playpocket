<script setup lang="ts">
defineProps<{ id: string }>();
</script>
<template>
  <img
    class="art"
    :src="'./covers/' + id + '.webp'"
    alt=""
    draggable="false"
    decoding="async"
  />
</template>
