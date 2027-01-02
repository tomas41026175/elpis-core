/** @typedef {InstanceType<ReturnType<typeof import('../controller/business.js')>>} BusinessController */

/**
 * Business Router
 *
 * Defines the product API routes used by the schema pages.
 * Maps HTTP requests to appropriate controller methods.
 *
 * @param {import('koa')} app - Koa application instance
 * @param {import('koa-router')} router - Koa router instance
 * @returns {void}
 */
module.exports = (app, router) => {
  // handlers need bind: the router calls them without the controller, so `this` would be lost
  /** @type {{ business: BusinessController }} */
  const { business: businessController } = app.controller;

  // schema-table requests `${schemaConfig.api}/list`
  router.get(
    "/api/proj/product/list",
    businessController.getList.bind(businessController),
  );

  router.delete(
    "/api/proj/product",
    businessController.remove.bind(businessController),
  );

  router.get(
    "/api/proj/product_enum/list",
    businessController.getProductEnumList.bind(businessController),
  );
};
