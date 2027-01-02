/**
 * Business Router Schema
 *
 * JSON Schema definitions for the business API endpoints.
 * Used by api-params-verify middleware for request validation.
 *
 * Each key must equal the route path as registered in app/router/business.js,
 * otherwise the request is not validated. Query values are always strings.
 *
 * @module business-schema
 */
module.exports = {
  "/api/proj/product/list": {
    get: {
      query: {
        type: "object",
        properties: {
          product_name: { type: "string" },
          page: { type: "string", pattern: "^[1-9]\\d*$" },
          size: { type: "string", pattern: "^[1-9]\\d*$" },
        },
      },
    },
  },
  "/api/proj/product": {
    delete: {
      body: {
        type: "object",
        properties: {
          product_id: { type: "string", minLength: 1 },
        },
        required: ["product_id"],
      },
    },
  },
};
