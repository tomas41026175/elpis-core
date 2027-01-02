/**
 * View Controller
 *
 * Handles page rendering and view-related requests.
 * Inherits from BaseController for common functionality.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns ViewController class (instantiated by the controller loader)
 */
module.exports = (app) => {
  const BaseController = require("./base")(app);

  /**
   * Controller for page routes. Mounted as `app.controller.view`.
   */
  class ViewController extends BaseController {
    /**
     * Render Page
     *
     * Renders `app/view/output/entry.<page>.tpl` with the data below.
     * An unknown page throws "template not found", which error-handler
     * turns into a 302 redirect to `app.options.homePage`, or a 404 when it is not set.
     *
     * Template data:
     * - `projKey`: `proj_key` from the query string, empty when the URL has none
     * - `name`: `app.options.name` (default "Elpis")
     * - `env`: current env, `app.$env.get()`
     * - `options`: `app.options` as a JSON string
     *
     * @route GET /view/:page
     * @route GET /view/:page/* - same page; the rest of the path belongs to the page's vue-router
     * @param {import('koa').Context} ctx - Koa context object; `ctx.params.page` is the page name, e.g. "project-list"
     * @returns {Promise<void>} Writes the rendered HTML to `ctx.body`
     *
     * @example
     * // GET /view/project-list
     * // Renders: app/view/output/entry.project-list.tpl
     */
    async renderPage(ctx) {
      await ctx.render(`output/entry.${ctx.params.page}`, {
        projKey: ctx.query.proj_key,
        name: app.options?.name || "Elpis",
        env: app.$env.get(),
        options: JSON.stringify(app.options || {}),
      });
    }
  }

  return ViewController;
};
