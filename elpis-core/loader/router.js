const glob = require("fast-glob");
const path = require("path");
const { sep } = path;
const KoaRouter = require("koa-router");

/**
 * router loader
 * @param {import('koa').Application} app
 *
 * load all router that in app/router, register to app.router
 */

module.exports = (app) => {
  // find router file path
  const routerPath = path.resolve(app.businessPath, `${sep}router`);

  // instantiate router
  const router = new KoaRouter();

  // register all router
  const fileList = glob.sync("**/*.js", { cwd: routerPath, absolute: true });
  fileList.forEach((file) => {
    // module.exports = (app, router) => {
    //  router.get(xxxx/x/x/x/xx)
    //  ...
    // }
    require(path.resolve(file))(app, router);
  });

  // common router
  router.get("*", (ctx, next) => {
    ctx.status = 302;
    ctx.redirect(`${app?.options?.homePage ?? "/"}`);
    next();
  });

  // register all router to app
  app.use(router.routes());
  app.use(router.allowedMethods());
};
