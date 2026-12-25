const glob = require("fast-glob");
const path = require("path");

/**
 * Extend Loader
 *
 * Loads top-level files in app/extend and mounts each file's return value
 * directly on `app` by its file name (kebab-case => camelCase).
 *
 * Each extend file must export `(app) => any`. A name that already exists on
 * `app` (including Koa's own methods such as `listen` / `use`) is skipped.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // File structure:
 * // app/extend/
 * //   ├── custom-extend.js
 * //   └── log.js
 * //
 * // Results in:
 * // app.customExtend
 * // app.log
 */
module.exports = (app) => {
  // load top-level files only: app/extend/*.js (a nested path cannot be one app key)
  const extendPath = path.resolve(app.businessPath, "extend");
  const fileList = glob.sync("*.js", { cwd: extendPath, absolute: true });

  // mount each extend directly on app (app.<name>), there is no app.extend container
  fileList.forEach((file) => {
    // file name in camelCase: app/extend/custom-extend.js => customExtend
    const name = path
      .basename(file, ".js")
      .replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // filter duplicate names; `in` also sees Koa prototype methods (listen, use...) that for...in misses
    if (name in app) {
      console.error(
        `-- [exception] extend ${name} already exists in app, skipped --`,
      );
      return;
    }
    // register extend for app
    app[name] = require(path.resolve(file))(app);
  });
};
