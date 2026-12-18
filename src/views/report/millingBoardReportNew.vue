<template>
    <div class="p-2">
        <el-card shadow="always" :body-style="{ padding: '8px' }">
            <div class="flex justify-between">
                <el-form ref="searchFormRef" :model="searchForm" label-width="auto" :inline="true" :size="'small'"
                    @submit.prevent>
                    <el-form-item :label="t('report.millingBoardReport.inboundTime')" prop="TimeRange" class="mb-2">
                        <el-date-picker style="width: 350px;" v-model="queryTime" type="datetimerange"
                            range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"
                            value-format="YYYY-MM-DD HH:mm:ss" :shortcuts="shortcuts1" :default-time="[
                                new Date(2000, 1, 1, 0, 0, 0),
                                new Date(2000, 1, 1, 23, 59, 59),
                            ]" :clearable="false" @change="handleDateRangeChange" />
                    </el-form-item>
                    <el-form-item :label="t('report.millingBoardReport.workOrderNo')" prop="WorkOrder" class="mb-2">
                        <el-input v-model="searchForm.WorkOrder" clearable @clear="handleSearch" @keyup.enter="handleSearch"
                            style="width: 180px" :placeholder="t('report.millingBoardReport.inputWorkOrderNo')" />
                    </el-form-item>
                    <el-form-item :label="t('report.millingBoardReport.boxNo')" prop="Box" class="mb-2">
                        <el-input v-model="searchForm.Box" clearable @clear="handleSearch" @keyup.enter="handleSearch"
                            style="width: 180px" :placeholder="t('report.millingBoardReport.inputBoxNo')" />
                    </el-form-item>
                    <el-form-item :label="t('report.millingBoardReport.productCode')" prop="ProductCode" class="mb-2">
                        <el-input v-model="searchForm.ProductCode" clearable @clear="handleSearch"
                            @keyup.enter="handleSearch" style="width: 220px"
                            :placeholder="t('report.millingBoardReport.inputProductCode')" />
                    </el-form-item>
                    <el-form-item :label="t('report.millingBoardReport.processStatusCode')" prop="ProcessStatus"
                        class="mb-2">
                        <el-input v-model="searchForm.ProcessStatus" clearable @clear="handleSearch"
                            @keyup.enter="handleSearch" style="width: 220px"
                            :placeholder="t('report.millingBoardReport.inputProcessStatusCode')" />
                    </el-form-item>
                    <el-form-item :label="t('report.millingBoardReport.inboundStatus')" prop="IsInbound" class="mb-2">
                        <el-select v-model="searchForm.IsInbound" clearable style="width: 140px"
                            :placeholder="t('report.millingBoardReport.selectInboundStatus')" @change="handleSearch">
                            <el-option :label="t('report.millingBoardReport.inbound')" :value="true" />
                            <el-option :label="t('report.millingBoardReport.notInbound')" :value="false" />
                        </el-select>
                    </el-form-item>
                    <el-form-item class="mb-2">
                        <el-button type="primary" @click="handleSearch">{{ t("publicText.query") }}</el-button>
                        <el-button @click="handleReset">{{ t("publicText.reset") }}</el-button>
                    </el-form-item>
                </el-form>
            </div>

            <el-table :data="pagedTableData" size="small" ref="eltableRef" :style="{ width: '100%' }" :height="tableHeight"
                border fit highlight-current-row v-loading="loading" :span-method="objectSpanMethod"
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="index" align="center" :label="t('publicText.index')" width="60">
                    <template #default="{ row }">
                        <span>{{ row._index }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="ProductionOrderNo" :label="t('report.millingBoardReport.productionOrderNo')"
                    :min-width="getColumnWidth('ProductionOrderNo')" show-overflow-tooltip />
                <el-table-column prop="LineNo" align="center" :label="t('report.millingBoardReport.lineNo')"
                    :min-width="getColumnWidth('LineNo')" show-overflow-tooltip />
                <el-table-column prop="ProductCode" :label="t('report.millingBoardReport.productCode')"
                    :min-width="getColumnWidth('ProductCode')" show-overflow-tooltip />
                <el-table-column prop="ProductSpec" :label="t('report.millingBoardReport.productSpec')"
                    :min-width="getColumnWidth('ProductSpec')" show-overflow-tooltip />
                <el-table-column prop="Version" align="center" :label="t('report.millingBoardReport.version')"
                    :min-width="getColumnWidth('Version')" show-overflow-tooltip />
                <el-table-column prop="DetailWorkOrder" :label="t('report.millingBoardReport.workOrderNo')"
                    :min-width="getColumnWidth('DetailWorkOrder')" show-overflow-tooltip>
                    <template #default="{ row }">
                        {{ row.DetailWorkOrder }}
                    </template>
                </el-table-column>
                <el-table-column prop="WorkOrderQuantity" align="center"
                    :label="t('report.millingBoardReport.workOrderQuantity')"
                    :min-width="getColumnWidth('WorkOrderQuantity')" show-overflow-tooltip />
                <el-table-column prop="BoxNo" :label="t('report.millingBoardReport.boxNo')"
                    :min-width="getColumnWidth('BoxNo')" show-overflow-tooltip />
                <el-table-column prop="DetailInboundQuantity" align="center"
                    :label="t('report.millingBoardReport.inboundQuantity')"
                    :min-width="getColumnWidth('DetailInboundQuantity')" show-overflow-tooltip>
                    <template #default="{ row }">
                        <el-tooltip v-if="row._detail?.DataMessage" :content="row._detail.DataMessage" placement="top">
                            <span>{{ row.DetailInboundQuantity }}</span>
                        </el-tooltip>
                        <span v-else>{{ row.DetailInboundQuantity }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="ProcessName" align="center" :label="t('report.millingBoardReport.processName')"
                    :min-width="getColumnWidth('ProcessName')" show-overflow-tooltip />
                <el-table-column prop="DetailProductCode" :label="t('report.millingBoardReport.processStatus')"
                    :min-width="getColumnWidth('DetailProductCode')" show-overflow-tooltip>
                    <template #default="{ row }">
                        <el-tooltip v-if="row._detail?.DataMessage" :content="row._detail.DataMessage" placement="top">
                            <span :class="getStatusClass(row._detail)">{{ row.DetailProductCode }}</span>
                        </el-tooltip>
                        <span v-else :class="getStatusClass(row._detail)">{{ row.DetailProductCode }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="DetailInboundTime" :label="t('report.millingBoardReport.inboundTime')"
                    :min-width="getColumnWidth('DetailInboundTime')">
                    <template #default="{ row }">
                        {{ row.DetailInboundTime }}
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
                    :page-size="pageObj.pageSize" :page-sizes="[10, 20, 30, 50, 100]"
                    layout="total, sizes, prev, pager, next" :total="total" />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { QueryPackingData } from "@/api/report/index";
import { shortcuts1 } from "@/utils/dataMenu";
import { ref, reactive, computed, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const loading = ref(false);
const eltableRef = ref();
const { tableHeight, calcTableHeight } = useTableHeight(eltableRef);
const tableData = ref<any[]>([]);
const total = ref(0);

const queryTime = ref<any[]>([]);

const searchForm = reactive<{
    WorkOrder: string;
    Box: string;
    ProductCode: string;
    ProcessStatus: string;
    IsInbound: "" | boolean;
    StartDate: string;
    EndDate: string;
}>({
    WorkOrder: "",
    Box: "",
    ProductCode: "",
    ProcessStatus: "",
    IsInbound: "",
    StartDate: "",
    EndDate: "",
});

const pageObj = reactive({
    currentPage: 1,
    pageSize: 50,
});

const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr || dateStr === "1900-01-01T00:00:00") return "-";
    return dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss");
};

const formatDetailQuantity = (detail: any) => {
    if (
        !detail ||
        detail.IsInbound === null ||
        detail.IsInbound === undefined ||
        detail.InboundQuantity === null ||
        detail.InboundQuantity === undefined
    ) {
        return "—";
    }
    return detail.InboundQuantity;
};

const getStatusClass = (detail: any) => {
    if (!detail || detail.IsInbound === null || detail.IsInbound === undefined) {
        return "status-unknown";
    }
    return detail.IsInbound === true ? "status-inbound" : "status-not-inbound";
};

const normalizeDetails = (group: any) => {
    if (Array.isArray(group.ProcessDetails) && group.ProcessDetails.length > 0) {
        return group.ProcessDetails;
    }
    return [
        {
            ProductCode: "",
            WorkOrder: "",
            ProcessName: group.ProcessName ?? "",
            IsInbound: null,
            InboundQuantity: null,
            InboundTime: null,
            DataMessage: group.DataMessage ?? null,
        },
    ];
};

const flattenGroups = (groups: any[], startIndex: number) => {
    const rows: any[] = [];
    groups.forEach((group, gIdx) => {
        const details = normalizeDetails(group);
        details.forEach((detail: any, dIdx: number) => {
            rows.push({
                ...group,
                _rowSpan: dIdx === 0 ? details.length : 0,
                _index: startIndex + gIdx + 1,
                _detail: detail,
                DetailProductCode: detail?.ProductCode ?? "",
                DetailWorkOrder: detail?.WorkOrder ?? "",
                DetailInboundQuantity: formatDetailQuantity(detail),
                DetailInboundTime: formatDate(detail?.InboundTime),
            });
        });
    });
    return rows;
};

const pagedTableData = computed(() => {
    const start = (pageObj.currentPage - 1) * pageObj.pageSize;
    const groups = tableData.value.slice(start, start + pageObj.pageSize);
    return flattenGroups(groups, start);
});

// 公共列纵向合并：序号、生产订单号、行号、产品编码、产品规格、版本、数量、箱码、工序
const PUBLIC_COLUMN_INDEXES = new Set([0, 1, 2, 3, 4, 5, 7, 8, 10]);

const objectSpanMethod = ({ rowIndex, columnIndex }: any) => {
    if (!PUBLIC_COLUMN_INDEXES.has(columnIndex)) {
        return { rowspan: 1, colspan: 1 };
    }
    const row = pagedTableData.value[rowIndex];
    const span = row?._rowSpan ?? 1;
    return { rowspan: span, colspan: span > 0 ? 1 : 0 };
};

const { getColumnWidth } = useTableColumnWidth(eltableRef, pagedTableData, {
    excludeLabels: [t("publicText.index")],
});

const handleDateRangeChange = (val: any[]) => {
    searchForm.StartDate = val?.[0] || "";
    searchForm.EndDate = val?.[1] || "";
};

const getData = () => {
    loading.value = true;
    const params: any = {
        WorkOrder: searchForm.WorkOrder || "",
        Box: searchForm.Box || "",
        ProductCode: searchForm.ProductCode || "",
        ProcessStatus: searchForm.ProcessStatus || "",
        StartDate: searchForm.StartDate || "",
        EndDate: searchForm.EndDate || "",
    };
    if (typeof searchForm.IsInbound === "boolean") {
        params.IsInbound = searchForm.IsInbound;
    }
    QueryPackingData(params)
        .then((res: any) => {
            if (res.Success && Array.isArray(res.Data)) {
                tableData.value = res.Data;
                total.value = res.Data.length;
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
    pageObj.currentPage = 1;
    getData();
};

const handleReset = () => {
    const start = new Date();
    start.setDate(start.getDate() - 15);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    queryTime.value = [
        `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")} 00:00:00`,
        `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(2, "0")} 23:59:59`,
    ];
    searchForm.StartDate = queryTime.value[0] || "";
    searchForm.EndDate = queryTime.value[1] || "";
    searchForm.WorkOrder = "";
    searchForm.Box = "";
    searchForm.ProductCode = "";
    searchForm.ProcessStatus = "";
    searchForm.IsInbound = "";
    pageObj.currentPage = 1;
    getData();
};

const handleSizeChange = (val: number) => {
    pageObj.pageSize = val;
    pageObj.currentPage = 1;
};

const handleCurrentChange = (val: number) => {
    pageObj.currentPage = val;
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
.status-inbound {
    color: #303133;
    font-weight: 600;
}
.status-not-inbound {
    color: #c0c4cc;
}
.status-unknown {
    color: #909399;
}
</style>
