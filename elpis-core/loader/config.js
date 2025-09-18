const path = require("path");
const { sep } = path;
// const glob = require("fast-glob");

/**
 * config loader
 * @param {import('koa').Application} app
 *
 * env config
 * local, beta, production
 *
 * base on env, load current config file to renew default config
 * default config file: app/config/config.default.js
 * local config file: app/config/config.local.js
 * beta config file: app/config/config.beta.js
 * production config file: app/config/config.production.js
 */
module.exports = (app) => {
  // find config file
  const configPath = path.resolve(app.baseDir, `${sep}config`);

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
    if (app.env.isLocal()) {
      envConfig = require(path.resolve(configPath, `.${sep}config.local.js`));
    } else if (app.env.isBeta()) {
      envConfig = require(path.resolve(configPath, `.${sep}config.beta.js`));
    } else if (app.env.isProduction()) {
      envConfig = require(path.resolve(
        configPath,
        `.${sep}config.production.js`
      ));
    }
  } catch (error) {
    console.error(`-- [exception] there is no env config file --`);
  }

  app.config = Object.assign(defaultConfig, envConfig);
};
