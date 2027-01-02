<template>
  <h1>Page 1</h1>
  <el-input v-model="content" style="width: 300px"></el-input>
  <el-table :data="tableData" style="width: 100%">
    <el-table-column prop="name" label="name" width="180"></el-table-column>
    <el-table-column prop="description" label="description" width="180"></el-table-column>
  </el-table>
  <div>{{ content }}</div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import $curl from "$common/curl";

const content = ref("");

const tableData = ref([]);

onMounted(async () => {
  const res = await $curl({
    url: "/api/project/list",
    method: "get",
    query: {
      project_key: "1",
    },
  });
  
  tableData.value = res.data;
});

// $curl({
//   url,
//   method = "post",
//   headers = {},
//   query = {},
//   data = {},
//   responseType = "json",
//   timeout = 60000,
//   errorMessage = "Network Error",
// })
</script>

<style scoped lang="less">
h1 {
  color: blue;
}
</style>
