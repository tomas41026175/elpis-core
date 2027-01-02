<template>
  <el-row class="schema-view">
    <search-panel></search-panel>
    <table-panel></table-panel>
  </el-row>
</template>

<script setup>
import { provide } from "vue";
import SearchPanel from "./complex-view/search-panel/search-panel.vue";
import TablePanel from "./complex-view/table-panel/table-panel.vue";
import { useSchema } from "./hooks/schema.js";

const { api, tableSchema, tableConfig, searchSchema, searchConfig } =
  useSchema();

provide("schemaViewData", {
  api,
  tableSchema,
  tableConfig,
  searchSchema,
  searchConfig,
});
</script>

<style lang="less" scoped>
.schema-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}
</style>
