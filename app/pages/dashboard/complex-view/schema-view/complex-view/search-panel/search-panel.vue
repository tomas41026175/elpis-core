<template>
  <!-- no searchable field: no card. Also remounts the bar when the page switches schema -->
  <el-card v-if="Object.keys(searchSchema?.properties ?? {}).length > 0">
    <schema-search-bar
      :schema="searchSchema"
      @load="onLoad"
      @search="onSearch"
      @reset="onReset"
    ></schema-search-bar>
  </el-card>
</template>

<script setup>
import { inject } from "vue";
import SchemaSearchBar from "$widgets/schema-search-bar/schema-search-bar.vue";
const { searchSchema } = inject("schemaViewData");

const emit = defineEmits(["search"]);

/** @param {Record<string, any>} params - Search values by field key */
const onSearch = (searchValObj) => emit("search", searchValObj);
const onLoad = (searchValObj) => emit("search", searchValObj);
const onReset = () => emit("search", {});
</script>

<style lang="less" scoped>
.search-panel {
  margin: 10px 10px 0px 10px;

  :deep(.el-card_body) {
    padding-bottom: 2px;
  }
}
</style>
