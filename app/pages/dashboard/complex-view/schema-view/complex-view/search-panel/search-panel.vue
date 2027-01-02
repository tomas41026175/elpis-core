<template>
  <!-- no searchable field: no card. Also remounts the bar when the page switches schema -->
  <el-card v-if="Object.keys(searchSchema?.properties ?? {}).length > 0">
    <schema-search-bar
      :schema="searchSchema"
      @load="onSearch"
      @search="onSearch"
      @reset="onSearch"
    ></schema-search-bar>
  </el-card>
</template>

<script setup>
import { inject } from "vue";
import SchemaSearchBar from "$widgets/schema-search-bar/schema-search-bar.vue";

const { searchSchema } = inject("schemaViewData");

const emit = defineEmits(["search"]);

/** @param {Record<string, any>} params - Search values by field key */
const onSearch = (params) => emit("search", params);
</script>
