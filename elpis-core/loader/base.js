const glob = require("fast-glob");
const path = require("path");

/**
 * Scan app/<dir>/**\/*.js and mount each module on a nested object by its path.
 *
 * @param {import('koa').Application} app - Koa application instance
 * @param {string} dir - folder under app/, e.g. "controller"
 * @param {(mod: any) => any} [transform] - post-process each module, e.g. (Cls) => new Cls()
 * @returns {object} nested modules, e.g. { customModule: { customController } }
 */
module.exports = (app, dir, transform = (mod) => mod) => {
    const base = path.resolve(app.businessPath, dir);
    // relative paths from glob always use "/", on every OS
    const files = glob.sync("**/*.js", { cwd: base });
    const target = {};


    files.forEach((file) => {
        // "demo-module/custom-controller.js" => ["demoModule", "customController"]
        const segments = file
            .replace(/\.js$/, "")
            .replace(/[-_][a-z]/gi, (s) => s.substring(1).toUpperCase())
            .split("/");

        // glob only returns files, so the last segment is always the file name
        const moduleName = segments.at(-1); // "customController"
        const folders = segments.slice(0, -1); // ["demoModule"]

        // walk down from target through the folders, creating {} for missing levels
        const parent = folders.reduce((node, folder) => (node[folder] ??= {}), target);

        // every file exports (app) => any; transform decides what to mount (e.g. new Cls())
        const mod = require(path.resolve(base, file))(app);
        parent[moduleName] = transform(mod);
    });

    return target;
};