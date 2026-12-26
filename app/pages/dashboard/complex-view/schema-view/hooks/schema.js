import { nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useMenuStore } from "$store/menu.js";

export const useSchema = () => {
  const route = useRoute();
  const menuStore = useMenuStore();

  const api = ref("");
  const tableSchema = ref({});
  const tableConfig = ref({});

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

      nextTick(() => {
        tableSchema.value = buildDtoSchema(configSchema, "table");
        tableConfig.value = sConfig.tableConfig;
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
      const option = props[`${comName}Option`];

      // skip fields this component does not use
      if (option) {
        const dtoProps = {};
        // copy every prop except the xxxOption ones into dtoProps
        for (const pKey in props) {
          if (pKey.indexOf("Option") < 0) {
            dtoProps[pKey] = props[pKey];
          }
        }
        dtoProps.option = option;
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
  };
};
