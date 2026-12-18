<template>
    <div class="p-2">
        <el-card shadow="always" :body-style="{ padding: '8px' }">
            <el-form ref="searchFormRef" :model="searchForm"  :inline="true" :size="'small'"
                @submit.prevent>
                <el-form-item :label="t('report.prepRoomRackStock.groupOrder')" prop="GroupOrder" class="mb-2">
                    <el-input v-model="searchForm.GroupOrder" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputGroupOrder')" />
                </el-form-item>
                <!-- <el-form-item :label="t('report.prepRoomRackStock.mesWorkOrder')" prop="MesWorkOrder" class="mb-2">
                    <el-input v-model="searchForm.MesWorkOrder" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputMesWorkOrder')" />
                </el-form-item>
                <el-form-item :label="t('report.prepRoomRackStock.productCode')" prop="ProductCode" class="mb-2">
                    <el-input v-model="searchForm.ProductCode" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputProductCode')" />
                </el-form-item>
                <el-form-item :label="t('report.prepRoomRackStock.productionOrder')" prop="ProductionOrder"
                    class="mb-2">
                    <el-input v-model="searchForm.ProductionOrder" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputProductionOrder')" />
                </el-form-item> -->
                <el-form-item :label="t('report.prepRoomRackStock.rackNo')" prop="RackNo" class="mb-2">
                    <el-input v-model="searchForm.RackNo" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputRackNo')" />
                </el-form-item>
                <el-form-item :label="t('report.prepRoomRackStock.rackStatus')" prop="RackStatus" class="mb-2">
                    <el-select v-model="searchForm.RackStatus" clearable style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.selectRackStatus')" @change="handleSearch">
                        <el-option :label="t('report.prepRoomRackStock.rackStatusEmpty')" value="空料架" />
                        <el-option :label="t('report.prepRoomRackStock.rackStatusReady')" value="备料完成" />
                        <el-option :label="t('report.prepRoomRackStock.rackStatusPending')" value="待退料" />
                    </el-select>
                </el-form-item>
                <el-form-item :label="t('report.prepRoomRackStock.inboundTime')" prop="InboundTime" class="mb-2">
                    <el-date-picker style="width: 330px;" v-model="inboundTimeRange" type="datetimerange"
                        range-separator="-" :start-placeholder="t('publicText.startDate')"
                        :end-placeholder="t('publicText.endDate')" value-format="YYYY-MM-DD HH:mm:ss"
                        :shortcuts="shortcuts1" :default-time="[
                            new Date(2000, 1, 1, 0, 0, 0),
                            new Date(2000, 1, 1, 23, 59, 59),
                        ]" :clearable="false" @change="handleInboundTimeChange" />
                </el-form-item>
                <el-form-item :label="t('report.prepRoomRackStock.storageLocation')" prop="StorageLocation"
                    class="mb-2">
                    <el-input v-model="searchForm.StorageLocation" clearable @clear="handleSearch"
                        @keyup.enter="handleSearch" style="width: 200px"
                        :placeholder="t('report.prepRoomRackStock.inputStorageLocation')" />
                </el-form-item>
                <el-form-item class="mb-2">
                    <el-button type="primary" @click="handleSearch">{{ t("publicText.query") }}</el-button>
                    <el-button @click="handleReset">{{ t("publicText.reset") }}</el-button>
                </el-form-item>
            </el-form>

            <el-table :data="tableData" size="small" ref="eltableRef" :style="{ width: '100%' }" :height="tableHeight"
                border fit highlight-current-row
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="60">
                    <template #default="scope">
                        <span>{{ scope.$index + pageObj.pageSize * (pageObj.currentPage - 1) + 1 }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="RackNo" :label="t('report.prepRoomRackStock.rackNo')" sortable
                    :min-width="getColumnWidth('RackNo')" show-overflow-tooltip fixed="left" />
                <el-table-column prop="GroupOrder" :label="t('report.prepRoomRackStock.groupOrder')" sortable
                    :min-width="getColumnWidth('GroupOrder')">
                    <template #default="{ row }">
                        <span v-if="row.GroupOrder" class="cell-link" :title="row.GroupOrder"
                            @click="goPrepareMaterials(row)">{{ row.GroupOrder }}</span>
                        <span v-else>/</span>
                    </template>
                </el-table-column>
                <!-- <el-table-column prop="MesWorkOrder" :label="t('report.prepRoomRackStock.mesWorkOrder')" sortable
                    :min-width="getColumnWidth('MesWorkOrder')">
                    <template #default="{ row }">
                        <span v-if="row.MesWorkOrder" class="cell-link" :title="row.MesWorkOrder"
                            @click="openDetail(row)">{{ row.MesWorkOrder }}</span>
                        <span v-else>/</span>
                    </template>
                </el-table-column>
                <el-table-column prop="ProductCode" :label="t('report.prepRoomRackStock.productCode')" sortable
                    :min-width="getColumnWidth('ProductCode')">
                    <template #default="{ row }">
                        <span v-if="row.ProductCode" class="cell-link" :title="row.ProductCode"
                            @click="openDetail(row)">{{ row.ProductCode }}</span>
                        <span v-else>/</span>
                    </template>
                </el-table-column>
                <el-table-column prop="ProductSpec" :label="t('report.prepRoomRackStock.productSpec')" sortable
                    :min-width="getColumnWidth('ProductSpec')">
                    <template #default="{ row }">
                        <span v-if="row.ProductSpec" class="cell-link" :title="row.ProductSpec"
                            @click="openDetail(row)">{{ row.ProductSpec }}</span>
                        <span v-else>/</span>
                    </template>
                </el-table-column>
                <el-table-column prop="ProductionOrder" :label="t('report.prepRoomRackStock.productionOrder')" sortable
                    :min-width="getColumnWidth('ProductionOrder')">
                    <template #default="{ row }">
                        <span v-if="row.ProductionOrder" class="cell-link" :title="row.ProductionOrder"
                            @click="openDetail(row)">{{ row.ProductionOrder }}</span>
                        <span v-else>/</span>
                    </template>
                </el-table-column> -->
                <el-table-column prop="RackStatus" :label="t('report.prepRoomRackStock.rackStatus')" sortable
                    align="center" :min-width="getColumnWidth('RackStatus')">
                    <template #default="{ row }">
                        <el-tag v-if="row.RackStatus" :type="getRackStatusTagType(row.RackStatus)" size="small">
                            {{ row.RackStatus }}
                        </el-tag>
                        <span v-else>/</span>
                    </template>
                </el-table-column>
               
                <el-table-column prop="StorageLocation" :label="t('report.prepRoomRackStock.storageLocation')" sortable
                    :min-width="getColumnWidth('StorageLocation')" show-overflow-tooltip />
                <el-table-column prop="VoltagePercent" :label="t('report.prepRoomRackStock.battery')"
                    align="center" width="90" sortable>
                    <template #default="{ row }">
                        <el-tooltip effect="dark" placement="top">
                            <template #content>
                                {{ t('report.prepRoomRackStock.batteryTime') }}：
                                {{ row.BatteryTime ? formatDate(row.BatteryTime) : "-" }}
                            </template>
                            <span>{{ formatBattery(row) }}</span>
                        </el-tooltip>
                    </template>
                </el-table-column>
                 <el-table-column prop="InboundTime" :label="t('report.prepRoomRackStock.inboundTime')" sortable
                    :sort-orders="['ascending', 'descending']" :min-width="getColumnWidth('InboundTime')">
                    <template #default="{ row }">
                        {{ formatDate(row.InboundTime) }}
                    </template>
                </el-table-column>
                <el-table-column :label="t('report.prepRoomRackStock.reelInfo')" width="170" align="center"
                    fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link size="small" @click="openMaterials(row)">
                            {{ t('report.prepRoomRackStock.viewMaterials') }}
                        </el-button>
                    </template>
                </el-table-column>
                <template #empty>
                    <div class="flex items-center justify-center h-100%">
                        <el-empty />
                    </div>
                </template>
            </el-table>

            <div class="mt-2">
                <el-pagination :size="'small'" background @size-change="handleSizeChange"
                    @current-change="handleCurrentChange" :pager-count="5" :current-page="pageObj.currentPage"
                    :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50, 100, 200, 500]"
                    layout="total, sizes, prev, pager, next" :total="total" />
            </div>
        </el-card>

        <!-- 料架明细 -->
        <el-dialog v-model="detailVisible" :title="detailTitle" width="900px" append-to-body>
            <div v-loading="detailLoading" class="detail-wrapper">
                <div v-if="detailData.RackNo" class="mb-2">
                    <span class="detail-label">{{ t('report.prepRoomRackStock.rackNo') }}：</span>
                    <span>{{ detailData.RackNo }}</span>
                    <span class="detail-label ml-4">{{ t('report.prepRoomRackStock.groupOrder') }}：</span>
                    <span>{{ detailData.GroupOrder || "/" }}</span>
                </div>
                <el-table :data="detailLines" size="small" border max-height="420" ref="detailTableRef"
                    :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                    <el-table-column prop="GroupOrder" :label="t('report.prepRoomRackStock.groupOrder')"
                        :min-width="getDetailColumnWidth('GroupOrder')" show-overflow-tooltip />
                    <el-table-column prop="MesWorkOrder" :label="t('report.prepRoomRackStock.mesWorkOrder')"
                        :min-width="getDetailColumnWidth('MesWorkOrder')" show-overflow-tooltip />
                    <el-table-column prop="ProductCode" :label="t('report.prepRoomRackStock.productCode')"
                        :min-width="getDetailColumnWidth('ProductCode')" show-overflow-tooltip />
                    <el-table-column prop="ProductSpec" :label="t('report.prepRoomRackStock.productSpec')"
                        :min-width="getDetailColumnWidth('ProductSpec')" show-overflow-tooltip />
                    <el-table-column prop="ProductionOrderNo" :label="t('report.prepRoomRackStock.productionOrderNo')"
                        :min-width="getDetailColumnWidth('ProductionOrderNo')" show-overflow-tooltip />
                    <el-table-column prop="ProductionOrderRow" :label="t('report.prepRoomRackStock.productionOrderRow')"
                        :min-width="getDetailColumnWidth('ProductionOrderRow')" align="center" />
                    <template #empty>
                        <el-empty :description="t('report.prepRoomRackStock.noLines')" :image-size="80" />
                    </template>
                </el-table>
            </div>
            <template #footer>
                <el-button @click="detailVisible = false">{{ t('publicText.close') }}</el-button>
            </template>
        </el-dialog>

        <!-- 料盘信息 -->
        <el-dialog v-model="materialsVisible" :title="materialsTitle" width="95%" append-to-body :close-on-click-modal="false" :align-center="true">
            <div v-loading="materialsLoading" class="materials-wrapper">
                <el-table :data="materials" size="small" border max-height="480" ref="materialsTableRef"
                    :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                    <el-table-column prop="ReelId" :label="t('report.prepRoomRackStock.reelId')" fixed
                        :min-width="getMaterialsColumnWidth('ReelId')" show-overflow-tooltip />
                    <el-table-column prop="MaterialPn" :label="t('report.prepRoomRackStock.materialPn')"
                        :min-width="getMaterialsColumnWidth('MaterialPn')" show-overflow-tooltip />
                    <el-table-column prop="MaterialPnName" :label="t('report.prepRoomRackStock.materialPnName')"
                        :min-width="getMaterialsColumnWidth('MaterialPnName')" show-overflow-tooltip />
                    <el-table-column prop="MaterialPnDesc" :label="t('report.prepRoomRackStock.materialPnDesc')"
                        :min-width="getMaterialsColumnWidth('MaterialPnDesc')" show-overflow-tooltip />
                    <el-table-column prop="Qty" :label="t('report.prepRoomRackStock.qty')"
                        :min-width="getMaterialsColumnWidth('Qty')" align="center" />
                    <el-table-column prop="BatchId" :label="t('report.prepRoomRackStock.batchId')"
                        :min-width="getMaterialsColumnWidth('BatchId')" show-overflow-tooltip />
                    <el-table-column prop="CellId" :label="t('report.prepRoomRackStock.cellId')"
                        :min-width="getMaterialsColumnWidth('CellId')" align="center" show-overflow-tooltip />
                    <el-table-column prop="GroupOrder" :label="t('report.prepRoomRackStock.groupOrder')"
                        :min-width="getMaterialsColumnWidth('GroupOrder')" show-overflow-tooltip />
                    <!-- <el-table-column prop="MesWorkOrder" :label="t('report.prepRoomRackStock.mesWorkOrder')"
                        :min-width="getMaterialsColumnWidth('MesWorkOrder')" show-overflow-tooltip />
                    <el-table-column prop="ProductCode" :label="t('report.prepRoomRackStock.productCode')"
                        :min-width="getMaterialsColumnWidth('ProductCode')" show-overflow-tooltip />
                    <el-table-column prop="ProductSpec" :label="t('report.prepRoomRackStock.productSpec')"
                        :min-width="getMaterialsColumnWidth('ProductSpec')" show-overflow-tooltip />
                    <el-table-column prop="ProductionOrder" :label="t('report.prepRoomRackStock.productionOrder')"
                        :min-width="getMaterialsColumnWidth('ProductionOrder')" show-overflow-tooltip /> -->
                    <el-table-column prop="PreparationNo" :label="t('report.prepRoomRackStock.preparationNo')"
                        :min-width="getMaterialsColumnWidth('PreparationNo')" show-overflow-tooltip />
                    <el-table-column prop="SupplierName" :label="t('report.prepRoomRackStock.supplierName')"
                        :min-width="getMaterialsColumnWidth('SupplierName')" show-overflow-tooltip />
                    <el-table-column prop="IssueTime" :label="t('report.prepRoomRackStock.issueTime')"
                        :min-width="getMaterialsColumnWidth('IssueTime')">
                        <template #default="{ row }">
                            {{ formatDate(row.IssueTime) }}
                        </template>
                    </el-table-column>
                    <template #empty>
                        <el-empty :description="t('report.prepRoomRackStock.noMaterials')" :image-size="80" />
                    </template>
                </el-table>
            </div>
            <template #footer>
                <el-button @click="materialsVisible = false">{{ t('publicText.close') }}</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import {
    QueryPrepRoomRackStockPage,
    QueryPrepRoomRackStockDetail,
    QueryPrepRoomRackStockMaterials,
} from "@/api/report/index";
import { shortcuts1 } from "@/utils/dataMenu";
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

const { t } = useI18n();
const router = useRouter();

const eltableRef = ref();
const { tableHeight, calcTableHeight } = useTableHeight(eltableRef);
const tableData = ref<any[]>([]);
const total = ref(0);

const inboundTimeRange = ref<any[]>([]);

const searchForm = reactive({
    GroupOrder: "",
    MesWorkOrder: "",
    ProductCode: "",
    ProductionOrder: "",
    RackNo: "",
    RackStatus: "",
    InboundTimeStart: "",
    InboundTimeEnd: "",
    StorageLocation: "",
});

const pageObj = reactive({
    currentPage: 1,
    pageSize: 50,
});

// 料架明细弹窗
const detailVisible = ref(false);
const detailLoading = ref(false);
const detailTitle = ref("");
const detailData = ref<any>({});
const detailLines = ref<any[]>([]);

// 料盘信息弹窗
const materialsVisible = ref(false);
const materialsLoading = ref(false);
const materialsTitle = ref("");
const materials = ref<any[]>([]);

const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === "1900-01-01T00:00:00") return "";
    return dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss");
};

// 剩余电量百分比，未查到（null）时留空
const formatBattery = (row: any) => {
    const val = row.VoltagePercent;
    if (val == null || val === "") return "";
    return `${val}%`;
};

const getRackStatusTagType = (status: string) => {
    if (status === "备料完成") return "success";
    if (status === "待退料") return "warning";
    return "info";
};

const { getColumnWidth } = useTableColumnWidth(eltableRef, tableData, {
    excludeLabels: [t("publicText.index")],
});

// 弹窗表格列宽自适应
const detailTableRef = ref();
const { getColumnWidth: getDetailColumnWidth } = useTableColumnWidth(detailTableRef, detailLines);
const materialsTableRef = ref();
const { getColumnWidth: getMaterialsColumnWidth } = useTableColumnWidth(materialsTableRef, materials);

const handleInboundTimeChange = (val: any[]) => {
    searchForm.InboundTimeStart = val?.[0] || "";
    searchForm.InboundTimeEnd = val?.[1] || "";
};

const getFilterParams = () => ({
    GroupOrder: searchForm.GroupOrder || "",
    MesWorkOrder: searchForm.MesWorkOrder || "",
    ProductCode: searchForm.ProductCode || "",
    ProductionOrder: searchForm.ProductionOrder || "",
    RackNo: searchForm.RackNo || "",
    RackStatus: searchForm.RackStatus || "",
    InboundTimeStart: searchForm.InboundTimeStart || null,
    InboundTimeEnd: searchForm.InboundTimeEnd || null,
    StorageLocation: searchForm.StorageLocation || "",
});

const getData = () => {
    const params = {
        ...getFilterParams(),
        PageIndex: pageObj.currentPage,
        PageSize: pageObj.pageSize,
    };
    QueryPrepRoomRackStockPage(params)
        .then((res: any) => {
            if (res.Success && res.Data && Array.isArray(res.Data.rows)) {
                tableData.value = res.Data.rows;
                total.value = res.Data.total || 0;
            } else {
                tableData.value = [];
                total.value = 0;
                ElMessage.warning(res.Message || t("message.queryFailure"));
            }
        })
        .catch(() => {
            tableData.value = [];
            total.value = 0;
        })
        .finally(() => {
            calcTableHeight();
        });
};

const handleSearch = () => {
    pageObj.currentPage = 1;
    getData();
};

// 点击工单组跳转工单备料页面，并带上工单组编码直接查询
const goPrepareMaterials = (row: any) => {
    const groupOrder = (row.GroupOrder || "").split(",")[0].trim();
    if (!groupOrder) return;
    router.push({
        path: "/Scheduling/generatePrepare",
        query: { WOGroup: groupOrder },
    });
};

const openDetail = (row: any) => {
    if (!row.RackNo) return;
    detailTitle.value = `${t("report.prepRoomRackStock.detailTitle")}（${row.RackNo}）`;
    detailData.value = {};
    detailLines.value = [];
    detailVisible.value = true;
    detailLoading.value = true;
    QueryPrepRoomRackStockDetail({ RackNo: row.RackNo })
        .then((res: any) => {
            if (res.Success && res.Data) {
                detailData.value = res.Data;
                detailLines.value = Array.isArray(res.Data.Lines) ? res.Data.Lines : [];
            } else {
                ElMessage.warning(res.Message || t("message.queryFailure"));
            }
        })
        .catch(() => {
            // 请求拦截器已统一提示错误
        })
        .finally(() => {
            detailLoading.value = false;
        });
};

const openMaterials = (row: any) => {
    if (!row.RackNo) return;
    materialsTitle.value = `${t("report.prepRoomRackStock.materialsTitle")}（${row.RackNo}）`;
    materials.value = [];
    materialsVisible.value = true;
    materialsLoading.value = true;
    QueryPrepRoomRackStockMaterials({ RackNo: row.RackNo })
        .then((res: any) => {
            if (res.Success) {
                materials.value = Array.isArray(res.Data) ? res.Data : [];
            } else {
                ElMessage.warning(res.Message || t("message.queryFailure"));
            }
        })
        .catch(() => {
            // 请求拦截器已统一提示错误
        })
        .finally(() => {
            materialsLoading.value = false;
        });
};

const handleReset = () => {
    inboundTimeRange.value = [];
    searchForm.GroupOrder = "";
    searchForm.MesWorkOrder = "";
    searchForm.ProductCode = "";
    searchForm.ProductionOrder = "";
    searchForm.RackNo = "";
    searchForm.RackStatus = "";
    searchForm.InboundTimeStart = "";
    searchForm.InboundTimeEnd = "";
    searchForm.StorageLocation = "";
    pageObj.currentPage = 1;
    pageObj.pageSize = 50;
    getData();
};

const handleSizeChange = (val: number) => {
    pageObj.pageSize = val;
    pageObj.currentPage = 1;
    getData();
};

const handleCurrentChange = (val: number) => {
    pageObj.currentPage = val;
    getData();
};

watch(inboundTimeRange, (newVal) => {
    handleInboundTimeChange(newVal);
});

onMounted(() => {
    getData();
});
</script>

<style lang="scss" scoped>
.el-pagination {
    justify-content: center;
}

// 表头为深色背景，排序箭头改用高对比度颜色：未排序半透明白，升/降序用亮黄色
:deep(.el-table__header) {
    th .caret-wrapper .sort-caret.ascending {
        border-bottom-color: rgba(255, 255, 255, 0.45);
    }

    th .caret-wrapper .sort-caret.descending {
        border-top-color: rgba(255, 255, 255, 0.45);
    }

    th.ascending .caret-wrapper .sort-caret.ascending {
        border-bottom-color: #ffd04b;
    }

    th.descending .caret-wrapper .sort-caret.descending {
        border-top-color: #ffd04b;
    }
}

.cell-link {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--el-color-primary);
    cursor: pointer;
}

.cell-link:hover {
    text-decoration: underline;
}

.detail-wrapper {
    min-height: 120px;
}

.detail-label {
    font-weight: 600;
}

.materials-wrapper {
    min-height: 120px;
}
</style>
