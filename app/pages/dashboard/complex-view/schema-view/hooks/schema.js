import { nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useMenuStore } from "$store/menu.js";

export const useSchema = () => {
  const route = useRoute();
  const menuStore = useMenuStore();

  const api = ref("");
  const tableSchema = ref({});
  const tableConfig = ref();
  const searchSchema = ref({});
  const searchConfig = ref();

  // { [comName]: { schema, config } }, one item per key in componentConfig
  const components = ref({});

  // construct schemaConfig for schemaView
  const buildData = () => {
    const { key, sider_key: siderKey } = route.query;

    const mItem = menuStore.findMenuItem({
      key: "key",
      value: siderKey ?? key,
    });

    if (mItem && mItem.schemaConfig) {
      const { schemaConfig: sConfig = {} } = mItem;

      const configSchema = JSON.parse(JSON.stringify(sConfig.schema));

      api.value = sConfig?.api ?? "";

      tableSchema.value = {};
      tableConfig.value = undefined;
      searchSchema.value = {};
      searchConfig.value = undefined;
      components.value = {};

      nextTick(() => {
        //construct table schema & table config
        tableSchema.value = buildDtoSchema(configSchema, "table");
        tableConfig.value = sConfig.tableConfig;

        //construct search schema & search config
        const dtoSearchSchema = buildDtoSchema(configSchema, "search");

        //handle key in query params
        for (const key in dtoSearchSchema.properties) {
          if (route.query[key] !== undefined) {
            dtoSearchSchema.properties[key].option.default = route.query[key];
          }
        }
        searchSchema.value = dtoSearchSchema;
        searchConfig.value = sConfig.searchConfig;

        //construct components = { comKey: {schema, config}}
        const { componentConfig } = sConfig;
        if (componentConfig && Object.keys(componentConfig).length > 0) {
          const dtoComponents = {};

          for (const comName in componentConfig) {
            dtoComponents[comName] = {
              schema: buildDtoSchema(configSchema, comName),
              config: componentConfig[comName], //componentConfig[comName]  ex: createForm...
            };
          }

          // output
          // dtoComponents = {
          //   createForm: {
          //     schema: {},
          //     config: {
          //       title: "",
          //       saveText: "",
          //     },
          //   },
          // }

          components.value = dtoComponents;
        }
      });
    }
  };

  // build the schema for one component (table, search...)
  const buildDtoSchema = (_schema, comName) => {
    if (!_schema?.properties) return {};

    const dtoSchema = {
      type: "object",
      properties: {},
    };

    for (const key in _schema.properties) {
      const props = _schema.properties[key];

      // skip fields this component does not use
      const option = props[`${comName}Option`];
      if (option) {
        const dtoProps = {};
        // copy every prop except the xxxOption ones into dtoProps
        for (const pKey in props) {
          if (pKey.indexOf("Option") < 0) {
            dtoProps[pKey] = props[pKey];
          }
        }
        dtoProps.option = option;

        // mark the fields listed in the schema's `required`
        if (_schema.required?.includes(key)) {
          dtoProps.option.required = true;
        }

        dtoSchema.properties[key] = dtoProps;
      }
    }

    return dtoSchema;
  };

  watch(
    // rebuild when the user changes page
    [
      () => route.query.key,
      () => route.query.sider_key,
      () => menuStore.menuList,
    ],
    () => {
      buildData();
    },
    { deep: true, immediate: true },
  );

  return {
    api,
    tableSchema,
    tableConfig,
    searchSchema,
    searchConfig,
    components,
  };
};
