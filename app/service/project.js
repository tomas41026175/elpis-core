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
     *  get all model & project schema data
     */
    async getModelList() {
      return modelList
    }
  }


};
