const path = require("path");

/**
 * Global Middleware Configuration
 *
 * Configures and registers all global middleware for the application.
 * Middleware order is important - they execute from first to last.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 */
module.exports = (app) => {
  // Step 1: Static file serving
  // Serves static files from app/public; templates live in app/view so they are never served as files
  const koaStatic = require("koa-static");
  app.use(koaStatic(path.join(process.cwd(), "app/public")));

  // Step 2: Template engine configuration
  // Configures Nunjucks template engine for rendering .tpl files
  const koaNumjucks = require("koa-nunjucks-2");
  app.use(
    koaNumjucks({
      ext: "tpl",
      path: path.join(process.cwd(), "app/view"),
      nunjucksConfig: {
        noCache: true,
        trimBlocks: true,
      },
    }),
  );

  // Step 3: Request body parsing
  // Fills ctx.request.body - must run before parameter validation, which reads it
  const bodyParser = require("koa-bodyparser");
  app.use(
    bodyParser({
      formLimit: "1000mb",
      enableTypes: ["json", "form", "text"],
    }),
  );

  // Step 4: Error handling middleware
  // Only catches errors thrown by what is registered after it, so keep it above the API checks and the router
  app.use(app.middlewares.errorHandler);

  // Step 5: API signature verification
  // Validates API request signatures for security
  app.use(app.middlewares.apiSignVerify);

  // Step 6: API parameter validation
  // Validates request parameters against the JSON schemas in app/router-schema
  app.use(app.middlewares.apiParamsVerify);

  // Step 7: Project key
  // Puts the proj_key header of /api/proj/ requests on ctx.projKey
  app.use(app.middlewares.projectHandler);
};
