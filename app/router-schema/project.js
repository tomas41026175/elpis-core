/**
 * Project Router Schema
 * 
 * JSON Schema definitions for project-related API endpoints.
 * Used by api-params-verify middleware for request validation.
 * 
 * @module project-schema
 */
module.exports = {
  /**
   * GET /api/project/list
   * 
   * Schema for retrieving project list endpoint.
   */
  "api/project/list": {
    get: {
      query: {
        type: "object",
        properties: {
          project_key: {
            type: "string",
            description: "Unique identifier for the project"
          },
        },
        required: ["project_key"],
        additionalProperties: false
      },
    },
  },
};
