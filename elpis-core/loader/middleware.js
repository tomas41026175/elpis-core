const loadModules = require("./base");

/**
 * Middleware Loader
 * 
 * Dynamically loads all middleware files from the app/middleware directory
 * and organizes them into a hierarchical structure accessible via app.middlewares.
 * 
 * @param {import('koa').Application} app - Koa application instance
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
