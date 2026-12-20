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
  const BaseController = require("./base")(app);

  /**
   * Controller for `/api/project/*` routes.
   * Mounted as `app.controller.project`.
   *
   * @class
   * @extends BaseController
   */
  class ProjectController extends BaseController {
    /**
     * Get Project List
     *
     * Retrieves a list of projects from the project service.
     * Before this runs, the global middleware has already:
     * - verified the request signature (`s_sign` / `s_t` headers, api-sign-verify)
     * - validated the query against `app/router-schema/project.js` (api-params-verify)
     *
     * @route GET /api/project/list
     * @param {import('koa').Context} ctx - Koa context object
     * @param {object} ctx.query - Query parameters
     * @param {string} ctx.query.project_key - Project key (required by router schema)
     * @returns {Promise<void>} Writes the response to `ctx.body` via `this.success`
     *
     * @todo Pass `ctx.query` instead of `ctx.request.body` (a GET request has no body)
     *       once `projectService.getList` accepts filter params.
     *
     * @example
     * // GET /api/project/list?project_key=123
     * // Returns: { success: true, data: [{ id, name, description, createdAt, updatedAt }, ...], metaData: {} }
     */
    async getList(ctx) {
      // Extract project service from app services
      const { project: projectService } = app.service;

      // Get project list from service layer
      const projectList = await projectService.getList(ctx.request.body);

      // Return success response with project data
      this.success(ctx, projectList);
    }
  }

  return ProjectController;
};
