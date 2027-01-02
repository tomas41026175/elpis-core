<template>
  <el-date-picker
    v-model="dtoValue"
    v-bind="schema.option"
    type="daterange"
    class="date-range"
    range-separator="to"
    :start-placeholder="schema.label + ' (start)'"
    :end-placeholder="schema.label + ' (end)'"
  />
</template>

<script setup>
import { ref, onMounted } from "vue";
import moment from "moment";

const emit = defineEmits(["loaded"]);

const dtoValue = ref(undefined);

const { schemaKey, schema } = defineProps({
  schemaKey: String,
  schema: Object,
});

const getValue = () => {
  return dtoValue.value?.length === 2
    ? {
        [`${schemaKey}_start`]: moment(dtoValue.value[0]).format(
          schema.option.format,
        ),
        [`${schemaKey}_end`]: moment(dtoValue.value[1]).format(
          schema.option.format,
        ),
      }
    : {};
};

const reset = () => {
  dtoValue.value = undefined;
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

<style scoped>
.date-range {
  width: 180px;
}
</style>
