const path = require('path')
const merge = require('webpack-merge')

// import base
const baseConfig = require('./webpack.base.js');

// import plugin
const HtmlWebpackInjectAttributesPlugin = require('html-webpack-inject-attributes-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CSSMiniMizerPlugin = require('css-minimizer-webpack-plugin')
const TerserWebpackPlugin = require('terser-webpack-plugin')

// prod webpack config
// replace (not append) base loaders for rules with the same test, otherwise style-loader + MiniCssExtract and babel run twice
const webpackConfig = merge.smartStrategy({ 'module.rules.use': 'replace' })(baseConfig, {
    mode: 'production',
    // emit .map files without the sourceMappingURL comment: browsers don't load them,
    // an error tracker can map stack traces later (the files are still under app/public, so not secret)
    devtool: 'hidden-source-map',
    // prod output config
    output: {
        // contenthash: a file is renamed only when its own content changes (chunkhash also changed on CSS-only edits)
        filename: "js/[name]_[contenthash:8].bundle.js",
        path: path.join(process.cwd(), "./app/public/dist/prod"), // use the prod dir for now
        publicPath: "/dist/prod/",
        crossOriginLoading: "anonymous", // Enable cross-origin loading for better security
        clean: true, // empty dist/prod before each build; .tpl files are emitted to app/view/output, outside this dir
    },
    module: {
        rules: [{
            test: /\.less$/,
            use: [
                MiniCssExtractPlugin.loader,
                {
                    loader: 'css-loader',
                    options: { importLoaders: 1 }
                },
                'less-loader'
            ]
        }, {
            test: /\.css$/,
            use: [
                MiniCssExtractPlugin.loader,
                {
                    loader: 'css-loader',
                    options: { importLoaders: 1 }
                }
            ]
        }, {
            test: /\.js$/,
            // only compile app/pages to speed up build
            include: [
                path.resolve(process.cwd(), "./app/pages")
            ],
            use: [{
                loader: 'babel-loader',
                options: {
                    presets: ['@babel/preset-env'],
                    plugins: [
                        '@babel/plugin-transform-runtime'
                    ]
                }
            }]
        }
        ]
    },
    // webpack 5 persistent cache (node_modules/.cache/webpack): rebuilds only re-run loaders on changed files
    // replaces happypack (unmaintained, breaks on Node 23+); invalidated when this config file changes
    cache: {
        type: 'filesystem',
        buildDependencies: { config: [__filename] }
    },
    plugins: [
        // extract all CSS into files; filename covers entry/vendor chunks, chunkFilename lazy ones
        new MiniCssExtractPlugin({
            filename: 'css/[name]_[contenthash:8].bundle.css',
            chunkFilename: 'css/[name]_[contenthash:8].bundle.css'
        }),
        // opmitize & zip css resouce
        new CSSMiniMizerPlugin(),
        // crossorigin="anonymous": resource requests don't send user credentials (cookies, auth headers)
        new HtmlWebpackInjectAttributesPlugin({
            crossorigin: 'anonymous'
        }),
    ],
    optimization: {
        // use TerserPlugin's parallelism and cache to speed up minification
        // clear console.log
        minimize: true,
        minimizer: [
            new TerserWebpackPlugin({
                parallel: true, // minify on several CPU cores (results are cached by webpack's filesystem cache)
                terserOptions: {
                    compress: {
                        drop_console: true // clear console log
                    }
                }
            })
        ]
    },
})

module.exports = webpackConfig