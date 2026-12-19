/**
 * Environment Helper
 *
 * Reads the runtime environment from `process.env._ENV`.
 * Valid values: "local" | "beta" | "production"; an unset `_ENV` means "local".
 *
 * @returns {{
 *   get: () => string,
 *   isLocal: () => boolean,
 *   isBeta: () => boolean,
 *   isProduction: () => boolean
 * }} Environment helper, mounted as `app.$env` (`app.env` is Koa's own NODE_ENV string)
 *
 * @example
 * const env = require("./env")();
 * env.get();     // "local" when _ENV is unset
 * env.isLocal(); // true
 */
module.exports = () => {
  // unset _ENV means local, so isXxx must go through get()
  const get = () => process.env._ENV ?? "local";
  return {
    isLocal: () => get() === "local",
    isBeta: () => get() === "beta",
    isProduction: () => get() === "production",
    get,
  };
};
