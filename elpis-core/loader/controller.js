const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * Controller Loader
 *
 * Loads every file under app/controller, instantiates it, and mounts the
 * instance on `app.controller` by its path (kebab-case => camelCase).
 *
 * Each controller file must export `(app) => class`; the loader calls it
 * with `app` and does `new` on the returned class.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // File structure:
 * // app/controller/
 * //   ├── custom-module/
 * //   │   └── custom-controller.js
 * //   └── project.js
 * //
 * // Results in:
 * // app.controller.customModule.customController
 * // app.controller.project
 *
 * @example
 * // app/controller/project.js
 * module.exports = (app) => class ProjectController {
 *   async getList(ctx) {}
 * };
 */
module.exports = (app) => {
  // load all files in controller
  // app/controller/**/**.js
  const controllerPath = path.resolve(app.businessPath, `.${sep}controller`);
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: controllerPath, absolute: true });
  const controller = {};

  // load all fileDir in controller
  fileList.forEach((file) => {
    // get file name
    let name = path.resolve(file);

    // cut file dir name
    // app/controller/custom-module/custom-controller.js => `custom-module${sep}custom-controller`
    name = name.substring(
      name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" to "camel case"
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // load controller
    let tempController = controller;
    const names = name.split(sep); // [customModule, customController]

    for (let i = 0; i < names.length; i++) {
      if (i === names.length - 1) {
        // load file
        const ControllerClass = require(path.resolve(file))(app);
        // instance ControllerClass
        tempController[names[i]] = new ControllerClass();
      } else {
        if (!tempController[names[i]]) {
          tempController[names[i]] = {};
        }
        tempController = tempController[names[i]];
      }
    }
  });

  app.controller = controller;
};
