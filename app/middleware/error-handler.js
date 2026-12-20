/**
 * Error Handler Middleware
 * 
 * Global error handling middleware that catches and processes all unhandled
 * errors in the application. Provides standardized error responses and logging.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {Function} Koa middleware function
 */
module.exports = (app) => {
  return async (ctx, next) => {
    try {
      // Execute next middleware in the chain
      await next();
    } catch (error) {
      // Extract error details
      const { status, message, detail } = error;

      // Log error information for debugging
      app.logger.info(`[-- exception --]`, error.message || error);
      app.logger.error(`[-- exception --]`, error.message || error);
      app.logger.error(`[-- exception --]`, status, message, detail);

      // Handle specific error types
      if (message && message.indexOf("template not found") > -1) {
        // Redirect to home page for template not found errors
        ctx.status = 302;
        ctx.redirect(`${app?.options?.homePage ?? "/"}`);
        return;
      }

      // Return standardized error response
      const resBody = {
        success: false,
        message: message || "net exception, please try again later",
        code: 50000,
      };

      ctx.status = 200;
      ctx.body = resBody;
    }
  };
};
