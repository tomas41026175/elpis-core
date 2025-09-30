/**
 * View Controller
 * 
 * Handles page rendering and view-related requests.
 * Inherits from BaseController for common functionality.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {class} ViewController class
 */
module.exports = (app) => {
  const BaseController = require("./base")(app);
  return class ViewController extends BaseController {
    /**
     * Render Page
     * 
     * Renders a specific page template with dynamic data.
     * 
     * @param {import('koa').Context} ctx - Koa context object
     * @returns {Promise<void>}
     * 
     * @example
     * // GET /view/page1
     * // Renders: app/public/output/entry.page1.tpl
     */
    async renderPage(ctx) {
      // Render template with dynamic data
      await ctx.render(`output/entry.${ctx.params.page}`, {
        name: app.options?.name || "Elpis",
        env: app.env.get(),
        options: JSON.stringify(app.options || {}),
      });
    }
  };
};
