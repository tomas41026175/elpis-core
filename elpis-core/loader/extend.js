const glob = require("fast-glob");
const path = require("path");
const { sep } = path;

/**
 * @param {import('koa').Application} app
 *
 * load all extend, can be used in `app.extend.${file}`
 * example:
 * app/extend
 *    |-- custom-extend.js
 *
 *  => app.extend.customExtend
 */
module.exports = (app) => {
  // load all files in controller
  // app/extend/**.js
  const controllerPath = path.resolve(app.businessPath, `.${sep}extend`);
  const fileList = glob.sync(path.resolve(controllerPath, `.${sep}**${sep}**.js`));
  const extend = {};

  // load all fileDir in extend, add to app.extend
  fileList.forEach((file) => {
    // get file name
    let name = path.resolve(file);

    // cut file dir name
    // app/extend/custom-extend.js => custom-extend.js
    name = name.substring(
      name.lastIndexOf(`extend${sep}`) + `extend${sep}`.length,
      name.lastIndexOf(`.js`)
    );

    // replace "-" to "camel case"
    name = name.replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase());

    // filter extended file ( duplicate name )
    for (const key in app) {
      if (key === name) {
        console.log(`[extended load error] name: ${name} already in app`);
        return;
      }
    }
    // register extend for app
    app[name] = require(path.resolve(file))(app);
  });

  app.extend = extend;
};
