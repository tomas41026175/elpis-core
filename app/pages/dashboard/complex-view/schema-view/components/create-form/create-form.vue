<template>
  <el-drawer
    v-model="isShow"
    direction="rtl"
    :destroy-on-close="true"
    :size="550"
  ></el-drawer>
</template>

<script setup>
import { ref } from "vue";

// schema-view finds the component to show by this name
const name = ref("createForm");

const isShow = ref(false);
const show = () => {
  isShow.value = true;
};

defineExpose({ name, show });
</script>

<style lang="less" scoped></style>
