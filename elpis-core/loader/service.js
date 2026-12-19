const loadModules = require("./base");

/**
 * Service Loader
 *
 * Loads every file under app/service, instantiates it, and mounts the
 * instance on `app.service` by its path (kebab-case => camelCase).
 *
 * Each service file must export `(app) => class`; the loader calls it
 * with `app` and does `new` on the returned class.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // File structure:
 * // app/service/
 * //   ├── custom-module/
 * //   │   └── custom-service.js
 * //   └── project.js
 * //
 * // Results in:
 * // app.service.customModule.customService
 * // app.service.project
 *
 * @example
 * // app/service/project.js
 * module.exports = (app) => class ProjectService {
 *   async getList() {}
 * };
 */
module.exports = (app) => {
  app.service = loadModules(app, "service", (Cls) => new Cls());
};
