const _ = require('lodash')
const glob = require('fast-glob')
const path = require('path')

/**
 * Merge a project onto its model without changing either of them.
 *
 * - Plain fields: the project's value wins
 * - Objects: merged recursively
 * - Arrays: items are matched by `key`. In both => merged recursively, only in
 *   the model => kept, only in the project => added at the end
 *
 * @param {object} model - Model config, or one of its array items when called recursively
 * @param {object} project - Project config, or the array item with the same key
 * @returns {object} A new merged object
 */
const projectExtendModel = (model, project) => {
    return _.mergeWith({}, model, project, (modelValue, projectValue) => {
        if (Array.isArray(modelValue) && Array.isArray(projectValue)) {
            const findByKey = (list, key) => list.find(item => item.key === key)

            // Override + keep: walk the model, merge recursively if project has the same key, else keep as is
            const merged = modelValue.map((modelItem) => {
                const projItem = findByKey(projectValue, modelItem.key)
                return projItem ? projectExtendModel(modelItem, projItem) : modelItem
            })

            // Add: items only in project, appended after the model's
            const added = projectValue.filter(projItem => !findByKey(modelValue, projItem.key))

            return [...merged, ...added]
        }
        // Not both arrays: return undefined so lodash falls back to its default deep merge
    })
}

/**
 * Model Loader
 *
 * Reads every model and its projects from the model folder and merges each
 * project with its model. File names become the keys.
 *
 * Must run after `app.baseDir` is set.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns {Array<{ model: object, project: Record<string, object> }>} One item per model;
 *   `project` is keyed by project key, and each project also gets `key` and `modelKey`
 *
 * @example
 * // File structure:
 * // model/
 * //   ├── business/
 * //   │   ├── model.js        => model key "business"
 * //   │   └── project/
 * //   │       ├── pdd.js      => project key "pdd"
 * //   │       └── taobao.js   => project key "taobao"
 * //   └── index.js            => this file, skipped
 * //
 * // Results in:
 * // [{
 * //   model: { key: "business", name, menu, ... },
 * //   project: {
 * //     pdd: { key: "pdd", modelKey: "business", name, menu, ... },
 * //     taobao: { ... }
 * //   }
 * // }]
 */
module.exports = (app) => {
    const modelDir = path.resolve(app.baseDir, 'model')

    // Group by modelKey first; an object makes lookup simpler than Array.find
    const modelMap = {}

    // Relative pattern + cwd: results are relative and always use '/' (Windows too).
    // '*/**/*.js' needs at least one folder level, so the top-level index.js is skipped.
    glob.sync('*/**/*.js', { cwd: modelDir }).forEach((file) => {
        // The path segments say what the file is:
        //   'business/model.js'       -> ['business', 'model']
        //   'business/project/pdd.js' -> ['business', 'project', 'pdd']
        const [modelKey, type, projectKey] = file.replace(/\.js$/, '').split('/')

        // project/ files may be read before model.js: create the item on first sight
        if (!modelMap[modelKey]) modelMap[modelKey] = { model: {}, project: {} }
        const modelItem = modelMap[modelKey]

        // Back to an absolute path for require; path handles the separator
        const config = require(path.resolve(modelDir, file))

        // Copy instead of writing key onto the cached require() result
        if (type === 'model') {
            modelItem.model = { ...config, key: modelKey }
        }
        if (type === 'project') {
            modelItem.project[projectKey] = { ...config, key: projectKey, modelKey }
        }
    })

    // Let every project extend its model.
    // Only after all files are read: model.js may not be loaded yet when a project file is
    const modelList = Object.values(modelMap)
    modelList.forEach((item) => {
        const { model, project } = item
        for (const key in project) {
            project[key] = projectExtendModel(model, project[key])
        }
    })

    return modelList
}