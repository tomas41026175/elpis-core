<template>
  <el-config-provider :locale="zhTW">
    <header-view :proj-name="projName" @menu-select="onMenuSelect">
      <template #main-content>
        <router-view> </router-view>
      </template>
    </header-view>
  </el-config-provider>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import zhTW from "element-plus/es/locale/lang/zh-tw";
import HeaderView from "./complex-view/header-view/header-view.vue";
import $curl from "$common/curl.js";

import { useMenuStore } from "$store/menu.js";
import { useProjectStore } from "$store/project.js";

const router = useRouter();
const route = useRoute();
const menuStore = useMenuStore();
const projectStore = useProjectStore();

// current project, from the URL: /view/dashboard/todo?proj_key=<key>&key=<menu key>
const projKey = route.query.proj_key;

onMounted(() => {
  getProjectList();
  getProjectConfig();
});

const projName = ref("");

/**
 * Load the projects of the current model into the project store (GET /api/project/list).
 * On failure the store stays as it is.
 *
 * @returns {Promise<void>}
 */
const getProjectList = async () => {
  const res = await $curl({
    method: "get",
    url: "/api/project/list",
    query: {
      proj_key: projKey,
    },
  });

  if (!res || !res.success || !res.data) return;

  projectStore.setProjectList(res.data);
};

/**
 * Load the current project (GET /api/project): its name goes to `projName`,
 * its menu to the menu store. On failure both stay as they are.
 *
 * @returns {Promise<void>}
 */
const getProjectConfig = async () => {
  const res = await $curl({
    method: "get",
    url: "/api/project",
    query: {
      proj_key: projKey,
    },
  });

  if (!res || !res.success || !res.data) return;

  const { name, menu } = res.data;

  projName.value = name;
  menuStore.setMenuList(menu);
};

/**
 * Header menu click handler: open the route of the clicked item's moduleType.
 * Does nothing when the item is already the current page.
 *
 * @param {import("$store/menu.js").MenuItem} menuItem - The clicked menu item
 * @returns {void}
 */
const onMenuSelect = (menuItem) => {
  const { moduleType, key, customConfig } = menuItem;

  // current page pass
  if (key === route.query.key) return;

  const pathMap = {
    sider: "/sider",
    iframe: "/iframe",
    schema: "/schema",
    custom: customConfig?.path,
  };

  router.push({
    path: `/view/dashboard${pathMap[moduleType]}`,
    query: {
      proj_key: route.query.proj_key,
      key,
    },
  });
};
</script>

<style scoped lang="less"></style>
