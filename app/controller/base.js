/**
 * Base Controller
 * 
 * Provides common functionality for all controllers including standardized
 * response methods for success and error cases.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {class} BaseController class
 */
module.exports = (app) => {
  return class BaseController {
    /**
     * Initialize base controller with app instance and configuration
     */
    constructor() {
      this.app = app;
      this.config = app.config;
    }

    /**
     * Send Success Response
     * 
     * Standardizes success response format across all API endpoints.
     * 
     * @param {import('koa').Context} ctx - Koa context object
     * @param {object} data - Core response data
     * @param {object} metaData - Additional metadata (optional)
     * @returns {void}
     * 
     * @example
     * this.success(ctx, { users: [...] }, { total: 100 });
     * // Returns: { success: true, data: {...}, metaData: {...} }
     */
    success(ctx, data, metaData = {}) {
      ctx.status = 200;
      ctx.body = {
        success: true,
        data,
        metaData,
      };
    }

    /**
     * Send Error Response
     * 
     * Standardizes error response format across all API endpoints.
     * 
     * @param {import('koa').Context} ctx - Koa context object
     * @param {string} message - Error message
     * @param {number} code - Error code
     * @returns {void}
     * 
     * @example
     * this.fail(ctx, "User not found", 404);
     * // Returns: { success: false, message: "...", code: 404 }
     */
    fail(ctx, message, code) {
      ctx.body = {
        success: false,
        message,
        code,
      };
    }
  };
};
