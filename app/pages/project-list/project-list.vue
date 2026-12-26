<template>
  <header-container title="project list">
    <template #main-content>
      <div v-loading="loading">
        <div v-for="item in modelList" :key="item.model?.key">
          <!-- model name -->
          <div class="model-panel">
            <el-row type="flex" align="middle">
              <div class="title">{{ item.model?.name }}</div>
            </el-row>
            <div class="divider"></div>
          </div>
          <!-- one card per project of this model -->
          <el-row class="project-list">
            <el-card
              v-for="projItem in item.project"
              :key="projItem.key"
              class="project-card"
            >
              <template #header>
                <div class="title">
                  <span>{{ projItem.name }}</span>
                </div>
              </template>
              <div class="content">
                {{ projItem.desc ?? "--------" }}
              </div>
              <template #footer>
                <el-row justify="end">
                  <el-button link type="primary" @click="onEnter(projItem)"
                    >enter</el-button
                  >
                </el-row>
              </template>
            </el-card>
          </el-row>
        </div>
      </div>
    </template>
  </header-container>
</template>
<script setup>
import { onMounted, ref } from "vue";
import $curl from "$common/curl.js";
import HeaderContainer from "$widgets/header-container/header-container.vue";

const loading = ref(false);

/** @type {import("vue").Ref<{ model: { key: string, name: string, desc: string }, project: Record<string, import("$store/project.js").ProjectItem> }[]>} Models with their projects, from GET /api/project/model_list */
const modelList = ref([]);

/**
 * Load every model with its projects into `modelList`.
 * On failure the list stays as it is. $curl shows a message for API errors, but not
 * for a timeout or a network error.
 *
 * @returns {Promise<void>}
 */
const getModelList = async () => {
  loading.value = true;
  const res = await $curl({
    method: "get",
    url: "/api/project/model_list",
    errorMessage: "get model list fail",
  });
  loading.value = false;

  if (!res || !res.success || !res.data) return;

  modelList.value = res.data;
};

onMounted(() => {
  getModelList();
});

/**
 * Click handler of a project card's enter button.
 * Opens the dashboard of that project in a new tab.
 *
 * @param {import("$store/project.js").ProjectItem} projItem - The clicked project
 */
const onEnter = (projItem) => {
  window.open(`/view/dashboard#${projItem.homePage}`);
};
</script>
<style lang="less" scoped>
.model-panel {
  margin: 20px 50px;
  min-width: 500px;

  .title {
    font-size: 25px;
    font-weight: bold;
    color: #c6c6c6;
  }

  .divider {
    margin-top: 10px;
    border-bottom: 1px dashed #d7d7d7;
    width: 200px;
  }
}

.project-list {
  margin: 0 50px;

  .project-card {
    margin-right: 30px;
    margin-bottom: 20px;
    width: 300px;

    .title {
      font-weight: bold;
      font-size: 17px;
      color: #47a2ff;
    }

    .content {
      height: 70px;
      color: darkgrey;
      font-size: 15px;
    }
  }
}
</style>
