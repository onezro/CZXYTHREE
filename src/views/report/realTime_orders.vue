<template>
  <div class="smtinstpro">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <el-form ref="formRef" :model="getDataText" :inline="true" @submit.prevent size="small">
        <el-form-item class="mb-2">
          <el-select v-model="getDataText.operationType" :placeholder="t('report.realTimeOrders.queryType')" style="width: 120px">
            <el-option v-for="item in selectType" :key="item.value" :label="item.lable" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item class="mb-2"
          v-show="getDataText.operationType == 'W' || getDataText.operationType == 'WD' || getDataText.operationType == 'WLD'">
          <el-input v-model="getDataText.workOrder" clearable :placeholder="t('report.realTimeOrders.inputOrderNo')"
            style="width: 400px" />
        </el-form-item>
        <el-form-item class="mb-2"
          v-show="getDataText.operationType == 'D' || getDataText.operationType == 'WD' || getDataText.operationType == 'WLD' || getDataText.operationType == 'LD'">
          <el-date-picker style="width: 200px" v-model="value1" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :disabled-date="disabledDate"
            type="daterange" range-separator="-" :start-placeholder="t('publicText.startDate')"
            :end-placeholder="t('publicText.endDate')" />
        </el-form-item>
        <el-form-item class="mb-2"
          v-show="getDataText.operationType == 'LD' || getDataText.operationType == 'WLD'">
          <el-select style="width: 200px" v-model="getDataText.lineNumber" :placeholder="t('report.realTimeOrders.queryLine')">
            <el-option v-for="item in lineType" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item class="mb-2">
          <el-select style="width: 200px" v-model="qtyType" @change="qtyChange">
            <el-option v-for="item in qtyList" :key="item.value" :label="item.lable" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item class="mb-2">
          <el-button type="primary" @click="getData">{{ t('publicText.query') }}</el-button>
        </el-form-item>
      </el-form>
      <el-tabs v-model="activeBoardType" class="board-tabs">
        <el-tab-pane :label="`${t('report.realTimeOrders.singleBoard')} (${singleRows.length})`" name="single" />
        <el-tab-pane :label="`${t('report.realTimeOrders.doubleBoard')} (${doubleRows.length})`" name="double" />
      </el-tabs>
      <el-table ref="tableRef" :data="pagedTableData" :height="tableHeight" border stripe size="small" style="width: 100%"
        :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
        <el-table-column align="center" prop="OrderName" fixed :label="t('report.realTimeOrders.workOrder')"
          :min-width="getColumnWidth('OrderName')" />
        <el-table-column v-for="col in dynamicColumns" :key="col" align="center" :prop="col" :label="col"
          :min-width="getColumnWidth(col)" />
      </el-table>
      <div class="block" style="margin-top: 8px">
        <el-pagination background :size="'small'" @size-change="handleSizeChange" @current-change="handleCurrentChange"
          :current-page="currentPage" :page-size="pageSize" :page-sizes="[20, 50, 100, 200]"
          layout="total,sizes, prev, pager, next, jumper" :total="activeRows.length" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { XY_PCBAHisQTYControl } from "@/api/report/index";
import { GetAllValorLine } from "@/api/smtApply/changeover";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import { isDoubleSideRow, sortOperationNames } from "@/utils/operationSort";
import { useI18n } from "vue-i18n";
import { ElLoading, ElMessageBox, ElMessage } from "element-plus";
import { ref, reactive, computed, watch, onMounted } from "vue";

const { t } = useI18n();

const tableRef = ref();
const processedRows = ref<any[]>([]);
const tableData = ref<any[]>([]);
const activeBoardType = ref<"single" | "double">("single");
const { tableHeight } = useTableHeight(tableRef, { minHeight: 200 });
const currentPage = ref(1);
const pageSize = ref(20);
const value1 = ref<any[]>([]);
const qtyType = ref("all");
let loadingInstance: any = null;

const getDataText = reactive({
  workOrder: "",
  startDateTime: "",
  endDateTime: "",
  lineNumber: "",
  fixedint: 0,
  operationType: "W",
});

const selectType = [
  { lable: t("report.realTimeOrders.selectWo"), value: "W" },
  { lable: t("report.realTimeOrders.selectTime"), value: "D" },
  { lable: t("report.realTimeOrders.realTime"), value: "F" },
  { lable: t("report.realTimeOrders.timeLine"), value: "LD" },
  { lable: t("report.realTimeOrders.woTime"), value: "WD" },
  { lable: t("report.realTimeOrders.woLineTime"), value: "WLD" },
];

const lineType = ref<string[]>([]);

const qtyList = [
  { lable: t("report.realTimeOrders.totalCount"), value: "all" },
  { lable: t("report.realTimeOrders.passCount"), value: "pass" },
  { lable: t("report.realTimeOrders.failCount"), value: "fail" },
];

const singleRows = computed(() => processedRows.value.filter((row) => !isDoubleSideRow(row)));
const doubleRows = computed(() => processedRows.value.filter((row) => isDoubleSideRow(row)));
const activeRows = computed(() => (activeBoardType.value === "single" ? singleRows.value : doubleRows.value));
const dynamicColumns = computed(() => {
  const operationSet = new Set<string>();
  activeRows.value.forEach((row) => {
    Object.keys(row).forEach((key) => {
      if (key !== "OrderName") operationSet.add(key);
    });
  });
  return sortOperationNames(Array.from(operationSet));
});

const { getColumnWidth } = useTableColumnWidth(tableRef, activeRows);

const pagedTableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return activeRows.value.slice(start, end);
});

const disabledDate = (time: Date) => {
  return time.getTime() > Date.now();
};

const startLoading = () => {
  loadingInstance = ElLoading.service({
    lock: true,
    text: "加载中~",
    background: "rgba(0, 0, 0, 0.2)",
  });
};

const endLoading = () => {
  loadingInstance?.close();
};

const getOrderNumbers = (orderName: unknown): number[] =>
  (String(orderName ?? "").match(/\d+/g) || []).map(Number);

const dataProse = (data: any[], type: string) => {
  const rowMap = new Map<unknown, any>();
  data.forEach((item: any) => {
    const { OrderName, OperationName } = item;
    let row = rowMap.get(OrderName);
    if (!row) {
      row = { OrderName };
      rowMap.set(OrderName, row);
    }
    if (OperationName) {
      row[OperationName] = item[type];
    }
  });
  return Array.from(rowMap.values()).sort((a: any, b: any) => {
    const aNums = getOrderNumbers(a.OrderName);
    const bNums = getOrderNumbers(b.OrderName);
    const len = Math.max(aNums.length, bNums.length);
    for (let i = 0; i < len; i++) {
      const diff = (aNums[i] ?? 0) - (bNums[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return String(a.OrderName ?? "").localeCompare(String(b.OrderName ?? ""));
  });
};

const applyRows = (rows: any[]) => {
  processedRows.value = rows;
  const hasSingle = rows.some((row) => !isDoubleSideRow(row));
  const hasDouble = rows.some((row) => isDoubleSideRow(row));
  if (activeBoardType.value === "single" && !hasSingle && hasDouble) {
    activeBoardType.value = "double";
  } else if (activeBoardType.value === "double" && !hasDouble && hasSingle) {
    activeBoardType.value = "single";
  }
};

const getData = () => {
  XY_PCBAHisQTYControl(getDataText).then((res: any) => {
    if (res.Success) {
      currentPage.value = 1;
      tableData.value = Array.isArray(res.Data) ? res.Data : [];
      if (qtyType.value == "all") {
        applyRows(dataProse(tableData.value, "sns"));
      } else if (qtyType.value == "pass") {
        applyRows(dataProse(tableData.value, "sns2"));
      } else if (qtyType.value == "fail") {
        applyRows(dataProse(tableData.value, "sns3"));
      } else {
        applyRows(dataProse(tableData.value, "sns"));
      }
    } else {
      tableData.value = [];
      processedRows.value = [];
      ElMessage.error(res.Message);
    }
  });
};

const qtyChange = (value: string) => {
  if (value == "all") {
    applyRows(dataProse(tableData.value, "sns"));
  } else if (value == "pass") {
    applyRows(dataProse(tableData.value, "sns2"));
  } else if (value == "fail") {
    applyRows(dataProse(tableData.value, "sns3"));
  }
};

watch(activeBoardType, () => {
  currentPage.value = 1;
});

const handleSizeChange = (val: number) => {
  currentPage.value = 1;
  pageSize.value = val;
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
};

const getLineList = () => {
  GetAllValorLine({}).then((res: any) => {
    lineType.value =
      res && res.Success && Array.isArray(res.Data)
        ? res.Data.map((item: any) => item.line).filter(Boolean)
        : [];
  }).catch(() => {
    lineType.value = [];
  });
};

onMounted(() => {
  getLineList();
});

watch(value1, (value) => {
  if (value && value.length > 0) {
    getDataText.startDateTime = value[0];
    getDataText.endDateTime = value[1];
  } else {
    getDataText.startDateTime = "";
    getDataText.endDateTime = "";
  }
});

watch(() => getDataText.operationType, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    getDataText.workOrder = "";
    value1.value = [];
    getDataText.lineNumber = "";
    getDataText.fixedint = 0;
  }
});
</script>

<style lang="scss" scoped>
.smtinstpro {
  padding: 8px;
  .board-tabs {
    margin-bottom: 4px;
  }
}
</style>
