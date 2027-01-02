import { defineStore } from "pinia";
import { ref } from "vue";

/**
 * One menu entry of a project, as returned by GET /api/project (see docs/dashboard-model.js).
 *
 * @typedef {object} MenuItem
 * @property {string} key - Unique in the project's menu; also the `key` / `sider_key` in the URL
 * @property {string} name - Text shown in the menu
 * @property {"group" | "module"} menuType - group: only holds `subMenu`; module: opens a page
 * @property {MenuItem[]} [subMenu] - Child items, when menuType is "group"
 * @property {"sider" | "iframe" | "schema" | "custom"} [moduleType] - Page type, when menuType is "module"
 * @property {{ menu: MenuItem[] }} [siderConfig] - When moduleType is "sider": items of the side menu
 * @property {{ path: string }} [iframeConfig] - When moduleType is "iframe": page shown in the iframe
 * @property {{ path?: string }} [customConfig] - When moduleType is "custom": route path of the page
 * @property {{ api: string, schema: object, tableConfig?: object, searchConfig?: object, componentConfig?: object }} [schemaConfig] - When moduleType is "schema"
 */

export const useMenuStore = defineStore("menu", () => {
  /** @type {import("vue").Ref<MenuItem[]>} Menu of the current project */
  const menuList = ref([]);

  /**
   * Replace the whole menu, e.g. after GET /api/project.
   *
   * @param {MenuItem[]} list - Menu of the project
   * @returns {void}
   */
  const setMenuList = (list) => {
    menuList.value = list;
  };

  /**
   * Find the first menu item whose `key` field equals `value`, depth first.
   * Searches the `subMenu` of group items and the `siderConfig.menu` of sider items.
   *
   * @param {object} query
   * @param {keyof MenuItem} query.key - Field to compare, usually "key"
   * @param {unknown} query.value - Value to look for, e.g. `route.query.key`
   * @param {MenuItem[]} [mList=menuList.value] - Items to search
   * @returns {MenuItem | undefined} The item found, or undefined
   *
   * @example
   * const item = menuStore.findMenuItem({ key: "key", value: route.query.key });
   */
  const findMenuItem = ({ key, value }, mList = menuList.value) => {
    for (let i = 0; i < mList.length; ++i) {
      const menuItem = mList[i];
      if (!menuItem) continue;

      const { menuType, moduleType } = menuItem;

      if (menuItem[key] === value) return menuItem;
      if (menuType === "group" && menuItem.subMenu) {
        const mItem = findMenuItem({ key, value }, menuItem.subMenu);
        if (mItem) return mItem;
      }

      if (
        moduleType === "sider" &&
        menuItem.siderConfig &&
        menuItem.siderConfig.menu
      ) {
        const mItem = findMenuItem({ key, value }, menuItem.siderConfig.menu);
        if (mItem) return mItem;
      }
    }
  };

  /**
   * Find the first item of a menu, going into `subMenu` while the first item has one.
   *
   * @param {MenuItem[]} [mList=menuList.value] - Items to search
   * @returns {MenuItem | undefined} The first leaf item, or undefined for an empty list
   */
  const findFirstMenuItem = (mList = menuList.value) => {
    if (!mList || !mList[0]) return;
    let firstMenuItem = mList[0];
    if (firstMenuItem.subMenu) {
      firstMenuItem = findFirstMenuItem(firstMenuItem.subMenu);
    }
    return firstMenuItem;
  };

  return {
    menuList,
    setMenuList,
    findMenuItem,
    findFirstMenuItem,
  };
});
