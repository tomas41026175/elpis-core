/**
 * Base Controller
 *
 * Provides common functionality for all controllers including standardized
 * response methods for success and error cases.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns BaseController class, extended by other controllers
 */
module.exports = (app) => {
  /**
   * Parent class of every controller; not mounted on its own route.
   */
  class BaseController {
    /**
     * Initialize base controller with app instance and configuration
     */
    constructor() {
      /** @type {import('koa')} */
      this.app = app;
      /** @type {object} Merged config, see config loader */
      this.config = app.config;
    }

    /**
     * Send Success Response
     *
     * Standardizes success response format across all API endpoints.
     *
     * @param {import('koa').Context} ctx - Koa context object
     * @param {*} data - Core response data (object, array, ...)
     * @param {object} [metaData={}] - Additional metadata, e.g. pagination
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
     * The HTTP status is left as is; the error is carried by `code`.
     *
     * @param {import('koa').Context} ctx - Koa context object
     * @param {string} message - Error message
     * @param {number} code - Business error code, e.g. 50000 (400, 445 and 446 are used by the validation, signature and project middleware)
     * @returns {void}
     *
     * @example
     * this.fail(ctx, "get project failed", 50000);
     * // Returns: { success: false, message: "get project failed", code: 50000 }
     */
    fail(ctx, message, code) {
      ctx.body = {
        success: false,
        message,
        code,
      };
    }
  }

  return BaseController;
};
