const glob = require("fast-glob");
const path = require("path");
const { sep } = path;
const KoaRouter = require("koa-router");

/**
 * Router Loader
 * 
 * Dynamically loads all router files from the app/router directory
 * and registers them with the Koa application.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 * 
 * @example
 * // Router file structure:
 * // app/router/
 * //   ├── project.js
 * //   └── view.js
 * // 
 * // Each router file should export:
 * // module.exports = (app, router) => {
 * //   router.get('/api/endpoint', controller.method);
 * // };
 */
module.exports = (app) => {
  // Step 1: Define router directory path
  const routerPath = path.resolve(app.businessPath, `.${sep}router`);

  // Step 2: Create router instance
  const router = new KoaRouter();

  // Step 3: Load and register all router files
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: routerPath, absolute: true });
  fileList.forEach((file) => {
    try {
      // Each router file should export a function that receives (app, router)
      require(path.resolve(file))(app, router);
    } catch (error) {
      console.log(`Failed to load router: ${file}`, error.message);
    }
  });

  // Step 4: Add catch-all route for unmatched requests
  router.get("*", (ctx, next) => {
    ctx.status = 302;
    ctx.redirect(`${app?.options?.homePage ?? "/"}`);
    next();
  });

  // Step 5: Register router with Koa application
  app.use(router.routes());
  app.use(router.allowedMethods());
};
