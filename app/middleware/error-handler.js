/**
 * Error Handler Middleware
 * 
 * Catches and logs every error thrown by the middleware and routes after it.
 *
 * - Message contains "template not found": 302 redirect to `app.options.homePage`, or 404 when it is not set
 * - Anything else: HTTP 200 with `{ success: false, message, code: 50000 }`
 * 
 * @param {import('koa')} app - Koa application instance
 * @returns {import('koa').Middleware} Koa middleware function
 */
module.exports = (app) => {
  return async (ctx, next) => {
    try {
      await next();
    } catch (error) {
      const { status, message, detail } = error;

      app.logger.info(`[-- exception --]`, error.message || error);
      app.logger.error(`[-- exception --]`, error.message || error);
      app.logger.error(`[-- exception --]`, status, message, detail);

      // Unknown page: the template file does not exist
      if (message && message.indexOf("template not found") > -1) {
        const homePage = app.options?.homePage;
        if (!homePage) {
          ctx.status = 404;
          return;
        }
        ctx.status = 302;
        ctx.redirect(homePage);
        return;
      }

      // Same shape as BaseController.fail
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
