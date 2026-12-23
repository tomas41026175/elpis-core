const Ajv = require("ajv");
const ajv = new Ajv();

/**
 * API Parameters Validation Middleware
 * 
 * Validates the headers, query, path params and body of API requests against the
 * JSON schemas in `app.routerSchema`, looked up by route path and HTTP method.
 * Only paths containing `/api/` are checked; a route without a schema is let through.
 *
 * Stops at the first part that fails and responds HTTP 200 with
 * `{ success: false, message: "request validate failed: ...", code: 400, errors }`.
 * 
 * @param {import('koa')} app - Koa application instance containing router schemas
 * @returns {import('koa').Middleware} Koa middleware function
 * 
 * @example
 * // Usage in app/middleware.js
 * app.use(app.middlewares.apiParamsVerify);
 * 
 * @example
 * // Schema configuration in app/router-schema/project.js
 * module.exports = {
 *   '/api/project/list': {
 *     get: {
 *       query: {
 *         type: 'object',
 *         properties: { proj_key: { type: 'string' } }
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
    const { path, method } = ctx;
    // Ask the router which route will handle this request (first match runs first).
    // ctx.params is not set yet, this middleware runs before the router
    const route = app.router.match(path, method).pathAndMethod.find((layer) => layer.methods.length);
    const params = route?.params(path, route.captures(path));

    // Step 3: Log request parameters for debugging purposes
    app.logger.info(`[${method} ${path}] body: ${JSON.stringify(body)}`);
    app.logger.info(`[${method} ${path}] query: ${JSON.stringify(query)}`);
    app.logger.info(`[${method} ${path}] params: ${JSON.stringify(params)}`);
    app.logger.info(`[${method} ${path}] headers: ${JSON.stringify(headers)}`);

    // Step 4: Get validation schema for current route and HTTP method
    // Schema keys are the route path as registered, e.g. "/api/project/list" or "/api/project/:id"
    const schema = app.routerSchema[route?.path]?.[method.toLowerCase()];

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
      `[${method} ${path}] validationPairs: ${JSON.stringify(
        validationPairs
      )}`
    );

    // Step 8: Validate each parameter type against its schema
    for (const { data, schema: paramSchema } of validationPairs) {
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
