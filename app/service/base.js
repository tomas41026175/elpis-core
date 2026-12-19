const superagent = require("superagent");

/**
 * Base Service
 *
 * Provides common functionality for all services including HTTP client
 * and application configuration access.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {typeof BaseService} BaseService class, extended by other services
 */
module.exports = (app) => {
  /**
   * Parent class of every service; not mounted on its own.
   *
   * @class
   */
  class BaseService {
    /**
     * Initialize base service with app instance and HTTP client
     */
    constructor() {
      /** @type {import('koa').Application} */
      this.app = app;
      /** @type {object} Merged config, see config loader */
      this.config = app.config;
      /** @type {import('superagent')} HTTP client for external API calls */
      this.curl = superagent;
    }
  }

  return BaseService;
};
