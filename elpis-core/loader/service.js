const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * @param {import('koa').Application} app
 *
 * load all service, can be used in `app.service.${dir}.${file}`
 * example:
 * app/service
 *   |-- custom-module
 *      |-- custom-service.js
 *
 *  => app.service.custom-module.customService
 */
module.exports = (app) => {
  // load all files in service
  // app/service/**/**.js
  const servicePath = path.resolve(app.businessPath, `${sep}service`);
  const filter = glob.sync("**/*.js", { cwd: servicePath, absolute: true });

  const service = {};

  // load all fileDir in service
  filter.forEach((file) => {
    // get file name
    let name = path.resolve(file);

    // cut file dir name
    // app/service/custom-module/custom-service.js => custom-module/customService.js
    name = name.substring(
      name.lastIndexOf(`service${sep}`) + `service${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" to "camel case"
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // load service
    let tempService = service;
    const names = name.split(sep); // [custom-module, customService]

    for (let i = 0; i < names.length; i++) {
      if (i === names.length - 1) {
        // file
        tempService[names[i]] = require(path.resolve(file))(app);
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
