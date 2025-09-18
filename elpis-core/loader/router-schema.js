const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * @param {import('koa').Application} app
 * base on json-schema & ajv, to validate the router schema, use with api-params-verify
 * load all router schema, can be used in `app.routerSchema.${dir}.${file}`
 * example:
 * app/router-schema
 *   |-- custom-module
 *      |-- custom-router-schema.js
 *  => app.routerSchema.custom-module.customRouterSchema
 * app/router-schema/**.js
 *
 * output:
 * app.routerSchemaRouter = {
 *   `${api1}`: ${jsonSchema},
 *   `${api2}`: ${jsonSchema},
 *   ...
 * }
 */

module.exports = (app) => {
  // load all files in app/router-schema/**/**.js
  const routerSchemaPath = path.resolve(
    app.businessPath,
    `${sep}router-schema`
  );
  const filter = glob.sync("**/*.js", {
    cwd: routerSchemaPath,
    absolute: true,
  });

  const routerSchema = {};

  // register all router-schema to app.routerSchema
  filter.forEach((file) => {
    routerSchema = {
      ...routerSchema,
      ...require(path.resolve(file)),
    };
  });

  app.routerSchema = routerSchema;
};
