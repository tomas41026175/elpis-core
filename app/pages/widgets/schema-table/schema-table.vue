<template>
  <div class="schema-table">
    <el-table
      v-if="schema && schema.properties"
      v-loading="loading"
      :data="tableData"
      height="100%"
      class="table"
    >
      <template v-for="(schemaItem, key) in schema.properties">
        <el-table-column
          v-if="schemaItem.option.visible !== false"
          :key="key"
          :prop="key"
          :label="schemaItem.label"
          v-bind="schemaItem.option"
        ></el-table-column>
      </template>
      <el-table-column
        v-if="buttons?.length > 0"
        label="操作"
        fixed="right"
        :width="operationWidth"
      >
        <template #default="scope">
          <el-button
            v-for="item in buttons"
            :key="item.eventKey"
            link
            v-bind="item"
            @click="operationHandler({ btnConfig: item, rowData: scope.row })"
          >
            {{ item.label }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-row justify="end" class="pagination">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :page-sizes="[10, 20, 50, 100, 200]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="onPageSizeChange"
        @current-change="onCurrentPageChange"
      ></el-pagination>
    </el-row>
  </div>
</template>

<script setup>
import { ref, toRefs, computed, watch, onMounted, onBeforeUnmount } from "vue";
import $curl from "$common/curl.js";

/**
 * Column options, passed on to el-table-column.
 * @typedef {Partial<import("element-plus").TableColumnCtx> & { visible?: boolean }} ColumnOption
 */

/**
 * One table field.
 * @typedef {object} SchemaField
 * @property {string} type data type, e.g. string
 * @property {string} label display name
 * @property {ColumnOption} option column config
 */

/**
 * JSON Schema of one record.
 * @typedef {object} TableSchema
 * @property {"object"} type
 * @property {Record<string, SchemaField>} properties fields by key
 */

/**
 * Button config, other fields are passed on to el-button.
 * @typedef {Partial<import("element-plus").ButtonProps> & {
 *   label: string,
 *   eventKey: string,
 *   eventOptions?: Record<string, any>,
 * }} ButtonConfig
 */

// ---------- props / emits ----------

const props = defineProps({
  /** table fields */
  schema: {
    type: /** @type {import("vue").PropType<TableSchema>} */ (Object),
    default: () => ({}),
  },
  /** table data source api */
  api: { type: String, default: "" },

  /** extra query params of the list request, e.g. search conditions */
  apiParams: { type: Object, default: () => ({}) },

  /** buttons in the operation column */
  buttons: {
    type: /** @type {import("vue").PropType<ButtonConfig[]>} */ (Array),
    default: () => [],
  },
});

const { schema, api, buttons, apiParams } = toRefs(props);

const emit = defineEmits(["operate"]);

// ---------- state ----------

const loading = ref(false);
const tableData = ref([]);
const currentPage = ref(1);
const pageSize = ref(50);
const total = ref(0);

const operationWidth = computed(() =>
  (buttons.value ?? []).reduce(
    (pre, cur) => pre + (cur.label ?? "").length * 18,
    50,
  ),
);

// ---------- data loading ----------

/** Back to the first page with the default size, then reload. */
const initData = () => {
  currentPage.value = 1;
  pageSize.value = 50;
  loadTableData();
};

let timerId = null;

const clearTimer = () => {
  clearTimeout(timerId);
  timerId = null;
};
/** Debounced reload: calls within 100 ms end up as one request. */
const loadTableData = () => {
  clearTimeout(timerId);
  timerId = setTimeout(async () => {
    timerId = null;
    await fetchTableData();
  }, 100);
};

// id of the latest request, used to drop responses that arrive late
let requestId = 0;

const fetchTableData = async () => {
  if (!api.value || !schema.value?.properties) return;

  const id = ++requestId;
  showLoading();

  // request table data
  const res = await $curl({
    method: "get",
    url: `${api.value}/list`,
    query: {
      ...apiParams.value,
      page: currentPage.value,
      size: pageSize.value,
    },
  });

  // a newer request has started, it also owns the loading state
  if (id !== requestId) return;

  hideLoading();

  if (!res || !res.success || !Array.isArray(res.data)) {
    tableData.value = [];
    total.value = 0;
    return;
  }

  tableData.value = buildTableData(res.data);
  total.value = res.metaData?.total ?? 0;

  // deleting the last row of the last page leaves an empty page: step back to the new last page
  const lastPage = Math.max(1, Math.ceil(total.value / pageSize.value));
  if (tableData.value.length === 0 && currentPage.value > lastPage) {
    currentPage.value = lastPage;
    loadTableData();
  }
};

/**
 * Shape the rows from the API for display, e.g. round numbers by `option.toFixed`.
 *
 * @param {Record<string, any>[]} listData - Rows from the API
 * @returns {Record<string, any>[]} The same rows, changed in place
 */
const buildTableData = (listData) => {
  if (!schema.value?.properties) return listData;

  return listData.map((rowData) => {
    for (const dKey in rowData) {
      const schemaItem = schema.value.properties[dKey];

      // handle to fix
      if (typeof schemaItem?.option?.toFixed === "number") {
        const value = rowData[dKey];
        if (typeof value === "number") {
          rowData[dKey] = value.toFixed(schemaItem.option.toFixed);
        }
      }
    }
    return rowData;
  });
};

const showLoading = () => {
  loading.value = true;
};

const hideLoading = () => {
  loading.value = false;
};

// ---------- event handlers ----------

const operationHandler = ({ btnConfig, rowData }) => {
  emit("operate", { btnConfig, rowData });
};

const onPageSizeChange = async (value) => {
  pageSize.value = value;
  loadTableData();
};

const onCurrentPageChange = async (value) => {
  currentPage.value = value;
  loadTableData();
};

defineExpose({
  initData,
  loadTableData,
  showLoading,
  hideLoading,
});

// ---------- lifecycle ----------

// reload from page 1 when the page switches to another schema or api
watch(
  [schema, api, apiParams],
  () => {
    initData();
  },
  { deep: true },
);

onMounted(() => {
  initData();
});

onBeforeUnmount(clearTimer);
</script>

<style lang="less" scoped>
.schema-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;

  .table {
    flex: 1;
    min-height: 0;
  }

  .pagination {
    margin: 10px 0px;
    text-align: right;
  }
}
</style>
