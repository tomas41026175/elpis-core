<template>
  <h1>Page 1</h1>
  <input v-model="content" />
</template>

<script setup>
import { ref } from "vue";
import utils from "$commons/utils";
const content = ref("");
console.log("page1 init");
console.log(utils());
</script>

<style scoped lang="less">
h1 {
  color: blue;
}
</style>
