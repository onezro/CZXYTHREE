<template>
    <div class="p-2 ite">
        <el-card shadow="always" :body-style="{ padding: '8px' }">
            <el-form ref="formRef" :model="getForm" label-width="auto" :inline="true" :size="'small'">
                <el-form-item :label="t('incomingManage.inventoryCheck.reelId')" prop="reel_id" class="mb-2">
                    <el-input v-model="getForm.reel_id"
                        :placeholder="t('incomingManage.inventoryCheck.reelIdPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.materialPn')" prop="material_pn" class="mb-2">
                    <el-input v-model="getForm.material_pn"
                        :placeholder="t('incomingManage.inventoryCheck.materialPnPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.workOrder')" prop="work_order" class="mb-2">
                    <el-input v-model="getForm.work_order"
                        :placeholder="t('incomingManage.inventoryCheck.workOrderPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.boxSn')" prop="box_sn" class="mb-2">
                    <el-input v-model="getForm.box_sn"
                        :placeholder="t('incomingManage.inventoryCheck.boxSnPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.preparationNo')" prop="preparation_no" class="mb-2">
                    <el-input v-model="getForm.preparation_no"
                        :placeholder="t('incomingManage.inventoryCheck.preparationNoPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.bidNo')" prop="bid_no" class="mb-2">
                    <el-input v-model="getForm.bid_no"
                        :placeholder="t('incomingManage.inventoryCheck.bidNoPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.supplier')" prop="supplier" class="mb-2">
                    <el-input v-model="getForm.supperlier"
                        :placeholder="t('incomingManage.inventoryCheck.supplierPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.productionDate')" prop="production_date" class="mb-2">
                    <el-date-picker v-model="getForm.production_date" type="date" value-format="YYYY-MM-DD"
                        placeholder="请选择日期" style="width: 160px" @change="searchData" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.inOri')" prop="in_ori" class="mb-2">
                    <el-input v-model="getForm.in_ori"
                        :placeholder="t('incomingManage.inventoryCheck.inOriPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.outOri')" prop="out_ori" class="mb-2">
                    <el-input v-model="getForm.out_ori"
                        :placeholder="t('incomingManage.inventoryCheck.outOriPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.isFirst')" prop="is_first" class="mb-2">
                    <el-select v-model="getForm.is_first" clearable
                        :placeholder="t('publicText.pleaseSelect')" style="width: 160px" @change="searchData">
                        <el-option :label="t('incomingManage.inventoryCheck.isFirstAll')" value="" />
                        <el-option :label="t('incomingManage.inventoryCheck.isFirstYes')" :value="0" />
                        <el-option :label="t('incomingManage.inventoryCheck.isFirstNo')" :value="1" />
                    </el-select>
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.groupOrder')" prop="group_order" class="mb-2">
                    <el-input v-model="getForm.group_order"
                        :placeholder="t('incomingManage.inventoryCheck.groupOrderPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item :label="t('incomingManage.inventoryCheck.rack')" prop="rack" class="mb-2">
                    <el-input v-model="getForm.rack"
                        :placeholder="t('incomingManage.inventoryCheck.rackPlaceholder')" clearable
                        @clear="searchData" @keyup.enter="searchData" style="width: 160px" />
                </el-form-item>
                <el-form-item class="mb-2">
                    <el-button type="primary" @click="searchData">{{ t('publicText.query') }}</el-button>
                    <el-button @click="handleReset">{{ t('publicText.reset') }}</el-button>
                </el-form-item>
            </el-form>

            <el-table  :data="tableData" ref="eltableRef" size="small" :style="{ width: '100%' }"
                :height="tableHeight" :tooltip-effect="'dark'" border fit highlight-current-row
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="index" align="center" fixed :label="$t('publicText.index')" width="50">
                    <template #default="scope">
                        <span>{{ scope.$index + getForm.PageSize * (getForm.PageIndex - 1) + 1 }}</span>
                    </template>
                </el-table-column>
                <el-table-column :label="t('incomingManage.inventoryCheck.reelId')" prop="reel_id"
                    :min-width="getColumnWidth('reel_id')" fixed show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.materialPn')" prop="material_pn"
                    :min-width="getColumnWidth('material_pn')" fixed show-overflow-tooltip />
                <!-- <el-table-column prop="material_pnname" :label="t('incomingManage.inventoryCheck.materialPnName')"
                    :min-width="getColumnWidth('material_pnname')" :formatter="formatCell" show-overflow-tooltip /> -->
                <el-table-column prop="name" :label="t('incomingManage.inventoryCheck.pnName')"
                    :min-width="getColumnWidth('name')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column prop="pn_spec" :label="t('incomingManage.inventoryCheck.pnSpec')"
                    :min-width="getColumnWidth('pn_spec')" :formatter="formatCell" show-overflow-tooltip />
                <!-- <el-table-column prop="material_pndesc" :label="t('incomingManage.inventoryCheck.materialPnDesc')"
                    :min-width="getColumnWidth('material_pndesc')" :formatter="formatCell" show-overflow-tooltip /> -->
                <el-table-column prop="dsc" :label="t('incomingManage.inventoryCheck.dsc')"
                    :min-width="getColumnWidth('dsc')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.workOrder')" prop="work_order"
                    :min-width="getColumnWidth('work_order')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.preparationNo')" prop="preparation_no"
                    :min-width="getColumnWidth('preparation_no')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.bidNo')" prop="bid_no"
                    :min-width="getColumnWidth('bid_no')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.boxSn')" prop="box_sn"
                    :min-width="getColumnWidth('box_sn')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.qty')" prop="qty" width="100"
                    align="right" />
                <el-table-column :label="t('incomingManage.inventoryCheck.batchId')" prop="batch_id"
                    :min-width="getColumnWidth('batch_id')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.supplier')" prop="supperlier"
                    :min-width="getColumnWidth('supperlier')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.supplierName')" prop="supperlier_name"
                    :min-width="getColumnWidth('supperlier_name')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.manufacturer')" prop="manufacturer"
                    :min-width="getColumnWidth('manufacturer')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.productionDate')" prop="production_date"
                    :min-width="getColumnWidth('production_date')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.cellId')" prop="cell_id"
                    :min-width="getColumnWidth('cell_id')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.cell')" prop="Cell"
                    :min-width="getColumnWidth('Cell')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.rack')" prop="rack"
                    :min-width="getColumnWidth('rack')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.rackpoint')" prop="rackpoint"
                    :min-width="getColumnWidth('rackpoint')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.inOri')" prop="in_ori"
                    :min-width="getColumnWidth('in_ori')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.inWareHouse')" prop="in_ware_house"
                    :min-width="getColumnWidth('in_ware_house')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.outOri')" prop="out_ori"
                    :min-width="getColumnWidth('out_ori')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.outWareHouse')" prop="out_ware_house"
                    :min-width="getColumnWidth('out_ware_house')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.groupOrder')" prop="group_order"
                    :min-width="getColumnWidth('group_order')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.isFirst')" prop="is_first" width="100"
                    align="center">
                    <template #default="{ row }">
                        <el-tag :type="row.is_first ? 'success' : 'info'" size="small">
                            {{ row.is_first ? t('publicText.yes') : t('publicText.no') }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column :label="t('incomingManage.inventoryCheck.mesCode')" prop="mes_code"
                    :min-width="getColumnWidth('mes_code')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.sourceUser')" prop="source_user"
                    :min-width="getColumnWidth('source_user')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.createrName')" prop="creater_name" width="100"
                    align="center" :formatter="formatCell" />
                <el-table-column :label="t('incomingManage.inventoryCheck.createrTime')" prop="creater_time"
                    :min-width="getColumnWidth('creater_time')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.updateTime')" prop="updatetime"
                    :min-width="getColumnWidth('updatetime')" :formatter="formatCell" show-overflow-tooltip />
                <el-table-column :label="t('incomingManage.inventoryCheck.remark')" prop="Remark"
                    :min-width="getColumnWidth('Remark')" :formatter="formatCell" show-overflow-tooltip />
                <template #empty>
                    <div class="flex items-center justify-center h-100%">
                        <el-empty />
                    </div>
                </template>
            </el-table>
            <div class="mt-2">
                <el-pagination :size="'small'" background @size-change="handleSizeChange"
                    @current-change="handleCurrentChange" :pager-count="5" :current-page="getForm.PageIndex"
                    :page-size="getForm.PageSize" :page-sizes="[30, 50, 100, 200, 300]"
                    layout="total,sizes, prev, pager, next" :total="total" />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { QueryMaterialReceiveList } from "@/api/incomingManage/inventoryCheck";
import { ref, reactive, nextTick, onMounted, onBeforeUnmount } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { useTableColumnWidth } from '@/hooks/useTableColumnWidth';
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const eltableRef = ref();
const tableHeight = ref(0);
const loading = ref(false);
const tableData = ref<any[]>([]);
const getForm = reactive({
    PageIndex: 1,
    PageSize: 50,
    reel_id: "",
    material_pn: "",
    work_order: "",
    box_sn: "",
    preparation_no: "",
    bid_no: "",
    supperlier: "",
    production_date: "",
    in_ori: "",
    out_ori: "",
    is_first: "" as string | number,
    group_order: "",
    rack: "",
});

const total = ref(0);

const formatCell = (_row: any, _column: any, cellValue: any) => {
    return cellValue === null || cellValue === undefined || cellValue === "" ? "--" : cellValue;
};

const getData = () => {
    loading.value = true;
    const params: any = {
        reel_id: getForm.reel_id,
        material_pn: getForm.material_pn,
        work_order: getForm.work_order,
        box_sn: getForm.box_sn,
        preparation_no: getForm.preparation_no,
        bid_no: getForm.bid_no,
        supperlier: getForm.supperlier,
        production_date: getForm.production_date || null,
        in_ori: getForm.in_ori,
        out_ori: getForm.out_ori,
        is_first: getForm.is_first === "" || getForm.is_first === null || getForm.is_first === undefined
            ? null
            : Number(getForm.is_first),
        group_order: getForm.group_order,
        rack: getForm.rack,
        pageIndex: getForm.PageIndex,
        pageSize: getForm.PageSize,
    };
    QueryMaterialReceiveList(params).then((res: any) => {
        if (res.Success) {
            const data = res.Data || {};
            total.value = data.total || 0;
            tableData.value = (data.rows || []).map((item: any) => ({
                ...item,
                production_date: item.production_date ? dayjs(item.production_date).format("YYYY-MM-DD") : "",
                creater_time: item.creater_time ? dayjs(item.creater_time).format("YYYY-MM-DD HH:mm:ss") : "",
                updatetime: item.updatetime ? dayjs(item.updatetime).format("YYYY-MM-DD HH:mm:ss") : "",
            }));
        } else {
            ElMessage.error(res.Message || "查询失败");
            total.value = 0;
            tableData.value = [];
        }
    }).catch(() => {
        ElMessage.error("查询失败");
        total.value = 0;
        tableData.value = [];
    }).finally(() => {
        loading.value = false;
    });
};

const searchData = () => {
    getForm.PageIndex = 1;
    getData();
};

const handleReset = () => {
    getForm.reel_id = "";
    getForm.material_pn = "";
    getForm.work_order = "";
    getForm.box_sn = "";
    getForm.preparation_no = "";
    getForm.bid_no = "";
    getForm.supperlier = "";
    getForm.production_date = "";
    getForm.in_ori = "";
    getForm.out_ori = "";
    getForm.is_first = "";
    getForm.group_order = "";
    getForm.rack = "";
    getForm.PageIndex = 1;
    getData();
};

const handleSizeChange = (val: number) => {
    getForm.PageSize = val;
    getForm.PageIndex = 1;
    getData();
};
const handleCurrentChange = (val: number) => {
    getForm.PageIndex = val;
    getData();
};

const { getColumnWidth } = useTableColumnWidth(eltableRef, tableData, {
    excludeLabels: [t('publicText.index')]
});

const getScreenHeight = () => {
    nextTick(() => {
        tableHeight.value = window.innerHeight - 250;
    });
};

onMounted(() => {
    getScreenHeight();
    window.addEventListener("resize", getScreenHeight);
    getData();
});
onBeforeUnmount(() => window.removeEventListener("resize", getScreenHeight));
</script>

<style scoped>
.el-pagination {
    justify-content: center;
}
</style>
