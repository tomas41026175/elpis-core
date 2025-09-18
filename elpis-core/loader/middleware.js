const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * @param {import('koa').Application} app
 *
 * load all middleware, can be used in `app.middleware.${dir}.${file}`
 * example:
 * app/middlewares
 *   |-- custom-module
 *      |-- custom-middleware.js
 *
 *  => app.middlewares.custom-module.customMiddleware
 */
module.exports = (app) => {
  // load all files in middlewares
  const middlewaresPath = path.resolve(app.businessPath, `${sep}middlewares`);
  const filter = glob.sync("**/*.js", { cwd: middlewaresPath, absolute: true });

  const middlewares = {};

  // load all fileDir in middlewares
  filter.forEach((file) => {
    // get file name
    let name = path.resolve(file);

    // cut file dir name
    // app/middlewares/custom-module/custom-middleware.js => custom-module/custom-middleware.js
    name = name.substring(
      name.lastIndexOf(`middlewares${sep}`) + `middlewares${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" for camel case
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // load middleware
    const middleware = require(file);
    middlewares[name] = middleware;
    console.log(`-- [start] middleware ${name} loaded --`);
  });

  app.middlewares = middlewares;
};
