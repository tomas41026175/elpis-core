const Koa = require("koa");
const fs = require("fs");
const path = require("path");
const env = require("./env");

const middlewareLoader = require("./loader/middleware");
const routerSchemaLoader = require("./loader/router-schema");
const routerLoader = require("./loader/router");
const controllerLoader = require("./loader/controller");
const serviceLoader = require("./loader/service");
const extendLoader = require("./loader/extend");
const configLoader = require("./loader/config");

/**
 * Elpis Core Framework
 *
 * Main application framework that initializes and configures a Koa-based
 * web application with modular architecture.
 *
 * @module elpis-core
 */
module.exports = {
  /**
   * Start Elpis Application
   *
   * Initializes the Koa application and loads all necessary modules
   * in the correct order.
   *
   * @param {Object} [options={}] - Application configuration options, mounted as `app.options`
   * @param {string} [options.name] - Application name, passed to page templates (default: "Elpis")
   * @param {string} [options.homePage] - Redirect target for unmatched routes and missing templates; without it they answer 404
   * @param {number} [options.port] - Server port (fallback: `process.env.PORT`, then 8080)
   * @param {string} [options.host] - Server host (fallback: `process.env.IP`, then "0.0.0.0")
   * @returns {import('koa')} The Koa app, e.g. for supertest
   *
   * @example
   * const elpis = require('./elpis-core');
   * elpis.start({ port: 3000, homePage: '/dashboard' });
   */
  start: (options = {}) => {
    // Step 1: Create Koa application instance
    const app = new Koa();
    app.options = options;

    // Step 2: Set up application paths
    app.baseDir = process.cwd();
    app.businessPath = path.resolve(app.baseDir, `app`);

    // Step 3: Initialize environment configuration
    app.$env = env();
    console.log(`-- [start] env: ${app.$env.get()} --`);

    // Step 4: Define module loading order
    // Note: Order is important for proper initialization
    const loaders = [
      // config first: controller / service / middleware read app.config when they are created
      { loader: configLoader, name: "config" },
      { loader: middlewareLoader, name: "middleware" },
      { loader: routerSchemaLoader, name: "router schema" },
      { loader: controllerLoader, name: "controller" },
      { loader: serviceLoader, name: "service" },
      { loader: extendLoader, name: "extend" },
    ];

    // Step 5: Load all modules in sequence
    loaders.forEach(({ loader, name }) => {
      loader(app);
      console.log(`-- [start] ${name} loaded --`);
    });

    // Step 6: Global middleware, after all modules are ready and before router
    const globalMiddlewarePath = path.resolve(
      app.businessPath,
      "middleware.js",
    );
    if (fs.existsSync(globalMiddlewarePath)) {
      // no try/catch: a bug in the file must surface, not look like a missing file
      require(globalMiddlewarePath)(app);
      console.log("-- [start] global middleware loaded --");
    } else {
      console.log("-- [exception] there is no global middleware file --");
    }

    // Step 7: Router must be loaded last to ensure all dependencies are ready
    routerLoader(app);
    console.log("-- [start] router loaded --");

    // Step 8: Start HTTP server
    try {
      const port = options.port || process.env.PORT || 8080;
      const host = options.host || process.env.IP || "0.0.0.0";
      app.listen(port, host);
      console.log(`-- [start] server is running on ${port} --`);
    } catch (error) {
      console.error("-- [exception] server failed to start --", error);
    }

    return app;
  },
};
