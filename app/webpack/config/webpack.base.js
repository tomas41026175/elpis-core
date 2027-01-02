const path = require("path");
const { VueLoaderPlugin } = require("vue-loader");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const glob = require("fast-glob");
// unplugin-vue-components is ESM-only; Node 22+ can require() it (needs Node >= 20.19)
const Components = require("unplugin-vue-components/webpack");
const { ElementPlusResolver } = require("unplugin-vue-components/resolvers");

// Every app/pages/<page>/entry.<name>.js becomes one webpack entry and one .tpl file
/** @type {Record<string, string>} Entry name => absolute file path, e.g. "entry.project-list" */
const pageEntries = {};
/** @type {HtmlWebpackPlugin[]} One plugin per entry, each emits a .tpl */
const htmlWebpackPluginList = [];

// relative pattern + cwd: an absolute pattern from path.resolve has "\\" on Windows, which glob reads as escapes
const pagesPath = path.resolve(process.cwd(), "./app/pages");
glob
  .sync("**/entry.*.js", { cwd: pagesPath, absolute: true })
  .forEach((file) => {
    const entryName = path.basename(file, ".js");
    pageEntries[entryName] = file;
    htmlWebpackPluginList.push(
      new HtmlWebpackPlugin({
        // the .tpl that koa renders for GET /view/<name>
        filename: path.resolve(
          process.cwd(),
          "./app/view/output/", // nunjucks root is app/view, outside the static dir
          `${entryName}.tpl`,
        ),
        // shared html shell
        template: path.resolve(process.cwd(), "./app/view/entry.tpl"),
        // only this page's bundles
        chunks: [entryName],
      }),
    );
  });

/**
 * Webpack config shared by dev and prod.
 * mode, output and devtool are set per env (webpack.dev.js / webpack.prod.js).
 *
 * @type {import('webpack').Configuration}
 */
module.exports = {
  // one entry per page, each creates and mounts its own Vue app
  entry: pageEntries,

  // how each file type is processed; loaders in `use` run from last to first
  module: {
    rules: [
      {
        test: /\.vue$/,
        use: {
          loader: "vue-loader",
        },
      },
      {
        test: /\.js$/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env"],
          },
        },
        include: [path.resolve(process.cwd(), "./app/pages")], // only compile app/pages to speed up build
      },
      {
        // webpack 5 asset modules replace url-loader: inline as data url under 300 bytes, else emit a file
        test: /\.(png|jpe?g|gif)$/,
        type: "asset",
        parser: { dataUrlCondition: { maxSize: 300 } },
        generator: { filename: "images/[name]_[contenthash:8][ext]" },
      },
      {
        test: /\.less$/,
        use: ["style-loader", "css-loader", "less-loader"],
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
      {
        // replaces file-loader: always emit a file
        test: /\.(eot|svg|ttf|woff2?)$/,
        type: "asset/resource",
        generator: { filename: "fonts/[name]_[contenthash:8][ext]" },
      },
    ],
  },

  // how import paths are resolved
  resolve: {
    extensions: [".js", ".vue", ".less", ".css"],
    // keep in sync with "paths" in jsconfig.json (editor resolution)
    alias: {
      $pages: path.resolve(process.cwd(), "./app/pages"),
      $common: path.resolve(process.cwd(), "./app/pages/common"),
      $widgets: path.resolve(process.cwd(), "./app/pages/widgets"),
      $store: path.resolve(process.cwd(), "./app/pages/store"),
    },
  },

  plugins: [
    // required by vue-loader: applies the rules above to the blocks inside .vue files,
    // e.g. the /\.js$/ rule to <script> and the /\.less$/ rule to <style lang="less">
    new VueLoaderPlugin(),
    // Element Plus on demand: components used in templates are imported with their css,
    // so only what the pages use ends up in the bundle (instead of app.use(ElementPlus))
    Components({
      resolvers: [ElementPlusResolver()],
      dts: false,
    }),

    // compile-time constants that Vue expects to be defined
    new webpack.DefinePlugin({
      __VUE_OPTIONS_API__: "true", // support vue options api
      __VUE_PROD_DEVTOOLS__: "false", // disable vue prod devtools
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false", // disable vue prod hydration mismatch details
    }),

    ...htmlWebpackPluginList,
  ],

  optimization: {
    /**
     * Split js by how often it changes, so browsers keep caching what didn't change:
     * 1. vendor: third-party code, changes only when a dependency is updated
     * 2. common: our own code shared by several pages, changes sometimes
     * 3. entry.{page}: code of a single page, changes often
     */
    splitChunks: {
      chunks: "all", // split both sync and async modules
      maxAsyncRequests: 10, // max parallel requests per on-demand (async) load
      maxInitialRequests: 10, // max parallel requests at an entry point
      cacheGroups: {
        vender: {
          // third-party dependencies
          test: /[\\/]node_modules[\\/]/, // bundle files under node_modules
          name: "vendor", // chunk name
          priority: 20, // higher number wins when a module matches several groups
          enforce: true, // always create this chunk, ignoring minSize / minChunks / maxRequests limits
          reuseExistingChunk: true, // reuse an existing chunk instead of creating a duplicate
        },
        common: {
          // shared business modules
          test: /[\\/]app[\\/]pages[\\/](common|widgets)[\\/]/, // only our shared folders
          name: "common", // chunk name
          minChunks: 2, // shared once used by at least 2 chunks
          minSize: 1, // min chunk size in bytes to split
          priority: 10,
          reuseExistingChunk: true,
        },
      },
    },
    // put webpack's runtime in its own file per entry, so it doesn't change the hash of the page code
    runtimeChunk: true,
  },
};
