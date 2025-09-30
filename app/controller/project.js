/**
 * Project Controller
 * 
 * Handles project-related API requests and business logic.
 * Inherits from BaseController for common functionality.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {class} ProjectController class
 */
module.exports = (app) => {
  const BaseController = require("./base")(app);
  return class ProjectController extends BaseController {
    /**
     * Get Project List
     * 
     * Retrieves a list of projects from the project service.
     * 
     * @param {import('koa').Context} ctx - Koa context object
     * @returns {Promise<void>}
     * 
     * @example
     * // GET /api/project/list
     * // Returns: { success: true, data: [...], metaData: {} }
     */
    async getList(ctx) {
      // Extract project service from app services
      const { project: projectService } = app.service;
      
      // Get project list from service layer
      const projectList = await projectService.getList(ctx.request.body);
      
      // Return success response with project data
      this.success(ctx, projectList);
    }
  };
};
