/**
 * @typedef {object} MenuItem
 * @property {string} key - unique in the menu
 * @property {string} name
 * @property {"group" | "module"} menuType
 * @property {MenuItem[]} [subMenu] - when menuType === "group"
 * @property {"sider" | "iframe" | "schema" | "custom"} [moduleType]
 * @property {{ menu: MenuItem[] }} [siderConfig]
 * @property {{ path: string }} [iframeConfig]
 * @property {{ path: string }} [customConfig]
 * @property {{ api: string, schema: object, tableConfig?: object, searchConfig?: object, componentConfig?: object }} [schemaConfig]
 */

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
                ...elTableColumnConfig, // suitable el-table-column config
                toFixed: 0, // round numbers to this many decimals
                visible: true, // default => true ( none or false no display)
              },
              searchOption: {
                ...elementComponentConfig,
                comType: "", // component type  input/ select ....
                default: "", // default value

                // comType = select
                enumList: [],

                // comType = dynamicSelect
                url: "",
              },
              // one xxxOption per component, xxx = key in componentConfig, e.g. createForm => createFormOption
              createFormOption: {
                ...elementComponentConfig,
                comType: "",
                visible: true,
                disabled: false,
                default: "",

                // comType === 'select'
                enumList: [],
              },
            },
          },
          required: [],
        },
        tableConfig: {
          headerButtons: [
            {
              label: "",
              eventKey: "",
              eventOption: {
                // eventKey ==='showComponent'
                comName: "",

                // when event key === 'remove, edit...'
                params: {
                  //  paramKey = param's Key
                  // rowValueKey === params value (when format === schema :xxx search pair string in table) use for remove target item
                  paramKey: rowValueKey,
                },
              },
              ...elButtonConfig,
            },
          ],
          rowButtons: [
            { label: "", eventKey: "", eventOption: {}, ...elButtonConfig },
          ],
        },
        searchConfig: {}, // search bar config
        componentConfig: {
          createForm: {
            title: "",
            saveText: "",
          },
          // support user custom extend
        },
      },
    },
  ],
};
