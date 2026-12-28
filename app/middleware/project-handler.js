/**
 * Project Handler Middleware
 *
 * Reads the `proj_key` request header and puts it on `ctx.projKey` for the
 * controllers. Only paths containing `/api/proj/` are handled; `/api/project`
 * is not, those APIs take `proj_key` from the query.
 *
 * Without the header responds HTTP 200 with
 * `{ success: false, message: "proj_key not found", code: 446 }`.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {import('koa').Middleware} Koa middleware function
 */
module.exports = (app) => {
  return async (ctx, next) => {
    // the trailing slash keeps /api/project out
    if (ctx.path.indexOf("/api/proj/") < 0) {
      return await next();
    }
    const { proj_key: projKey } = ctx.request.headers;

    if (!projKey) {
      ctx.status = 200;
      ctx.body = { success: false, message: "proj_key not found", code: 446 };
      return;
    }
    ctx.projKey = projKey;
    await next();
  };
};
