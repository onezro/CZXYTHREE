<template>
  <div class="p-2">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <el-form ref="searchFormRef" :model="searchForm" :inline="true" size="small" label-width="auto"
        @submit.prevent>
        <el-form-item :label="t('materialManage.materialReceiveLog.reelId')" prop="ReelId" class="mb-2">
          <el-input v-model="searchForm.ReelId" clearable @clear="handleSearch" @keyup.enter="handleSearch"
            style="width: 200px" :placeholder="t('materialManage.materialReceiveLog.inputReelId')" />
        </el-form-item>
        <el-form-item :label="t('materialManage.materialReceiveLog.materialPn')" prop="MaterialPn" class="mb-2">
          <el-input v-model="searchForm.MaterialPn" clearable @clear="handleSearch" @keyup.enter="handleSearch"
            style="width: 200px" :placeholder="t('materialManage.materialReceiveLog.inputMaterialPn')" />
        </el-form-item>
        <el-form-item :label="t('materialManage.materialReceiveLog.workOrder')" prop="WorkOrder" class="mb-2">
          <el-input v-model="searchForm.WorkOrder" clearable @clear="handleSearch" @keyup.enter="handleSearch"
            style="width: 200px" :placeholder="t('materialManage.materialReceiveLog.inputWorkOrder')" />
        </el-form-item>
        <el-form-item class="mb-2">
          <el-button type="primary" @click="handleSearch">{{ t('publicText.query') }}</el-button>
          <el-button @click="handleReset">{{ t('publicText.reset') }}</el-button>
        </el-form-item>
      </el-form>

      <el-table ref="eltableRef" v-loading="loading" :data="tableData" size="small" :style="{ width: '100%' }"
        :height="tableHeight" border fit highlight-current-row :tooltip-effect="'dark'"
        :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
        <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="60">
          <template #default="scope">
            <span>{{ scope.$index + pageObj.PageSize * (pageObj.PageIndex - 1) + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="operation_type" :label="t('materialManage.materialReceiveLog.operationType')"
          :min-width="getColumnWidth('operation_type')" align="center" show-overflow-tooltip />
        <el-table-column prop="operation_time" :label="t('materialManage.materialReceiveLog.operationTime')"
          width="160" align="center" fixed>
          <template #default="{ row }">
            {{ formatDate(row.operation_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="reel_id" :label="t('materialManage.materialReceiveLog.reelId')"
          :min-width="getColumnWidth('reel_id')" show-overflow-tooltip />
        <el-table-column prop="material_pn" :label="t('materialManage.materialReceiveLog.materialPn')"
          :min-width="getColumnWidth('material_pn')" show-overflow-tooltip />
        <el-table-column prop="name" :label="t('materialManage.materialReceiveLog.name')"
          :min-width="getColumnWidth('name')" show-overflow-tooltip />
        <el-table-column prop="pn_spec" :label="t('materialManage.materialReceiveLog.pnSpec')"
          :min-width="220" show-overflow-tooltip />
        <el-table-column prop="work_order" :label="t('materialManage.materialReceiveLog.workOrder')"
          :min-width="getColumnWidth('work_order')" show-overflow-tooltip />
        <el-table-column prop="box_sn" :label="t('materialManage.materialReceiveLog.boxSn')"
          :min-width="getColumnWidth('box_sn')" show-overflow-tooltip />
        <el-table-column prop="preparation_no" :label="t('materialManage.materialReceiveLog.preparationNo')"
          :min-width="getColumnWidth('preparation_no')" show-overflow-tooltip />
        <el-table-column prop="bid_no" :label="t('materialManage.materialReceiveLog.bidNo')"
          :min-width="getColumnWidth('bid_no')" show-overflow-tooltip />
        <el-table-column prop="qty" :label="t('materialManage.materialReceiveLog.qty')"
          :min-width="getColumnWidth('qty')" align="center" />
        <el-table-column prop="batch_id" :label="t('materialManage.materialReceiveLog.batchId')"
          :min-width="getColumnWidth('batch_id')" show-overflow-tooltip />
        <el-table-column prop="supperlier" :label="t('materialManage.materialReceiveLog.supperlier')"
          :min-width="getColumnWidth('supperlier')" show-overflow-tooltip />
        <el-table-column prop="supperlier_name" :label="t('materialManage.materialReceiveLog.supperlierName')"
          :min-width="getColumnWidth('supperlier_name')" show-overflow-tooltip />
        <el-table-column prop="in_ori" :label="t('materialManage.materialReceiveLog.inOri')"
          :min-width="getColumnWidth('in_ori')" show-overflow-tooltip />
        <el-table-column prop="in_ware_house" :label="t('materialManage.materialReceiveLog.inWareHouse')"
          :min-width="getColumnWidth('in_ware_house')" show-overflow-tooltip />
        <el-table-column prop="out_ori" :label="t('materialManage.materialReceiveLog.outOri')"
          :min-width="getColumnWidth('out_ori')" show-overflow-tooltip />
        <el-table-column prop="out_ware_house" :label="t('materialManage.materialReceiveLog.outWareHouse')"
          :min-width="getColumnWidth('out_ware_house')" show-overflow-tooltip />
        <el-table-column prop="cell_id" :label="t('materialManage.materialReceiveLog.cellId')"
          :min-width="getColumnWidth('cell_id')" show-overflow-tooltip />
        <el-table-column prop="creater_name" :label="t('materialManage.materialReceiveLog.createrName')"
          :min-width="getColumnWidth('creater_name')" show-overflow-tooltip />
        <el-table-column prop="creater_time" :label="t('materialManage.materialReceiveLog.createrTime')"
          width="160" align="center">
          <template #default="{ row }">
            {{ formatDate(row.creater_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="Remark" :label="t('materialManage.materialReceiveLog.remark')"
          :min-width="getColumnWidth('Remark')" show-overflow-tooltip />
        <template #empty>
          <div class="flex items-center justify-center h-100%">
            <el-empty />
          </div>
        </template>
      </el-table>

      <div class="mt-2">
        <el-pagination :size="'small'" background @size-change="handleSizeChange"
          @current-change="handleCurrentChange" :pager-count="5" :current-page="pageObj.PageIndex"
          :page-size="pageObj.PageSize" :page-sizes="[10, 20, 30, 50, 100]"
          layout="total, sizes, prev, pager, next" :total="total" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { QueryMaterialReceiveOperationLog } from "@/api/materialManage/index";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useTableHeight } from "@/hooks/useTableHeight";
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const eltableRef = ref();
const { tableHeight, calcTableHeight } = useTableHeight(eltableRef);
const loading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);

const searchForm = reactive({
  ReelId: "",
  MaterialPn: "",
  WorkOrder: "",
});

const pageObj = reactive({
  PageIndex: 1,
  PageSize: 20,
});

const { getColumnWidth } = useTableColumnWidth(eltableRef, tableData, {
  excludeLabels: [t("publicText.index")],
});

const formatDate = (dateStr: string) => {
  if (!dateStr || dateStr === "1900-01-01T00:00:00") return "-";
  return dayjs(dateStr).format("YYYY-MM-DD HH:mm:ss");
};

const getData = () => {
  loading.value = true;
  const params = {
    ReelId: searchForm.ReelId || "",
    MaterialPn: searchForm.MaterialPn || "",
    WorkOrder: searchForm.WorkOrder || "",
    PageIndex: pageObj.PageIndex,
    PageSize: pageObj.PageSize,
  };
  QueryMaterialReceiveOperationLog(params)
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
  pageObj.PageIndex = 1;
  getData();
};

const handleReset = () => {
  searchForm.ReelId = "";
  searchForm.MaterialPn = "";
  searchForm.WorkOrder = "";
  pageObj.PageIndex = 1;
  pageObj.PageSize = 20;
  getData();
};

const handleSizeChange = (val: number) => {
  pageObj.PageSize = val;
  pageObj.PageIndex = 1;
  getData();
};

const handleCurrentChange = (val: number) => {
  pageObj.PageIndex = val;
  getData();
};

onMounted(() => {
  getData();
});
</script>

<style lang="scss" scoped>
.el-pagination {
  justify-content: center;
}
</style>
