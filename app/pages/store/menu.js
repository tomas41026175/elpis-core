import { defineStore } from "pinia";
import { ref } from "vue";

export const useMenuStore = defineStore("menu", () => {
  // menu list
  const menuList = ref([]);

  const setMenuList = (list) => {
    menuList.value = list;
  };

  /**
   * find menu index - by DFS (Depth First Search)
   * @param key search key
   * @param value search value
   * @param mList searchList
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

  return {
    menuList,
    setMenuList,
    findMenuItem,
  };
});
