const path = require("path");
const { sep } = path;

/**
 * Config Loader
 *
 * Loads `config/config.default.js`, then overrides it with the config file
 * of the current env (`app.$env.get()`), and mounts the result on `app.config`.
 * A missing file only logs an exception and falls back to `{}`.
 *
 * | _ENV       | env config file           |
 * | ---------- | ------------------------- |
 * | local      | config/config.local.js    |
 * | beta       | config/config.beta.js     |
 * | production | config/config.prod.js     |
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // config/config.default.js => { env: "default", port: 8080 }
 * // config/config.local.js   => { env: "local" }
 * // app.config               => { env: "local", port: 8080 }
 */
module.exports = (app) => {
  // find config file
  const configPath = path.resolve(app.baseDir, `.${sep}config`);

  // get default config file
  let defaultConfig = {};
  try {
    defaultConfig = require(path.resolve(
      configPath,
      `.${sep}config.default.js`
    ));
  } catch (error) {
    console.error(`-- [exception] there is no default config file --`);
  }

  // get env.config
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
