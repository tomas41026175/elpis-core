export default {
  model: "dashboard",
  name: "",
  desc: "",
  icon: "",
  homePage: "", // path of the project's home page
  // header menu
  menu: [
    {
      key: "", // unique in the menu; a project item overrides the model item with the same key
      name: "", // menu name
      menuType: "", // enum group / module

      // menuType === group
      subMenu: [
        {
          // recursive: same fields as a menu item
        },
      ],
      moduleType: "", // enum: sider / iframe / schema / custom, when menuType === module

      // moduleType === sider
      siderConfig: {
        menu: [
          {
            // recursive: same fields as a menu item (without moduleType === sider)
          },
        ],
      },

      // moduleType === iframe
      iframeConfig: {
        path: "", // iframe path
      },

      // moduleType === custom
      customConfig: {},

      // moduleType === schema
      schemaConfig: {
        api: "", // data source API, RESTful
        schema: {
          // JSON Schema of one record
          type: "object",
          properties: {
            key: {
              ...schema,
              type: "", // data type, e.g. string
              label: "", // display name
              // string config in table
              tableOption: {
                ...elTableColumnConfig, // statuble el-table-column config
                visiable: true,
              },
            },
          },
        },
        tableConfig: {
          headerButtons: [],
          rowButtons: [],
        },
        searchConfig: {}, // search bar config
        components: {},
      },
    },
  ],
};
