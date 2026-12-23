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
  router.get('/api/project', projectController.get.bind(projectController))
  router.get('/api/project/list', projectController.getList.bind(projectController))
  router.get('/api/project/model_list', projectController.getModelList.bind(projectController))
};
