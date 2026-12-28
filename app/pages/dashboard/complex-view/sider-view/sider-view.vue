<template>
  <sider-container>
    <template #menu-content>
      <el-menu :default-active="activeKey" @select="onMenuSelect">
        <template v-for="item in menuList">
          <!-- group -->
          <sub-menu
            v-if="item.subMenu && item.subMenu.length > 0"
            :menu-item="item"
          ></sub-menu>
          <!-- module -->
          <el-menu-item v-else :index="item.key">
            {{ item.name }}
          </el-menu-item>
        </template>
      </el-menu>
    </template>
    <template #main-content>
      <router-view />
    </template>
  </sider-container>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMenuStore } from "$store/menu.js";
import SiderContainer from "$widgets/sider-container/sider-container.vue";
import SubMenu from "./complex-view/sub-menu/sub-menu.vue";

const route = useRoute();
const router = useRouter();
const menuStore = useMenuStore();

/**
 * Open the route of a side menu item, keeping the header `key` and `proj_key` in the URL.
 * Does nothing when the item is already the current page.
 *
 * @param {string} menuKey - Key of the side menu item
 * @returns {void}
 */
const handleMenuSelect = (menuKey) => {
  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: menuKey,
  });

  const { moduleType, key, customConfig } = menuItem;

  if (key === route.query.sider_key) return;

  const pathMap = {
    iframe: "/iframe",
    schema: "/schema",
    custom: customConfig?.path,
  };

  router.push({
    path: `/view/dashboard/sider${pathMap[moduleType]}`,
    query: {
      key: route.query.key,
      sider_key: menuKey,
      proj_key: route.query.proj_key,
    },
  });
};

/** Key of the highlighted side menu item */
const activeKey = ref("");

/**
 * Highlight the item of `sider_key`. Without one, open the first item of the side menu.
 *
 * @returns {void}
 */
const setActiveKey = () => {
  let siderMenuItem = menuStore.findMenuItem({
    key: "key",
    value: route.query.sider_key,
  });

  if (!siderMenuItem) {
    const hMenuItem = menuStore.findMenuItem({
      key: "key",
      value: route.query.key,
    });
    if (hMenuItem && hMenuItem.siderConfig && hMenuItem.siderConfig.menu) {
      const siderMenuList = hMenuItem.siderConfig.menu;
      siderMenuItem = menuStore.findFirstMenuItem(siderMenuList);

      if (siderMenuItem) {
        handleMenuSelect(siderMenuItem.key);
      }
    }
  }
  activeKey.value = siderMenuItem?.key;
};

/** @type {import("vue").Ref<import("$store/menu.js").MenuItem[]>} Items of the side menu */
const menuList = ref([]);

/**
 * Take the side menu from the header item of `route.query.key` (its siderConfig.menu).
 *
 * @returns {void}
 */
const setMenuList = () => {
  const menuItem = menuStore.findMenuItem({
    key: "key",
    value: route.query.key,
  });

  if (menuItem && menuItem.siderConfig && menuItem.siderConfig.menu) {
    menuList.value = menuItem.siderConfig.menu;
  }
};

watch(
  [
    () => route.query.key,
    () => route.query.sider_key,
    () => menuStore.menuList,
  ],
  () => {
    setMenuList();
    setActiveKey();
  },
  { immediate: true },
);

/**
 * el-menu select handler.
 *
 * @param {string} menuKey - `index` of the clicked el-menu-item, which is the item's key
 * @returns {void}
 */
const onMenuSelect = (menuKey) => handleMenuSelect(menuKey);
</script>

<style lang="less" scoped></style>
