/**
 * Webpack Build Script
 * Executes webpack bundling process with custom configuration
 */

const webpack = require("webpack");
const webpackBaseConfig = require("./config/webpack.prod");

console.log("\nBuilding...\n");

webpack(webpackBaseConfig, (err, stats) => {
  if (err) {
    console.error(err);
    process.exitCode = 1;
    return;
  }

  // Display build statistics with custom formatting
  process.stdout.write(
    stats.toString({
      colors: true, // Enable console colors for better readability
      modules: false, // Don't display build modules information (reduces output verbosity)
      children: false, // Don't display build children information (reduces output verbosity)
      chunks: false, // Don't display build chunks information (reduces output verbosity)
      chunkModules: false, // Don't display build chunk modules information (reduces output verbosity)
    })
  );

  // compile errors land in stats, not err: fail the process so CI notices
  if (stats.hasErrors()) {
    process.exitCode = 1;
    console.log("\nBuild failed\n");
    return;
  }

  console.log("\nBuild complete\n");
});
