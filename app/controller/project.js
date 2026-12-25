/** @typedef {InstanceType<ReturnType<typeof import('../service/project.js')>>} ProjectService */

/**
 * Project Controller
 *
 * Handles `/api/project` requests: reads the query, calls the project service
 * and shapes the response.
 * Inherits from BaseController for common functionality.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns ProjectController class (instantiated by the controller loader)
 */
module.exports = (app) => {
  const BaseController = require("./base.js")(app);

  /**
   * Controller for `/api/project` and `/api/project/*` routes.
   * Mounted as `app.controller.project`.
   */
  return class ProjectController extends BaseController {
    /**
     * Get the full config of one project, including its menu.
     * Responds with code 50000 when no project has this key.
     *
     * @route GET /api/project?proj_key=<key>
     * @param {import('koa').Context} ctx - Koa context object; `proj_key` is required (checked by router-schema)
     * @returns {Promise<void>} Writes the project config to `ctx.body.data`
     */
    async get(ctx) {
      const { proj_key: projKey } = ctx.request.query;

      /** @type {{ project: ProjectService }} */
      const { project: projectService } = app.service;
      const projectConfig = await projectService.get({ projKey });

      if (!projectConfig) {
        this.fail(ctx, "get project failed", 50000);
        return;
      }

      this.success(ctx, projectConfig);
    }

    /**
     * List the projects of the model that owns `proj_key`,
     * or every project when `proj_key` is not given.
     *
     * @route GET /api/project/list?proj_key=<key>
     * @param {import('koa').Context} ctx - Koa context object; `proj_key` is optional
     * @returns {Promise<void>} Writes `[{ modelKey, key, name, desc, homePage }]` to `ctx.body.data`
     */
    async getList(ctx) {
      const { proj_key: projKey } = ctx.request.query;

      /** @type {{ project: ProjectService }} */
      const { project: projectService } = app.service;
      const projectList = await projectService.getList({ projKey });

      // keep only the fields a list needs, the menu is left out
      const dtoProjectList = projectList.map((item) => {
        const { modelKey, key, name, desc, homePage } = item;
        return { modelKey, key, name, desc, homePage };
      });

      this.success(ctx, dtoProjectList);
    }

    /**
     * List every model together with its projects.
     *
     * @route GET /api/project/model_list
     * @param {import('koa').Context} ctx - Koa context object
     * @returns {Promise<void>} Writes `[{ model, project: { <projectKey>: {...} } }]` to `ctx.body.data`
     */
    async getModelList(ctx) {
      /** @type {{ project: ProjectService }} */
      const { project: projectService } = app.service;
      const modelList = await projectService.getModelList();
      // keep only the fields a list needs, the menu is left out
      const dtoModelList = modelList.reduce((preList, item) => {
        const { model, project } = item;

        const { key, name, desc } = model;
        const dtoModel = { key, name, desc };

        // same keys as the model's projects, with fewer fields each
        const dtoProject = Object.keys(project).reduce((preObj, projKey) => {
          const { key, name, desc, homePage } = project[projKey];
          preObj[projKey] = { key, name, desc, homePage };
          return preObj;
        }, {});

        preList.push({
          model: dtoModel,
          project: dtoProject,
        });

        return preList;
      }, []);

      this.success(ctx, dtoModelList);
    }
  };
};
