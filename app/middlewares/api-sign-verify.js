const md5 = require("md5");

/**
 * API Signature Verification Middleware
 * 
 * Verifies the authenticity and validity of API requests by checking
 * cryptographic signatures and timestamp validation.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {Function} Koa middleware function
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
