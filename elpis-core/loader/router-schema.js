const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * Router Schema Loader
 * 
 * Loads JSON schema definitions from the app/router-schema directory
 * for API parameter validation. Works in conjunction with api-params-verify middleware.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 * 
 * @example
 * // Schema file structure:
 * // app/router-schema/
 * //   ├── project.js
 * //   └── user.js
 * // 
 * // Each schema file should export:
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
    `.${sep}router-schema`
  );
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: routerSchemaPath, absolute: true });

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
      console.error(`-- [exception] failed to load router schema: ${file} --`, error.message);
    }
  });

  // Step 3: Attach schema to app instance
  app.routerSchema = routerSchema;
  console.log(`-- [start] available schemas: ${Object.keys(routerSchema).join(", ")} --`);
};
