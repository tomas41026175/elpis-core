const path = require("path");

/**
 * Global Middleware Configuration
 * 
 * Configures and registers all global middleware for the application.
 * Middleware order is important - they execute from first to last.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 */
module.exports = (app) => {
  // Step 1: Static file serving
  // Serves static files from app/public directory
  // side effect: this also exposes template sources (GET /output/entry.page1.tpl); serve app/public/static only before templates hold secrets
  const koaStatic = require("koa-static");
  app.use(koaStatic(path.join(process.cwd(), "app/public")));

  // Step 2: Template engine configuration
  // Configures Nunjucks template engine for rendering .tpl files
  const koaNumjucks = require("koa-nunjucks-2");
  app.use(
    koaNumjucks({
      ext: "tpl",
      path: path.join(process.cwd(), "app/public"),
      nunjucksConfig: {
        noCache: true,
        trimBlocks: true,
      },
    })
  );

  // Step 3: Request body parsing
  // Parses POST request bodies - must be early in middleware chain
  const bodyParser = require("koa-bodyparser");
  app.use(
    bodyParser({
      formLimit: "1000mb",
      enableTypes: ["json", "form", "text"],
    })
  );

  // Step 4: Error handling middleware
  // Catches and handles all unhandled errors
  app.use(app.middlewares.errorHandler);

  // Step 5: API signature verification
  // Validates API request signatures for security
  app.use(app.middlewares.apiSignVerify);

  // Step 6: API parameter validation
  // Validates request parameters against JSON schemas
  app.use(app.middlewares.apiParamsVerify);
};
