const loadModules = require("./base");
/**
 * Controller Loader
 *
 * Loads every file under app/controller, instantiates it, and mounts the
 * instance on `app.controller` by its path (kebab-case => camelCase).
 *
 * Each controller file must export `(app) => class`; the loader calls it
 * with `app` and does `new` on the returned class.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // File structure:
 * // app/controller/
 * //   ├── custom-module/
 * //   │   └── custom-controller.js
 * //   └── project.js
 * //
 * // Results in:
 * // app.controller.customModule.customController
 * // app.controller.project
 *
 * @example
 * // app/controller/project.js
 * module.exports = (app) => class ProjectController {
 *   async getList(ctx) {}
 * };
 */
module.exports = (app) => {
  app.controller = loadModules(app, "controller", (Cls) => new Cls());
};
