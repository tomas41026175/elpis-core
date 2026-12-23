const path = require("path");
const { sep } = path;

/**
 * Config Loader
 *
 * Loads `config/config.default.js`, then overrides it with the config file
 * of the current env (`app.$env.get()`), and mounts the result on `app.config`.
 * A file that cannot be loaded falls back to `{}` and logs an exception. The log
 * always says the file is missing, even when the real cause is an error inside it.
 *
 * | _ENV       | env config file           |
 * | ---------- | ------------------------- |
 * | local      | config/config.local.js    |
 * | beta       | config/config.beta.js     |
 * | production | config/config.prod.js     |
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // config/config.default.js => { env: "default", port: 8080 }
 * // config/config.local.js   => { env: "local" }
 * // app.config               => { env: "local", port: 8080 }
 */
module.exports = (app) => {
  // config lives in the project root, not in app/
  const configPath = path.resolve(app.baseDir, `.${sep}config`);

  // shared by every env
  let defaultConfig = {};
  try {
    defaultConfig = require(path.resolve(
      configPath,
      `.${sep}config.default.js`
    ));
  } catch (error) {
    console.error(`-- [exception] there is no default config file --`);
  }

  // current env, overrides the default
  let envConfig = {};
  try {
    if (app.$env.isLocal()) {
      envConfig = require(path.resolve(configPath, `.${sep}config.local.js`));
    } else if (app.$env.isBeta()) {
      envConfig = require(path.resolve(configPath, `.${sep}config.beta.js`));
    } else if (app.$env.isProduction()) {
      envConfig = require(path.resolve(
        configPath,
        `.${sep}config.prod.js`
      ));
    }
  } catch (error) {
    console.error(`-- [exception] there is no env config file --`);
  }

  app.config = Object.assign(defaultConfig, envConfig);
};
