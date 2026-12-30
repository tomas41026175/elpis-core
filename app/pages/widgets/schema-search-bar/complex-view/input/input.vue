<template>
  <el-input v-model="dtoValue" v-bind="schema.option" class="input"></el-input>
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
  return dtoValue.value ? { [schemaKey]: dtoValue.value } : {};
};

const reset = () => {
  dtoValue.value = schema?.option?.default;
};

defineExpose({
  getValue,
  reset,
});

onMounted(() => {
  reset();
  emit("loaded");
});
</script>
