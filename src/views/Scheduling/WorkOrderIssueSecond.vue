<template>
  <div class="p-2 fill-page">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <div class="work-layout">
        <div class="work-main">
          <el-form ref="formRef" :inline="true" size="small" @submit.prevent>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.groupOrder')" class="mb-2">
          <el-input v-model="getForm.group_order" :placeholder="t('Scheduling.WorkOrderIssue.pleaseInputGroupOrder')"
            clearable @clear="queryList" @keyup.enter="queryList" style="width: 200px" />
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.ncOrderLine')" class="mb-2">
          <el-input v-model="getForm.nc_order_line" :placeholder="t('Scheduling.WorkOrderIssue.ncOrderLine')" clearable
            @clear="queryList" @keyup.enter="queryList" style="width: 200px" />
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.line')" class="mb-2">
          <el-select v-model="getForm.line" clearable filterable :placeholder="t('publicText.pleaseSelect')"
            style="width: 140px" @change="queryList">
            <el-option v-for="item in lineList" :key="item.line" :label="item.line" :value="item.line" />
          </el-select>
        </el-form-item>
        <el-form-item class="mb-2">
          <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" :shortcuts="pickerOptions.shortcuts"
            :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
            @change="handleDateRangeChange" />
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.autoUploadStatus')" class="mb-2">
          <el-select v-model="getForm.auto_upload_status" clearable :placeholder="t('publicText.pleaseSelect')"
            style="width: 130px" @change="queryList">
            <el-option :label="t('Scheduling.WorkOrderIssue.notUploaded')" :value="0" />
            <el-option :label="t('Scheduling.WorkOrderIssue.uploaded')" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.lossStatus')" class="mb-2">
          <el-select v-model="getForm.loss_status" clearable :placeholder="t('publicText.pleaseSelect')"
            style="width: 120px" @change="queryList">
            <el-option :label="t('Scheduling.WorkOrderIssue.unconfirmed')" :value="0" />
            <el-option :label="t('Scheduling.WorkOrderIssue.confirmed')" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.wmsSendStatus')" class="mb-2">
          <el-select v-model="getForm.wms_send_status" clearable :placeholder="t('publicText.pleaseSelect')"
            style="width: 130px" @change="queryList">
            <el-option :label="t('Scheduling.WorkOrderIssue.notSent')" :value="0" />
            <el-option :label="t('Scheduling.WorkOrderIssue.wmsWaiting')" :value="1" />
            <el-option :label="t('Scheduling.WorkOrderIssue.wmsCompleted')" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.bookDeducted')" class="mb-2">
          <el-select v-model="getForm.book_deducted" clearable :placeholder="t('publicText.pleaseSelect')"
            style="width: 120px" @change="queryList">
            <el-option :label="t('Scheduling.WorkOrderIssue.notDeducted')" :value="0" />
            <el-option :label="t('Scheduling.WorkOrderIssue.deducted')" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('Scheduling.WorkOrderIssue.preparationStatus')" class="mb-2">
          <el-select v-model="getForm.preparation_status" clearable :placeholder="t('publicText.pleaseSelect')"
            style="width: 130px" @change="queryList">
            <el-option :label="t('Scheduling.WorkOrderIssue.normalPreparation')" :value="0" />
            <el-option :label="t('Scheduling.WorkOrderIssue.abnormalPreparation')" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item class="mb-2">
          <el-button type="primary" @click="queryList">{{ t('publicText.query') }}</el-button>
        </el-form-item>
        <el-form-item class="mb-2">
          <el-button @click="resetQuery">{{ t('publicText.reset') }}</el-button>
        </el-form-item>
          </el-form>

          <!-- 上下可拖拽：工单组列表 / 明细（料损明细） -->
          <split-pane-vertical ref="splitRef" :style="{ height: contentHeight + 'px' }" :min-size="150">
        <template #top>
          <div class="pane-body">
            <div class="pane-table">
              <el-table v-loading="listLoading" :data="listPaged" size="small" :style="{ width: '100%' }"
                height="100%" :tooltip-effect="'dark'" border fit ref="tableRef"
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }" highlight-current-row
                @row-click="handleRowClick">
                <el-table-column width="45" align="center" fixed>
                  <template #default="{ row }">
                    <el-radio v-model="selectedGroup" :value="row.group_order"><span /></el-radio>
                  </template>
                </el-table-column>
                <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="50">
                  <template #default="scope">
                    <span>{{ (getForm.PageIndex - 1) * getForm.PageSize + scope.$index + 1 }}</span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.groupOrder')" prop="group_order"
                  :min-width="getColumnWidth('group_order')" show-overflow-tooltip fixed>
                  <template #default="{ row }">
                    <span class="call-order-link" @click.stop="handleViewDetail(row)">
                      {{ row.group_order }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.ncOrderLine')" prop="nc_order_line"
                  :min-width="getColumnWidth('nc_order_line')" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.line')" prop="line"
                  :min-width="getColumnWidth('line')" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.autoUploadStatus')" prop="auto_upload_status"
                  :min-width="getColumnWidth('auto_upload_status')" align="center">
                  <template #default="{ row }">
                    <el-tooltip v-if="isAutoUploadFailed(row) && row.upload_message" :content="row.upload_message"
                      placement="top">
                      <el-tag type="info" size="small">{{ getAutoUploadStatusText(row) }}</el-tag>
                    </el-tooltip>
                    <el-tag v-else-if="toStatusNumber(row.auto_upload_status) !== null"
                      :type="isAutoUploadFailed(row) ? 'info' : 'success'" size="small">
                      {{ getAutoUploadStatusText(row) }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.uploadMessage')" prop="upload_message"
                  :min-width="getColumnWidth('upload_message')" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.lossStatus')" prop="loss_status"
                  :min-width="getColumnWidth('loss_status')" align="center">
                  <template #default="{ row }">
                    <el-tag v-if="toStatusNumber(row.loss_status) !== null"
                      :type="toStatusNumber(row.loss_status) === 1 ? 'success' : 'warning'" size="small">
                      {{ getLossStatusText(row) }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.wmsSendStatus')" prop="wms_send_status"
                  :min-width="getColumnWidth('wms_send_status')" align="center">
                  <template #default="{ row }">
                    <el-tag v-if="toStatusNumber(row.wms_send_status) !== null"
                      :type="getWmsSendTagType(row)" size="small">
                      {{ getWmsSendStatusText(row) }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.preparationStatus')" prop="preparation_status_name"
                  :min-width="100" align="center">
                  <template #default="{ row }">
                    <el-tag :type="getPreparationStatusTagType(row)" size="small">
                      {{ getPreparationStatusText(row) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.returnStatus')" prop="act_ret_status_name"
                  :min-width="getColumnWidth('act_ret_status_name')" align="center">
                  <template #default="{ row }">
                    <el-tag :type="getActRetStatusTagType(row)" size="small">
                      {{ getActRetStatusText(row) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.planStartTime')" prop="start_date"
                  :min-width="getColumnWidth('start_date')" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ formatDate(row.start_date) }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.planEndTime')" prop="end_date"
                  :min-width="getColumnWidth('end_date')" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ formatDate(row.end_date) }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.deductTime')" prop="deduct_time"
                  :min-width="getColumnWidth('deduct_time')" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ formatDate(row.deduct_time) }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.operatorName')" prop="operator_name"
                  :min-width="getColumnWidth('operator_name')" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.operateTime')" prop="operate_time"
                  :min-width="getColumnWidth('operate_time')" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ formatDate(row.operate_time) }}
                  </template>
                </el-table-column>
                <template #empty>
                  <div class="flex items-center justify-center h-100%">
                    <el-empty />
                  </div>
                </template>
              </el-table>
            </div>
            <div class="pane-pagination">
              <el-pagination :size="'small'" background @size-change="handleSizeChange"
                @current-change="handleCurrentChange" :pager-count="5" :current-page="getForm.PageIndex"
                :page-size="getForm.PageSize" :page-sizes="[30, 50, 100, 200, 300]"
                layout="total,sizes, prev, pager, next" :total="total">
              </el-pagination>
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="pane-body">
            <!-- 下表格：料损明细 -->
            <div class="detail-header">
              <span>{{ t('Scheduling.WorkOrderIssue.lossDetail') }}
                <template v-if="currentRow.group_order">: {{ currentRow.group_order }}</template>
              </span>
            </div>
            <div class="pane-table">
              <el-table v-loading="lossDetailLoading" :data="lossDetailPaged" size="small" :style="{ width: '100%' }"
                height="100%" :tooltip-effect="'dark'" border fit :row-class-name="lossRowClassName"
                :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }">
                <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="50" >
                  <template #default="scope">
                    {{ scope.$index + (lossDetailPage.PageIndex - 1) * lossDetailPage.PageSize + 1 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.materialPn')" prop="material_pn" min-width="140"
                  show-overflow-tooltip fixed/>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.materialName')" prop="material_name"
                  min-width="160" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.materialDesc')" prop="material_desc"
                  min-width="180" show-overflow-tooltip />
                <el-table-column :label="t('Scheduling.WorkOrderIssue.issueQty')" prop="issue_qty" min-width="100"
                  align="right">
                  <template #default="{ row }">
                    {{ row.issue_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.bomDemandQty')" prop="bom_demand_qty"
                  min-width="110" align="right">
                  <template #default="{ row }">
                    {{ row.bom_demand_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.expectedReturnQty')" prop="expected_return_qty"
                  min-width="110" align="right">
                  <template #default="{ row }">
                    {{ row.expected_return_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.actualReturnQty')" prop="actual_return_qty"
                  min-width="120" align="right">
                  <template #default="{ row }">
                    {{ row.actual_return_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.overReturnQty')" prop="over_return_qty"
                  min-width="110" align="right">
                  <template #default="{ row }">
                    {{ row.over_return_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.shortReturnQty')" prop="short_return_qty"
                  min-width="110" align="right">
                  <template #default="{ row }">
                    <span :class="{ 'short-return-highlight': row.short_return_highlight }">
                      {{ row.short_return_qty ?? 0 }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.theoreticalLossRate')" prop="theoretical_loss_qty"
                  min-width="120" align="right">
                  <template #default="{ row }">
                    {{ row.theoretical_loss_qty ?? 0 }}
                  </template>
                </el-table-column>
                <el-table-column :label="t('Scheduling.WorkOrderIssue.actualLossRate')" prop="actual_loss_qty"
                  min-width="110" align="right">
                  <template #default="{ row }">
                    {{ formatLossPercent(row.actual_loss_qty) }}
                  </template>
                </el-table-column>
                <template #empty>
                  <div class="flex items-center justify-center h-100%">
                    <el-empty />
                  </div>
                </template>
              </el-table>
            </div>
            <div class="pane-pagination">
              <el-pagination :size="'small'" background @size-change="handleLossDetailSizeChange"
                @current-change="handleLossDetailCurrentChange" :pager-count="5"
                :current-page="lossDetailPage.PageIndex" :page-size="lossDetailPage.PageSize"
                :page-sizes="[20, 50, 100, 200]" layout="total,sizes, prev, pager, next"
                :total="lossDetailData.length" />
            </div>
          </div>
        </template>
          </split-pane-vertical>
        </div>

        <el-divider direction="vertical" class="work-divider" />

        <!-- 操作按钮：独占右侧 -->
        <div class="work-actions">
          <el-button type="danger" icon="RefreshRight"
            :disabled="!currentRow.group_order || isLossConfirmed(currentRow) || ![0, 3].includes(toStatusNumber(currentRow.auto_upload_status) ?? -1)"
            size="small" @click="handleRetry">{{ t('Scheduling.WorkOrderIssue.retry') }}</el-button>
          <el-button type="primary" icon="Cpu"
            :disabled="!currentRow.group_order || isLossConfirmed(currentRow) || isWmsCompleted(currentRow) || toStatusNumber(currentRow.auto_upload_status) !== 1 || isNotReturnedStatus(currentRow)"
            size="small" @click="handleCalculateLoss">{{ t('Scheduling.WorkOrderIssue.calculateLoss') }}</el-button>
          <el-button type="warning" icon="Select"
            :disabled="!currentRow.group_order || isLossConfirmed(currentRow) || isWmsCompleted(currentRow)" size="small"
            @click="handleConfirmLoss">{{ t('Scheduling.WorkOrderIssue.confirmLoss') }}</el-button>
          <el-button type="info" icon="Refresh"
            :disabled="!currentRow.group_order || isWmsCompleted(currentRow)" size="small"
            @click="handleResetLoss">{{ t('Scheduling.WorkOrderIssue.resetIssueData') }}</el-button>
          <el-button type="success" icon="Promotion"
            :disabled="!currentRow.group_order || !isLossConfirmed(currentRow) || toStatusNumber(currentRow.wms_send_status) !== 0"
            size="small" @click="handleSendWms">{{ t('Scheduling.WorkOrderIssue.sendWms') }}</el-button>
        
          <el-button type="danger" icon="Close" :disabled="!currentRow.group_order" size="small"
            @click="handleRevoke">{{ t('Scheduling.WorkOrderIssue.revoke') }}</el-button>
          <el-button type="primary" icon="Tickets" :disabled="!currentRow.group_order" size="small"
            @click="handleGoCallMaterials">{{ t('Scheduling.WorkOrderIssue.goCallMaterials') }}</el-button>
        </div>
      </div>
    </el-card>

    <!-- 下发明细弹窗（Tab：扣账履历 / 退料明细） -->
    <el-dialog v-model="detailDialogVisible" :title="detailDialogTitle" width="90%" top="5vh" destroy-on-close>
      <el-tabs v-model="detailTab">
        <el-tab-pane :label="t('Scheduling.WorkOrderIssue.deductHistory')" name="history">
          <el-table v-loading="historyLoading" :data="historyData" size="small" border fit
            :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }" style="width: 100%" height="420">
            <el-table-column type="index" align="center" :label="t('publicText.index')" width="50" fixed/>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.ncOrderLine')" prop="erp_mo_line_no" min-width="170"
              show-overflow-tooltip fixed/>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.erpFeedCode')" prop="erp_feed_code" min-width="150"
              show-overflow-tooltip />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.materialPn')" prop="material_pn" min-width="200"
              show-overflow-tooltip />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.bomQty')" prop="bom_qty" width="100" align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.reelId')" prop="reel_id" min-width="240"
              show-overflow-tooltip />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.reelOriginalQty')" prop="reel_original_qty"
              width="120" align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.deductQty')" prop="deduct_qty" width="110"
              align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.remainQtyAfter')" prop="remain_qty_after" width="110"
              align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.batchId')" prop="batch_id" min-width="140"
              show-overflow-tooltip />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.status')" prop="issue_status_name" width="90"
              align="center">
              <template #default="{ row }">
                <el-tag :type="getIssueStatusTagType(row.issue_status)" size="small">
                  {{ row.issue_status_name || '-' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.materialType')" prop="material_type" width="110"
              align="center">
              <template #default="{ row }">
                {{ getMaterialTypeName(row.material_type) }}
              </template>
            </el-table-column>
            <template #empty>
              <el-empty />
            </template>
          </el-table>
        </el-tab-pane>

        <el-tab-pane :label="t('Scheduling.WorkOrderIssue.returnDetail')" name="returnDetail">
          <el-table v-loading="returnDetailLoading" :data="returnDetailPaged" size="small" border fit
            :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }" style="width: 100%" height="420">
            <el-table-column type="index" align="center" :label="t('publicText.index')" width="50" fixed/>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.reelId')" prop="reel_id" min-width="220"
              show-overflow-tooltip fixed/>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.materialPn')" prop="material_pn" min-width="180"
              show-overflow-tooltip />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.totalQty')" prop="total_qty" width="100"
              align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.remainQty')" prop="remain_qty" width="100"
              align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.actRetQty')" prop="act_ret_qty" width="110"
              align="right" />
            <el-table-column :label="t('Scheduling.WorkOrderIssue.diffQty')" prop="diff_qty" width="100"
              align="right">
              <template #default="{ row }">
                <span
                  :class="Number(row.diff_qty) > 0 ? 'qty-over' : Number(row.diff_qty) < 0 ? 'qty-warn' : ''">
                  {{ row.diff_qty ?? 0 }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.diffName')" prop="diff_name" width="100"
              align="center">
              <template #default="{ row }">
                <el-tag :type="getDiffTagType(row)" size="small">{{ row.diff_name || '-' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.returnStatus')" prop="return_status" min-width="130"
              align="center">
              <template #default="{ row }">
                <el-tag :type="getReturnStatusTagType(row)" size="small">{{ row.return_status || '-' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.isReturned')" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="isReturned(row) ? 'success' : 'info'" size="small">
                  {{ isReturned(row) ? t('Scheduling.WorkOrderIssue.returned') : t('Scheduling.WorkOrderIssue.notReturned') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.createTime')" min-width="160" align="center">
              <template #default="{ row }">
                {{ formatDate(row.create_time ?? row.ctreate_time) }}
              </template>
            </el-table-column>
            <el-table-column :label="t('Scheduling.WorkOrderIssue.updateTime')" prop="update_time" min-width="160"
              align="center">
              <template #default="{ row }">
                {{ formatDate(row.update_time) }}
              </template>
            </el-table-column>
            <template #empty>
              <el-empty />
            </template>
          </el-table>
          <div class="mt-2">
            <el-pagination background size="small" layout="total, sizes, prev, pager, next"
              :page-sizes="[30, 50, 100, 200, 300]" :total="returnDetailData.length"
              :current-page="returnDetailPage.PageIndex" :page-size="returnDetailPage.PageSize"
              @size-change="handleReturnDetailSizeChange" @current-change="handleReturnDetailCurrentChange" />
          </div>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="detailDialogVisible = false">{{ t('publicText.close') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  QueryWorkOrderBalance,
  QueryWorkOrderBalanceDetails,
  RetryAutoUpload,
  CalculateMaterialLoss,
  ConfirmMaterialLoss,
  SendMaterialLossToWms,
  ResetMaterialLoss,
  QueryDeductHistory,
  RevokeDeduct,
  QueryWorkOrderBalanceReturnDetails,
} from "@/api/Scheduling/WorkOrderIssue";
import { GetSMTValorLine } from "@/api/smtApply/changeover";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { useFillHeight } from "@/hooks/useFillHeight";
import SplitPaneVertical from "@/components/splitPaneVertical/index.vue";
import { ref, reactive, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { useUserStoreWithOut } from "@/stores/modules/user";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";
import { shortcuts } from "@/utils/dataMenu";

const userStore = useUserStoreWithOut();
const router = useRouter();
const { t } = useI18n();
const tableRef = ref();
const splitRef = ref();
const { height: contentHeight } = useFillHeight(splitRef);

const listLoading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const currentRow = reactive<any>({});

const getForm = reactive({
  PageIndex: 1,
  PageSize: 50,
  group_order: '',
  nc_order_line: '',
  line: '',
  auto_upload_status: '',
  loss_status: '',
  wms_send_status: '',
  book_deducted: '',
  preparation_status: '',
  create_time_start: '',
  create_time_end: '',
});

const dateRange = ref<string[]>([]);
const pickerOptions = { shortcuts };
const lineList = ref<any[]>([]);
const selectedGroup = ref("");

const handleDateRangeChange = (val: string[] | null) => {
  getForm.create_time_start = val && val.length === 2 ? val[0] : '';
  getForm.create_time_end = val && val.length === 2 ? val[1] : '';
};

const listPaged = computed(() => {
  const start = (getForm.PageIndex - 1) * getForm.PageSize;
  return tableData.value.slice(start, start + getForm.PageSize);
});

const { getColumnWidth } = useTableColumnWidth(tableRef, tableData, {
  excludeLabels: [t('publicText.index')],
  excludeTypes: ['index']
});

const formatDate = (val: any) => {
  if (!val) return "";
  if (typeof val === "string" && val.startsWith("1900-01-01")) return "";
  return dayjs(val).format("YYYY-MM-DD HH:mm:ss");
};

// 状态值兼容数字与数字字符串
const toStatusNumber = (val: any) => {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

// 料损状态已确认：仅允许重置、撤销
const isLossConfirmed = (row: any) => toStatusNumber(row?.loss_status) === 1;

// 下发WMS状态单据完成：计算料损、确认、下发WMS、重置不可点击
const isWmsCompleted = (row: any) => toStatusNumber(row?.wms_send_status) === 2;

// 自动上传状态：0 失败，1 成功
const isAutoUploadFailed = (row: any) => {
  const status = toStatusNumber(row?.auto_upload_status);
  return status !== null && status !== 1;
};

const getAutoUploadStatusText = (row: any) => {
  const status = toStatusNumber(row?.auto_upload_status);
  if (status === 1) return t("Scheduling.WorkOrderIssue.uploaded");
  if (status === 0) return t("Scheduling.WorkOrderIssue.notUploaded");
  return "-";
};

// 料损状态：0 未确认，1 已确认
const getLossStatusText = (row: any) => {
  const status = toStatusNumber(row?.loss_status);
  if (status === 1) return t("Scheduling.WorkOrderIssue.confirmed");
  if (status === 0) return t("Scheduling.WorkOrderIssue.unconfirmed");
  return "-";
};

// 下发WMS状态：0 未下发，1 等待WMS回传，2 单据完成
const getWmsSendStatusText = (row: any) => {
  const status = toStatusNumber(row?.wms_send_status);
  if (status === 0) return t("Scheduling.WorkOrderIssue.notSent");
  if (status === 1) return t("Scheduling.WorkOrderIssue.wmsWaiting");
  if (status === 2) return t("Scheduling.WorkOrderIssue.wmsCompleted");
  return "-";
};

const getWmsSendTagType = (row: any): "success" | "warning" | "info" => {
  const status = toStatusNumber(row?.wms_send_status);
  if (status === 2) return "success";
  if (status === 1) return "warning";
  return "info";
};

// 备料单状态：0 正常备料单，3 异常备料单
const getPreparationStatusText = (row: any) => {
  if (row?.preparation_status_name) return row.preparation_status_name;
  const status = toStatusNumber(row?.preparation_status);
  if (status === 0) return t("Scheduling.WorkOrderIssue.normalPreparation");
  if (status === 3) return t("Scheduling.WorkOrderIssue.abnormalPreparation");
  return "-";
};

const getPreparationStatusTagType = (row: any): "success" | "danger" | "info" => {
  const status = toStatusNumber(row?.preparation_status);
  if (status === 0) return "success";
  if (status === 3) return "danger";
  return "info";
};

// 退料状态
const getActRetStatusText = (row: any) => row?.act_ret_status_name || "-";

// 未退料
const isNotReturnedStatus = (row: any) => String(row?.act_ret_status_name || "").includes("未退料");

const getActRetStatusTagType = (row: any): "success" | "info" => {
  return isNotReturnedStatus(row) ? "info" : "success";
};

const clearDetail = () => {
  selectedGroup.value = "";
  Object.keys(currentRow).forEach(k => delete currentRow[k]);
  lossDetailData.value = [];
  lossDetailPage.PageIndex = 1;
};

const handleRowClick = (row: any) => {
  selectedGroup.value = row.group_order;
  Object.keys(currentRow).forEach(k => delete currentRow[k]);
  Object.assign(currentRow, row);
  loadLossDetail(row.group_order);
};

const queryList = () => {
  listLoading.value = true;
  QueryWorkOrderBalance({
    group_order: getForm.group_order || "",
    nc_order_line: getForm.nc_order_line || "",
    line: getForm.line || "",
    auto_upload_status: getForm.auto_upload_status === '' ? null : getForm.auto_upload_status,
    loss_status: getForm.loss_status === '' ? '' : getForm.loss_status,
    wms_send_status: getForm.wms_send_status === '' ? null : getForm.wms_send_status,
    book_deducted: getForm.book_deducted === '' ? null : getForm.book_deducted,
    preparation_status: getForm.preparation_status === '' ? null : getForm.preparation_status,
    create_time_start: getForm.create_time_start || null,
    create_time_end: getForm.create_time_end || null,
  })
    .then((res: any) => {
      if (res.Success && Array.isArray(res.Data)) {
        tableData.value = res.Data;
        total.value = res.Data.length;
      } else {
        tableData.value = [];
        total.value = 0;
      }
      // 当前页码超出范围时回退到最后一页
      const maxPage = Math.max(1, Math.ceil(tableData.value.length / getForm.PageSize));
      if (getForm.PageIndex > maxPage) getForm.PageIndex = maxPage;
      // 刷新列表后同步当前选中工单组的最新状态与明细
      const groupOrder = currentRow.group_order;
      if (groupOrder) {
        const row = tableData.value.find((item: any) => item.group_order === groupOrder);
        if (row) {
          Object.keys(currentRow).forEach(k => delete currentRow[k]);
          Object.assign(currentRow, row);
          loadLossDetail(groupOrder);
        } else {
          clearDetail();
        }
      }
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
      clearDetail();
    })
    .finally(() => {
      listLoading.value = false;
    });
};

const resetQuery = () => {
  dateRange.value = [];
  getForm.group_order = '';
  getForm.nc_order_line = '';
  getForm.line = '';
  getForm.auto_upload_status = '';
  getForm.loss_status = '';
  getForm.wms_send_status = '';
  getForm.book_deducted = '';
  getForm.preparation_status = '';
  getForm.create_time_start = '';
  getForm.create_time_end = '';
  getForm.PageIndex = 1;
  tableData.value = [];
  total.value = 0;
  clearDetail();
};

const handleSizeChange = (val: number) => {
  getForm.PageSize = val;
  getForm.PageIndex = 1;
};

const handleCurrentChange = (val: number) => {
  getForm.PageIndex = val;
};

const getGroupOrder = (row: any) => {
  if (!row?.group_order) {
    ElMessage.warning(t("Scheduling.WorkOrderIssue.pleaseInputGroupOrder"));
    return "";
  }
  return row.group_order;
};

const confirmAction = (content: string) => {
  return ElMessageBox.confirm(content, t("publicText.tip"), {
    confirmButtonText: t("publicText.confirm"),
    cancelButtonText: t("publicText.cancel"),
    type: "warning",
  });
};

const handleRetry = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmRetry", [group_order]))
    .then(() => {
      RetryAutoUpload({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

const handleCalculateLoss = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmCalculateLoss", [group_order]))
    .then(() => {
      CalculateMaterialLoss({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

const handleConfirmLoss = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmConfirmLoss", [group_order]))
    .then(() => {
      ConfirmMaterialLoss({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

const handleSendWms = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmSendWms", [group_order]))
    .then(() => {
      SendMaterialLossToWms({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

const handleResetLoss = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmResetLoss", [group_order]))
    .then(() => {
      ResetMaterialLoss({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

const handleRevoke = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  confirmAction(t("Scheduling.WorkOrderIssue.confirmRevoke"))
    .then(() => {
      RevokeDeduct({
        group_order,
        operator_name: userStore.getUserInfo || "",
      })
        .then((res: any) => {
          if (res.Success) {
            ElMessage.success(res.Message || t("publicText.success"));
            queryList();
          } else {
            ElMessage.error(res.Message || t("publicText.failure"));
          }
        })
        .catch(() => { });
    })
    .catch(() => { });
};

// 从已注册菜单路由中查找工单叫料页面路径，找不到时回退默认路径
const resolveCallMaterialsPath = () => {
  const menus = (userStore.getRoleRouters as any[]) || [];
  let target = "";
  const walk = (nodes: any[], base: string) => {
    for (const node of nodes) {
      const rawPath = String(node.path || "");
      const fullPath = rawPath.startsWith("/")
        ? rawPath
        : `${base}/${rawPath}`.replace(/\/+/g, "/");
      if (String(node.component || "").toLowerCase().includes("callmaterials")) {
        target = fullPath;
        return true;
      }
      if (Array.isArray(node.childMenu) && walk(node.childMenu, fullPath)) {
        return true;
      }
    }
    return false;
  };
  walk(menus, "");
  return target || "/Scheduling/callMaterials";
};

// 跳转到工单叫料页面，并带上当前工单组直接查询
const handleGoCallMaterials = () => {
  const group_order = getGroupOrder(currentRow);
  if (!group_order) return;
  router.push({
    path: resolveCallMaterialsPath(),
    query: { WOGroup: group_order },
  });
};

// 下发明细弹窗（Tab：扣账履历 / 退料明细）
const detailDialogVisible = ref(false);
const detailDialogTitle = ref("");
const detailTab = ref("history");

// 页面下方：料损明细
const lossDetailLoading = ref(false);
const lossDetailData = ref<any[]>([]);
const lossDetailPage = reactive({ PageIndex: 1, PageSize: 50 });
const lossDetailPaged = computed(() => {
  const start = (lossDetailPage.PageIndex - 1) * lossDetailPage.PageSize;
  return lossDetailData.value.slice(start, start + lossDetailPage.PageSize);
});

// 实际损耗为百分比数值，拼接 % 展示
const formatLossPercent = (val: any) => {
  if (val === null || val === undefined || val === "") return "-";
  if (typeof val === "string" && val.includes("%")) return val;
  const num = Number(val);
  if (Number.isNaN(num)) return val;
  return `${Math.round(num * 100) / 100}%`;
};

// 领料小于BOM需求时后端返回 row_red，整行标红
const lossRowClassName = ({ row }: any) => (row?.row_red ? "row-red" : "");

const handleLossDetailSizeChange = (val: number) => {
  lossDetailPage.PageSize = val;
  lossDetailPage.PageIndex = 1;
};

const handleLossDetailCurrentChange = (val: number) => {
  lossDetailPage.PageIndex = val;
};

const loadLossDetail = (group_order: string) => {
  lossDetailLoading.value = true;
  lossDetailPage.PageIndex = 1;
  lossDetailData.value = [];
  QueryWorkOrderBalanceDetails({ group_order })
    .then((res: any) => {
      lossDetailData.value = res.Success && Array.isArray(res.Data) ? res.Data : [];
    })
    .catch(() => {
      lossDetailData.value = [];
    })
    .finally(() => {
      lossDetailLoading.value = false;
    });
};

const historyLoading = ref(false);
const historyData = ref<any[]>([]);

const loadDeductHistory = (group_order: string) => {
  historyLoading.value = true;
  historyData.value = [];
  QueryDeductHistory({ group_order })
    .then((res: any) => {
      historyData.value = res.Success && Array.isArray(res.Data) ? res.Data : [];
    })
    .catch(() => {
      historyData.value = [];
    })
    .finally(() => {
      historyLoading.value = false;
    });
};

// 退料明细
const returnDetailLoading = ref(false);
const returnDetailData = ref<any[]>([]);
const returnDetailPage = reactive({ PageIndex: 1, PageSize: 50 });
const returnDetailPaged = computed(() => {
  const start = (returnDetailPage.PageIndex - 1) * returnDetailPage.PageSize;
  return returnDetailData.value.slice(start, start + returnDetailPage.PageSize);
});

const handleReturnDetailSizeChange = (val: number) => {
  returnDetailPage.PageSize = val;
  returnDetailPage.PageIndex = 1;
};

const handleReturnDetailCurrentChange = (val: number) => {
  returnDetailPage.PageIndex = val;
};

// status 为 true/1 表示已退料
const isReturned = (row: any) => row?.status === true || toStatusNumber(row?.status) === 1;

const getDiffTagType = (row: any): "success" | "warning" | "danger" | "info" => {
  const diff = Number(row?.diff_qty);
  if (row?.diff_qty === null || row?.diff_qty === undefined || row?.diff_qty === "" || Number.isNaN(diff)) {
    return "info";
  }
  if (diff > 0) return "warning";
  if (diff < 0) return "danger";
  return "success";
};

const getReturnStatusTagType = (row: any): "success" | "warning" | "info" => {
  const text = String(row?.return_status || "");
  if (text.includes("已结算")) return "success";
  if (text.includes("调拨")) return "warning";
  return "info";
};

const loadReturnDetail = (group_order: string) => {
  returnDetailLoading.value = true;
  returnDetailPage.PageIndex = 1;
  returnDetailData.value = [];
  QueryWorkOrderBalanceReturnDetails({ group_order })
    .then((res: any) => {
      returnDetailData.value = res.Success && Array.isArray(res.Data) ? res.Data : [];
    })
    .catch(() => {
      returnDetailData.value = [];
    })
    .finally(() => {
      returnDetailLoading.value = false;
    });
};

const getIssueStatusTagType = (status: number): "success" | "warning" | "info" => {
  if (status === 1) return "success";
  if (status === 2) return "warning";
  return "info";
};

const getMaterialTypeName = (type: string) => {
  const map: Record<string, string> = {
    NORMAL: t("Scheduling.WorkOrderIssue.materialTypeNormal"),
    PANEL: t("Scheduling.WorkOrderIssue.materialTypePanel"),
    PANEL_SOURCE: t("Scheduling.WorkOrderIssue.materialTypePanelSource"),
  };
  return map[type] || type || "-";
};

const handleViewDetail = (row: any) => {
  const group_order = getGroupOrder(row);
  if (!group_order) return;
  detailDialogTitle.value = `${t("Scheduling.WorkOrderIssue.detailTitle")}: ${group_order}`;
  detailTab.value = "history";
  detailDialogVisible.value = true;
  loadDeductHistory(group_order);
  loadReturnDetail(group_order);
};

const getLineList = () => {
  GetSMTValorLine({}).then((res: any) => {
    if (res.Success && res.Data) {
      lineList.value = res.Data;
    }
  });
};

onMounted(() => {
  getLineList();
  queryList();
});
</script>

<style scoped>
.el-pagination {
  justify-content: center;
}

.fill-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
}

.fill-page :deep(.el-card) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.fill-page :deep(.el-card__body) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.fill-page :deep(.v-split) {
  flex: 1 1 auto;
  height: auto;
  min-height: 0;
}

.pane-body {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.pane-table {
  flex: 1 1 auto;
  min-height: 0;
}

.pane-pagination {
  flex: 0 0 auto;
  padding-top: 8px;
}

.mb-2 {
  margin-bottom: 8px;
}

.mt-2 {
  margin-top: 8px;
}

/* 左侧查询+表格，右侧操作按钮 */
.work-layout {
  display: flex;
  flex: 1 1 auto;
  gap: 8px;
  min-height: 0;
}

.work-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.work-divider {
  align-self: stretch;
  height: auto;
  margin: 0;
}

.work-actions {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 8px;
  width: 120px;
}

.work-actions :deep(.el-button) {
  width: 100%;
  margin-left: 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 4px 4px 0 0;
}

.call-order-link {
  color: #006487;
  text-decoration: underline;
  cursor: pointer;
}

.detail-message {
  padding-bottom: 6px;
  font-size: 13px;
  color: #909399;
}

/* 明细弹窗：领料小于BOM需求整行标红 */
:deep(.el-table .row-red > td.el-table__cell) {
  background-color: #f56c6c !important;
  color: #fff;
}

/* 明细弹窗：少退大于理论损耗时少退单元格高亮 */
:deep(.short-return-highlight) {
  color: #f56c6c;
  font-weight: bold;
}

:deep(.el-table .row-red .short-return-highlight) {
  color: #fff;
}

/* 详情（旧接口）：损耗超标整行标红 */
:deep(.el-table .loss-exceed-row > td.el-table__cell) {
  background-color: #f56c6c !important;
  color: #fff;
}

/* 详情（旧接口）：领料小于BOM需求整行浅红 */
:deep(.el-table .shortage-row > td.el-table__cell) {
  background-color: #fef0f0 !important;
}

/* 数量高亮文字 */
:deep(.qty-warn) {
  color: #f56c6c;
  font-weight: bold;
}

:deep(.qty-plus) {
  color: #67c23a;
}

:deep(.qty-over) {
  color: #e6a23c;
  font-weight: bold;
}

/* 整行红底（损耗超标）时，高亮文字改为白色，避免与红色背景重色导致看不清 */
:deep(.el-table .loss-exceed-row .qty-warn),
:deep(.el-table .loss-exceed-row .qty-plus),
:deep(.el-table .loss-exceed-row .qty-over) {
  color: #fff;
}
</style>
