<template>
  <div class="quality">
    <div class="table_header">
      <el-form ref="formRef" class="form" :inline="true" :model="getDataText" size="small" @submit.prevent>
        <el-form-item>
          <el-select v-model="getDataText.operationType" :placeholder="t('report.ticketQuality.queryType')" style="width: 120px">
            <el-option v-for="item in selectType" :key="item.value" :label="item.lable" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item
          v-show="
            getDataText.operationType == 'W' ||
            getDataText.operationType == 'WD' ||
            getDataText.operationType == 'WLD'
          "
        >
          <el-input :placeholder="t('report.ticketQuality.inputOrderNo')" clearable style="width: 400px"
            v-model="getDataText.workOrder" class="input-with-select" />
        </el-form-item>
        <el-form-item
          v-show="
            getDataText.operationType == 'D' ||
            getDataText.operationType == 'WD' ||
            getDataText.operationType == 'WLD' ||
            getDataText.operationType == 'LD'
          "
        >
          <el-date-picker v-model="value1" format="YYYY-MM-DD" value-format="YYYY-MM-DD" type="daterange"
            :range-separator="t('publicText.to')" :start-placeholder="t('publicText.startDate')"
            :end-placeholder="t('publicText.endDate')" :disabled-date="disabledDate" />
        </el-form-item>
        <el-form-item
          v-show="
            getDataText.operationType == 'LD' ||
            getDataText.operationType == 'WLD'
          "
        >
          <el-select v-model="getDataText.lineNumber" :placeholder="t('report.ticketQuality.queryLine')" style="width: 160px">
            <el-option v-for="item in lineType" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getData()">{{ t('publicText.query') }}</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-tabs v-model="activeBoardType" class="board-tabs">
      <el-tab-pane :label="`${t('report.ticketQuality.singleBoard')} (${singleRows.length})`" name="single" />
      <el-tab-pane :label="`${t('report.ticketQuality.doubleBoard')} (${doubleRows.length})`" name="double" />
    </el-tabs>
    <div class="chart" :style="{ height: tableHeight1 }">
      <quality-char ref="iaSon" :echarData="echarData" :xAxisData="chartOrderNames"></quality-char>
    </div>
    <div>
      <el-table ref="tableRef" :data="pagedTableData" border :height="tableHeight" size="small"
        :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
        <el-table-column align="center" prop="OrderName" fixed :label="t('report.ticketQuality.selectWo')"
          :min-width="getColumnWidth('OrderName')" />
        <el-table-column v-for="col in dynamicColumns" :key="col" align="center" :prop="col" :label="col"
          :min-width="getColumnWidth(col)" />
      </el-table>
      <div class="block" style="margin-top: 15px">
        <el-pagination align="center" background size="small" @size-change="handleSizeChange"
          @current-change="handleCurrentChange" :current-page="currentPage" :page-size="pageSize"
          :page-sizes="[20, 50, 100, 200]" layout="total,sizes, prev, pager, next, jumper"
          :total="activeRows.length" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import qualityChar from "@/components/char/quality_char.vue";
import { XY_PCBAHisYieldControl } from "@/api/report/index";
import { GetAllValorLine } from "@/api/smtApply/changeover";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import { isDoubleSideRow, sortOperationNames } from "@/utils/operationSort";
import { useI18n } from "vue-i18n";
import { ElMessageBox, ElLoading,ElMessage } from "element-plus";
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from "vue";

const { t } = useI18n();

const tableRef = ref();
const tableHeight1 = ref("0px");
const processedRows = ref<any[]>([]);
const activeBoardType = ref<"single" | "double">("single");
const value1 = ref("");
const currentPage = ref(1);
const pageSize = ref(20);
const { tableHeight, calcTableHeight } = useTableHeight(tableRef, { minHeight: 200 });
let loadingInstance: any = null;

const getDataText = reactive({
  workOrder: "",
  startDateTime: "",
  endDateTime: "",
  lineNumber: 0,
  fixedint: 0,
  operationType: "W",
});

const selectType = [
  { lable: t("report.ticketQuality.selectWo"), value: "W" },
  { lable: t("report.ticketQuality.selectTime"), value: "D" },
  { lable: t("report.ticketQuality.realTime"), value: "F" },
  { lable: t("report.ticketQuality.timeLine"), value: "LD" },
  { lable: t("report.ticketQuality.woTime"), value: "WD" },
  { lable: t("report.ticketQuality.woLineTime"), value: "WLD" },
];

const lineType = ref<string[]>([]);

const disabledDate = (time: Date) => {
  return time.getTime() > Date.now();
};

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

const chartOrderNames = computed(() => activeRows.value.map((item: any) => item.OrderName));

const echarData = computed(() =>
  dynamicColumns.value.map((col) => ({
    name: col,
    type: "line",
    showSymbol: true,
    symbol: "circle",
    symbolSize: 6,
    smooth: true,
    connectNulls: true,
    data: activeRows.value.map((item: any) => item[col] ?? null),
  })),
);

const startLoading = () => {
  loadingInstance = ElLoading.service({ lock: true, text: "加载中~", background: "rgba(0, 0, 0, 0.2)" });
};
const endLoading = () => { loadingInstance?.close(); };

watch(value1, (value: any) => {
  if (value && value.length >= 2) {
    getDataText.startDateTime = value[0];
    getDataText.endDateTime = value[1];
  }
});

const getOrderNumbers = (orderName: unknown): number[] =>
  (String(orderName ?? "").match(/\d+/g) || []).map(Number);

const dataProse = (data: any[]) => {
  const rowMap = new Map<unknown, any>();
  data.forEach((item: any) => {
    const { OrderName, OperationName } = item;
    let row = rowMap.get(OrderName);
    if (!row) {
      row = { OrderName };
      rowMap.set(OrderName, row);
    }
    if (OperationName) {
      row[OperationName] = item.Yield;
    }
  });
  const arr = Array.from(rowMap.values()).sort((a: any, b: any) => {
    const aNums = getOrderNumbers(a.OrderName);
    const bNums = getOrderNumbers(b.OrderName);
    const len = Math.max(aNums.length, bNums.length);
    for (let i = 0; i < len; i++) {
      const diff = (aNums[i] ?? 0) - (bNums[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return String(a.OrderName ?? "").localeCompare(String(b.OrderName ?? ""));
  });
  endLoading();
  return arr;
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
  XY_PCBAHisYieldControl(getDataText).then((res: any) => {
    if (res.Success) {
      currentPage.value = 1;
      applyRows(dataProse(Array.isArray(res.Data) ? res.Data : []));
    } else {
      processedRows.value = [];
      ElMessage.error(res.Message);
    }
  });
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

const getScreenHeight1 = () => {
  const innerHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
  tableHeight1.value = (innerHeight - 210) * 0.5 + "px";
  nextTick(calcTableHeight);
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
  getScreenHeight1();
  getLineList();
  window.addEventListener("resize", getScreenHeight1, false);
});

onUnmounted(() => {
  window.removeEventListener("resize", getScreenHeight1, false);
});
</script>

<style lang="scss" scoped>
.quality {
  padding: 20px;
  .form {
    display: flex;
  }
  .board-tabs {
    margin-bottom: 4px;
  }
}
</style>
