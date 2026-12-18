<template>
    <div class="p-2">
        <el-card shadow="always" :body-style="{ padding: '8px' }">
            <div class="flex justify-between">
                <el-form ref="searchFormRef" :model="searchForm" label-width="auto" :inline="true" :size="'small'"
                    @submit.prevent>
                    <el-form-item :label="t('report.magazineStockReport.time')" prop="TimeRange" class="mb-2">
                        <el-date-picker style="width: 330px;" v-model="queryTime" type="datetimerange"
                            range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"
                            value-format="YYYY-MM-DD HH:mm:ss" :shortcuts="shortcuts1" :default-time="[
                                new Date(2000, 1, 1, 0, 0, 0),
                                new Date(2000, 1, 1, 23, 59, 59),
                            ]" :clearable="false"
                            @change="handleDateRangeChange" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.productionOrderNo')" prop="ProductionOrderNo"
                        class="mb-2">
                        <el-input v-model="searchForm.ProductionOrderNo" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputProductionOrderNo')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.productionOrderRow')" prop="ProductionOrderRow"
                        class="mb-2">
                        <el-input v-model="searchForm.ProductionOrderRow" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch"
                            style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputProductionOrderRow')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.productCode')" prop="ProductCode" class="mb-2">
                        <el-input v-model="searchForm.ProductCode" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputProductCode')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.productSpec')" prop="ProductSpec" class="mb-2">
                        <el-input v-model="searchForm.ProductSpec" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputProductSpec')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.bomVersion')" prop="BomVersion" class="mb-2">
                        <el-input v-model="searchForm.BomVersion" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputBomVersion')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.workOrderNo')" prop="WorkOrderNo" class="mb-2">
                        <el-input v-model="searchForm.WorkOrderNo" clearable
                            @clear="handleSearch" @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputWorkOrderNo')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.workOrderQuantity')" class="mb-2">
                        <el-input-number v-model="searchForm.WorkOrderQuantityMin" :min="0" :precision="0"
                            :controls="false" style="width: 100px"
                            :placeholder="t('report.magazineStockReport.min')" />
                        <span style="margin: 0 4px">-</span>
                        <el-input-number v-model="searchForm.WorkOrderQuantityMax" :min="0" :precision="0"
                            :controls="false" style="width: 100px"
                            :placeholder="t('report.magazineStockReport.max')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.containerNo')" prop="ContainerNo" class="mb-2">
                        <el-input v-model="searchForm.ContainerNo" clearable @clear="handleSearch"
                            @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputContainerNo')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.panelQuantityRange')" class="mb-2">
                        <el-input-number v-model="searchForm.PanelQuantityMin" :min="0" :precision="0" :controls="false"
                            style="width: 100px"
                            :placeholder="t('report.magazineStockReport.min')" />
                        <span style="margin: 0 4px">-</span>
                        <el-input-number v-model="searchForm.PanelQuantityMax" :min="0" :precision="0" :controls="false"
                            style="width: 100px"
                            :placeholder="t('report.magazineStockReport.max')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.warehouse')" prop="Warehouse" class="mb-2">
                        <el-select v-model="searchForm.Warehouse" clearable style="width: 140px"
                            :placeholder="t('report.magazineStockReport.selectWarehouse')">
                            <el-option label="Magazine" value="Magazine" />
                        </el-select>
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.storageLocation')" prop="StorageLocation"
                        class="mb-2">
                        <el-input v-model="searchForm.StorageLocation" clearable @clear="handleSearch"
                            @keyup.enter="handleSearch" style="width: 180px"
                            :placeholder="t('report.magazineStockReport.inputStorageLocation')" />
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.side')" prop="Side" class="mb-2">
                        <el-select v-model="searchForm.Side" clearable
                            style="width: 140px" :placeholder="t('report.magazineStockReport.selectSide')">
                            <el-option label="TOP" value="TOP" />
                            <el-option label="BOT" value="BOT" />
                        </el-select>
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.registeredOperation')" prop="RegisteredOperation"
                        class="mb-2">
                        <el-select v-model="searchForm.RegisteredOperation" clearable
                            style="width: 180px"
                            :placeholder="t('report.magazineStockReport.selectRegisteredOperation')"
                            @change="handleFilterChange">
                            <el-option label="AOI" value="AOI" />
                            <el-option label="ICT" value="ICT" />
                        </el-select>
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.completedOperation')" prop="CompletedOperation"
                        class="mb-2">
                        <el-select v-model="searchForm.CompletedOperation" clearable
                            style="width: 180px"
                            :placeholder="t('report.magazineStockReport.selectCompletedOperation')"
                            @change="handleFilterChange">
                            <el-option label="ICT-TOP" value="ICT-TOP" />
                            <el-option label="AOI-BOT" value="AOI-BOT" />
                            <el-option label="AOI-TOP" value="AOI-TOP" />
                        </el-select>
                    </el-form-item>
                    <el-form-item :label="t('report.magazineStockReport.containerStatus')" class="mb-2">
                        <el-select v-model="searchForm.ContainerStatus" clearable style="width: 140px"
                            :placeholder="t('report.magazineStockReport.selectContainerStatus')"
                            @change="handleFilterChange">
                            <el-option :label="t('report.magazineStockReport.containerStatusFull')" value="有料框" />
                            <el-option :label="t('report.magazineStockReport.containerStatusEmpty')" value="空料框" />
                        </el-select>
                    </el-form-item>
                    <el-form-item class="mb-2">
                        <el-button type="primary" @click="handleSearch">{{ t("publicText.query") }}</el-button>
                        <el-button @click="handleReset">{{ t("publicText.reset") }}</el-button>
                        <el-button type="success" icon="Download" :loading="exporting" @click="handleExport">
                            {{ t("publicText.export") }}
                        </el-button>
                    </el-form-item>
                </el-form>
            </div>

            <el-table :data="tableData" size="small" ref="eltableRef" :style="{ width: '100%' }" :height="tableHeight"
                border fit highlight-current-row
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="60">
                    <template #default="scope">
                        <span>{{ scope.$index + pageObj.pageSize * (pageObj.currentPage - 1) + 1 }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="WorkOrderNo" :label="t('report.magazineStockReport.workOrderNo')"
                    :min-width="getColumnWidth('WorkOrderNo')" show-overflow-tooltip fixed="left" />
                <el-table-column prop="Side" align="center" :label="t('report.magazineStockReport.side')"
                    :min-width="getColumnWidth('Side')" show-overflow-tooltip />
                <el-table-column prop="WorkOrderQuantity" align="center"
                    :label="t('report.magazineStockReport.workOrderQuantity')"
                    :min-width="getColumnWidth('WorkOrderQuantity')" show-overflow-tooltip />
                <el-table-column prop="ProductCode" :label="t('report.magazineStockReport.productCode')"
                    :min-width="getColumnWidth('ProductCode')" show-overflow-tooltip />
                <el-table-column prop="ProductSpec" :label="t('report.magazineStockReport.productSpec')"
                    :min-width="getColumnWidth('ProductSpec')" show-overflow-tooltip />
                <el-table-column prop="BomVersion" align="center" :label="t('report.magazineStockReport.bomVersion')"
                    :min-width="getColumnWidth('BomVersion')" show-overflow-tooltip />
                <el-table-column prop="ProductionOrderNo"
                    :label="t('report.magazineStockReport.productionOrderNo')"
                    :min-width="getColumnWidth('ProductionOrderNo')" show-overflow-tooltip />
                <el-table-column prop="ProductionOrderRow" align="center"
                    :label="t('report.magazineStockReport.productionOrderRow')"
                    :min-width="getColumnWidth('ProductionOrderRow')" show-overflow-tooltip />
                <el-table-column prop="ContainerNo" :label="t('report.magazineStockReport.containerNo')"
                    :min-width="getColumnWidth('ContainerNo')" show-overflow-tooltip />
                <el-table-column prop="RegisteredOperation" :label="t('report.magazineStockReport.registeredOperation')"
                    :min-width="getColumnWidth('RegisteredOperation')" show-overflow-tooltip />
                <el-table-column prop="CompletedOperation" :label="t('report.magazineStockReport.completedOperation')"
                    :min-width="getColumnWidth('CompletedOperation')" show-overflow-tooltip />
                <el-table-column prop="InboundTime" :label="t('report.magazineStockReport.inboundTime')"
                    :min-width="getColumnWidth('InboundTime')">
                    <template #default="{ row }">
                        {{ formatDate(row.InboundTime) }}
                    </template>
                </el-table-column>
                <el-table-column prop="ContainerStatus" align="center"
                    :label="t('report.magazineStockReport.containerStatus')"
                    :min-width="getColumnWidth('ContainerStatus')">
                    <template #default="{ row }">
                        <el-tag v-if="getContainerStatusKey(row.ContainerStatus)"
                            :type="getContainerStatusTagType(row.ContainerStatus)" size="small">
                            {{ getContainerStatusLabel(row.ContainerStatus) }}
                        </el-tag>
                        <span v-else>{{ row.ContainerStatus ?? "" }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="PanelQuantity" align="center"
                    :label="t('report.magazineStockReport.panelQuantity')"
                    :min-width="getColumnWidth('PanelQuantity')" show-overflow-tooltip />
                <el-table-column prop="Warehouse" :label="t('report.magazineStockReport.warehouse')"
                    :min-width="getColumnWidth('Warehouse')" show-overflow-tooltip />
                <el-table-column prop="StorageLocation" :label="t('report.magazineStockReport.storageLocation')"
                    :min-width="getColumnWidth('StorageLocation')" show-overflow-tooltip fixed="right" />
                <el-table-column :label="t('publicText.operation')" width="120" align="center" fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link size="small" @click="handleViewPanelCodes(row)">
                            {{ t('report.magazineStockReport.viewPanelCodes') }}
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

        <el-dialog v-model="panelCodesVisible" :title="panelCodesTitle" width="480px">
            <div v-loading="panelCodesLoading" class="panel-codes-wrapper">
                <div v-if="panelCodes.length" class="panel-codes-list">
                    <el-tag v-for="(code, index) in panelCodes" :key="index" type="info" size="large">
                        {{ code }}
                    </el-tag>
                </div>
                <el-empty v-else-if="!panelCodesLoading" :image-size="80"
                    :description="t('report.magazineStockReport.panelCodesEmpty')" />
            </div>
            <template #footer>
                <el-button @click="panelCodesVisible = false">{{ t('publicText.close') }}</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import {
    QueryMagazineStockReportPage,
    QueryPanelCodes,
    ExportMagazineStockReport,
} from "@/api/report/index";
import { shortcuts1 } from "@/utils/dataMenu";
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const loading = ref(false);
const exporting = ref(false);
const eltableRef = ref();
const { tableHeight, calcTableHeight } = useTableHeight(eltableRef);
const tableData = ref<any[]>([]);
const total = ref(0);

// 板编码弹窗
const panelCodesVisible = ref(false);
const panelCodesLoading = ref(false);
const panelCodes = ref<string[]>([]);
const panelCodesTitle = ref("");

const queryTime = ref<any[]>([]);

const searchForm = reactive({
    ProductionOrderNo: "",
    ProductionOrderRow: "",
    ProductCode: "",
    ProductSpec: "",
    BomVersion: "",
    WorkOrderNo: "",
    WorkOrderQuantityMin: null as number | null,
    WorkOrderQuantityMax: null as number | null,
    ContainerNo: "",
    PanelQuantityMin: null as number | null,
    PanelQuantityMax: null as number | null,
    Warehouse: "",
    StorageLocation: "",
    Side: "",
    RegisteredOperation: "",
    CompletedOperation: "",
    StartTime: "",
    EndTime: "",
    ContainerStatus: "",
});

const pageObj = reactive({
    currentPage: 1,
    pageSize: 50,
});

const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === "1900-01-01T00:00:00") return "";
    return dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss");
};

// 框状态：有料框 / 空料框 / 待核实，兼容后端返回的中英文枚举值，未知值原样展示
const getContainerStatusKey = (status: any) => {
    if (status == null) return "";
    const value = String(status).trim().toLowerCase();
    if (["empty", "blank", "空", "空料框", "emptycontainer"].includes(value)) return "empty";
    if (["full", "loaded", "hasmaterial", "有料", "有料框", "material"].includes(value)) return "full";
    if (["pending", "verify", "toverify", "unverified", "tobeconfirmed", "待核实", "状态异常"].includes(value)) return "pending";
    return "";
};

const getContainerStatusLabel = (status: any) => {
    const key = getContainerStatusKey(status);
    if (key === "empty") return t("report.magazineStockReport.containerStatusEmpty");
    if (key === "full") return t("report.magazineStockReport.containerStatusFull");
    if (key === "pending") return t("report.magazineStockReport.containerStatusPending");
    return status == null ? "" : String(status);
};

const getContainerStatusTagType = (status: any) => {
    const key = getContainerStatusKey(status);
    if (key === "full") return "success";
    if (key === "pending") return "warning";
    return "info";
};

const { getColumnWidth } = useTableColumnWidth(eltableRef, tableData, {
    excludeLabels: [t("publicText.index")],
});

const handleDateRangeChange = (val: any[]) => {
    searchForm.StartTime = val?.[0] || "";
    searchForm.EndTime = val?.[1] || "";
};

// 筛选条件变化后重置页码并重新查询
const handleFilterChange = () => {
    pageObj.currentPage = 1;
    getData();
};

// 数量最小值不能大于最大值
const validateRanges = () => {
    const pairs: [number | null, number | null][] = [
        [searchForm.WorkOrderQuantityMin, searchForm.WorkOrderQuantityMax],
        [searchForm.PanelQuantityMin, searchForm.PanelQuantityMax],
    ];
    for (const [min, max] of pairs) {
        if (min != null && max != null && Number(min) > Number(max)) {
            ElMessage.warning(t("report.magazineStockReport.rangeInvalid"));
            return false;
        }
    }
    return true;
};

// 查询与导出使用相同的筛选条件（字符串传空串，数量和时间不筛选时传 null）
// 框状态不选时传空串，表示不按框状态筛选
const getFilterParams = () => ({
    ContainerStatus: searchForm.ContainerStatus || "",
    ProductionOrderNo: searchForm.ProductionOrderNo || "",
    ProductionOrderRow: searchForm.ProductionOrderRow || "",
    ProductCode: searchForm.ProductCode || "",
    ProductSpec: searchForm.ProductSpec || "",
    BomVersion: searchForm.BomVersion || "",
    WorkOrderNo: searchForm.WorkOrderNo || "",
    WorkOrderQuantityMin: searchForm.WorkOrderQuantityMin ?? null,
    WorkOrderQuantityMax: searchForm.WorkOrderQuantityMax ?? null,
    ContainerNo: searchForm.ContainerNo || "",
    PanelQuantityMin: searchForm.PanelQuantityMin ?? null,
    PanelQuantityMax: searchForm.PanelQuantityMax ?? null,
    Warehouse: searchForm.Warehouse || "",
    StorageLocation: searchForm.StorageLocation || "",
    Side: searchForm.Side || "",
    RegisteredOperation: searchForm.RegisteredOperation || "",
    CompletedOperation: searchForm.CompletedOperation || "",
    StartTime: searchForm.StartTime || null,
    EndTime: searchForm.EndTime || null,
});

const getData = () => {
    loading.value = true;
    const params = {
        ...getFilterParams(),
        PageIndex: pageObj.currentPage,
        PageSize: pageObj.pageSize,
    };
    QueryMagazineStockReportPage(params)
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
            loading.value = false;
            calcTableHeight();
        });
};

const handleSearch = () => {
    if (!validateRanges()) return;
    pageObj.currentPage = 1;
    getData();
};

// 查看当前行周转框内的板编码
const handleViewPanelCodes = (row: any) => {
    panelCodes.value = [];
    panelCodesTitle.value = `${t("report.magazineStockReport.viewPanelCodes")}（${row.ContainerNo || "-"}）`;
    panelCodesVisible.value = true;
    panelCodesLoading.value = true;
    QueryPanelCodes({
        BoxNo: row.ContainerNo,
        WorkOrderNo: row.WorkOrderNo,
    })
        .then((res: any) => {
            if (res.Success) {
                panelCodes.value = Array.isArray(res.Data) ? res.Data : [];
            } else {
                ElMessage.warning(res.Message || t("message.queryFailure"));
            }
        })
        .catch(() => {
            // 请求拦截器已统一提示错误
        })
        .finally(() => {
            panelCodesLoading.value = false;
        });
};

const handleExport = async () => {
    if (!validateRanges()) return;
    exporting.value = true;
    try {
        // 导出全部符合条件的数据，不传分页参数
        const res: any = await ExportMagazineStockReport(getFilterParams());
        // 当后端返回 JSON（如参数校验/服务异常）时，responseType 为 blob，需要单独识别
        const isJsonBlob =
            res instanceof Blob && res.type && res.type.includes("application/json");
        if (isJsonBlob) {
            const text = await res.text();
            let msg = t("message.queryFailure");
            try {
                const json = JSON.parse(text);
                msg = json.Message || json.message || msg;
            } catch {
                // 忽略解析异常，使用默认提示
            }
            ElMessage.error(msg);
            return;
        }
        const blob = res instanceof Blob ? res : new Blob([res]);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${t("report.magazineStockReport.fileName")}_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch {
        // 请求拦截器已统一提示错误
    } finally {
        exporting.value = false;
    }
};

const handleReset = () => {
    // 默认查询时间为空
    queryTime.value = [];
    searchForm.StartTime = "";
    searchForm.EndTime = "";
    searchForm.ProductionOrderNo = "";
    searchForm.ProductionOrderRow = "";
    searchForm.ProductCode = "";
    searchForm.ProductSpec = "";
    searchForm.BomVersion = "";
    searchForm.WorkOrderNo = "";
    searchForm.WorkOrderQuantityMin = null;
    searchForm.WorkOrderQuantityMax = null;
    searchForm.ContainerNo = "";
    searchForm.PanelQuantityMin = null;
    searchForm.PanelQuantityMax = null;
    searchForm.Warehouse = "";
    searchForm.StorageLocation = "";
    searchForm.Side = "";
    searchForm.RegisteredOperation = "";
    searchForm.CompletedOperation = "";
    searchForm.ContainerStatus = "";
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

watch(
    queryTime,
    (newVal) => {
        handleDateRangeChange(newVal);
    },
);

onMounted(() => {
    handleReset();
});
</script>

<style lang="scss" scoped>
.el-pagination {
    justify-content: center;
}

.panel-codes-wrapper {
    min-height: 120px;
}

.panel-codes-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    max-height: 360px;
    overflow-y: auto;
}
</style>
