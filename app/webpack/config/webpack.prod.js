const path = require('path')
const merge = require('webpack-merge')

// import base
const baseConfig = require('./webpack.base.js');

// import plugin
const HtmlWebpackInjectAttributesPlugin = require('html-webpack-inject-attributes-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CleanWebpackPlugin = require('clean-webpack-plugin')
const CSSMiniMizerPlugin = require('css-minimizer-webpack-plugin')
const TerserWebpackPlugin = require('terser-webpack-plugin')

// prod webpack config
// replace (not append) base loaders for rules with the same test, otherwise style-loader + MiniCssExtract and babel run twice
const webpackConfig = merge.smartStrategy({ 'module.rules.use': 'replace' })(baseConfig, {
    mode: 'production',
    // prod output config
    output: {
        filename: "js/[name]_[chunkhash:8].bundle.js",
        path: path.join(process.cwd(), "./app/public/dist/prod"), // use the prod dir for now
        publicPath: "/dist/prod/",
        crossOriginLoading: "anonymous", // Enable cross-origin loading for better security
    },
    module: {
        rules: [{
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
    // personal custom - make webpack hints msg reduce, default:warning
    performance: {
        hints: false
    },
    plugins: [
        // clear pulic/dist index before build
        new CleanWebpackPlugin(['public/dist'], {
            root: path.resolve(process.cwd(), './app/'),
            exclude: [],
            verbose: true,
            dry: false
        }),
        // extract shared CSS into separate files; keep non-shared CSS inline
        new MiniCssExtractPlugin({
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
                cache: true,   // enable cache boost build time
                parallel: true, // use muti core cpu make terzer time up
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