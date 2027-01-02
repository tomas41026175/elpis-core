// Local dev server (pnpm build:dev): builds the pages, rebuilds on change and pushes updates to the browser.
// Pages are still rendered by koa, so run it next to `pnpm dev`.
const express = require("express");
const consoler = require("consoler");
const webpack = require("webpack");
const devMiddleware = require("webpack-dev-middleware");
const hotMiddleware = require("webpack-hot-middleware");

const { webpackConfig, DEV_SERVER_CONFIG } = require("./config/webpack.dev.js");

const app = express();

const compiler = webpack(webpackConfig);

// watch the source files and serve the bundles from memory
app.use(
  devMiddleware(compiler, {
    // write only templates to disk, koa renders them from there; bundles stay in memory
    writeToDisk: (filePath) => filePath.endsWith(".tpl"),

    // same prefix as the script urls in the .tpl files
    publicPath: webpackConfig.output.publicPath,

    // pages are on koa's port, so their requests to this server are cross-origin
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers":
        "X-Requested-With, content-type, Authorization",
    },
    stats: {
      colors: true,
    },
  }),
);

// tell the browser when a rebuild is done
app.use(
  hotMiddleware(compiler, {
    path: `/${DEV_SERVER_CONFIG.HMR_PATH}`,
    log: () => {},
  }),
);

consoler.info("please wait webpack first build hint...");

// bind to HOST only: not reachable from other machines on the network
const { HOST, PORT } = DEV_SERVER_CONFIG;
app.listen(PORT, HOST, () => {
  console.log(`app listening on http://${HOST}:${PORT}`);
});
