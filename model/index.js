// model loader
const _ = require('lodash')
const glob = require('fast-glob')
const path = require('path')

// Project extends model: project fields override model fields
const projectExtendModel = (model, project) => {
    return _.mergeWith({}, model, project, (modelValue, projectValue) => {
        if (Array.isArray(modelValue) && Array.isArray(projectValue)) {
            // Array items are matched by key, since project extends model:
            //  in project (O) in model (O) => override
            //  in project (O) in model (X) => add
            //  in project (X) in model (O) => keep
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
 * Load model/**: merge each model with its projects
 * @returns {Array<{ model: object, project: { [projectKey]: object } }>}
 *
    [{
        model:${model},
        project:{
            proj1:${proj1},
            proj2:{proj2}
        }
    },...]
 * 
 * model/
 *   business/
 *     model.js          -> modelKey 'business'
 *     project/
 *       pdd.js          -> projectKey 'pdd'
 *       taobao.js
 *   index.js            -> this file, skipped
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