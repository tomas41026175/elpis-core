<template>
  <iframe :src="path" class="iframe"></iframe>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useMenuStore } from "$store/menu.js";

const route = useRoute();
const menuStore = useMenuStore();

/** URL shown in the iframe */
const path = ref("");

/**
 * Show the iframeConfig.path of the current item: the side menu item (`sider_key`)
 * when there is one, otherwise the header item (`key`).
 *
 * @returns {void}
 */
const setPath = () => {
  const { key, sider_key: siderKey } = route.query;

  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: siderKey ?? key,
  });

  path.value = menuItem?.iframeConfig?.path ?? "";
};

watch(
  [
    () => route.query.key,
    () => route.query.sider_key,
    () => menuStore.menuList,
  ],
  setPath,
  { deep: true, immediate: true },
);
</script>

<style lang="less" scoped>
.iframe {
  border: 0;
  width: 100%;
  height: 100%;
}
</style>
