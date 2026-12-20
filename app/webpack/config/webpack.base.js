const path = require("path");
const { VueLoaderPlugin } = require("vue-loader");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const glob = require("fast-glob");
// unplugin-vue-components is ESM-only; Node 22+ can require() it (needs Node >= 20.19)
const Components = require("unplugin-vue-components/webpack");
const { ElementPlusResolver } = require("unplugin-vue-components/resolvers");

/**
 * Dynamic construct page entries and htmlWebpackPluginList
 */
const pageEntries = {};
const htmlWebpackPluginList = [];

// relative pattern + cwd: an absolute pattern from path.resolve has "\\" on Windows, which glob reads as escapes
const pagesPath = path.resolve(process.cwd(), "./app/pages");
glob
  .sync("**/entry.*.js", { cwd: pagesPath, absolute: true })
  .forEach((file) => {
    const entryName = path.basename(file, ".js");
    // construct entry
    pageEntries[entryName] = file;
    // construct output static page
    htmlWebpackPluginList.push(
      new HtmlWebpackPlugin({
        // final template output path
        filename: path.resolve(
          process.cwd(),
          "./app/view/output/", // nunjucks root is app/view, outside the static dir
          `${entryName}.tpl`,
        ),
        // target template file
        template: path.resolve(process.cwd(), "./app/view/entry.tpl"),
        // only include page chunk
        chunks: [entryName],
      }),
    );
  });

/**
 * Base webpack build configuration
 * Used for bundling frontend assets with Vue single-file component support
 */
module.exports = {
  // mode, output and devtool are set per env (webpack.dev.js / webpack.prod.js)

  // Entry point configuration - specifies the starting file for webpack bundling
  // Set to JavaScript entry files that create Vue app instances and mount them
  entry: pageEntries,

  // Module resolution configuration - defines how to handle different file types
  module: {
    // Loader rules array - tells webpack how to process specific file types
    // Examples: .vue files need vue-loader, .js files need babel-loader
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

  // Path resolution configuration - sets module resolution rules
  // Includes aliases, file extension resolution order, module search paths, etc.
  resolve: {
    extensions: [".js", ".vue", ".less", ".css"],
    alias: {
      $pages: path.resolve(process.cwd(), "./app/pages"),
      $common: path.resolve(process.cwd(), "./app/pages/common"),
      $widgets: path.resolve(process.cwd(), "./app/pages/widgets"),
      $store: path.resolve(process.cwd(), "./app/pages/store"),
    },
  },

  // Plugins array - tools that extend webpack functionality
  // Examples: HTML generation, CSS extraction, environment variable injection, etc.
  plugins: [
    // required for handle .vue files
    // copy defined rules to .vue file script tag
    // example:
    //   test: /\.js$/,
    new VueLoaderPlugin(),
    // Element Plus on demand: components used in templates are imported with their css,
    // so only what the pages use ends up in the bundle (instead of app.use(ElementPlus))
    Components({
      resolvers: [ElementPlusResolver()],
      dts: false,
    }),

    // defined global variable
    new webpack.DefinePlugin({
      __VUE_OPTIONS_API__: "true", // support vue options api
      __VUE_PROD_DEVTOOLS__: "false", // disable vue prod devtools
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false", // disable vue prod hydration mismatch details
    }),

    ...htmlWebpackPluginList,
  ],

  // Optimization configuration - controls bundling optimization behavior
  // Includes tree shaking (removing unused code), code splitting,
  // caching optimization, compression, and other performance-related settings
  optimization: {
    /**
     * bundle js to 3 types
     * 1. vendor: third lib, deps on version update
     * 2. common: business component shared code, less change
     * 3. entry.{page}: page-specific business code that differs per entry, changes often
     * goal: separate code by how often it changes, so browsers keep caching what didn't change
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
          name: "common", // chunk name
          minChunks: 2, // shared once used by at least 2 chunks
          minSize: 1, // min chunk size in bytes to split
          priority: 10,
          reuseExistingChunk: true,
        },
      },
    },
    // webpack runtime generatore code bundle to runtime.js
    runtimeChunk: true,
  },
};
