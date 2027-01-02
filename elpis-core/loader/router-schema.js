const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * Router Schema Loader
 *
 * Loads every file under app/router-schema and merges them into `app.routerSchema`,
 * which the api-params-verify middleware uses to validate requests.
 * Each key must equal the route path as registered, otherwise it is never used.
 *
 * A file that throws while loading is logged and skipped, so its routes are not validated.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // Schema file structure:
 * // app/router-schema/
 * //   ├── project.js
 * //   └── user.js
 * //
 * // Each schema file must export:
 * // module.exports = {
 * //   '/api/project/list': {
 * //     get: {
 * //       query: { type: 'object', properties: {...}, required: [...] }
 * //     }
 * //   }
 * // };
 */
module.exports = (app) => {
  // Step 1: Define router schema directory path
  const routerSchemaPath = path.resolve(
    app.businessPath,
    `.${sep}router-schema`,
  );
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", {
    cwd: routerSchemaPath,
    absolute: true,
  });

  // Step 2: Load and merge all schema definitions
  let routerSchema = {};
  fileList.forEach((file) => {
    try {
      const schemaModule = require(path.resolve(file));
      routerSchema = {
        ...routerSchema,
        ...schemaModule,
      };
      console.log(`-- [start] router schema loaded: ${file} --`);
    } catch (error) {
      console.error(
        `-- [exception] failed to load router schema: ${file} --`,
        error.message,
      );
    }
  });

  // Step 3: Attach schema to app instance
  app.routerSchema = routerSchema;
  console.log(
    `-- [start] available schemas: ${Object.keys(routerSchema).join(", ")} --`,
  );
};
