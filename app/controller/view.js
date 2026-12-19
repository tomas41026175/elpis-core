/**
 * View Controller
 *
 * Handles page rendering and view-related requests.
 * Inherits from BaseController for common functionality.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {typeof ViewController} ViewController class (instantiated by the controller loader)
 */
module.exports = (app) => {
  const BaseController = require("./base")(app);

  /**
   * Controller for page routes. Mounted as `app.controller.view`.
   *
   * @class
   * @extends BaseController
   */
  class ViewController extends BaseController {
    /**
     * Render Page
     *
     * Renders `app/public/output/entry.<page>.tpl` with the data below.
     * An unknown page throws "template not found", which error-handler
     * turns into a 302 redirect to `app.options.homePage`.
     *
     * Template data:
     * - `name`: `app.options.name` (default "Elpis")
     * - `env`: current env, `app.$env.get()`
     * - `options`: `app.options` as a JSON string
     *
     * @route GET /view/:page
     * @param {import('koa').Context} ctx - Koa context object
     * @param {object} ctx.params - Route parameters
     * @param {string} ctx.params.page - Page name, e.g. "page1"
     * @returns {Promise<void>} Writes the rendered HTML to `ctx.body`
     *
     * @example
     * // GET /view/page1
     * // Renders: app/public/output/entry.page1.tpl
     */
    async renderPage(ctx) {
      // Render template with dynamic data
      await ctx.render(`output/entry.${ctx.params.page}`, {
        name: app.options?.name || "Elpis",
        env: app.$env.get(),
        options: JSON.stringify(app.options || {}),
      });
    }
  }

  return ViewController;
};
