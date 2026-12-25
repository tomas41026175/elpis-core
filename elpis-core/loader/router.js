const glob = require("fast-glob");
const path = require("path");
const { sep } = path;
const KoaRouter = require("koa-router");

/**
 * Router Loader
 *
 * Loads every file under app/router, registers its routes and mounts the router
 * on `app.router`. Paths are case sensitive.
 *
 * A file that throws while loading is logged and skipped, so its routes do not exist.
 *
 * Unmatched GET requests are redirected (302) to `app.options.homePage`.
 * Without homePage, or if homePage itself is unmatched, they answer 404.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // Router file structure:
 * // app/router/
 * //   ├── project.js
 * //   └── view.js
 * //
 * // Each router file must export:
 * // module.exports = (app, router) => {
 * //   const { project } = app.controller;
 * //   // bind: the handler is called without its instance, so `this` would be lost
 * //   router.get('/api/endpoint', project.getList.bind(project));
 * // };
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
      require(path.resolve(file))(app, router);
    } catch (error) {
      console.error(
        `-- [exception] failed to load router: ${file} --`,
        error.message,
      );
    }
  });

  // Step 4: Add catch-all route for unmatched requests
  router.get("*", (ctx, next) => {
    const homePage = app.options?.homePage;
    // homePage itself unmatched: redirecting again would loop forever
    if (!homePage || ctx.path === homePage.split("?")[0]) {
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
