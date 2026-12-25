/**
 * Project Service
 *
 * Reads projects from the model files (see model/index.js), loaded once at startup.
 * Inherits from BaseService for common functionality.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns ProjectService class (instantiated by the service loader)
 */
module.exports = (app) => {
  const BaseService = require("./base")(app);
  const modelList = require("../../model/index.js")(app);

  /**
   * Project data access. Mounted as `app.service.project`.
   */
  return class ProjectService extends BaseService {
    /**
     * Get one project, already merged with its model.
     *
     * @param {object} params
     * @param {string} params.projKey - Project key, e.g. "pdd"
     * @returns {Promise<object | undefined>} Project config, undefined when no project has this key
     */
    async get({ projKey }) {
      return modelList.find(({ project }) => project[projKey])?.project[
        projKey
      ];
    }

    /**
     * Get the projects of the model that owns projKey,
     * or every project when projKey is not given.
     *
     * @param {object} params
     * @param {string} [params.projKey] - Key of any project in the model, e.g. "pdd"
     * @returns {Promise<object[]>} Project configs, empty when no project has this key
     */
    async getList({ projKey }) {
      return modelList.reduce((preList, modelItem) => {
        const { project } = modelItem;

        if (projKey && !project[projKey]) return preList;

        for (const pKey in project) {
          preList.push(project[pKey]);
        }
        return preList;
      }, []);
    }

    /**
     * Get every model together with its projects.
     *
     * @returns {Promise<Array<{ model: object, project: Record<string, object> }>>} Projects are keyed by project key
     */
    async getModelList() {
      return modelList;
    }
  };
};
