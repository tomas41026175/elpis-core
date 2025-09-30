const Ajv = require("ajv");
const ajv = new Ajv();

/**
 * API Parameters Validation Middleware
 * 
 * This middleware validates HTTP request parameters (body, query, headers, params) 
 * against predefined JSON schemas for API routes. It ensures data integrity and 
 * prevents invalid requests from reaching the business logic layer.
 * 
 * @param {import('koa').Application} app - Koa application instance containing router schemas
 * @returns {Function} Koa middleware function
 * 
 * @example
 * // Usage in app/middleware.js
 * app.use(app.middlewares.apiParamsVerify);
 * 
 * @example
 * // Schema configuration in app/router-schema/project.js
 * module.exports = {
 *   'api/project/list': {
 *     get: {
 *       query: {
 *         type: 'object',
 *         properties: { project_key: { type: 'string' } },
 *         required: ['project_key']
 *       }
 *     }
 *   }
 * };
 */
module.exports = (app) => {
  return async (ctx, next) => {
    // Step 1: Route filtering - only validate API requests
    if (ctx.path.indexOf("/api/") < 0) {
      return await next();
    }

    // Step 2: Extract request parameters for validation
    const { query, body, headers } = ctx.request;
    const { path, method, params } = ctx;

    // Step 3: Log request parameters for debugging purposes
    app.logger.info(`[${method} ${path}] body: ${JSON.stringify(body)}`);
    app.logger.info(`[${method} ${path}] query: ${JSON.stringify(query)}`);
    app.logger.info(`[${method} ${path}] params: ${JSON.stringify(params)}`);
    app.logger.info(`[${method} ${path}] headers: ${JSON.stringify(headers)}`);

    // Step 4: Get validation schema for current route and HTTP method
    // Convert path from "/api/project/list" to "api/project/list" to match schema keys
    const schemaKey = path.startsWith("/") ? path.substring(1) : path;
    const schema = app.routerSchema[schemaKey]?.[method.toLowerCase()];

    // Step 5: Skip validation if no schema is defined for this route
    if (!schema) {
      return await next();
    }

    // Step 6: Initialize validation state
    let valid = true;
    let validate;

    // Step 7: Define validation pairs for all parameter types
    const validationPairs = [
      { data: headers, schema: schema.headers, name: "headers" },
      { data: query, schema: schema.query, name: "query" },
      { data: params, schema: schema.params, name: "params" },
      { data: body, schema: schema.body, name: "body" },
    ];
    
    // Log validation pairs for debugging
    app.logger.info(
      `[${method} ${schemaKey}] validationPairs: ${JSON.stringify(
        validationPairs
      )}`
    );

    // Step 8: Validate each parameter type against its schema
    for (const { data, schema: paramSchema, name } of validationPairs) {
      if (valid && data && paramSchema) {
        // Compile JSON schema and validate data
        validate = ajv.compile(paramSchema);
        valid = validate(data);

        // Step 9: Handle validation failure
        if (!valid) {
          const errors = validate.errors || [];
          ctx.status = 200;
          ctx.body = {
            success: false,
            message: `request validate failed: ${ajv.errorsText(errors)}`,
            code: 400,
            errors: errors,
          };
          return;
        }
      }
    }

    // Step 10: Continue to next middleware if all validations pass
    await next();
  };
};
