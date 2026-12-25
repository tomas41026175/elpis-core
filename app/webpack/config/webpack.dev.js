const path = require("path");
const merge = require("webpack-merge");
const webpack = require("webpack");

const baseConfig = require("./webpack.base.js");

// also used by app/webpack/dev.js to start the server
const DEV_SERVER_CONFIG = {
  HOST: "127.0.0.1",
  PORT: 9002,
  HMR_PATH: "__webpack_hmr", // default path of webpack-hot-middleware
  TIMEOUT: 20000, // ms before the hmr client reconnects
};
const { HOST, TIMEOUT, PORT, HMR_PATH } = DEV_SERVER_CONFIG;
const DEV_SERVER_URL = `http://${HOST}:${PORT}`;

// hmr client: connects to the dev server's hmr endpoint
// reload=true: full reload when a module can't be hot updated (e.g. entry files)
const HMR_CLIENT = `webpack-hot-middleware/client?path=${DEV_SERVER_URL}/${HMR_PATH}&timeout=${TIMEOUT}&reload=true`;

// add the hmr client to every page entry; build a new object so baseConfig (shared with prod) stays untouched
const entry = Object.fromEntries(
  Object.entries(baseConfig.entry).map(([name, file]) => [
    name,
    [file, HMR_CLIENT],
  ]),
);

/** @type {import('webpack').Configuration} Base config + HMR, bundles served from memory */
const webpackConfig = merge.smart(
  { ...baseConfig, entry },
  {
    mode: "development",
    // map errors and console logs back to the original source lines
    devtool: "eval-cheap-module-source-map",

    output: {
      // no hash in dev: bundles live in memory and every rebuild is fetched fresh anyway
      filename: "js/[name].bundle.js",
      path: path.resolve(process.cwd(), "./app/public/dist/dev"), // use the dev dir for now
      publicPath: `${DEV_SERVER_URL}/public/dist/dev/`, // absolute url: pages are served by koa on another port
    },
    plugins: [
      // swap changed modules in the browser without a full reload
      new webpack.HotModuleReplacementPlugin({
        multiStep: false,
      }),
    ],
  },
);

module.exports = {
  webpackConfig,
  DEV_SERVER_CONFIG,
};
