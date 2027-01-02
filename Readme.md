# Elpis

[English](Readme.en.md) | 繁體中文

以 Koa 為核心、從零手寫的企業級中後台全棧框架。
依照約定把 `app/` 底下的 controller、service、middleware、router 等模組自動載入並掛到 app 上，業務程式只要照目錄放檔案即可。

## 目前進度

| 里程碑 | 內容 | 狀態 |
| --- | --- | --- |
| 1 | 基於 Node.js 的服務端內核引擎（loader、中介層、第一個 API） | 收尾中 |
| 2 | webpack5 工程化（多頁入口、Vue3、HMR） | 已開頭 |
| 3 | Vue3 領域模型架構（schema 驅動的搜尋欄、表格、表單） | 未開始 |
| 4 | Vue3 動態組件庫 | 未開始 |
| 5 | elpis 拆成 npm 套件發佈 | 未開始 |

里程碑 1 尚未完成：資料庫 extend（knex + mysql）、測試（mocha + supertest）。

## 快速開始

需要 Node.js 22 以上與 pnpm。

```bash
pnpm install
pnpm dev          # nodemon，_ENV=local
```

啟動後開啟 <http://localhost:8080/view/project-list>。

| 指令 | 說明 |
| --- | --- |
| `pnpm dev` | 開發模式，`_ENV=local` |
| `pnpm beta` | `_ENV=beta` |
| `pnpm production` | `_ENV=production` |
| `pnpm start` | 直接 `node index.js`，未設 `_ENV` 時視為 local |
| `pnpm lint` | ESLint，commit 前會自動執行 |

環境變數透過 `cross-env` 設定，macOS、Linux、Windows 共用同一組指令。
埠號預設 8080，可用 `PORT` 環境變數或 `start({ port })` 覆寫。

## 目錄結構

```
├── index.js              # 進入點：elpisCore.start({ name })
├── config/               # 設定檔，依 _ENV 覆蓋 default
│   ├── config.default.js
│   ├── config.local.js
│   ├── config.beta.js
│   └── config.prod.js    # _ENV=production 時載入
├── elpis-core/           # 框架內核
│   ├── index.js          # 建立 Koa app、依序執行 loader、listen
│   ├── env.js            # app.$env：get() / isLocal() / isBeta() / isProduction()
│   └── loader/
│       ├── base.js       # controller / service / middleware 共用的載入邏輯
│       ├── config.js
│       ├── controller.js
│       ├── service.js
│       ├── middleware.js
│       ├── router-schema.js
│       ├── router.js
│       └── extend.js
└── app/                  # 業務程式
    ├── middleware.js     # 全域中介層的註冊順序
    ├── controller/
    ├── service/
    ├── middleware/
    ├── router/
    ├── router-schema/    # API 參數的 JSON Schema
    ├── extend/           # 掛到 app 上的擴充，例如 app.logger
    ├── view/             # 渲染用模板（output/），不對外開放
    └── public/           # 靜態資源（static/），由 koa-static 對外開放
```

## 運作方式

### 啟動順序

```
config → middleware → router-schema → controller → service → extend
  → app/middleware.js（全域中介層）
  → router（必須最後，所有模組都準備好之後才註冊路由）
```

### Loader 約定

檔名與資料夾名稱會從 kebab-case 轉成 camelCase，資料夾會變成一層物件。
例如 `app/controller/demo-module/custom-controller.js` 會掛在 `app.controller.demoModule.customController`。

| 目錄 | 檔案匯出格式 | 掛載位置 |
| --- | --- | --- |
| `app/controller/**` | `(app) => class`，loader 會 `new` | `app.controller.*` |
| `app/service/**` | `(app) => class`，loader 會 `new` | `app.service.*` |
| `app/middleware/**` | `(app) => async (ctx, next) => {}` | `app.middlewares.*` |
| `app/router-schema/**` | `{ "/api/xxx": { get: { query: {...} } } }` | 合併到 `app.routerSchema` |
| `app/router/**` | `(app, router) => {}` | 註冊到 koa-router |
| `app/extend/*.js`（只掃頂層） | `(app) => any` | `app.<檔名>`，與 app 既有屬性同名時跳過 |

模組載入時若拋出錯誤，伺服器會直接啟動失敗，不會略過有問題的檔案。

### 全域中介層

`app/middleware.js` 依序註冊：

1. koa-static：`app/public` 底下的靜態檔案
2. koa-nunjucks-2：提供 `ctx.render`，模板副檔名 `.tpl`
3. koa-bodyparser
4. errorHandler：統一錯誤回應；找不到模板時導向 `homePage`，沒設定則回 404
5. apiSignVerify：`/api/` 路徑的簽章驗證
6. apiParamsVerify：依 router-schema 用 ajv 驗證參數

## 新增一個 API

以 `GET /api/project/list` 為例，需要四個檔案。

```js
// app/router-schema/project.js：參數驗證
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
// app/router/project.js：路由
module.exports = (app, router) => {
  const { project } = app.controller;
  // handler 必須 bind，否則 this 會遺失
  router.get("/api/project/list", project.getList.bind(project));
};
```

```js
// app/controller/project.js：處理請求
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
// app/service/project.js：資料存取
module.exports = (app) => {
  const BaseService = require("./base")(app);
  return class ProjectService extends BaseService {
    async getList() {
      return [{ id: 1, name: "Project 1" }];
    }
  };
};
```

### 呼叫 API：簽章

`/api/` 底下的請求需要帶兩個 header：

| Header | 值 |
| --- | --- |
| `s_t` | 請求時間戳（毫秒，`Date.now()`），10 分鐘內有效 |
| `s_sign` | `md5(\`${signKey}_${s_t}\`)` |

驗證失敗會回傳 `{ success: false, code: 445 }`。
目前的 `signKey` 是寫死在程式裡的示範值，正式使用前應移到設定檔。

## 開發規範

### Commit 訊息

```
<type>(<scope>): <subject>
```

| type | 用途 |
| --- | --- |
| feat | 新功能 |
| fix | 修正錯誤 |
| docs | 文件 |
| style | 格式調整，不影響程式邏輯 |
| refactor | 重構 |
| test | 測試 |
| chore | 建構流程或輔助工具的變動 |

由 ghooks 搭配 validate-commit-msg 檢查，commit 前也會執行 `pnpm lint`。

### 程式風格

- CommonJS、pnpm
- controller 與 service 必須匯出 class，由 loader 負責 `new`
- 程式註解與 log 使用英文；log 格式為 `-- [start] xxx --` / `-- [exception] xxx --`
- `.tpl` 模板使用 djLint 格式化與檢查（profile 設為 `nunjucks`）

### 編輯器

`.vscode/` 不放進 repo，每個人自己設定。用 VS Code 的話建議安裝：

- Prettier（`esbenp.prettier-vscode`）：存檔時格式化，設定讀 `.prettierrc.json`
- ESLint（`dbaeumer.vscode-eslint`）
- Vue - Official（`Vue.volar`）
- djLint（`monosans.djlint`）：`*.tpl` 要對應到 `nunjucks` 語言，djLint 的 profile 設為 `nunjucks`

格式與 lint 最後都由 pre-commit 檢查，編輯器設定只是讓問題早點出現。
