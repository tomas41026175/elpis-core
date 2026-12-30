import Input from "./complex-view/input/input.vue";
import Select from "./complex-view/select/select.vue";
import DynamicSelect from "./complex-view/dynamicSelect/dynamicSelect.vue";

const schemaItemConfig = {
  input: {
    component: Input,
  },
  select: {
    component: Select,
  },
  dynamicSelect: {
    component: DynamicSelect,
  },
};

export default schemaItemConfig;
