const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * @param {import('koa').Application} app
 *
 * load all controller, can be used in `app.controller.${dir}.${file}`
 * example:
 * app/controller
 *   |-- custom-module
 *      |-- custom-controller.js
 *
 *  => app.controller.custom-module.customController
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
    // app/controller/custom-module/custom-controller.js => custom-module/customController.js
    name = name.substring(
      name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" to "camel case"
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // load controller
    let tempController = controller;
    const names = name.split(sep); // [custom-module, customController]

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
