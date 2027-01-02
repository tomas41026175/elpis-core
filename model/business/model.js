module.exports = {
  model: "dashboard",
  name: "business system",
  menu: [
    {
      key: "product",
      name: "商品管理",
      menuType: "module",
      moduleType: "schema",
      schemaConfig: {
        api: "/api/proj/product",
        schema: {
          type: "object",
          properties: {
            product_id: {
              type: "string",
              label: "商品 ID",
              tableOption: {
                width: 300,
                "show-overflow-tooltip": true,
              },
            },
            product_name: {
              type: "string",
              label: "商品名稱",
              maxLength: 20,
              minLength: 2,
              tableOption: {
                width: 200,
              },
              searchOption: {
                comType: "dynamicSelect",
                url: "/api/proj/product_enum/list",
              },
            },
            price: {
              type: "number",
              label: "價格",
              minimum: 0,
              tableOption: {
                width: 150,
                toFixed: 2,
              },
              searchOption: {
                comType: "select",
                enumList: [
                  {
                    label: "$ 39",
                    value: 39,
                  },
                  {
                    label: "$ 46.35",
                    value: 46.35,
                  },
                  {
                    label: "$ 53.7",
                    value: 53.7,
                  },
                ],
              },
            },
            inventory: {
              type: "number",
              label: "庫存",
              minimum: 0,
              tableOption: {
                width: 150,
              },
              searchOption: { comType: "input" },
            },
            create_time: {
              type: "string",
              label: "建立時間",
              tableOption: {},
              searchOption: { comType: "dateRange", format: "YYYY-MM-DD" },
            },
          },
        },
        tableConfig: {
          headerButtons: [
            {
              label: "新增商品",
              eventKey: "showComponent",
              eventOption: {
                comName: "createForm",
              },
              type: "primary",
              plain: true,
            },
          ],
          rowButtons: [
            {
              label: "修改",
              eventKey: "showComponent",
              eventOption: {
                comName: "editForm",
              },
              type: "warning",
            },
            {
              label: "刪除",
              eventKey: "remove",
              type: "danger",
              eventOption: {
                params: {
                  product_id: "schema::product_id",
                },
              },
            },
          ],
        },
        componentConfig: {
          createForm: {
            title: "新增商品",
            saveText: "新增商品",
          },
        },
      },
    },
    {
      key: "order",
      name: "訂單管理",
      menuType: "module",
      moduleType: "custom",
      customConfig: {
        path: "/todo",
      },
    },
    {
      key: "client",
      name: "客戶管理",
      menuType: "module",
      moduleType: "custom",
      customConfig: {
        path: "/todo",
      },
    },
  ],
};
