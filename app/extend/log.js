const log4js = require("log4js");
/**
 * log tool
 * local: print log to console
 * app.logger.info , app.logger.error
 */
module.exports = (app) => {
  let logger;

  if (app.env.isLocal()) {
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
        default: { appenders: ["console", "dateFile"], level: "trace" },
      },
    });
    logger = log4js.getLogger();
  }

  app.logger = logger;
  return logger;
};
