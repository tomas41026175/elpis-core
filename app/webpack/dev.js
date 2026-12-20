// local dev server
const express = require('express')
const consoler = require('consoler')
const webpack = require('webpack')
const devMiddleware = require('webpack-dev-middleware')
const hotMiddleware = require('webpack-hot-middleware')

// get webpack / devServer config from webpack.dev.js
const {
  webpackConfig,
  DEV_SERVER_CONFIG
} = require('./config/webpack.dev.js');

const app = express();

const compiler = webpack(webpackConfig)

// import devMiddleware ( monitor file change )
app.use(devMiddleware(compiler, {
  // write only templates to disk, koa renders them from there; bundles stay in memory
  writeToDisk: (filePath) => filePath.endsWith('.tpl'),

  // resource path
  publicPath: webpackConfig.output.publicPath,

  // headers config
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization'
  },
  stats: {
    colors: true,
  }
}))

// import hotMiddleware ( hotreload msg update )
app.use(hotMiddleware(compiler, {
  path: `/${DEV_SERVER_CONFIG.HMR_PATH}`,
  log: () => {}
}))

consoler.info('please wait webpack first build hint...');

// run dev server
// bind to HOST only: not reachable from other machines on the network
const { HOST, PORT } = DEV_SERVER_CONFIG;
app.listen(PORT, HOST, () => {
  console.log(`app listening on http://${HOST}:${PORT}`)
})
