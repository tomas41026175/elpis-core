const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * Middleware Loader
 * 
 * Dynamically loads all middleware files from the app/middlewares directory
 * and organizes them into a hierarchical structure accessible via app.middlewares.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 * 
 * @example
 * // File structure:
 * // app/middlewares/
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
  const middlewaresPath = path.resolve(app.businessPath, `.${sep}middlewares`);
  const fileList = glob.sync(
    path.resolve(middlewaresPath, `.${sep}**${sep}**.js`)
  );

  // Step 2: Initialize middleware container
  const middlewares = {};
  
  // Step 3: Process each middleware file
  fileList.forEach((file) => {
    try {
      // Extract relative file path
      let name = path.resolve(file);

      // Convert file path to module name
      // app/middlewares/custom-module/custom-middleware.js => custom-module/custom-middleware
      name = name.substring(
        name.lastIndexOf(`middlewares${sep}`) + `middlewares${sep}`.length,
        name.lastIndexOf(`.js`)
      );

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
      console.log(`Failed to load middleware: ${file}`, error.message);
    }
  });

  // Step 5: Attach middlewares to app instance
  app.middlewares = middlewares;
};
