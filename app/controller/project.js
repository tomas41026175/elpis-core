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
     * get projects of that owns proj_key,
    */
    async get(ctx) {
      const { proj_key: projKey } = ctx.request.query

      const { project: projectService } = app.service
      const projeConfig = await projectService.get({ projKey })

      if (!projeConfig) {
        this.fail(ctx, 'get project failed', 50000)
        return;
      }

      this.success(ctx, projeConfig)
    }

    /** 
     * get all projects of the model that owns proj_key,
     * or every project when proj_key is not given
    */
    async getList(ctx) {
      const { proj_key: projKey } = ctx.request.query

      const { project: projectService } = app.service
      const projectList = await projectService.getList({ projKey })

      // construct key data list
      const dtoProjectList = projectList.map(item => {
        const { modelKey, key, name, desc, homePage } = item
        return ({ modelKey, key, name, desc, homePage })
      })

      this.success(ctx, dtoProjectList)
    }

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
