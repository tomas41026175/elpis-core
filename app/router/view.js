/**
 * View Router
 * 
 * Defines routes for page rendering and view-related endpoints.
 * Maps HTTP requests to appropriate controller methods.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @param {import('koa-router')} router - Koa router instance
 * @returns {void}
 */
module.exports = (app, router) => {
  // Get view controller from app controllers
  const { view: viewController } = app.controller;
 
  /**
   * GET /view/:page
   * 
   * Renders a specific page template based on the page parameter.
   * 
   * @route GET /view/:page
   * @param {string} page - Page identifier (e.g., "page1", "page2")
   * @returns {string} Rendered HTML page
   * 
   * @example
   * // GET /view/page1
   * // Renders: app/public/output/entry.page1.tpl
   */
  router.get("/view/:page", viewController.renderPage.bind(viewController));
};
