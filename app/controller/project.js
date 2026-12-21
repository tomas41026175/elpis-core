/**
 * Project Controller
 * 
 * Handles project-related API requests and business logic.
 * Inherits from BaseController for common functionality.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {typeof ProjectController} ProjectController class (instantiated by the controller loader)
 */
module.exports = (app) => {
  const BaseController = require("./base.js")(app);

  /**
   * Controller for `/api/project/*` routes.
   * Mounted as `app.controller.project`.
   *
   * @class
   * @extends BaseController
   */
  return class ProjectController extends BaseController {
    /** 
     *  get all model & project schema data
    */
    async getModelList(ctx) {
      const { project: projectService } = app.service
      const modelList = await projectService.getModelList();
      /** 
       * return result only keyData
      */
      const dtoModelList = modelList.reduce((preList, item) => {
        const { model, project } = item

        //construct model key data
        const { key, name, desc } = model
        const dtoModel = { key, name, desc }


        //construct porject key data
        const dtoProject = Object.keys(project).reduce((preObj, projKey) => {
          const { key, name, desc, homePage } = project[projKey]
          preObj[projKey] = { key, name, desc, homePage }
          return preObj
        }, {})

        preList.push({
          model: dtoModel,
          project: dtoProject
        })

        return preList
      }, [])

      this.success(ctx, dtoModelList)
    }
  }
};
