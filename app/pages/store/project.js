import { defineStore } from "pinia";
import { ref } from "vue";

/**
 * One project, as returned by GET /api/project/list.
 *
 * @typedef {object} ProjectItem
 * @property {string} key - Project key, the `proj_key` in the URL
 * @property {string} [modelKey] - Key of the model the project extends
 * @property {string} name - Project name
 * @property {string} desc - Project description
 * @property {string} homePage - history route opened by default, e.g. "/todo?proj_key=pdd&key=product"; may be ""
 */

export const useProjectStore = defineStore("project", () => {
  /** @type {import("vue").Ref<ProjectItem[]>} Projects of the current model */
  const projectList = ref([]);

  /**
   * Replace the project list, e.g. after GET /api/project/list.
   *
   * @param {ProjectItem[]} list - Projects to keep
   * @returns {void}
   */
  const setProjectList = (list) => {
    projectList.value = list;
  };

  return {
    projectList,
    setProjectList,
  };
});
