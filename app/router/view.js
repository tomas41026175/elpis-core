/** @typedef {InstanceType<ReturnType<typeof import('../controller/view.js')>>} ViewController */

/**
 * View Router
 *
 * Defines routes for page rendering and view-related endpoints.
 * Maps HTTP requests to appropriate controller methods.
 *
 * @param {import('koa')} app - Koa application instance
 * @param {import('koa-router')} router - Koa router instance
 * @returns {void}
 */
module.exports = (app, router) => {
  // handlers need bind: the router calls them without the controller, so `this` would be lost
  /** @type {{ view: ViewController }} */
  const { view: viewController } = app.controller;

  // renders app/view/output/entry.<page>.tpl
  router.get("/view/:page", viewController.renderPage.bind(viewController));
  router.get("/view/:page/*", viewController.renderPage.bind(viewController));
};
