<template>
  <header-container :title="projName">
    <template #menu-content>
      <el-menu
        :default-active="activeKey"
        :ellipsis="false"
        mode="horizontal"
        @select="onMenuSelect"
      >
        <template :key="item.key" v-for="item in menuStore.menuList">
          <sub-menu
            v-if="item.subMenu && item.subMenu.length > 0"
            :menu-item="item"
          ></sub-menu>
          <el-menu-item v-else :index="item.key">{{ item.name }}</el-menu-item>
        </template>
      </el-menu>
    </template>
    <!-- render by menuStore.menuList -->
    <template #setting-content>
      <el-dropdown @command="handleProjectCommand">
        <span class="project-list">
          {{ projName }}
          <el-icon
            v-if="projectStore.projectList.length > 1"
            class="el-icon--right"
          >
            <arrow-down />
          </el-icon>
        </span>
        <template v-if="projectStore.projectList.length > 1" #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="item in projectStore.projectList"
              :key="item.key"
              :command="item.key"
              :disabled="item.name === projName"
            >
              {{ item.name }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
    <!-- render by projectStore.projectList -->
    <template #main-content>
      <slot name="main-content"></slot>
    </template>
  </header-container>
</template>

<script setup>
import { ref, watch } from "vue";
import { ArrowDown } from "@element-plus/icons-vue";
import { useRoute } from "vue-router";

import HeaderContainer from "$widgets/header-container/header-container.vue";
import SubMenu from "./sub-menu/sub-menu.vue";

import { useMenuStore } from "$store/menu.js";
import { useProjectStore } from "$store/project.js";

const route = useRoute();
const menuStore = useMenuStore();
const projectStore = useProjectStore();

defineProps({
  projName: String,
});

const emit = defineEmits(["menu-select"]);

const activeKey = ref("");

const setActiveKey = () => {
  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: route.query.key,
  });
  activeKey.value = menuItem?.key;
};

// the menu arrives after the page starts, so follow both the URL and the menu list
watch([() => route.query.key, () => menuStore.menuList], setActiveKey, {
  immediate: true,
});

const onMenuSelect = (menuKey) => {
  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: menuKey,
  });
  emit("menu-select", menuItem);
};

// full page load: the dashboard reads proj_key once, when it starts
const handleProjectCommand = (event) => {
  const projectItem = projectStore.projectList.find(
    (item) => item.key === event,
  );
  if (!projectItem || !projectItem.homePage) return;
  window.location.replace(
    `${origin}${window.location.pathname}#${projectItem.homePage}`,
  );
  window.location.reload();
};
</script>

<style scoped lang="less">
.project-list {
  margin-right: 5px;
}

:deep(.el-menu--horizontal.el-menu) {
  border-bottom: 0px;
}
</style>
