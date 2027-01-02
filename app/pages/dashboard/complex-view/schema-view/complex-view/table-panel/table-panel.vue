<template>
  <el-card class="table-panel">
    <!-- operation panel -->
    <el-row
      v-if="tableConfig?.headerButtons?.length > 0"
      justify="end"
      class="operation-panel"
    >
      <el-button
        v-for="item in tableConfig?.headerButtons"
        :key="item.eventKey"
        v-bind="item"
        @click="operationHandler({ btnConfig: item })"
      >
        {{ item.label }}
      </el-button>
    </el-row>
    <!-- schema table (widget) -->
    <schema-table
      ref="schemaTableRef"
      :schema="tableSchema"
      :api="api"
      :api-params="apiParams"
      :buttons="tableConfig?.rowButtons ?? []"
      @operate="operationHandler"
    ></schema-table>
  </el-card>
</template>

<script setup>
import { ref, inject } from "vue";
import { ElMessageBox, ElNotification } from "element-plus";
// called from js, so the template resolver never imports their styles
import "element-plus/es/components/message-box/style/css";
import "element-plus/es/components/notification/style/css";
import $curl from "$common/curl.js";
import SchemaTable from "$pages/widgets/schema-table/schema-table.vue";

const emit = defineEmits(["operate"]);

const { api, apiParams, tableSchema, tableConfig } = inject("schemaViewData");

const schemaTableRef = ref();

/**
 * Run a header or row button: handled here when EventHandlerMap knows its
 * eventKey, otherwise passed up as `operate`.
 *
 * @param {{ btnConfig: { eventKey: string, eventOptions?: object }, rowData?: Record<string, any> }} payload
 *   rowData is only set for row buttons
 */
const operationHandler = ({ btnConfig, rowData }) => {
  const { eventKey } = btnConfig;
  if (EventHandlerMap[eventKey]) {
    EventHandlerMap[eventKey]({ btnConfig, rowData });
  } else {
    // shortcut: only logged for now (e.g. showComponent), add a handler to EventHandlerMap when one is built
    console.log(`-- [operate] ${eventKey} --`);
    emit("operate", { btnConfig, rowData });
  }
};

const removeData = async ({ btnConfig, rowData }) => {
  // 1. params lives in eventOptions, not on btnConfig
  const params = btnConfig?.eventOptions?.params;
  const removeKey = params && Object.keys(params)[0];
  const paramValue = removeKey && params[removeKey];

  // 2. "schema::<field>" means: take the value from this row's <field>
  const [source, field] =
    typeof paramValue === "string" ? paramValue.split("::") : [];
  if (!api.value || source !== "schema" || !field) {
    console.error("-- [exception] remove button config invalid --", btnConfig);
    return;
  }

  // never send a delete without an id: some backends treat it as "no filter"
  const removeValue = rowData?.[field];
  if (removeValue === undefined || removeValue === null || removeValue === "") {
    console.error(`-- [exception] row has no value for ${field} --`, rowData);
    return;
  }

  try {
    await ElMessageBox.confirm(
      `確認刪除 ${removeKey} 為 ${removeValue}？`,
      "提示",
      {
        confirmButtonText: "確認",
        cancelButtonText: "取消",
        type: "warning",
      },
    );
  } catch {
    return; // user cancelled
  }

  schemaTableRef.value?.showLoading();
  const res = await $curl({
    method: "delete",
    url: api.value,
    data: { [removeKey]: removeValue },
  });

  // 3. $curl never rejects; it shows a message only for codes 400 / 445 / 446 / 50000,
  // so timeouts and network errors would otherwise fail silently
  if (!res?.success) {
    schemaTableRef.value?.hideLoading();
    ElNotification({
      title: "刪除失敗",
      message: res?.message,
      type: "error",
    });
    return;
  }

  ElNotification({ title: "刪除成功", type: "success" });
  // keep the current page; the reload hides the loading state when it finishes
  loadTableData();
};

// not async: schema-table's loadTableData is debounced and returns before the fetch ends
const loadTableData = () => {
  schemaTableRef.value?.loadTableData();
};

defineExpose({
  loadTableData,
});

const EventHandlerMap = {
  remove: removeData,
};
</script>

<style lang="less" scoped>
.table-panel {
  flex: 1;
  margin: 10px;
  display: flex;
  flex-direction: column;
  min-height: 0;

  .operation-panel {
    margin-bottom: 10px;
  }

  :deep(.el-card__body) {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
}
</style>
