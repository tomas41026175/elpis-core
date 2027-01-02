module.exports = {
  name: "pdd",
  desc: "pdd system",
  homePage: "/schema?proj_key=pdd&key=product",
  menu: [
    {
      key: "product",
      name: "商品管理(pdd)",
    },
    {
      key: "client",
      name: "客戶管理(pdd)",
      moduleType: "schema",
      schemaConfig: {
        api: "/api/client",
        schema: {},
      },
    },
    {
      key: "data",
      name: "數據分析",
      menuType: "module",
      moduleType: "sider",
      siderConfig: {
        menu: [
          {
            key: "analsys",
            name: "電商羅盤",
            menuType: "module",
            moduleType: "custom",
            customConfig: {
              path: "/todo",
            },
          },
          {
            key: "sider-search",
            name: "資訊查詢",
            menuType: "module",
            moduleType: "iframe",
            iframeConfig: {
              path: "http://www.baidu.com",
            },
          },
          {
            key: "data-categories",
            name: "資料分類",
            menuType: "group",
            subMenu: [
              {
                key: "first-stage-1",
                name: "stage-1",
                menuType: "group",
                subMenu: [
                  {
                    key: "seconed-stage-1",
                    name: "sec-stage-1",
                    menuType: "module",
                    moduleType: "custom",
                    customConfig: {
                      path: "/todo",
                    },
                  },
                  {
                    key: "tag",
                    name: "標籤",
                    menuType: "module",
                    moduleType: "schema",
                    schemaConfig: {
                      api: "/api/client",
                      schema: {},
                    },
                  },
                ],
              },
              {
                key: "first-stage-2",
                name: "stage-2",
                menuType: "module",
                moduleType: "iframe",
                iframeConfig: {
                  path: "http://www.baidu.com",
                },
              },
            ],
          },
        ],
      },
    },
    {
      key: "iframe-stage",
      name: "資訊查詢（header）",
      menuType: "module",
      moduleType: "iframe",
      iframeConfig: {
        path: "http://www.baidu.com",
      },
    },
  ],
};
