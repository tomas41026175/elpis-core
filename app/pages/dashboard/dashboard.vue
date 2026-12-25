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

// current project, from the hash route: /view/dashboard#/todo?proj_key=<key>&key=<menu key>
const projKey = route.query.proj_key;

onMounted(() => {
  getProjectList();
  getProjectConfig();
});

const projName = ref("");

// request /api/project/list and store it in the project store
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

// request /api/project and store its menu in the menu store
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

// handle menu on click vallback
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
    path: pathMap[moduleType],
    query: {
      proj_key: route.query.proj_key,
      key,
    },
  });
};
</script>

<style scoped lang="less"></style>
