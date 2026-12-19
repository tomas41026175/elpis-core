<template>
  <h1>Page 2</h1>
  <input v-model="content" />
</template>

<script setup>
import { ref } from "vue";
const content = ref("");
console.log("page2 init");
</script>

<style scoped lang="less">
h1 {
  color: red;
}
</style>
