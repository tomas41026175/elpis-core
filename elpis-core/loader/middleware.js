const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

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
  // Step 1: Define middleware directory path
  const middlewaresPath = path.resolve(app.businessPath, `.${sep}middleware`);
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: middlewaresPath, absolute: true });

  // Step 2: Initialize middleware container
  const middlewares = {};
  
  // Step 3: Process each middleware file
  fileList.forEach((file) => {
    try {
      // Convert file path to module name (path.relative uses sep, split below relies on it)
      // app/middleware/custom-module/custom-middleware.js => custom-module/custom-middleware
      let name = path.relative(middlewaresPath, file).replace(/\.js$/, "");

      // Convert kebab-case to camelCase
      name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

      // Step 4: Build hierarchical middleware structure
      let tempMiddleware = middlewares;
      const names = name.split(sep);
      
      for (let i = 0, len = names.length; i < len; ++i) {
        if (i === len - 1) {
          // Load and register the final middleware
          const middleware = require(path.resolve(file))(app);
          tempMiddleware[names[i]] = middleware;
        } else {
          // Create nested object structure
          if (!tempMiddleware[names[i]]) {
            tempMiddleware[names[i]] = {};
          }
          tempMiddleware = tempMiddleware[names[i]];
        }
      }
    } catch (error) {
      console.error(`-- [exception] failed to load middleware: ${file} --`, error.message);
    }
  });

  // Step 5: Attach middlewares to app instance
  app.middlewares = middlewares;
};
