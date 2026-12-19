const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * Service Loader
 *
 * Loads every file under app/service, instantiates it, and mounts the
 * instance on `app.service` by its path (kebab-case => camelCase).
 *
 * Each service file must export `(app) => class`; the loader calls it
 * with `app` and does `new` on the returned class.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {void}
 *
 * @example
 * // File structure:
 * // app/service/
 * //   ├── custom-module/
 * //   │   └── custom-service.js
 * //   └── project.js
 * //
 * // Results in:
 * // app.service.customModule.customService
 * // app.service.project
 *
 * @example
 * // app/service/project.js
 * module.exports = (app) => class ProjectService {
 *   async getList() {}
 * };
 */
module.exports = (app) => {
  // load all files in service
  // app/service/**/**.js
  const servicePath = path.resolve(app.businessPath, `.${sep}service`);
  // fast-glob treats "\\" as escape: absolute Windows patterns match nothing, so glob relative to cwd
  const fileList = glob.sync("**/*.js", { cwd: servicePath, absolute: true });

  const service = {};

  // load all fileDir in service
  fileList.forEach((file) => {
    // get file name
    let name = path.resolve(file);

    // cut file dir name
    // app/service/custom-module/custom-service.js => `custom-module${sep}custom-service`
    name = name.substring(
      name.lastIndexOf(`service${sep}`) + `service${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" to "camel case"
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // load service
    let tempService = service;
    const names = name.split(sep); // [customModule, customService]

    for (let i = 0; i < names.length; i++) {
      if (i === names.length - 1) {
        // file
        const ServiceClass = require(path.resolve(file))(app);
        // instance ServiceClass
        tempService[names[i]] = new ServiceClass();
      } else {
        if (!tempService[names[i]]) {
          tempService[names[i]] = {};
        }
        tempService = tempService[names[i]];
      }
    }
  });

  app.service = service;
};
