import { defineStore } from "pinia";
import { ref } from "vue";

export const useMenuStore = defineStore('menu', () => {
  // menu list
  const menuList = ref([])

  const setMenuList = (list) => {
    menuList.value = list
  }

  return {
    menuList,
    setMenuList
  }
})