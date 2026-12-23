const loadModules = require("./base");

/**
 * Middleware Loader
 * 
 * Loads every file under app/middleware and mounts what it returns on
 * `app.middlewares` by its path (kebab-case => camelCase).
 *
 * Each middleware file must export `(app) => async (ctx, next) => {}`.
 * Loading does not activate it: register it in app/middleware.js with `app.use`.
 * 
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 * 
 * @example
 * // File structure:
 * // app/middleware/
 * //   ├── custom-module/
 * //   │   └── custom-middleware.js
 * //   └── api-sign-verify.js
 * // 
 * // Results in:
 * // app.middlewares.customModule.customMiddleware
 * // app.middlewares.apiSignVerify
 */
module.exports = (app) => {
  app.middlewares = loadModules(app, "middleware");
};
