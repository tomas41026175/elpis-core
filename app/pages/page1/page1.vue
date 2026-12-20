<template>
  <h1>Page 1</h1>
  <el-input v-model="content" style="width: 300px"></el-input>
  <div>{{content}}</div>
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
