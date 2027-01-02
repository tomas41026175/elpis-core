<template>
  <el-select v-model="dtoValue" v-bind="schema.option" class="select">
    <el-option
      v-for="item in schema.option?.enumList"
      :key="item.key"
      :value="item.value"
      :label="item.label"
    />
  </el-select>
</template>
<script setup>
import { ref, onMounted } from "vue";

const { schemaKey, schema } = defineProps({
  schemaKey: String,
  schema: Object,
});

const emit = defineEmits(["loaded"]);

const dtoValue = ref();

const getValue = () => {
  // an empty input is not a search condition
  return [undefined, null, ""].includes(dtoValue.value)
    ? {}
    : { [schemaKey]: dtoValue.value };
};

const reset = () => {
  dtoValue.value = schema?.option?.default ?? schema.option?.enumList[0].value;
};

onMounted(() => {
  reset();
  emit("loaded");
});

defineExpose({
  getValue,
  reset,
});
</script>
