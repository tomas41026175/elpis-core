/**
 * Project Router
 * 
 * Defines API routes for project-related endpoints.
 * Maps HTTP requests to appropriate controller methods.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @param {import('koa-router')} router - Koa router instance
 * @returns {void}
 */
module.exports = (app, router) => {
  // Get project controller from app controllers
  const { project: projectController } = app.controller;

  /**
   * GET /api/project/list
   * 
   * Retrieves a list of projects.
   * 
   * @route GET /api/project/list
   * @param {object} query - Query parameters
   * @param {string} query.project_key - Project key identifier
   * @returns {object} Project list response
   */
  router.get(
    "/api/project/list",
    projectController.getList.bind(projectController)
  );
};
