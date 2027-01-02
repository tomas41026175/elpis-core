# 使用 DSL 重構低代碼平台

專案：[elpis-core](https://github.com/tomas41026175/elpis-core)

> 寫於 2027-01-01。elpis 里程碑 3（領域模型）還在進行中，寫到的是已經做完的部分：設定與繼承、dashboard 外框、四種內容頁、schema 頁的表格、搜尋列和刪除。新增、修改用的表單還沒做。

## 一、那套越改越重的表單引擎

幾年前我用 React 寫過一套低代碼表單平台的核心：元件渲染引擎和表單模板。使用者在設計器裡拖拉欄位、設定屬性，存成一份表單定義（definition）；填寫頁拿到定義，照著把表單畫出來，處理驗證、條件顯示和送出。

剛做完的時候覺得很順。元件用一張對照表選，型別漏了一個 TypeScript 就編譯不過；「金額大於 1000 才顯示」這種條件存成 JSON Logic，交給現成的函式庫算；同一份定義能畫出填寫、唯讀、列印、預覽好幾種畫面。

問題是它越長越重。

第一個感覺到的是新增元件。專案裡有一份檢查清單，新增一種元件要改好幾個地方：型別列舉、介面、設計器的屬性面板、設計時的預覽、圖示、左側元件清單、填寫時的對照表、送出資料的欄位對照、條件設定要不要排除它。漏改任何一處，不一定會報錯，常常是上線後某個角落少了一個選項才發現。

接著是屬性面板。設計器右邊要依元件型別顯示不同的設定欄位，寫法是一個上千行的函式：先依欄位名稱 switch，再依元件型別 switch，幾十個 case。每加一個屬性，就是在這上千行裡找到對的位置，插一段 JSX。

再來是特例。有幾個系統欄位需要另外向後端取選項、要接額外的事件、要顯示 loading。最快的做法是在「每個欄位都會經過」的渲染函式裡加一段 `if (是這幾個欄位)`。加了一次，就會有第二次。

最難除錯的是條件邏輯。條件算完，結果（哪個欄位隱藏、哪個變必填）是直接寫回定義裡的。定義因此同時是「設計器存下來的設定」和「畫面現在的狀態」。資料來源的請求回來時，要同時更新定義和表單的值，兩者的先後會影響驗證，最後得強制同步更新，先提交定義，驗證才拿得到新規則。

還有一件事一直讓我不太踏實：整個專案是 TypeScript strict mode，定義也有完整的型別，但定義是從 API 拿回來的。後端存了一份舊格式、少了某個欄位，型別照樣說它是合法的定義，畫面照樣在某個元件裡壞掉。

當時我把這些都歸類成技術債：檔案太大要拆、switch 要改成策略模式、特例要抽出去。一直到後來自己從零設計一套設定格式，才發現它們其實是同一個問題：**我在做一套 DSL，卻沒有用 DSL 的方式設計它。**

## 二、換個方向，從零寫一套 DSL

後來開始寫 elpis，一個給中後台用的全端框架。前兩個階段做完服務端核心和前端建置之後，遇到一個熟悉的問題：商品列表、訂單列表、客戶列表，每一頁都是搜尋列加表格加按鈕，差別只在欄位、API 和按鈕。同一間公司還常常有好幾套很像的系統，例如同時經營好幾個電商平台的店，後台八成一樣，兩成不同。

這次我決定一開始就把它當成 DSL：不寫頁面，寫一份設定，讓框架照設定把頁面長出來。

程式碼產生器和拖拉平台都想過。產生器只在第一次省力，產生出來的檔案一改就跟模板分家，之後要幫所有列表頁加一個匯出按鈕，每一頁都得手動補。拖拉平台底下其實也是一份設定，編輯器只是產生設定的工具，應該先把「設定 → 畫面」這段做穩。所以先做設定加執行時渲染。

第一個決定，是設定裡**只放靜態資料**。設定是一般的 JS 檔，可以寫註解、可以 require，但不寫函式、不寫判斷式。這條規則是從過去學到的：設定裡一旦有函式，它就不能存進資料庫、不能經過 API 傳給前端，之後也做不了編輯器。

```js
// model/business/model.js（節錄）
module.exports = {
  name: "business system",
  menu: [
    {
      key: "product",
      name: "商品管理",
      moduleType: "schema",
      schemaConfig: {
        api: "/api/proj/product",
        schema: {
          type: "object",
          properties: {
            product_name: {
              type: "string",
              label: "商品名稱",
              maxLength: 20,
              tableOption: { width: 200 },
              searchOption: { comType: "dynamicSelect", url: "/api/proj/product_enum/list" },
            },
            price: {
              type: "number",
              label: "價格",
              minimum: 0,
              tableOption: { width: 150, toFixed: 2 },
            },
          },
        },
      },
    },
  ],
};
```

欄位直接用 JSON Schema 的 type、maxLength、minimum，不自己定格式。後端的參數驗證本來就在用同一套（ajv），同一份規則之後可以同時拿來驗證表單和 API。label、tableOption 這些畫面用的欄位，ajv 6 預設會忽略。

第二個決定是**共用怎麼表達**。設定拆成兩層：model 是一類系統共用的設定，project 是某一套系統，只寫和 model 不一樣的地方。

```js
// model/business/project/pdd.js（節錄）
module.exports = {
  name: "pdd",
  menu: [
    { key: "product", name: "商品管理(pdd)" },   // 只改名稱，其他跟 model 一樣
    { key: "data", name: "數據分析", moduleType: "sider", siderConfig: { ... } }, // model 沒有，加在最後
  ],
};
```

伺服器啟動時合併一次：兩邊都有同一個 key 就遞迴合併、project 優先；只有 model 有的保留；只有 project 有的加在最後。陣列用 key 對應，不用位置，因為 lodash 照位置合併的話，pdd 的第二項「客戶管理」會蓋掉 model 的第二項「訂單管理」。也考慮過讓每個專案用展開運算子自己組，順序一眼看得到，但 model 每加一個共用選單，所有專案都要各補一行。

## 三、讓設定長出畫面

設定有了，接著是把它變成畫面。整條路大概是這樣：

```
model/*.js
   │  啟動時：project 繼承 model
   ▼
GET /api/project?proj_key=pdd          完整的專案設定
   │
   ▼
menuStore ──► 上方選單、側邊選單
   │  點選單：依 moduleType 換路由（iframe / sider / custom / schema）
   ▼
schema-view
   │  useSchema：依網址的 key 找到選單項目，拆出各元件要的 schema
   ├──► search-panel ──► schema-search-bar
   └──► table-panel  ──► schema-table ──► GET /api/proj/product/list
```

每個選單項目用 moduleType 決定點下去看到什麼，再配一個同名的 Config：iframe 配 iframeConfig，schema 配 schemaConfig。一開始想過全部攤平在同一層，但看到 path 會分不清是 iframe 的網址還是自訂頁的路由，分開之後，讀 moduleType 就知道該看哪一份。

schema 頁是最花時間的部分。一個欄位同時會出現在搜尋列、表格、之後的表單，所以它的所有設定寫在一起：資料本身、tableOption、searchOption。要刪一個欄位就刪一段，不會漏掉某個畫面。

但表格不需要知道搜尋列的設定。useSchema 會對每個元件各跑一次同一個函式，把 `tableOption` 或 `searchOption` 挑出來，統一改名成 `option`：

```js
const buildDtoSchema = (_schema, comName) => {
  const dtoSchema = { type: "object", properties: {} };
  for (const key in _schema.properties) {
    const props = _schema.properties[key];
    const option = props[`${comName}Option`];
    if (option) {                                  // 這個元件沒設定的欄位就跳過
      const dtoProps = {};
      for (const pKey in props) {
        if (pKey.indexOf("Option") < 0) dtoProps[pKey] = props[pKey];
      }
      dtoProps.option = option;
      dtoSchema.properties[key] = dtoProps;
    }
  }
  return dtoSchema;
};
```

寫完這段的時候，我想起過去那套引擎裡的一句 TODO：「參數太多，先把全部屬性傳下去，之後再重構」。那時每個元件都拿到欄位的所有屬性，看 props 也看不出它到底用了哪些。原來解法這麼簡單：依用途拆開，每個元件只拿自己那份。

搜尋列的元件用一張對照表選：

```js
const schemaItemConfig = {
  input: { component: Input },
  select: { component: Select },
  dynamicSelect: { component: DynamicSelect },
  dateRange: { component: DateRange },
};
```

每個元件對外只有 `getValue()` 和 `reset()` 兩個方法。按下搜尋時，搜尋列把所有子元件的 `getValue()` 合併起來，丟給表格重新查詢。

按鈕是最考驗「設定裡不放函式」這條規則的地方。刪除按鈕總要做事，但設定寫不了 `(row) => remove(row.product_id)`。最後拆成事件名稱和參數：

```js
rowButtons: [
  {
    label: "刪除",
    eventKey: "remove",
    eventOptions: { params: { product_id: "schema::product_id" } },
  },
],
```

table-panel 有一張 `{ remove: removeData }` 的對照表，認得的 eventKey 自己處理，不認得的往外 emit，交給頁面決定。`schema::product_id` 是一個字串約定，意思是「從這一列拿 product_id」。

往外 emit 這個設計，讓我又想起過去那幾個特例欄位。elpis 這邊，描述不了的事情都有出口：按鈕事件不認得就往外交；選單有 `moduleType: custom`，特殊頁面直接指到自己寫的元件；下拉選項要從 API 來，就在設定裡寫 `url`，元件不知道是哪支 API。引擎只認型別，不認某個特定的 key。過去的特例，其實缺的就是這樣一個出口。

中間還繞了一段路。所有專案共用同一套 API，後端得知道這次請求屬於哪個專案。一開始頁面路由用 hash 模式，網址長這樣：`/view/dashboard#/schema?proj_key=pdd`，但瀏覽器不會把 `#` 後面的東西送給伺服器，後端根本看不到 proj_key。改成 history 模式之後，proj_key 才一路從網址走到模板、再由 curl.js 放進 header、middleware 檢查、最後交給 service。模板這邊把值放在隱藏 input 的屬性裡，而不是直接印進 script，因為網址任何人都能改，直接印進去就是一個 XSS 的洞。

## 四、設定寫錯的時候，畫面只會安靜地空白

這個階段最常遇到的問題，每次的樣子都一樣：畫面空白或少一塊，console 沒有任何錯誤。

- 有子選單的項目，menuType 寫成 `"module"`，找選單的函式找不到底下的項目，點了沒反應
- 欄位名稱在 model 的 schema、API 回傳的資料、按鈕的 `schema::xxx` 三個地方改了三次，有一陣子對不上，表格那一欄空白，刪除送出空值
- 搜尋列的 v-if 判斷寫成 model 根本沒有的 searchConfig，整個搜尋列消失
- 商品名稱的下拉，有人在選項最前面加了 `{ label: "all", value: "all" }`，選了它送出 `product_name=all`，一筆都查不到。「全部」其實就是不篩選，不該是一個值，後來改成可以清空的下拉

每修一個，我就更清楚過去的 TypeScript 幫我擋掉了多少東西。對照表漏一項，它會擋；欄位名稱打錯，它會擋。elpis 沒有 TypeScript，這些全部變成執行時的空白。

但這也讓我想通了過去那件不踏實的事。TypeScript 擋的是程式碼，擋不到執行時從 API 來的資料。過去的定義存在資料庫裡，elpis 的設定寫在檔案裡，兩者都是**資料**，而資料要在進門的時候驗證。用 JSON Schema 描述「設定本身長什麼樣子」，在讀進來的那一刻檢查：型別是註冊過的、key 不重複、按鈕引用的欄位存在。錯了就直接指出是哪一個欄位，而不是等到某個畫面空白。

## 五、回頭重構那套引擎

走完這一段，再回頭看過去的表單引擎，每個痛點都有了比較清楚的答案。下面的「優化前」是依當時的寫法重新簡化的示意，不是原本的程式碼。

### 1. 定義和狀態分開

過去條件的結果寫回定義，才會有「沒變就回傳原本那份」的效能補丁，和靠強制同步更新排順序的驗證問題。

優化前：

```js
// 值一變就重算條件，把 hidden / required 寫回定義
const onValuesChange = (values) => {
  const next = applyLogic(definition, values); // 回傳一份改過的新定義
  if (next !== definition) {
    commitSync(() => onUpdateDefinition(next)); // 強制同步更新，先提交定義，驗證才讀得到新的 required
  }
  trigger();
};
```

elpis 的設定是唯讀的，useSchema 只從設定產生畫面要的東西，從不回頭改設定。重構時我會拆成三層，只有最後一層會變：

```
定義（設計器存的，唯讀）
  +
表單的值（使用者填的）
  │
  ▼
畫面狀態 = f(定義, 值)     每個欄位現在 顯示 / 必填 / 停用 與否
```

優化後：

```js
const values = useWatch({ control });
const fieldState = useMemo(() => evaluateLogic(definition, values), [definition, values]);
// fieldState = { amount: { hidden: false, required: true }, ... }
// definition 從頭到尾沒被改過，驗證規則直接讀 fieldState
```

畫面狀態不存、不寫回，也就不需要強制同步更新來排順序。要除錯時，定義是什麼、條件算出什麼，各看各的。

### 2. 屬性面板變成資料

那個上千行的 switch，做的事其實就是 elpis 搜尋列在做的事：依一份描述，決定要畫哪些輸入元件。

優化前：

```jsx
function renderAttribute(name, component) {
  switch (name) {
    case "label":
      switch (component.type) {
        case "input":
        case "select":
          return <LngInput value={component.label} onChange={...} />;
        // ...
      }
    case "canMultiple":
      // ...
    // 幾十個 case，上千行
  }
}
```

屬性面板本身也是一張表單，它的欄位定義就是「每種元件有哪些屬性」。所以每種元件的屬性也寫成 schema，屬性面板用同一個表單引擎畫。

優化後：

```js
const attributeSchemas = {
  select: {
    properties: {
      label:       { type: "string",  formOption: { comType: "lngInput" } },
      canMultiple: { type: "boolean", formOption: { comType: "switch" } },
      options:     { type: "array",   formOption: { comType: "optionsEditor" } },
    },
  },
};

<SchemaForm schema={attributeSchemas[component.type]} value={component} onChange={update} />
```

新增一個屬性，從「在上千行裡找位置插 JSX」變成「在 schema 加一行」。引擎畫自己的設定畫面，等於每天都在測試自己。

### 3. 新增元件只註冊一次

優化前，新增一種元件要照著清單改：

```
- 元件型別列舉
- 元件介面
- 屬性面板的 switch
- 設計時預覽、圖示、左側元件清單
- 填寫時的對照表
- 送出資料的欄位對照
- 條件設定的排除清單
……漏一處不一定會報錯
```

優化後，一種元件一份描述：

```js
registerComponent({
  type: "select",
  runtime: BuilderSelect,            // 填寫時
  design: DesignSelect,              // 設計器預覽
  print: PrintSelect,                // 列印
  icon: IconSelect,
  attributes: selectAttributeSchema, // 上面那份屬性 schema
  defaultValue: null,
  operators: ["=", "!=", "in"],      // 條件設定能用的比較運算子
});
```

其他地方都從「註冊了哪些元件」產生：

```js
const palette = registry.list().map(({ type, icon }) => ({ type, icon })); // 左側元件清單
const runtimeMap = Object.fromEntries(registry.list().map((c) => [c.type, c.runtime])); // 填寫時的對照表
```

沒註冊的元件不會出現在任何地方，也不會只出現在一半的地方。elpis 自己也該照做：moduleType 現在已經有路由表和兩份 pathMap 要手動對齊了。

### 4. 特例改成出口

優化前：

```jsx
function renderField(field) {
  // 每個欄位都會經過這裡，只為了少數幾個欄位多一段判斷
  if (field.key === "SYSTEM_FIELD_A" || field.key === "SYSTEM_FIELD_B") {
    return <Select options={remoteOptions} loading={loading} onChange={handleSpecialChange} />;
  }
  const Comp = componentMap[field.type];
  return <Comp {...field} />;
}
```

優化後，這些欄位就是「一般的下拉，只是選項來源寫在設定裡」，跟 elpis 的 dynamicSelect 一樣：

```js
// 定義
{ key: "SYSTEM_FIELD_A", type: "remoteSelect", dataSource: { url: "/api/options/a" } }

// 渲染器：只認型別，不認 key
const Comp = registry.get(field.type).runtime;
return <Comp field={field} />;
```

### 5. 屬性依用途拆開

優化前：

```jsx
<Comp {...field} /> // TODO: 參數太多，先把全部屬性傳下去
```

優化後，照 buildDtoSchema 的做法，欄位設定拆成 formOption、printOption、designOption，每個元件只拿自己那份：

```js
// 定義
amount: {
  type: "number",
  label: "金額",
  formOption: { comType: "number", min: 0 },
  printOption: { format: "currency" },
}

// 填寫時只拿 formOption，列印時只拿 printOption
<Comp schema={buildDtoSchema(field, "form")} />
```

那句 TODO 就可以刪了。

### 6. 定義在進門時驗證

優化前：

```ts
const definition = (await api.getForm(id)) as FormDefinition; // 型別說它合法，執行時沒人檢查
```

優化後：

```js
const validateDefinition = ajv.compile(definitionSchema); // type 的 enum 從 registry 產生

const raw = await api.getForm(id);
if (!validateDefinition(raw)) {
  throw new Error(`form definition invalid: ${ajv.errorsText(validateDefinition.errors)}`);
}
```

TypeScript 管程式碼，schema 管資料。舊格式、少欄位、沒註冊的型別，在進門時就擋下，並且指出是哪一個欄位。

### 7. 範本引用改用繼承

過去的範本表單可以被其他表單引用，引用端存一份完整副本，每個欄位帶一個旗標，記錄是範本的還是自己加的。

優化前：

```js
fields: [
  { key: "name", label: "姓名", fromTemplate: true },
  { key: "phone", label: "電話", fromTemplate: true },
  { key: "note", label: "備註", fromTemplate: false },
]
```

用 elpis 的 model + project 來看這件事：引用端只存差異，範本改了，合併時自動跟上；欄位來源也不用手動標，合併時就知道這個 key 只在範本有、兩邊都有、還是只有引用端有。

優化後：

```js
{
  extends: "template-a",
  fields: [{ key: "note", label: "備註" }], // 只寫範本沒有或要改的
  hidden: ["phone"],                        // 刪除要明確寫出來
  order: ["name", "note"],                  // 順序也是
}
```

elpis 現在還做不到「刪掉範本的欄位」和「改順序」，表單一定會遇到，所以要先想好怎麼表示，像上面把 hidden 和 order 明確寫出來，不能讓合併函式默默猜。

### 對照

| 痛點 | 優化前 | 優化後 |
| --- | --- | --- |
| 條件邏輯難除錯 | 結果寫回定義，靠強制同步更新排順序 | 定義唯讀，畫面狀態 = f(定義, 值) |
| 屬性面板 | 上千行的巢狀 switch | 每種元件一份屬性 schema，用同一個表單引擎畫 |
| 新增元件 | 照清單改好幾個地方 | registerComponent 一次，其他地方從 registry 產生 |
| 特例欄位 | 渲染函式裡判斷 key | 註冊成元件型別，選項來源寫在設定裡 |
| 屬性傳遞 | 全部屬性傳給每個元件 | 依用途拆成 formOption / printOption，只拿自己那份 |
| API 資料 | 型別斷言，執行時不檢查 | 進門時用 JSON Schema 驗證 |
| 範本引用 | 完整副本 + 來源旗標 | 只存差異，刪除和順序明確表示 |

## 六、反過來，elpis 要向過去學的

回頭看不只是挑過去的毛病。接下來 elpis 要做新增、修改表單，有幾件事過去做得比現在好。

過去整張表單是一份狀態，驗證、條件、帶入舊資料、判斷有沒有改過都在同一個地方。elpis 的搜尋列是每個子元件自己存值，用 getValue() 交出去。搜尋列欄位少、只在按下搜尋時讀值，這樣夠用；表單就不行了，欄位 A 選了某個值 B 才顯示、修改時整包帶入舊資料，都需要值集中在一起。Vue 這邊 el-form 本來就是這個模型：一個 reactive 的 model 加一份 rules。

過去被條件隱藏的欄位還是會渲染，只是用 class 藏起來，值照樣送出；另外有「隱藏時清空」的設定，從顯示變成隱藏的那一刻才清。elpis 目前是「沒寫 xxxOption 就不渲染」，放在搜尋列、表格是對的，但表單的條件顯示要先定好規則：隱藏的值到底要不要存。不能讓 v-if 或 v-show 替業務決定。

過去的排版是獨立的一份資料。elpis 的欄位順序靠 `schema.properties` 的 key 順序，而 JS 物件裡長得像整數的 key（例如 `"2024"`）會被排到最前面。現在欄位名都是英文不會碰到，但之後要拖拉排序，順序就該是明確的資料。

過去同一份定義畫出好幾種模式。elpis 的新增、修改、詳情其實是同一份欄位設定的三種模式：空表單、帶值的表單、唯讀。把模式做成參數，比複製三份元件好維護。

## 七、還沒走完的路

elpis 這邊還有不少沒做完：新增、修改表單還沒做，按鈕的 showComponent 目前只印 log；後端只篩選商品名稱，價格、庫存、建立時間送出去了但沒處理；合併函式假設陣列裡每一項都是帶 key 的物件，遇到 JSON Schema 的 `required: ["name"]` 這種字串陣列，會把字串拆成一個個字母；設定還沒有在啟動時驗證；商品資料還沒依專案分開，在一個專案刪掉的商品，另一個專案也會消失；前後端也還沒有錯誤碼約定。

其中最優先的，還是啟動時驗證。它是這一整段路反覆指向的同一件事。

## 結語

過去那套表單引擎，其實早就是一套 DSL，只是當時沒有用 DSL 的方式設計它。從零做一次 elpis，才看清楚它的痛點長在哪裡，也看清楚重構該往哪走：

- **設定唯讀，狀態另外算**：定義不改，畫面狀態每次從定義和值算出來
- **能寫成描述的就寫成描述**：元件有哪些屬性、屬性面板長怎樣，都是 schema，交給同一個引擎畫
- **一種東西只註冊一次**：元件、moduleType 都是一份描述，其他地方從它產生
- **資料在進門時驗證**：TypeScript 管程式碼，schema 管資料

DSL 做到最後，重點不是它能描述多少東西，而是兩件事：描述不了的，有沒有出口；描述錯了，能不能馬上知道。過去那套引擎兩件都沒有刻意設計，這是我這次最大的收穫。
