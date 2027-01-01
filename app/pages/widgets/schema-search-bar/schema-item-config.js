import Input from "./complex-view/input/input.vue";
import Select from "./complex-view/select/select.vue";
import DynamicSelect from "./complex-view/dynamicSelect/dynamicSelect.vue";
import DateRange from "./complex-view/date-range/date-range.vue";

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
  dateRange: {
    component: DateRange,
  },
};

export default schemaItemConfig;
