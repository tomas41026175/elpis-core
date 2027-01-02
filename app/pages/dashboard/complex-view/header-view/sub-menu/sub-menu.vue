<template>
  <el-sub-menu :index="menuItem.key">
    <template #title>{{ menuItem.name }}</template>
    <!-- recursive, so sub menus can nest to any depth -->
    <div :key="item.key" v-for="item in menuItem.subMenu">
      <sub-menu
        v-if="item.subMenu && item.subMenu.length > 0"
        :menu-item="item"
      ></sub-menu>
      <el-menu-item v-else :index="item.key">{{ item.name }}</el-menu-item>
    </div>
  </el-sub-menu>
</template>

<script setup>
const { menuItem } = defineProps({
  /** Group item whose subMenu is rendered; nested groups render this component again */
  menuItem: {
    type: /** @type {import("vue").PropType<import("$store/menu.js").MenuItem>} */ (
      Object
    ),
    required: true,
  },
});
</script>

<style lang="less" scoped></style>
