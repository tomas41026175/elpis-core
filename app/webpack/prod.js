// Production build (pnpm build:prod): bundles go to app/public/dist/prod, .tpl files to app/view/output

const webpack = require("webpack");
const webpackBaseConfig = require("./config/webpack.prod");

console.log("\nBuilding...\n");

webpack(webpackBaseConfig, (err, stats) => {
  if (err) {
    console.error(err);
    process.exitCode = 1;
    return;
  }

  // short summary: assets, warnings and errors only
  process.stdout.write(
    stats.toString({
      colors: true, // colored output
      modules: false, // hide the module list
      children: false, // hide child compilations
      chunks: false, // hide the chunk list
      chunkModules: false, // hide the modules inside each chunk
    }),
  );

  // compile errors land in stats, not err: fail the process so CI notices
  if (stats.hasErrors()) {
    process.exitCode = 1;
    console.log("\nBuild failed\n");
    return;
  }

  console.log("\nBuild complete\n");
});
