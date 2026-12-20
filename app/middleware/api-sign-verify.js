const md5 = require("md5");

/**
 * API Signature Verification Middleware
 * 
 * Verifies API requests by comparing the `s_sign` header with
 * md5(`${signKey}_${s_t}`) and rejecting timestamps older than 10 minutes.
 * md5 of a shared key is a light anti-tamper check, not strong cryptography.
 * Only paths containing `/api/` are checked.
 *
 * Required request headers:
 * - `s_t`: request timestamp in ms (`Date.now()`)
 * - `s_sign`: md5(`${signKey}_${s_t}`), case-insensitive
 *
 * On failure responds HTTP 200 with
 * `{ success: false, message: "signature not correct!!! or timestamp is expired", code: 445 }`.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @returns {import('koa').Middleware} Koa middleware function
 *
 * @example
 * // client side (see app/public/output/entry.page1.tpl)
 * const st = Date.now();
 * axios.get("/api/project/list", { headers: { s_t: st, s_sign: md5(`${signKey}_${st}`) } });
 */
module.exports = (app) => {
  return async (ctx, next) => {
    // Step 1: Only verify API requests, skip other routes
    if (ctx.path.indexOf("/api/") < 0) {
      return await next();
    }

    // Step 2: Extract request information
    const { path, method } = ctx;
    const { headers } = ctx.request;
    const { s_sign: sSign, s_t: st } = headers;

    // Step 3: Generate expected signature
    // the key is hardcoded and also shipped in the page template; move it to config before real use
    const signKey = "saiudbiqwbiwbdlibdliwq";
    const expectedSignature = md5(`${signKey}_${st}`);
    app.logger.info(`[${method} ${path}] signature: ${expectedSignature}, timestamp: ${st}`);

    // Step 4: Validate signature and timestamp
    if (
      !sSign ||
      !st ||
      expectedSignature !== sSign.toLowerCase() ||
      Date.now() - st > 600 * 1000 // 10 minutes timeout
    ) {
      ctx.status = 200;
      ctx.body = {
        success: false,
        message: "signature not correct!!! or timestamp is expired",
        code: 445,
      };
      return;
    }

    // Step 5: Continue to next middleware if validation passes
    await next();
  };
};
