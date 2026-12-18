<template>
    <div class="p-2">
        <el-card shadow="always" :body-style="{ padding: '8px' }">
            <el-form ref="formRef" :inline="true" size="small"  @submit.native.prevent>
                <el-form-item :label="t('Scheduling.generatePrepare.MesOrder')" prop="MergeGroup" class="mb-2">
                    <el-input v-model="getForm.orderName" placeholder="" clearable @clear="searhData"
                        @keyup.enter.native="searhData" style="width: 200px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.WorkOrderIssue.ncOrderLine')" prop="nc_order_line" class="mb-2">
                    <el-input v-model="getForm.nc_order_line" clearable @clear="searhData"
                        @keyup.enter.native="searhData" style="width: 200px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.LXLine')" class="mb-2">
                    <el-select v-model="getForm.Line" placeholder="" clearable filterable @clear="searhData"
                        @change="searhData" style="width: 200px">
                        <el-option v-for="item in lineList" :key="item.line" :label="item.line" :value="item.line" />
                    </el-select>
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.OrderGroup')" class="mb-2">
                    <el-input v-model="getForm.WOGroup" placeholder="" clearable @clear="searhData"
                        @keyup.enter.native="searhData" style="width: 200px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.ProductName')" class="mb-2">
                    <el-input v-model="getForm.ProductName" placeholder="" clearable @clear="searhData"
                        @keyup.enter.native="searhData" style="width: 200px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.ProductSpec')" class="mb-2">
                    <el-input v-model="getForm.ProductSpec" placeholder="" clearable @clear="searhData"
                        @keyup.enter.native="searhData" style="width: 200px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.PlanStartTime')" class="mb-2">
                    <el-date-picker v-model="getForm.PlanStartRange" type="daterange" value-format="YYYY-MM-DD"
                        :start-placeholder="t('publicText.startDate')" :end-placeholder="t('publicText.endDate')"
                        :range-separator="t('publicText.to')" clearable @change="searhData" style="width: 240px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.PlanEndTime')" class="mb-2">
                    <el-date-picker v-model="getForm.PlanEndRange" type="daterange" value-format="YYYY-MM-DD"
                        :start-placeholder="t('publicText.startDate')" :end-placeholder="t('publicText.endDate')"
                        :range-separator="t('publicText.to')" clearable @change="searhData" style="width: 240px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.DeliveryDate')" class="mb-2">
                    <el-date-picker v-model="getForm.DeliveryDateRange" type="daterange" value-format="YYYY-MM-DD"
                        :start-placeholder="t('publicText.startDate')" :end-placeholder="t('publicText.endDate')"
                        :range-separator="t('publicText.to')" clearable @change="searhData" style="width: 240px" />
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.UploadStatus')" class="mb-2">
                    <el-select v-model="getForm.status" placeholder="" clearable @clear="searhData"
                        @change="searhData" style="width: 200px">
                        <el-option :label="t('Scheduling.generatePrepare.statusNotUploaded')" :value="0" />
                        <el-option :label="t('Scheduling.generatePrepare.statusUploaded')" :value="1" />
                    </el-select>
                </el-form-item>
                <el-form-item :label="t('Scheduling.generatePrepare.GroupStatus')" class="mb-2">
                    <el-select v-model="getForm.groupStatus" placeholder="" clearable @clear="searhData"
                        @change="searhData" style="width: 200px">
                        <el-option v-for="item in groupStatusOptions" :key="item.value" :label="item.label"
                            :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item class="mb-2">
                    <el-button :type="'primary'" @click="searhData">查询</el-button>
                    <el-button :type="'warning'" @click="handleGenerate"
                        :disabled="selectList.length === 0">生成备料单</el-button>
                    <!-- <el-button :type="'primary'" @click="">缺料详情</el-button> -->
                </el-form-item>
            </el-form>
            <el-table ref="tableMasterRef" :data="tableData" size="small" :style="{ width: '100%' }"
                :height="tableHeight" :tooltip-effect="'dark'" border fit @selection-change="handleSelectionChange" :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column type="index" align="center" fixed :label="$t('publicText.index')" width="50">
                    <template #default="scope">
                        <span>{{
                            scope.$index + getForm.PageSize * (getForm.PageIndex - 1) + 1
                            }}</span>
                    </template>
                </el-table-column>

                <el-table-column :label="t('Scheduling.generatePrepare.OrderGroup')" prop="LXGroup" fixed
                    :min-width="getColumnWidth('LXGroup')" />
                <!-- <el-table-column :label="t('Scheduling.generatePrepare.TeamOrder')" prop="TeamOrder" 
                    :min-width="getColumnWidth('TeamOrder')" /> -->
                <el-table-column :label="t('Scheduling.generatePrepare.MesOrder')" prop="wo"
                    :min-width="getColumnWidth('wo')" />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.ncOrderLine')" prop="nc_order_line"
                    :min-width="getColumnWidth('nc_order_line')" />
                <el-table-column :label="t('Scheduling.generatePrepare.Product')" prop="PN"
                    :min-width="getColumnWidth('PN')" />
                <el-table-column :label="t('Scheduling.generatePrepare.BomVersion')" prop="BomVer"
                    :min-width="getColumnWidth('BomVer')" />
                <!-- <el-table-column :label="t('Scheduling.generatePrepare.Quantity')" prop="planQty"
                    :min-width="getColumnWidth('planQty')" />
                <el-table-column :label="t('Scheduling.generatePrepare.Side')" prop="Side"
                    :min-width="getColumnWidth('Side')" /> -->
                <el-table-column :label="t('Scheduling.generatePrepare.LXLine')" prop="LXLine"
                    :min-width="getColumnWidth('LXLine')" />
                <el-table-column :label="t('Scheduling.generatePrepare.ProgramMerge')" prop="ProgramMerge"
                    :min-width="getColumnWidth('ProgramMerge')" />
                <el-table-column :label="t('Scheduling.generatePrepare.PlanStartTime')" prop="PlanStartTime" :min-width="getColumnWidth('PlanStartTime')" />
                <el-table-column :label="t('Scheduling.generatePrepare.PlanEndTime')" prop="PlanEndTime" :min-width="getColumnWidth('PlanEndTime')" />
                <el-table-column :label="t('Scheduling.generatePrepare.DeliveryDate')" prop="DeliveryDate" :min-width="getColumnWidth('DeliveryDate')" />
                <el-table-column :label="t('Scheduling.generatePrepare.GroupStatus')" prop="GroupStatus" :min-width="getColumnWidth('GroupStatus')" fixed="right">
                    <template #default="{ row }">
                        <el-tag :type="getStatusStyle(row.GroupStatus).type" :effect="getStatusStyle(row.GroupStatus).effect">{{ getGroupStatusName(row.GroupStatus) }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.generatePrepare.UploadStatus')" prop="status" :min-width="getColumnWidth('status')" fixed="right">
                    <template #default="{ row }">
                        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ getUploadStatusName(row.status) }}</el-tag>
                    </template>
                </el-table-column>
                <template #empty>
                    <div class="flex items-center justify-center h-100%">
                        <el-empty />
                    </div>
                </template>
            </el-table>
            <div class="mt-2 mb-1">
                <el-pagination :size="'small'" background @size-change="handleSizeChange"
                    @current-change="handleCurrentChange" :pager-count="5" :current-page="getForm.PageIndex"
                    :page-size="getForm.PageSize" :page-sizes="[30, 50, 100, 200, 300]"
                    layout="total,sizes, prev, pager, next" :total="total">
                </el-pagination>
            </div>

        </el-card>
    </div>
</template>

<script setup lang="ts">
import { QueryWorkOrderList, GenerateMaterialPreparation } from "@/api/Scheduling/index"
import { GetSMTValorLine } from "@/api/smtApply/changeover"
import { useTableColumnWidth } from '@/hooks/useTableColumnWidth';
import { useTableHeight } from '@/hooks/useTableHeight';
import {
    ref,
    reactive,
    computed,
    onMounted,
} from "vue";
import { ElNotification } from "element-plus";
import dayjs from "dayjs";
import { useUserStoreWithOut } from "@/stores/modules/user";
const userStore = useUserStoreWithOut();
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
const { t } = useI18n();
const route = useRoute();
const tableData = ref([
]);

const pageObj = reactive({
    currentPage: 1,
    pageSize: 50,
});
const getForm = ref({
    PageIndex: 1,
    PageSize: 50,
    orderName: '',
    nc_order_line: '',
    Line: '',
    WOGroup: '',
    status: '',
    groupStatus: '',
    ProductName: '',
    ProductSpec: '',
    PlanStartRange: [] as any[],
    PlanEndRange: [] as any[],
    DeliveryDateRange: [] as any[]
})
const groupStatusOptions = computed(() => [
    { value: 0, label: t('Scheduling.generatePrepare.statusScheduled') },
    { value: 1, label: t('Scheduling.generatePrepare.statusPrepared') },
    { value: 2, label: t('Scheduling.generatePrepare.statusCalled') },
    { value: 3, label: t('Scheduling.generatePrepare.statusReceived') },
    { value: 4, label: t('Scheduling.generatePrepare.statusReceivedCompleted') },
    { value: 5, label: t('Scheduling.generatePrepare.statusInProduction') },
    { value: 99, label: t('Scheduling.generatePrepare.statusWorkOrderCompleted') },
    { value: 999, label: t('Scheduling.generatePrepare.statusWorkOrderCancelled') },
])
const lineList = ref<any[]>([])
const total = ref(0)
const selectList = ref<any>([])
const addVisible = ref(false)
const editVisible = ref(false)
const addForm = ref({
})
const editForm = ref({
})
const tableMasterRef = ref()
const { tableHeight } = useTableHeight(tableMasterRef);

const handleSelectionChange = (val: any) => {
    selectList.value = val
}
const searhData = () => {
    getForm.value.PageIndex = 1
    getData()
}
const getData = () => {
    const { PlanStartRange, PlanEndRange, DeliveryDateRange, ...rest } = getForm.value
    const params: any = { ...rest }
    if (!params.ProductName) delete params.ProductName
    if (!params.ProductSpec) delete params.ProductSpec
    const setDateRange = (fromKey: string, toKey: string, range: any) => {
        if (range && range.length === 2) {
            params[fromKey] = range[0]
            params[toKey] = range[1]
        }
    }
    setDateRange('PlanStartFrom', 'PlanStartTo', PlanStartRange)
    setDateRange('PlanEndFrom', 'PlanEndTo', PlanEndRange)
    setDateRange('DeliveryDateFrom', 'DeliveryDateTo', DeliveryDateRange)
    QueryWorkOrderList(params).then((res: any) => {
        if (res.Success) {
            total.value = res.Data.total
            tableData.value = res.Data.rows
        }
    })
}
const getLineList = () => {
    GetSMTValorLine({}).then((res: any) => {
        if (res.Success) {
            lineList.value = res.Data
        }
    })
}
const handleGenerate = () => {
    let data = {
        OrderNames: '',
        CreateUser: userStore.getUserInfo
    }
    let OrderList: any = []
    selectList.value.forEach((v: any) => {
        OrderList.push(v.LXGroup)
    });
    data.OrderNames = OrderList.join(',')
    console.log(data);

    GenerateMaterialPreparation(data).then((res: any) => {
        if (res.Success) {
            getData()
        }
        ElNotification({
            title: "提示信息",
            message: res.Message,
            type: res.Success ? "success" : "error",
            duration: 4000
        });
    })
}
const addCancel = () => {
    addVisible.value = false
}
const addSubmit = () => {

}
const editCancel = () => {
    editVisible.value = false
}
const editSubmit = () => {

}
const handleSizeChange = (val: any) => {
    getForm.value.PageSize = val
    // pageObj.pageSize = val;
    getData()
};
const handleCurrentChange = (val: any) => {
    getForm.value.PageIndex = val
    // pageObj.currentPage = val;
    getData()
};

const { getColumnWidth } = useTableColumnWidth(tableMasterRef, tableData, {
    excludeLabels: [t('publicText.index'), t('publicText.operation')],
    excludeTypes: ['selection']
});
onMounted(() => {
    getLineList();
    // 从备料间货架库存等页面跳转过来时，带工单组编码直接查询
    if (route.query.WOGroup) {
        getForm.value.WOGroup = route.query.WOGroup as string;
    }
    getData();
});

const getGroupStatusName = (status: number) => {
    const statusMap: Record<number, string> = {
        0: t('Scheduling.generatePrepare.statusScheduled'),
        1: t('Scheduling.generatePrepare.statusPrepared'),
        2: t('Scheduling.generatePrepare.statusCalled'),
        3: t('Scheduling.generatePrepare.statusReceived'),
        4: t('Scheduling.generatePrepare.statusReceivedCompleted'),
        5: t('Scheduling.generatePrepare.statusInProduction'),
        99: t('Scheduling.generatePrepare.statusWorkOrderCompleted'),
        999: t('Scheduling.generatePrepare.statusWorkOrderCancelled')
    };
    return statusMap[status] ?? t('publicText.unknown');
};

const getStatusStyle = (status: number) => {
    const map: Record<number, { type: string; effect: 'dark' | 'light' | 'plain' }> = {
        0: { type: 'success', effect: 'light' },
        1: { type: 'warning', effect: 'dark' },
        2: { type: 'primary', effect: 'plain' },
        3: { type: 'success', effect: 'dark' },
        4: { type: 'primary', effect: 'light' },
        5: { type: 'warning', effect: 'light' },
        99: { type: 'success', effect: 'plain' },
        999: { type: 'danger', effect: 'dark' }
    };
    return map[status] ?? { type: 'info', effect: 'light' };
};

const getUploadStatusName = (status: number) => {
    const statusMap: Record<number, string> = {
        0: t('Scheduling.generatePrepare.statusNotUploaded'),
        1: t('Scheduling.generatePrepare.statusUploaded'),
    };
    return statusMap[status] ?? t('publicText.unknown');
};
</script>
<style scoped>
.el-pagination {
    justify-content: center;
}
</style>
<style lang="scss" scoped></style>