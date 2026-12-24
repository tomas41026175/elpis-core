<template>
  <el-config-provider :locale="zhTW">
    <HeaderView :projName="projName">

    </HeaderView>
  </el-config-provider>
</template>

<script setup>
import zhTW from 'element-plus/es/locale/lang/zh-tw'
import HeaderView from './complex-view/header-view/header-view.vue'
import $curl from '$common/curl.js'
import { onMounted, ref } from 'vue'

import { useMenuStore } from '$store/menu.js'
import { useProjectStore } from '$store/project.js'

const menuStore = useMenuStore()
const projectStore = useProjectStore()

// current project, from /view/dashboard?proj_key=<key>
const projKey = new URLSearchParams(window.location.search).get('proj_key')

onMounted(() => {
  getProjectList();
  getProjectConfig();
})

const projName = ref('')

// request /api/project/list and store it in the project store
const getProjectList = async () => {
  const res = await $curl({
    method: 'get',
    url: '/api/project/list',
    query: {
      proj_key: projKey,
    }
  })

  if (!res || !res.success || !res.data) return;

  projectStore.setProjectList(res.data)
}

// request /api/project and store its menu in the menu store
const getProjectConfig = async () => {
  const res = await $curl({
    method: 'get',
    url: '/api/project',
    query: {
      proj_key: projKey,
    }
  })

  if (!res || !res.success || !res.data) return;

  const { name, menu } = res.data

  projName.value = name
  menuStore.setMenuList(menu)
}

</script>

<style scoped lang="less">
</style>
