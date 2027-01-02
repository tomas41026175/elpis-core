<template>
  <el-form
    v-if="schema?.properties"
    inline
    class="schema-search-bar"
    @submit.prevent="search"
  >
    <!-- dynamic components -->
    <el-form-item
      v-for="(schemaItem, key) in schema.properties"
      :key="key"
      :label="schemaItem.label"
    >
      <!-- show child component -->
      <component
        ref="searchComList"
        :is="schemaItemConfig[schemaItem.option?.comType]?.component"
        :schema-key="key"
        :schema="schemaItem"
        @loaded="handleChildLoaded"
      >
      </component>
    </el-form-item>
    <!-- control areas -->
    <el-form-item>
      <el-button type="primary" plain class="search-btn" @click="search"
        >search</el-button
      >
      <el-button type="primary" plain class="reset-btn" @click="reset"
        >reset</el-button
      >
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, toRefs } from "vue";
import schemaItemConfig from "./schema-item-config";

/**
 * schema Config
 * {
 *  ...schema,
    type: "", // data type, e.g. string
    label: "", // display name
    // string config in table
    tableOption: {
      ...elTableColumnConfig, // suitable el-table-column config
      toFixed: 0, // round numbers to this many decimals
      visible: true, // default => true ( none or false no display)
    },
    searchOption: {
      ...elementComponentConfig,
      comType: "", // component type  input/ select ....
      default: "", // default value
    },
 * }
 */
const props = defineProps({
  schema: Object,
});

const { schema } = toRefs(props);

const emit = defineEmits(["load", "search", "reset"]);

// auto add component in list
const searchComList = ref([]);

const getValue = () => {
  let dtoObj = {};
  searchComList.value.forEach((component) => {
    dtoObj = {
      ...dtoObj,
      ...component?.getValue(),
    };
  });
  return dtoObj;
};

let childComLoadedCount = 0;
const handleChildLoaded = () => {
  childComLoadedCount++;
  if (childComLoadedCount >= Object.keys(schema?.value?.properties).length) {
    emit("load", getValue());
  }
};

const search = () => {
  emit("search", getValue());
};
const reset = () => {
  searchComList.value.forEach((component) => component?.reset());
  emit("reset", getValue());
};

defineExpose({ reset, getValue });
</script>

<style lang="less">
.schema-search-bar {
  min-width: 500px;

  .search-btn {
    width: 100px;
  }

  .input {
    width: 180px;
  }

  .select {
    width: 180px;
  }

  .dynamicSelect {
    width: 180px;
  }

  .reset-btn {
    width: 100px;
  }
}
</style>
