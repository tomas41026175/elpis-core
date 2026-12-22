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
 * //   const { project } = app.controller;
 * //   // bind: the handler is called without its instance, so `this` would be lost
 * //   router.get('/api/endpoint', project.getList.bind(project));
 * // };
 * //
 * // Unmatched GET requests are redirected (302) to `app.options.homePage`;
 * // if homePage itself is unmatched, it answers 404 instead of looping.
 */
module.exports = (app) => {
  // Step 1: Define router directory path
  const routerPath = path.resolve(app.businessPath, `.${sep}router`);

  // Step 2: Create router instance
  // sensitive: otherwise /API/xxx reaches the handler but skips middleware that checks for "/api/"
  const router = new KoaRouter({ sensitive: true });
  app.router = router;

  // Step 3: Load and register all router files
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: routerPath, absolute: true });
  fileList.forEach((file) => {
    try {
      // Each router file should export a function that receives (app, router)
      require(path.resolve(file))(app, router);
    } catch (error) {
      console.error(`-- [exception] failed to load router: ${file} --`, error.message);
    }
  });

  // Step 4: Add catch-all route for unmatched requests
  router.get("*", (ctx, next) => {
    const homePage = app?.options?.homePage ?? "/";
    // homePage itself unmatched: redirecting again would loop forever
    if (ctx.path === homePage.split("?")[0]) {
      ctx.status = 404;
      return;
    }
    ctx.status = 302;
    ctx.redirect(homePage);
    next();
  });

  // Step 5: Register router with Koa application
  app.use(router.routes());
  app.use(router.allowedMethods());
};
