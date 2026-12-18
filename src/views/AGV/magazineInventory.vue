<template>
  <div class="p-2 magazine-inventory">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <div class="flex justify-between items-start flex-wrap">
        <el-form :model="searchForm" :inline="true" size="small" @submit.prevent>
          <el-form-item :label="t('AGV.magazineInventory.status')" class="mb-2">
            <el-select v-model="searchForm.Status" clearable style="width: 150px"
              :placeholder="t('publicText.pleaseSelect')" @change="handleSearch">
              <el-option :label="t('AGV.magazineInventory.statusAll')" value="" />
              <el-option :label="t('AGV.magazineInventory.statusPending')" value="待盘点" />
              <el-option :label="t('AGV.magazineInventory.statusDoing')" value="盘点中" />
              <el-option :label="t('AGV.magazineInventory.statusDone')" value="已完成" />
              <el-option :label="t('AGV.magazineInventory.statusCancelled')" value="已取消" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t('AGV.magazineInventory.planNo')" class="mb-2">
            <el-input v-model="searchForm.Keyword" clearable style="width: 220px"
              :placeholder="t('AGV.magazineInventory.inputPlanNo')" @clear="handleSearch"
              @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item class="mb-2">
            <el-button type="primary" @click="handleSearch">{{ t('publicText.query') }}</el-button>
            <el-button @click="handleReset">{{ t('publicText.reset') }}</el-button>
          </el-form-item>
        </el-form>
        <div class="mb-2 flex gap-2">
          <el-button size="small" :icon="Refresh" @click="getPlans">
            {{ t('AGV.magazineInventory.refresh') }}
          </el-button>
          <el-button size="small" type="primary" :icon="Plus" @click="openCreate">
            {{ t('AGV.magazineInventory.createPlan') }}
          </el-button>
        </div>
      </div>

      <el-table v-loading="listLoading" ref="listTableRef" :data="pagedPlans" size="small" :height="tableHeight"
        border fit highlight-current-row :header-cell-style="headerCellStyle">
        <el-table-column type="index" width="55" align="center" fixed :label="t('publicText.index')"
          :index="indexMethod" />
        <el-table-column :label="t('AGV.magazineInventory.planNo')" prop="PlanNo" min-width="190" fixed
          show-overflow-tooltip />
        <el-table-column :label="t('AGV.magazineInventory.type')" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.Type === '全盘' ? 'primary' : 'success'">
              {{ typeLabel(row.Type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.workOrder')" prop="WorkOrder" width="150"
          :formatter="formatCell" show-overflow-tooltip />
        <el-table-column :label="t('AGV.magazineInventory.outletPoint')" prop="OutletPoint" min-width="150"
          :formatter="formatCell" show-overflow-tooltip />
        <el-table-column :label="t('AGV.magazineInventory.status')" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTagType(row.Status)">{{ statusLabel(row.Status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.progress')" min-width="170">
          <template #default="{ row }">
            <div class="flex items-center gap-2">
              <el-progress class="flex-1" :percentage="getPercent(row.ScannedBoxes, row.TotalBoxes)"
                :stroke-width="6" :show-text="false" />
              <span class="text-xs whitespace-nowrap">
                {{ row.ScannedBoxes || 0 }} / {{ row.TotalBoxes || 0 }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.createdAt')" width="170">
          <template #default="{ row }">{{ formatDateTime(row.CreatedAt) }}</template>
        </el-table-column>
        <el-table-column :label="t('publicText.operation')" width="140" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">
              {{ t('publicText.detail') }}
            </el-button>
            <el-button v-if="canCancelInList(row)" link type="danger" size="small"
              @click="handleCancelInList(row)">
              {{ t('AGV.magazineInventory.cancel') }}
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="flex items-center justify-center h-full">
            <el-empty :description="t('AGV.magazineInventory.noData')" />
          </div>
        </template>
      </el-table>

      <div class="mt-2 flex justify-center">
        <el-pagination v-model:current-page="pageIndex" v-model:page-size="pageSize" size="small" background
          :pager-count="5" :page-sizes="[20, 50, 100]" layout="total, sizes, prev, pager, next"
          :total="plans.length" @size-change="pageIndex = 1" />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" :title="t('AGV.magazineInventory.detailTitle')"
      width="min(1200px, 94vw)" top="5vh" :close-on-click-modal="false" @closed="closeDetail">
      <div v-if="plan">
      <div class="flex justify-between items-start flex-wrap gap-2 mb-3">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-base font-semibold">{{ plan.PlanNo }}</span>
            <el-tag size="small" :type="statusTagType(plan.Status)">{{ statusLabel(plan.Status) }}</el-tag>
            <el-tag size="small" type="primary" effect="plain">{{ typeLabel(plan.Type) }}</el-tag>
          </div>
          <div class="text-xs text-gray-500 mt-1">{{ detailSubtitle }}</div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <el-button size="small" :disabled="!canCancelPlan" :title="cancelDisabledTip" @click="handleCancelPlan">
            {{ t('AGV.magazineInventory.cancel') }}
          </el-button>
          <el-button size="small" type="primary" :loading="dispatchLoading" :disabled="!canDispatchPlan"
            @click="confirmDispatch('')">
            {{ t('AGV.magazineInventory.dispatchAll') }}
          </el-button>
          <el-button size="small" :loading="finishLoading" :disabled="!canFinishPlan" @click="handleFinish">
            {{ t('AGV.magazineInventory.finish') }}
          </el-button>
        </div>
      </div>

      <div class="detail-stats">
        <div class="detail-stat">
          <span>{{ t('AGV.magazineInventory.type') }}</span>
          <b>{{ typeLabel(plan.Type) }}</b>
        </div>
        <div class="detail-stat">
          <span>{{ t('AGV.magazineInventory.outletPoint') }}</span>
          <b>{{ plan.OutletPoint || '--' }}</b>
        </div>
        <div class="detail-stat">
          <span>{{ t('AGV.magazineInventory.totalBoxes') }}</span>
          <b>{{ plan.TotalBoxes || 0 }}</b>
        </div>
        <div class="detail-stat">
          <span>{{ t('AGV.magazineInventory.agvDispatch') }}</span>
          <b :class="{ 'text-orange-500': agvFailedCount > 0 }">{{ agvSummary }}</b>
        </div>
      </div>

      <div class="flex items-center gap-3 mt-3 mb-3">
        <span class="text-xs text-gray-500">
          {{ t('AGV.magazineInventory.scanned') }}
          <b class="text-gray-700">{{ plan.ScannedBoxes || 0 }} / {{ plan.TotalBoxes || 0 }}</b>
        </span>
        <el-progress class="flex-1" :percentage="planPercent" :stroke-width="8" :show-text="false" />
        <span class="text-xs text-gray-500">{{ planPercent }}%</span>
      </div>

      <div class="flex justify-between items-center mb-2 flex-wrap gap-2">
        <span class="font-semibold">
          {{ t('AGV.magazineInventory.boxDetail') }}
          <span class="text-xs text-gray-400">（{{ boxes.length }}）</span>
        </span>
        <span class="text-xs text-gray-400">{{ t('AGV.magazineInventory.readonlyTip') }}</span>
      </div>

      <el-table v-loading="detailLoading" :data="boxes" size="small" :height="420" border
        :header-cell-style="headerCellStyle">
        <el-table-column :label="t('AGV.magazineInventory.boxNo')" min-width="160">
          <template #default="{ row }">
            <div class="font-medium">{{ row.BoxNo }}</div>
            <div class="text-xs text-gray-400">{{ row.WorkOrder || '--' }} · {{ row.Side || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.boxCategory')" width="90" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.BoxCategory === 1" size="small" effect="plain" type="primary">
              {{ t('AGV.magazineInventory.fullBox') }}
            </el-tag>
            <el-tag v-else-if="row.BoxCategory === 2" size="small" effect="plain" type="info">
              {{ t('AGV.magazineInventory.emptyBox') }}
            </el-tag>
            <span v-else class="text-gray-400">--</span>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.locationPoint')" min-width="140">
          <template #default="{ row }">
            <div>{{ row.Location || '--' }}</div>
            <div class="text-xs text-gray-400">{{ row.DestinationPoint || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.bookActual')" min-width="120">
          <template #default="{ row }">
            <div>{{ t('AGV.magazineInventory.bookQty', [row.BookQuantity ?? '--']) }}</div>
            <div :class="row.Scanned ? '' : 'text-gray-400'">
              {{ row.Scanned ? t('AGV.magazineInventory.actualQty', [row.ActualQuantity ?? '--']) : t('AGV.magazineInventory.pendingScan') }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.qtyMatched')" width="95" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.QuantityMatched === true" size="small" type="success">
              {{ t('AGV.magazineInventory.matched') }}
            </el-tag>
            <el-tag v-else-if="row.QuantityMatched === false" size="small" type="danger">
              {{ t('AGV.magazineInventory.unmatched') }}
            </el-tag>
            <span v-else class="text-gray-400">--</span>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.agvDispatch')" min-width="210">
          <template #default="{ row }">
            <el-tag size="small" :type="agvTagType(row.AgvDispatchStatus)">
              {{ agvStatusLabel(row.AgvDispatchStatus) }}
            </el-tag>
            <div v-if="row.AgvTaskNo" class="text-xs text-gray-500 mt-1">
              {{ t('AGV.magazineInventory.taskNo', [row.AgvTaskNo]) }}
            </div>
            <div v-if="row.AgvDispatchMessage" class="text-xs mt-1"
              :class="row.AgvDispatchStatus === '下发失败' ? 'text-red-500' : 'text-gray-400'">
              {{ row.AgvDispatchMessage }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('AGV.magazineInventory.timeInfo')" min-width="165">
          <template #default="{ row }">
            <div class="text-xs text-gray-500">
              {{ t('AGV.magazineInventory.dispatchTime', [formatDateTime(row.AgvDispatchedAt)]) }}
            </div>
            <div class="text-xs text-gray-500">
              {{ t('AGV.magazineInventory.scanTime', [formatDateTime(row.ScannedAt)]) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="t('publicText.operation')" width="100" align="center">
          <template #default="{ row }">
            <el-button v-if="row.AgvDispatchStatus === '下发失败'" link type="primary" size="small"
              :loading="retryingBoxNo === row.BoxNo" @click="confirmDispatch(row.BoxNo)">
              {{ t('AGV.magazineInventory.retry') }}
            </el-button>
            <span v-else class="text-xs text-gray-300">--</span>
          </template>
        </el-table-column>
        <template #empty>
          <div class="flex items-center justify-center h-full">
            <el-empty />
          </div>
        </template>
      </el-table>
      </div>
    </el-dialog>

    <el-dialog v-model="createVisible" :title="t('AGV.magazineInventory.createTitle')" width="900px"
      :close-on-click-modal="false" append-to-body>
      <el-form :model="createForm" label-width="92px" size="small" @submit.prevent>
        <el-form-item :label="t('AGV.magazineInventory.type')" required>
          <div class="type-cards">
            <div v-for="item in typeOptions" :key="item.value" class="type-card"
              :class="{ active: createForm.Type === item.value }" @click="selectType(item.value)">
              <div class="type-card-title">{{ item.label }}</div>
              <div class="type-card-desc">{{ item.desc }}</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item :label="t('AGV.magazineInventory.workOrder')" required>
          <div class="w-full">
            <div class="flex items-center gap-2 mb-2">
              <el-input v-model="woKeyword" clearable size="small" style="width: 240px"
                :disabled="createForm.Type === '全盘'"
                :placeholder="t('AGV.magazineInventory.selectWorkOrder')"
                @clear="searchWorkOrders('')" @keyup.enter="searchWorkOrders(woKeyword)" />
              <el-button size="small" :icon="Search" :loading="woLoading"
                :disabled="createForm.Type === '全盘'" @click="searchWorkOrders(woKeyword)">
                {{ t('publicText.query') }}
              </el-button>
              <span class="text-xs text-gray-400">
                {{ createForm.Type === '全盘'
                  ? t('AGV.magazineInventory.fullSelectAllTip')
                  : t('AGV.magazineInventory.selectedCount', [selectedWorkOrders.length]) }}
              </span>
            </div>
            <el-table ref="woTableRef" v-loading="woLoading" :data="workOrders" size="small" border
              :height="280" :row-key="getWorkOrderRowKey" :header-cell-style="headerCellStyle"
              @selection-change="handleWorkOrderSelectionChange">
              <el-table-column type="selection" width="45" align="center"
                :selectable="isWorkOrderSelectable" />
              <el-table-column :label="t('AGV.magazineInventory.workOrder')" prop="WorkOrder"
                min-width="150" show-overflow-tooltip />
              <el-table-column :label="t('AGV.magazineInventory.side')" prop="Side" width="80"
                align="center" :formatter="formatCell" />
              <el-table-column :label="t('AGV.magazineInventory.process')" prop="Process" width="90"
                align="center" :formatter="formatCell" />
              <el-table-column :label="t('AGV.magazineInventory.boxCountShort')" prop="BoxCount"
                width="70" align="center" :formatter="formatCell" />
              <el-table-column :label="t('AGV.magazineInventory.productName')" prop="ProductName"
                min-width="140" :formatter="formatCell" show-overflow-tooltip />
              <el-table-column :label="t('AGV.magazineInventory.productDescription')"
                prop="ProductDescription" min-width="160" :formatter="formatCell"
                show-overflow-tooltip />
              <template #empty>
                <div class="flex items-center justify-center h-full">
                  <el-empty :description="t('AGV.magazineInventory.noWorkOrders')" :image-size="60" />
                </div>
              </template>
            </el-table>
          </div>
        </el-form-item>
        <el-form-item :label="t('AGV.magazineInventory.outletPoint')" required>
          <el-select v-model="createForm.OutletPoints" multiple filterable collapse-tags
            collapse-tags-tooltip style="width: 100%" :loading="pointLoading"
            :placeholder="t('AGV.magazineInventory.selectOutletPoints')">
            <el-option v-for="point in pointList" :key="point.PointId"
              :label="point.PointName ? `${point.PointId} - ${point.PointName}` : point.PointId"
              :value="point.PointId" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">{{ t('publicText.cancel') }}</el-button>
        <el-button type="primary" :loading="createLoading" :disabled="!pointList.length" @click="handleCreate">
          {{ t('AGV.magazineInventory.confirmCreate') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Refresh, Search } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";
import { useUserStoreWithOut } from "@/stores/modules/user";
import { useTableHeight } from "@/hooks/useTableHeight";
import {
  QueryMagazineInventoryPlans,
  QueryMagazineInventoryWorkOrders,
  QueryMagazineInventoryDestinationPoints,
  CreateMagazineInventory,
  GetMagazineInventoryPlanDetail,
  DispatchMagazineInventory,
  FinishMagazineInventory,
  CancelMagazineInventory,
} from "@/api/AGV/magazineInventory";

const { t } = useI18n();
const userStore = useUserStoreWithOut();

const headerCellStyle = { backgroundColor: "#006487", color: "#fff" };

const formatCell = (_row: any, _column: any, cellValue: any) => {
  return cellValue === null || cellValue === undefined || cellValue === "" ? "--" : cellValue;
};

const formatDateTime = (value: any) => {
  return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "--";
};

const getPercent = (scanned: any, total: any) => {
  const totalNum = Number(total || 0);
  if (!totalNum) return 0;
  return Math.min(100, Math.round((Number(scanned || 0) / totalNum) * 100));
};

const statusTagType = (status: string) => {
  if (status === "待盘点") return "warning";
  if (status === "盘点中") return "primary";
  if (status === "已完成") return "success";
  return "info";
};

const statusLabel = (status: string) => {
  if (status === "待盘点") return t("AGV.magazineInventory.statusPending");
  if (status === "盘点中") return t("AGV.magazineInventory.statusDoing");
  if (status === "已完成") return t("AGV.magazineInventory.statusDone");
  if (status === "已取消") return t("AGV.magazineInventory.statusCancelled");
  return status || "--";
};

const typeLabel = (type: string) => {
  if (type === "全盘") return t("AGV.magazineInventory.typeFull");
  if (type === "抽盘") return t("AGV.magazineInventory.typeSample");
  return type || "--";
};

const agvTagType = (status: string) => {
  if (status === "已下发") return "success";
  if (status === "下发中") return "warning";
  if (status === "下发失败") return "danger";
  return "info";
};

const agvStatusLabel = (status: string) => {
  if (status === "已下发") return t("AGV.magazineInventory.agvDispatched");
  if (status === "下发中") return t("AGV.magazineInventory.agvDispatching");
  if (status === "下发失败") return t("AGV.magazineInventory.agvFailed");
  return t("AGV.magazineInventory.agvNotDispatched");
};

/* 列表 */
const listLoading = ref(false);
const plans = ref<any[]>([]);
const searchForm = reactive({ Status: "", Keyword: "" });
const pageIndex = ref(1);
const pageSize = ref(20);
const listTableRef = ref();
const { tableHeight } = useTableHeight(listTableRef, { minHeight: 200 });

const pagedPlans = computed(() => {
  const start = (pageIndex.value - 1) * pageSize.value;
  return plans.value.slice(start, start + pageSize.value);
});

const indexMethod = (index: number) => (pageIndex.value - 1) * pageSize.value + index + 1;

const getPlans = async () => {
  listLoading.value = true;
  try {
    const res: any = await QueryMagazineInventoryPlans({
      Status: searchForm.Status || "",
      Keyword: searchForm.Keyword || "",
    });
    if (res?.Success) {
      plans.value = Array.isArray(res.Data) ? res.Data : [];
      const maxPage = Math.max(1, Math.ceil(plans.value.length / pageSize.value));
      if (pageIndex.value > maxPage) pageIndex.value = maxPage;
    } else {
      plans.value = [];
      ElMessage.error(res?.Message || t("AGV.magazineInventory.queryFailed"));
    }
  } catch (e) {
    plans.value = [];
    ElMessage.error(t("AGV.magazineInventory.queryFailed"));
  } finally {
    listLoading.value = false;
  }
};

const handleSearch = () => {
  pageIndex.value = 1;
  getPlans();
};

const handleReset = () => {
  searchForm.Status = "";
  searchForm.Keyword = "";
  pageIndex.value = 1;
  getPlans();
};

// 列表无法判断 AGV 下发状态，先按待盘点且未扫码展示取消，后端最终校验
const canCancelInList = (row: any) => {
  return row.Status === "待盘点" && Number(row.ScannedBoxes || 0) === 0;
};

/* 创建盘点单 */
const createVisible = ref(false);
const createLoading = ref(false);
const createForm = reactive({
  Type: "抽盘",
  OutletPoints: [] as string[],
});
const workOrders = ref<any[]>([]);
const selectedWorkOrders = ref<any[]>([]);
const woKeyword = ref("");
const woLoading = ref(false);
const woTableRef = ref();
const pointList = ref<any[]>([]);
const pointLoading = ref(false);

const typeOptions = computed(() => [
  {
    value: "全盘",
    label: t("AGV.magazineInventory.typeFull"),
    desc: t("AGV.magazineInventory.typeFullDesc"),
  },
  {
    value: "抽盘",
    label: t("AGV.magazineInventory.typeSample"),
    desc: t("AGV.magazineInventory.typeSampleDesc"),
  },
]);

const getWorkOrderRowKey = (row: any) => `${row.WorkOrder}|${row.Side}|${row.Process}`;

const isWorkOrderSelectable = () => createForm.Type === "抽盘";

const handleWorkOrderSelectionChange = (rows: any[]) => {
  if (createForm.Type === "全盘") return;
  selectedWorkOrders.value = rows;
};

const syncFullSelection = () => {
  nextTick(() => {
    if (!woTableRef.value) return;
    woTableRef.value.clearSelection();
    if (createForm.Type === "全盘") {
      workOrders.value.forEach((row: any) => {
        woTableRef.value.toggleRowSelection(row, true);
      });
      selectedWorkOrders.value = [...workOrders.value];
    } else {
      selectedWorkOrders.value = [];
    }
  });
};

const openCreate = () => {
  createForm.Type = "抽盘";
  createForm.OutletPoints = [];
  woKeyword.value = "";
  selectedWorkOrders.value = [];
  createVisible.value = true;
  searchWorkOrders("");
  getPoints();
};

const selectType = (type: string) => {
  if (createForm.Type === type) return;
  createForm.Type = type;
  if (type === "全盘") {
    woKeyword.value = "";
    searchWorkOrders("");
  } else {
    syncFullSelection();
  }
};

const searchWorkOrders = async (keyword: string) => {
  woLoading.value = true;
  try {
    const res: any = await QueryMagazineInventoryWorkOrders({ Keyword: keyword || "" });
    if (res?.Success) {
      workOrders.value = Array.isArray(res.Data) ? res.Data : [];
    } else {
      workOrders.value = [];
      ElMessage.error(res?.Message || t("AGV.magazineInventory.loadWorkOrdersFailed"));
    }
  } catch (e) {
    workOrders.value = [];
    ElMessage.error(t("AGV.magazineInventory.loadWorkOrdersFailed"));
  } finally {
    woLoading.value = false;
    syncFullSelection();
  }
};

const getPoints = async () => {
  pointLoading.value = true;
  try {
    const res: any = await QueryMagazineInventoryDestinationPoints();
    if (res?.Success === false) {
      pointList.value = [];
      ElMessage.error(res?.Message || t("AGV.magazineInventory.loadPointsFailed"));
      return;
    }
    pointList.value = res?.Success && Array.isArray(res?.Data) ? res.Data : [];
    if (!pointList.value.length) {
      ElMessage.warning(t("AGV.magazineInventory.noDestinationPoints"));
    }
  } catch (e) {
    pointList.value = [];
    ElMessage.error(t("AGV.magazineInventory.loadPointsFailed"));
  } finally {
    pointLoading.value = false;
  }
};

const handleCreate = async () => {
  if (!pointList.value.length) {
    ElMessage.warning(t("AGV.magazineInventory.noDestinationPoints"));
    return;
  }
  const submitRows =
    createForm.Type === "全盘" ? workOrders.value : selectedWorkOrders.value;
  if (!submitRows.length) {
    ElMessage.warning(t("AGV.magazineInventory.selectWorkOrderRequired"));
    return;
  }
  if (!createForm.OutletPoints.length) {
    ElMessage.warning(t("AGV.magazineInventory.selectOutletPointRequired"));
    return;
  }
  createLoading.value = true;
  try {
    const res: any = await CreateMagazineInventory({
      Type: createForm.Type,
      WorkOrders: submitRows.map((row: any) => ({
        WorkOrder: row.WorkOrder,
        Side: row.Side,
        Process: row.Process,
      })),
      OutletPoints: createForm.OutletPoints,
      UserNo: userStore.getUserInfo || "",
    });
    if (res?.Success) {
      const createdPlans: any[] = Array.isArray(res.Data?.Plans) ? res.Data.Plans : [];
      ElMessage.success(
        res.Message ||
          (createdPlans.length > 1
            ? t("AGV.magazineInventory.createdPlans", [createdPlans.length])
            : t("AGV.magazineInventory.createSuccess"))
      );
      createVisible.value = false;
      await getPlans();
      if (createdPlans.length === 1 && createdPlans[0]?.PlanNo) {
        openDetail(createdPlans[0]);
      }
    } else {
      ElMessage.error(res?.Message || t("publicText.failure"));
    }
  } catch (e) {
    ElMessage.error(t("publicText.failure"));
  } finally {
    createLoading.value = false;
  }
};

/* 盘点单详情 */
const detailVisible = ref(false);
const detailLoading = ref(false);
const plan = ref<any>(null);
const boxes = ref<any[]>([]);
const dispatchLoading = ref(false);
const finishLoading = ref(false);
const retryingBoxNo = ref("");

const planPercent = computed(() => getPercent(plan.value?.ScannedBoxes, plan.value?.TotalBoxes));

const detailSubtitle = computed(() => {
  if (!plan.value) return "";
  const parts = [];
  if (plan.value.WorkOrder) {
    parts.push(`${t("AGV.magazineInventory.workOrder")} ${plan.value.WorkOrder}`);
  }
  parts.push(t("AGV.magazineInventory.createdInfo", [formatDateTime(plan.value.CreatedAt)]));
  return parts.join(" · ");
});

const agvDispatchedCount = computed(() => {
  return boxes.value.filter((box: any) => box.AgvDispatchStatus === "已下发").length;
});

const agvFailedCount = computed(() => {
  return boxes.value.filter((box: any) => box.AgvDispatchStatus === "下发失败").length;
});

const agvSummary = computed(() => {
  const total = boxes.value.length;
  if (!total) return "--";
  if (agvDispatchedCount.value === total) return t("AGV.magazineInventory.agvAll");
  let text = `${agvDispatchedCount.value} / ${total}`;
  if (agvFailedCount.value) {
    text += " · " + t("AGV.magazineInventory.agvFailedCount", [agvFailedCount.value]);
  }
  return text;
});

const isPlanCancellable = (planData: any, boxList: any[]) => {
  if (!planData || planData.Status !== "待盘点") return false;
  return boxList.every((box: any) => {
    const notDispatched = !box.AgvDispatchStatus || box.AgvDispatchStatus === "未下发";
    return !box.Scanned && !box.AgvTaskNo && notDispatched;
  });
};

const canCancelPlan = computed(() => isPlanCancellable(plan.value, boxes.value));

const canDispatchPlan = computed(() => {
  if (!plan.value || ["已完成", "已取消"].includes(plan.value.Status)) return false;
  return boxes.value.some((box: any) => box.AgvDispatchStatus !== "已下发");
});

const canFinishPlan = computed(() => {
  if (!plan.value || ["已完成", "已取消"].includes(plan.value.Status)) return false;
  const total = Number(plan.value.TotalBoxes || 0);
  return total > 0 && Number(plan.value.ScannedBoxes || 0) === total;
});

const cancelDisabledTip = computed(() => {
  return canCancelPlan.value ? "" : t("AGV.magazineInventory.cancelDisabledTip");
});

const openDetail = async (row: any) => {
  plan.value = { ...row };
  boxes.value = [];
  detailVisible.value = true;
  await loadDetail(row.PlanNo);
};

const closeDetail = () => {
  detailVisible.value = false;
  plan.value = null;
  boxes.value = [];
  getPlans();
};

const loadDetail = async (planNo: string) => {
  detailLoading.value = true;
  try {
    const res: any = await GetMagazineInventoryPlanDetail({ planNo });
    if (res?.Success && res.Data) {
      plan.value = res.Data.Plan || plan.value;
      boxes.value = Array.isArray(res.Data.Boxes) ? res.Data.Boxes : [];
    } else {
      ElMessage.error(res?.Message || t("AGV.magazineInventory.loadDetailFailed"));
    }
  } catch (e) {
    ElMessage.error(t("AGV.magazineInventory.loadDetailFailed"));
  } finally {
    detailLoading.value = false;
  }
};

const confirmDispatch = (boxNo: string) => {
  if (!plan.value) return;
  const target = boxNo
    ? `${t("AGV.magazineInventory.boxNo")} ${boxNo}`
    : t("AGV.magazineInventory.allBoxes");
  ElMessageBox.confirm(
    t("AGV.magazineInventory.dispatchConfirm", [plan.value.PlanNo, target]),
    t("AGV.magazineInventory.dispatchConfirmTitle"),
    {
      confirmButtonText: t("publicText.confirm"),
      cancelButtonText: t("publicText.cancel"),
      type: "warning",
    }
  )
    .then(() => doDispatch(boxNo))
    .catch(() => {});
};

const doDispatch = async (boxNo: string) => {
  if (!plan.value) return;
  if (boxNo) retryingBoxNo.value = boxNo;
  else dispatchLoading.value = true;
  try {
    const res: any = await DispatchMagazineInventory({
      PlanNo: plan.value.PlanNo,
      BoxNo: boxNo || "",
      UserNo: userStore.getUserInfo || "",
    });
    if (res?.Success) {
      ElMessage.success(res.Message || t("AGV.magazineInventory.dispatchSuccess"));
    } else {
      ElMessage.error(res?.Message || t("AGV.magazineInventory.dispatchPartialFail"));
    }
    await loadDetail(plan.value.PlanNo);
    getPlans();
  } catch (e) {
    ElMessage.error(t("publicText.failure"));
  } finally {
    dispatchLoading.value = false;
    retryingBoxNo.value = "";
  }
};

const handleFinish = async () => {
  if (!plan.value || !canFinishPlan.value) return;
  finishLoading.value = true;
  try {
    const res: any = await FinishMagazineInventory({
      PlanNo: plan.value.PlanNo,
      UserNo: userStore.getUserInfo || "",
    });
    if (res?.Success) {
      ElMessage.success(res.Message || t("AGV.magazineInventory.finishSuccess"));
      await loadDetail(plan.value.PlanNo);
      getPlans();
    } else {
      ElMessage.error(res?.Message || t("AGV.magazineInventory.finishNotAll"));
    }
  } catch (e) {
    ElMessage.error(t("publicText.failure"));
  } finally {
    finishLoading.value = false;
  }
};

const cancelPlan = async (planNo: string, fromDetail: boolean) => {
  try {
    const res: any = await CancelMagazineInventory({
      PlanNo: planNo,
      UserNo: userStore.getUserInfo || "",
    });
    if (res?.Success) {
      ElMessage.success(res.Message || t("AGV.magazineInventory.cancelSuccess"));
      if (fromDetail) await loadDetail(planNo);
      getPlans();
    } else {
      ElMessage.error(res?.Message || t("publicText.failure"));
    }
  } catch (e) {
    ElMessage.error(t("publicText.failure"));
  }
};

const confirmCancel = (planNo: string, fromDetail: boolean) => {
  ElMessageBox.confirm(
    t("AGV.magazineInventory.cancelConfirm", [planNo]) +
      " " +
      t("AGV.magazineInventory.cancelTip"),
    t("AGV.magazineInventory.cancelTitle"),
    {
      confirmButtonText: t("publicText.confirm"),
      cancelButtonText: t("publicText.cancel"),
      type: "warning",
    }
  )
    .then(() => cancelPlan(planNo, fromDetail))
    .catch(() => {});
};

const handleCancelPlan = () => {
  if (!plan.value || !canCancelPlan.value) return;
  confirmCancel(plan.value.PlanNo, true);
};

const handleCancelInList = async (row: any) => {
  try {
    const res: any = await GetMagazineInventoryPlanDetail({ planNo: row.PlanNo });
    if (!res?.Success || !res.Data) {
      ElMessage.error(res?.Message || t("AGV.magazineInventory.loadDetailFailed"));
      return;
    }
    if (!isPlanCancellable(res.Data.Plan, res.Data.Boxes || [])) {
      ElMessage.warning(t("AGV.magazineInventory.cancelDisabledTip"));
      return;
    }
    confirmCancel(row.PlanNo, false);
  } catch (e) {
    ElMessage.error(t("AGV.magazineInventory.loadDetailFailed"));
  }
};

onMounted(() => {
  getPlans();
});
</script>

<style scoped>
.detail-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  background: var(--el-border-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  overflow: hidden;
}

.detail-stat {
  background: #fbfdfe;
  padding: 8px 12px;
}

.detail-stat span {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 3px;
}

.detail-stat b {
  font-size: 13px;
  font-weight: 500;
}

.type-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
}

.type-card {
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  padding: 9px 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.type-card:hover {
  border-color: #006487;
}

.type-card.active {
  border-color: #006487;
  background: #e6f2f6;
}

.type-card-title {
  font-size: 13px;
  font-weight: 600;
}

.type-card-desc {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 3px;
}

@media (max-width: 900px) {
  .detail-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
