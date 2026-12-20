const log4js = require("log4js");
/**
 * Logger Extend
 *
 * Used the same way in every env: `app.logger.info` / `app.logger.error`.
 * - local: `console`
 * - beta / production: log4js, prints to console and ./logs/application.log (rolled daily)
 *
 * Mounted twice: this file sets `app.logger`, and the extend loader also
 * mounts the return value as `app.log` (from the file name).
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {Console | import('log4js').Logger} The logger, also assigned to `app.logger`
 *
 * @example
 * app.logger.info(`[${ctx.method} ${ctx.path}] query: ${JSON.stringify(ctx.query)}`);
 */
module.exports = (app) => {
  let logger;

  if (app.$env.isLocal()) {
    // print log to console
    logger = console;
  } else {
    // print log to file
    log4js.configure({
      appenders: {
        console: { type: "console" },
        // log file slice by date
        dateFile: {
          type: "dateFile",
          filename: "./logs/application.log",
          pattern: ".yyyy-MM-dd",
        },
      },
      categories: {
        default: {
          appenders: ["console", "dateFile"],
          level: "trace"
        },
      },
    });
    logger = log4js.getLogger();
  }

  app.logger = logger;
  return logger;
};
