const superagent = require("superagent");

/**
 * Base Service
 * 
 * Provides common functionality for all services including HTTP client
 * and application configuration access.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {class} BaseService class
 */
module.exports = (app) => {
  return class BaseService {
    /**
     * Initialize base service with app instance and HTTP client
     */
    constructor() {
      this.app = app;
      this.config = app.config;
      this.curl = superagent; // HTTP client for external API calls
    }
  };
};
