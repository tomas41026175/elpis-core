/**
 * Project Service
 * 
 * Handles project-related business logic and data operations.
 * Inherits from BaseService for common functionality.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {typeof ProjectService} ProjectService class (instantiated by the service loader)
 */
module.exports = (app) => {
  const BaseService = require("./base")(app);
  const modelList = require('../../model/index.js')(app)

  /**
   * Project data access. Mounted as `app.service.project`.
   *
   * @class
   * @extends BaseService
   */
  return class ProjectService extends BaseService {
    /**
     * get all projects of that owns projKey,
     */
    async get({ projKey }) {
      return modelList.find(({ project }) => project[projKey])?.project[projKey]
    }

    /**
     * get all projects of the model that owns projKey,
     * or every project when projKey is not given
     */
    async getList({ projKey }) {
      return modelList.reduce((preList, modelItem) => {
        const { project } = modelItem

        if (projKey && !project[projKey]) return preList

        for (const pKey in project) {
          preList.push(project[pKey])
        }
        return preList
      }, [])
    }

    /**
     *  get all model & project schema data
     */
    async getModelList() {
      return modelList
    }
  }


};
