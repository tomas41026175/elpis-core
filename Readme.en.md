# Elpis

English | [繁體中文](Readme.md)

An enterprise full-stack framework for admin and back-office apps, built from scratch on Koa.
By convention, modules under `app/` (controllers, services, middleware, routers and more) are loaded automatically and mounted on the app, so business code only needs to put files in the right folders.

## Status

| Milestone | Scope | Status |
| --- | --- | --- |
| 1 | Node.js server core (loaders, middleware, first API) | Wrapping up |
| 2 | webpack5 build setup (multi-page entries, Vue3, HMR) | Started |
| 3 | Vue3 domain model architecture (schema-driven search bar, table, form) | Not started |
| 4 | Vue3 dynamic component library | Not started |
| 5 | Publish elpis as an npm package | Not started |

Still open in milestone 1: the database extend (knex + mysql) and tests (mocha + supertest).

## Quick start

Requires Node.js 22+ and pnpm.

```bash
pnpm install
pnpm dev          # nodemon, _ENV=local
```

Then open <http://localhost:8080/view/project-list>.

| Command | Description |
| --- | --- |
| `pnpm dev` | Development mode, `_ENV=local` |
| `pnpm beta` | `_ENV=beta` |
| `pnpm production` | `_ENV=production` |
| `pnpm start` | Plain `node index.js`; an unset `_ENV` is treated as local |
| `pnpm lint` | ESLint, also runs automatically before each commit |

Environment variables are set with `cross-env`, so the same commands work on macOS, Linux and Windows.
The port defaults to 8080 and can be overridden with the `PORT` environment variable or `start({ port })`.

## Project structure

```
├── index.js              # Entry: elpisCore.start({ name })
├── config/               # Config files; default is overridden per _ENV
│   ├── config.default.js
│   ├── config.local.js
│   ├── config.beta.js
│   └── config.prod.js    # Loaded when _ENV=production
├── elpis-core/           # Framework core
│   ├── index.js          # Creates the Koa app, runs the loaders in order, listens
│   ├── env.js            # app.$env: get() / isLocal() / isBeta() / isProduction()
│   └── loader/
│       ├── base.js       # Shared loading logic for controller / service / middleware
│       ├── config.js
│       ├── controller.js
│       ├── service.js
│       ├── middleware.js
│       ├── router-schema.js
│       ├── router.js
│       └── extend.js
└── app/                  # Business code
    ├── middleware.js     # Registration order of global middleware
    ├── controller/
    ├── service/
    ├── middleware/
    ├── router/
    ├── router-schema/    # JSON Schemas for API parameters
    ├── extend/           # Extensions mounted on app, e.g. app.logger
    ├── view/             # Render templates (output/), not served
    └── public/           # Static assets (static/), served by koa-static
```

## How it works

### Startup order

```
config → middleware → router-schema → controller → service → extend
  → app/middleware.js (global middleware)
  → router (must be last: routes are registered once every module is ready)
```

### Loader conventions

File and folder names are converted from kebab-case to camelCase, and each folder becomes a nested object.
For example, `app/controller/demo-module/custom-controller.js` is mounted at `app.controller.demoModule.customController`.

| Directory | Export format | Mounted at |
| --- | --- | --- |
| `app/controller/**` | `(app) => class`, instantiated by the loader | `app.controller.*` |
| `app/service/**` | `(app) => class`, instantiated by the loader | `app.service.*` |
| `app/middleware/**` | `(app) => async (ctx, next) => {}` | `app.middlewares.*` |
| `app/router-schema/**` | `{ "/api/xxx": { get: { query: {...} } } }` | Merged into `app.routerSchema` |
| `app/router/**` | `(app, router) => {}` | Registered on koa-router |
| `app/extend/*.js` (top level only) | `(app) => any` | `app.<file name>`; skipped if app already has a property with that name |

If a module throws while loading, the server fails to start instead of skipping the broken file.

### Global middleware

`app/middleware.js` registers, in order:

1. koa-static: static files under `app/public`
2. koa-nunjucks-2: provides `ctx.render`, template extension `.tpl`
3. koa-bodyparser
4. errorHandler: unified error responses; when a template is missing, redirects to `homePage`, or answers 404 if it is not set
5. apiSignVerify: signature check for `/api/` paths
6. apiParamsVerify: validates parameters against router-schema with ajv

## Adding an API

Taking `GET /api/project/list` as an example, four files are needed.

```js
// app/router-schema/project.js: parameter validation
module.exports = {
  "/api/project/list": {
    get: {
      query: {
        type: "object",
        properties: { proj_key: { type: "string" } },
      },
    },
  },
};
```

```js
// app/router/project.js: route
module.exports = (app, router) => {
  const { project } = app.controller;
  // The handler must be bound, otherwise `this` is lost
  router.get("/api/project/list", project.getList.bind(project));
};
```

```js
// app/controller/project.js: request handling
module.exports = (app) => {
  const BaseController = require("./base")(app);
  return class ProjectController extends BaseController {
    async getList(ctx) {
      const list = await app.service.project.getList();
      this.success(ctx, list); // { success: true, data, metaData }
    }
  };
};
```

```js
// app/service/project.js: data access
module.exports = (app) => {
  const BaseService = require("./base")(app);
  return class ProjectService extends BaseService {
    async getList() {
      return [{ id: 1, name: "Project 1" }];
    }
  };
};
```

### Calling an API: signature

Requests under `/api/` must send two headers:

| Header | Value |
| --- | --- |
| `s_t` | Request timestamp in milliseconds (`Date.now()`), valid for 10 minutes |
| `s_sign` | `md5(\`${signKey}_${s_t}\`)` |

A failed check returns `{ success: false, code: 445 }`.
The current `signKey` is a hard-coded demo value and should move to config before real use.

## Development guidelines

### Commit messages

```
<type>(<scope>): <subject>
```

| type | Use for |
| --- | --- |
| feat | New features |
| fix | Bug fixes |
| docs | Documentation |
| style | Formatting with no change in logic |
| refactor | Refactoring |
| test | Tests |
| chore | Build process or tooling changes |

Checked by ghooks with validate-commit-msg; `pnpm lint` also runs before each commit.

### Code style

- CommonJS, pnpm
- Controllers and services must export a class; the loader instantiates it
- Code comments and logs are in English; log format is `-- [start] xxx --` / `-- [exception] xxx --`
- `.tpl` templates are formatted and linted with djLint (profile `nunjucks`)

### Editor

`.vscode/` is not in the repo; each developer keeps their own. For VS Code these extensions are recommended:

- Prettier (`esbenp.prettier-vscode`): format on save, reads `.prettierrc.json`
- ESLint (`dbaeumer.vscode-eslint`)
- Vue - Official (`Vue.volar`)
- djLint (`monosans.djlint`): map `*.tpl` to the `nunjucks` language and set the djLint profile to `nunjucks`

Formatting and lint are checked by the pre-commit hook either way; the editor setup only surfaces problems earlier.
