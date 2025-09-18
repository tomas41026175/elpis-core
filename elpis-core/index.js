const Koa = require("koa");
const path = require("path");
// const { sep } = path; // for other os
const env = require("./env");

const middleWareLoader = require("./loader/middleware");
const routerSchemaLoader = require("./loader/router-schema");
const routerLoader = require("./loader/router");
const controllerLoader = require("./loader/controller");
const serviceLoader = require("./loader/service");
const extendLoader = require("./loader/extend");
const configLoader = require("./loader/config");

module.exports = {
  /**
   * @param {Object} options - The options for the server
   * @param {string} options.homePage - The home page of the server
   */
  start: (options = {}) => {
    // create app
    const app = new Koa();

    app.options = options;

    app.baseDir = process.cwd();

    app.businessPath = path.resolve(app.baseDir, `app`);

    // env
    app.env = env();
    console.log(`-- [start] env: ${app.env.get()} --`);

    // load all modules
    const loaders = [
      { loader: middleWareLoader, name: "middleware" },
      { loader: routerSchemaLoader, name: "router schema" },
      { loader: controllerLoader, name: "controller" },
      { loader: serviceLoader, name: "service" },
      { loader: configLoader, name: "config" },
      { loader: extendLoader, name: "extend" },
      // router must be the last one
      { loader: routerLoader, name: "router" },
    ];

    loaders.forEach(({ loader, name }) => {
      loader(app);

      if (name === "middleware") {
        try {
          require(path.resolve(
            app.businessPath,
            `${sep}middlewares`,
            "index.js"
          ))(app);
          console.log("-- [start] load appMiddleware loaded --");
        } catch (error) {
          console.error(`-- [exception] there is no middleware file --`);
        }
      }

      console.log(`-- [start] ${name} loaded --`);
    });

    // start server
    try {
      const port = options.port || process.env.PORT || 8080;
      const host = options.host || process.env.IP || "0.0.0.0";
      app.listen(port, host);
      console.log(`-- [start] server is running on ${port} --`);
    } catch (error) {
      console.error(error);
    }
  },
};
