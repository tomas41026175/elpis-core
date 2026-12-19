const glob = require("fast-glob");
const path = require("path");

/**
 * @param {import('koa').Application} app
 *
 * load all extend, can be used in `app.${file}`
 * example:
 * app/extend
 *    |-- custom-extend.js
 *
 *  => app.customExtend
 */
module.exports = (app) => {
  // load top-level files only: app/extend/*.js (a nested path cannot be one app key)
  const extendPath = path.resolve(app.businessPath, "extend");
  const fileList = glob.sync("*.js", { cwd: extendPath, absolute: true });

  fileList.forEach((file) => {
    // app/extend/custom-extend.js => customExtend
    const name = path
      .basename(file, ".js")
      .replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // filter duplicate names; `in` also sees Koa prototype methods (listen, use...) that for...in misses
    if (name in app) {
      console.log(`[extended load error] name: ${name} already in app`);
      return;
    }
    // register extend for app
    app[name] = require(path.resolve(file))(app);
  });
};
