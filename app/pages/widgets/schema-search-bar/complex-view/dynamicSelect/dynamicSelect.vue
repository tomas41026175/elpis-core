<template>
  <!-- clearable: clearing means "no filter", so no "all" option is needed -->
  <el-select
    v-model="dtoValue"
    v-bind="schema.option"
    clearable
    class="dynamicSelect"
  >
    <el-option
      v-for="item in enumList"
      :key="item.key"
      :value="item.value"
      :label="item.label"
    />
  </el-select>
</template>
<script setup>
import { ref, onMounted } from "vue";
import $curl from "$common/curl.js";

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
  dtoValue.value = schema.option?.default ?? undefined;
};

const enumList = ref([]);
const fetchEnumList = async () => {
  const res = await $curl({
    method: "get",
    url: schema.option.url,
    data: {}, // request params
  });

  if (res.data?.length > 0) {
    enumList.value.push(...res?.data);
  }

  return enumList.value;
};

onMounted(() => {
  fetchEnumList();
  reset();
  emit("loaded");
});

defineExpose({
  getValue,
  reset,
});
</script>
