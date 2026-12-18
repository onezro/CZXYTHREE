<template>
  <div class="p-2 fill-page">
    <el-card shadow="always" :body-style="{ padding: '8px' }">
      <div class="work-layout">
        <div class="work-main">
          <el-form :inline="true" size="small" @submit.prevent>
            <el-form-item :label="t('Scheduling.ShelterCount.countNo')" class="mb-2">
              <el-input v-model="getForm.CountNo" :placeholder="t('Scheduling.ShelterCount.countNoPlaceholder')"
                clearable @clear="handleQuery" @keyup.enter="handleQuery" style="width: 200px" />
            </el-form-item>
            <el-form-item :label="t('Scheduling.ShelterCount.status')" class="mb-2">
              <el-select v-model="getForm.Status" clearable :placeholder="t('publicText.pleaseSelect')"
                style="width: 130px" @change="handleQuery">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="t('Scheduling.ShelterCount.countType')" class="mb-2">
              <el-select v-model="getForm.CountType" clearable :placeholder="t('publicText.pleaseSelect')"
                style="width: 130px" @change="handleQuery">
                <el-option :label="t('Scheduling.ShelterCount.allCount')" value="全盘" />
                <el-option :label="t('Scheduling.ShelterCount.spotCount')" value="抽盘" />
              </el-select>
            </el-form-item>
            <el-form-item class="mb-2">
              <el-button type="primary" @click="handleQuery">{{ t('publicText.query') }}</el-button>
            </el-form-item>
            <el-form-item class="mb-2">
              <el-button @click="resetQuery">{{ t('publicText.reset') }}</el-button>
            </el-form-item>
          </el-form>

          <!-- 上下可拖拽：盘点单列表 / 盘点明细 -->
          <split-pane-vertical ref="splitRef" :style="{ height: contentHeight + 'px' }" :min-size="150">
            <template #top>
              <div class="pane-body">
                <div class="pane-table">
                  <el-table v-loading="listLoading" :data="tableData" size="small" :style="{ width: '100%' }"
                    height="100%" :tooltip-effect="'dark'" border fit ref="tableRef" highlight-current-row
                    :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }" @row-click="handleRowClick">
                    <el-table-column width="45" align="center" fixed>
                      <template #default="{ row }">
                        <el-radio v-model="selectedCountNo" :value="row.CountNo" @click.stop><span /></el-radio>
                      </template>
                    </el-table-column>
                    <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="50">
                      <template #default="scope">
                        <span>{{ (getForm.PageIndex - 1) * getForm.PageSize + scope.$index + 1 }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.countNo')" prop="CountNo" min-width="160"
                      show-overflow-tooltip fixed>
                      <template #default="{ row }">
                        <span class="count-no-link" @click.stop="handleRowClick(row)">{{ row.CountNo }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.countType')" prop="CountType" width="90"
                      align="center" />
                    <el-table-column :label="t('Scheduling.ShelterCount.scopeText')" prop="ScopeText" min-width="180"
                      show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.status')" prop="Status" width="90"
                      align="center">
                      <template #default="{ row }">
                        <el-tag :type="getStatusTagType(row.Status)" size="small">{{ getStatusText(row.Status) }}</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.bookQty')" prop="BookQty" width="110"
                      align="right">
                      <template #default="{ row }">{{ formatQty(row.BookQty) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.surplusQty')" prop="SurplusQty" width="100"
                      align="right">
                      <template #default="{ row }">
                        <span class="qty-surplus">{{ formatSurplus(row.SurplusQty) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.shortageQty')" prop="ShortageQty" width="100"
                      align="right">
                      <template #default="{ row }">
                        <span class="qty-shortage">{{ formatShortage(row.ShortageQty) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.sourceCountNo')" prop="SourceCountNo"
                      min-width="150" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.createUser')" prop="CreateUser" width="100"
                      show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.createTime')" prop="CreateTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.CreateTime) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.issueTime')" prop="IssueTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.IssueTime) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.finishTime')" prop="FinishTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.FinishTime) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.issueMessage')" prop="IssueMessage"
                      min-width="160" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.voidUser')" prop="VoidUser" width="100"
                      show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.voidTime')" prop="VoidTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.VoidTime) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.voidReason')" prop="VoidReason"
                      min-width="160" show-overflow-tooltip />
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
                    :page-size="getForm.PageSize" :page-sizes="[20, 50, 100, 200]"
                    layout="total,sizes, prev, pager, next" :total="total">
                  </el-pagination>
                </div>
              </div>
            </template>

            <template #bottom>
              <div class="pane-body">
                <div class="detail-header">
                  <span>{{ t('Scheduling.ShelterCount.detailTitle') }}
                    <template v-if="currentRow.CountNo">: {{ currentRow.CountNo }}</template>
                  </span>
                  <span v-if="!currentRow.CountNo" class="detail-tip">
                    {{ t('Scheduling.ShelterCount.detailQueryTip') }}
                  </span>
                </div>
                <el-form :inline="true" size="small" class="detail-filters" @submit.prevent>
                  <el-form-item :label="t('Scheduling.ShelterCount.reelId')" class="mb-2">
                    <el-input v-model="detailForm.ReelId"
                      :placeholder="t('Scheduling.ShelterCount.reelIdPlaceholder')" clearable
                      @clear="queryDetail" @keyup.enter="queryDetail" style="width: 180px" />
                  </el-form-item>
                  <el-form-item :label="t('Scheduling.ShelterCount.materialPn')" class="mb-2">
                    <el-input v-model="detailForm.MaterialPn"
                      :placeholder="t('Scheduling.ShelterCount.materialPnPlaceholder')" clearable
                      @clear="queryDetail" @keyup.enter="queryDetail" style="width: 180px" />
                  </el-form-item>
                  <el-form-item :label="t('Scheduling.ShelterCount.lineStatus')" class="mb-2">
                    <el-select v-model="detailForm.LineStatus" clearable
                      :placeholder="t('publicText.pleaseSelect')" style="width: 120px" @change="queryDetail">
                      <el-option v-for="item in lineStatusOptions" :key="item.value" :label="item.label"
                        :value="item.value" />
                    </el-select>
                  </el-form-item>
                  <el-form-item class="mb-2">
                    <el-button type="primary" @click="queryDetail">{{ t('publicText.query') }}</el-button>
                  </el-form-item>
                  <el-form-item class="mb-2">
                    <el-button @click="resetDetailQuery">{{ t('publicText.reset') }}</el-button>
                  </el-form-item>
                </el-form>
                <div class="pane-table">
                  <el-table v-loading="detailLoading" :data="detailData" size="small" :style="{ width: '100%' }"
                    height="100%" :tooltip-effect="'dark'" border fit highlight-current-row ref="detailTableRef"
                    :header-cell-style="{ backgroundColor: '#006487', color: '#fff' }" @row-click="handleDetailRowClick">
                    <el-table-column type="index" align="center" fixed :label="t('publicText.index')" width="50">
                      <template #default="scope">
                        {{ scope.$index + (detailForm.PageIndex - 1) * detailForm.PageSize + 1 }}
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.reelId')" prop="ReelId"
                      :min-width="getColumnWidth('ReelId')" show-overflow-tooltip fixed />
                    <el-table-column :label="t('Scheduling.ShelterCount.materialPn')" prop="MaterialPn"
                      :min-width="getColumnWidth('MaterialPn')" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.bookQty')" prop="BookQty"
                      :min-width="getColumnWidth('BookQty')" align="right">
                      <template #default="{ row }">{{ formatQty(row.BookQty) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.actualQty')" prop="ActualQty"
                      :min-width="getColumnWidth('ActualQty')" align="right">
                      <template #default="{ row }">
                        {{ row.ActualQty === null || row.ActualQty === undefined ? '—' : formatQty(row.ActualQty) }}
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.surplusQty')" prop="SurplusQty"
                      :min-width="getColumnWidth('SurplusQty')" align="right">
                      <template #default="{ row }">
                        <span class="qty-surplus">{{ formatSurplus(row.SurplusQty) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.shortageQty')" prop="ShortageQty"
                      :min-width="getColumnWidth('ShortageQty')" align="right">
                      <template #default="{ row }">
                        <span class="qty-shortage">{{ formatShortage(row.ShortageQty) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.lineStatus')" prop="LineStatus"
                      :min-width="getColumnWidth('LineStatus')" align="center">
                      <template #default="{ row }">
                        <el-tag :type="getLineStatusTagType(row.LineStatus)" size="small">{{ getLineStatusText(row.LineStatus) }}</el-tag>
                      </template>
                    </el-table-column>
                    <!-- <el-table-column :label="t('Scheduling.ShelterCount.postMode')" prop="PostMode" min-width="130">
                      <template #default="{ row }">{{ getPostModeText(row.PostMode) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.postQty')" prop="PostQty" width="110"
                      align="right">
                      <template #default="{ row }">
                        {{ row.PostQty === null || row.PostQty === undefined ? '—' : row.PostQty }}
                      </template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.postTime')" prop="PostTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.PostTime) }}</template>
                    </el-table-column> -->
                    <el-table-column :label="t('Scheduling.ShelterCount.countUser')" prop="CountUser"
                      :min-width="getColumnWidth('CountUser')" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.countDevice')" prop="CountDevice"
                      :min-width="getColumnWidth('CountDevice')" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.countTime')" prop="CountTime"
                      :min-width="getColumnWidth('CountTime')">
                      <template #default="{ row }">{{ formatDate(row.CountTime) }}</template>
                    </el-table-column>
                    <!-- <el-table-column :label="t('Scheduling.ShelterCount.reviewUser')" prop="ReviewUser" width="100"
                      show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.reviewTime')" prop="ReviewTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.ReviewTime) }}</template>
                    </el-table-column>
                    <el-table-column :label="t('Scheduling.ShelterCount.reviewReason')" prop="ReviewReason"
                      min-width="160" show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.lockUser')" prop="LockUser" width="120"
                      show-overflow-tooltip />
                    <el-table-column :label="t('Scheduling.ShelterCount.lockTime')" prop="LockTime" min-width="160">
                      <template #default="{ row }">{{ formatDate(row.LockTime) }}</template>
                    </el-table-column> -->
                    <template #empty>
                      <div class="flex items-center justify-center h-100%">
                        <el-empty />
                      </div>
                    </template>
                  </el-table>
                </div>
                <div class="pane-pagination">
                  <el-pagination :size="'small'" background @size-change="handleDetailSizeChange"
                    @current-change="handleDetailCurrentChange" :pager-count="5"
                    :current-page="detailForm.PageIndex" :page-size="detailForm.PageSize"
                    :page-sizes="[20, 50, 100, 200]" layout="total,sizes, prev, pager, next" :total="detailTotal" />
                </div>
              </div>
            </template>
          </split-pane-vertical>
        </div>

        <el-divider direction="vertical" class="work-divider" />

        <!-- 操作按钮：独占右侧 -->
        <div class="work-actions">
          <el-button type="primary" icon="Plus" size="small" @click="openCreate">
            {{ t('Scheduling.ShelterCount.create') }}
          </el-button>
          <el-button type="info" icon="RefreshRight" :disabled="!currentRow.CountNo || currentRow.Status !== '未下发'"
            size="small" @click="handleRefresh">
            {{ t('Scheduling.ShelterCount.refresh') }}
          </el-button>
          <el-button type="success" icon="Promotion" :disabled="!currentRow.CountNo || currentRow.Status !== '未下发'"
            size="small" @click="handleIssue">
            {{ t('Scheduling.ShelterCount.issue') }}
          </el-button>
          <el-button type="danger" icon="Close"
            :disabled="!currentRow.CountNo || !['未下发', '未开始'].includes(currentRow.Status)" size="small"
            @click="openReasonDialog('void')">
            {{ t('Scheduling.ShelterCount.void') }}
          </el-button>
          <el-button type="warning" icon="CircleClose"
            :disabled="!currentRow.CountNo || !['进行中', '待复核'].includes(currentRow.Status)" size="small"
            @click="openReasonDialog('terminate')">
            {{ t('Scheduling.ShelterCount.terminate') }}
          </el-button>
          <el-button type="success" icon="CircleCheck"
            :disabled="!currentRow.CountNo || ['已完成', '已作废', '已终止'].includes(currentRow.Status)"
            size="small" @click="handleForceComplete">
            {{ t('Scheduling.ShelterCount.forceComplete') }}
          </el-button>
          <!-- <el-button type="primary" icon="Select"
            :disabled="!currentRow.CountNo || currentRow.Status !== '待复核' || currentDetailRow.LineStatus !== '待复核'"
            size="small" @click="openReview">
            {{ t('Scheduling.ShelterCount.review') }}
          </el-button>
          <el-button type="success" icon="Refresh"
            :disabled="!currentRow.CountNo || currentRow.Status !== '待复核'" size="small" @click="handleRetryPost">
            {{ t('Scheduling.ShelterCount.retryPost') }}
          </el-button>
          <el-button type="warning" icon="EditPen"
            :disabled="!currentRow.CountNo || currentRow.Status !== '已完成'" size="small" @click="openAdjust">
            {{ t('Scheduling.ShelterCount.createAdjust') }}
          </el-button> -->
          <el-button type="info" icon="Download" :disabled="!currentRow.CountNo" size="small"
            :loading="exporting" @click="handleExport">
            {{ t('publicText.export') }}
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 新建盘点单 -->
    <el-dialog v-model="createForm.visible" :title="t('Scheduling.ShelterCount.createTitle')" width="560px" top="8vh"
      destroy-on-close>
      <el-form :model="createForm" label-width="90px" size="small">
        <el-form-item :label="t('Scheduling.ShelterCount.countType')" required>
          <el-radio-group v-model="createForm.CountType" @change="handleCountTypeChange">
            <el-radio value="全盘">{{ t('Scheduling.ShelterCount.allCount') }}</el-radio>
            <el-radio value="抽盘">{{ t('Scheduling.ShelterCount.spotCount') }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="createForm.CountType === '抽盘'" :label="t('Scheduling.ShelterCount.scopePn')" required>
          <el-select v-model="createForm.PnList" multiple filterable remote reserve-keyword
            :remote-method="loadMaterialOptions" :loading="materialLoading"
            :placeholder="t('Scheduling.ShelterCount.materialPlaceholder')" style="width: 100%">
            <el-option v-for="item in materialOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('Scheduling.ShelterCount.sourceCountNo')">
          <el-input v-model="createForm.SourceCountNo"
            :placeholder="t('Scheduling.ShelterCount.sourceCountNoPlaceholder')" clearable />
        </el-form-item>
        <el-form-item>
          <div class="dialog-tip">{{ t('Scheduling.ShelterCount.createTip') }}</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createForm.visible = false">{{ t('publicText.cancel') }}</el-button>
        <el-button type="primary" :loading="createLoading" @click="handleCreate">{{ t('publicText.confirm') }}</el-button>
      </template>
    </el-dialog>

    <!-- 取消 / 终止原因 -->
    <el-dialog v-model="reasonDialog.visible" :title="reasonDialog.title" width="480px" destroy-on-close>
      <div class="dialog-tip mb-2">{{ reasonDialog.tip }}</div>
      <el-form label-width="70px" size="small">
        <el-form-item :label="t('Scheduling.ShelterCount.reason')" required>
          <el-input v-model="reasonDialog.reason" type="textarea" :rows="3"
            :placeholder="t('Scheduling.ShelterCount.reasonPlaceholder')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reasonDialog.visible = false">{{ t('publicText.cancel') }}</el-button>
        <el-button type="primary" :loading="reasonLoading" @click="handleReasonConfirm">{{ t('publicText.confirm') }}</el-button>
      </template>
    </el-dialog>

    <!-- 差异复核 -->
    <el-dialog v-model="reviewDialog.visible" :title="t('Scheduling.ShelterCount.reviewTitle')" width="620px"
      destroy-on-close>
      <div class="review-info">
        <span>{{ t('Scheduling.ShelterCount.reelId') }}：<b>{{ currentDetailRow.ReelId }}</b></span>
        <span>{{ t('Scheduling.ShelterCount.materialPn') }}：<b>{{ currentDetailRow.MaterialPn }}</b></span>
        <span>{{ t('Scheduling.ShelterCount.bookQty') }}：<b>{{ formatQty(currentDetailRow.BookQty) }}</b></span>
        <span>{{ t('Scheduling.ShelterCount.actualQty') }}：<b>{{ currentDetailRow.ActualQty ?? '—' }}</b></span>
        <span>{{ t('Scheduling.ShelterCount.surplusQty') }}：<b>{{ formatSurplus(currentDetailRow.SurplusQty) }}</b></span>
        <span>{{ t('Scheduling.ShelterCount.shortageQty') }}：<b>{{ formatShortage(currentDetailRow.ShortageQty) }}</b></span>
      </div>
      <el-form label-width="70px" size="small" class="mt-2">
        <el-form-item :label="t('Scheduling.ShelterCount.reviewAction')" required>
          <el-radio-group v-model="reviewDialog.Action" class="review-options">
            <el-radio value="退回重盘">{{ t('Scheduling.ShelterCount.reviewBack') }}</el-radio>
            <el-radio value="不调账">{{ t('Scheduling.ShelterCount.reviewNoAdjust') }}</el-radio>
            <el-radio value="对齐实盘">{{ t('Scheduling.ShelterCount.reviewAlign') }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="t('Scheduling.ShelterCount.reason')"
          :required="reviewDialog.Action !== '退回重盘'">
          <el-input v-model="reviewDialog.Reason" type="textarea" :rows="3"
            :placeholder="t('Scheduling.ShelterCount.reasonPlaceholder')" />
        </el-form-item>
        <el-form-item>
          <div class="dialog-tip">{{ t('Scheduling.ShelterCount.reviewTip') }}</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialog.visible = false">{{ t('publicText.cancel') }}</el-button>
        <el-button type="primary" :loading="reviewLoading" @click="handleReview">{{ t('publicText.confirm') }}</el-button>
      </template>
    </el-dialog>

    <!-- 库存调整 -->
    <el-dialog v-model="adjustForm.visible" :title="t('Scheduling.ShelterCount.adjustTitle')" width="500px"
      destroy-on-close>
      <el-form :model="adjustForm" label-width="90px" size="small">
        <el-form-item :label="t('Scheduling.ShelterCount.reelId')" required>
          <el-input v-model="adjustForm.ReelId" :placeholder="t('Scheduling.ShelterCount.reelIdPlaceholder')"
            clearable />
        </el-form-item>
        <el-form-item :label="t('Scheduling.ShelterCount.targetQty')" required>
          <el-input-number v-model="adjustForm.TargetQty" :min="0" :precision="0" :controls="false"
            :placeholder="t('Scheduling.ShelterCount.targetQtyPlaceholder')" style="width: 100%" />
        </el-form-item>
        <el-form-item :label="t('Scheduling.ShelterCount.reason')" required>
          <el-input v-model="adjustForm.Reason" type="textarea" :rows="3"
            :placeholder="t('Scheduling.ShelterCount.reasonPlaceholder')" />
        </el-form-item>
        <el-form-item>
          <div class="dialog-tip">{{ t('Scheduling.ShelterCount.adjustTip') }}</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustForm.visible = false">{{ t('publicText.cancel') }}</el-button>
        <el-button type="primary" :loading="adjustLoading" @click="handleAdjust">{{ t('publicText.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  CreateShelterCount,
  CreateShelterCountAdjust,
  ExportShelterCountDetail,
  ForceCompleteShelterCount,
  IssueShelterCount,
  QueryShelterCountDetail,
  QueryShelterCountPage,
  QueryShelterMaterialOptions,
  RefreshShelterCount,
  RetryPostShelterCount,
  ReviewShelterCount,
  TerminateShelterCount,
  VoidShelterCount
} from "@/api/Scheduling/shelterCount";
import SplitPaneVertical from "@/components/splitPaneVertical/index.vue";
import { useFillHeight } from "@/hooks/useFillHeight";
import { useTableColumnWidth } from "@/hooks/useTableColumnWidth";
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useUserStoreWithOut } from "@/stores/modules/user";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";

const userStore = useUserStoreWithOut();
const { t } = useI18n();
const splitRef = ref();
const tableRef = ref();
const { height: contentHeight } = useFillHeight(splitRef);

const listLoading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const currentRow = reactive<any>({});

const getForm = reactive({
  CountNo: "",
  Status: "",
  CountType: "",
  PageIndex: 1,
  PageSize: 50
});

const selectedCountNo = computed({
  get: () => currentRow.CountNo || "",
  set: (val: string) => {
    const row = tableData.value.find((item: any) => item.CountNo === val);
    if (row) handleRowClick(row);
  }
});

const statusOptions = computed(() => [
  { label: t("Scheduling.ShelterCount.statusNotIssued"), value: "未下发" },
  { label: t("Scheduling.ShelterCount.statusNotStarted"), value: "未开始" },
  { label: t("Scheduling.ShelterCount.statusInProgress"), value: "进行中" },
  { label: t("Scheduling.ShelterCount.statusWaitReview"), value: "待复核" },
  { label: t("Scheduling.ShelterCount.statusCompleted"), value: "已完成" },
  { label: t("Scheduling.ShelterCount.statusVoid"), value: "已作废" },
  { label: t("Scheduling.ShelterCount.statusTerminated"), value: "已终止" }
]);

const lineStatusOptions = computed(() => [
  { label: t("Scheduling.ShelterCount.lineNotCounted"), value: "未盘" },
  { label: t("Scheduling.ShelterCount.lineCounted"), value: "已盘" },
  { label: t("Scheduling.ShelterCount.lineNotOut"), value: "未出库" },
  { label: t("Scheduling.ShelterCount.lineOut"), value: "已出库" }
]);

const getStatusTagType = (status: string): "success" | "warning" | "danger" | "info" | "primary" => {
  const map: Record<string, "success" | "warning" | "danger" | "info" | "primary"> = {
    未下发: "info",
    未开始: "primary",
    进行中: "warning",
    待复核: "danger",
    已完成: "success",
    已作废: "info",
    已终止: "info"
  };
  return map[status] || "info";
};

const getLineStatusTagType = (status: string): "success" | "warning" | "danger" | "info" | "primary" => {
  const map: Record<string, "success" | "warning" | "danger" | "info" | "primary"> = {
    未盘: "info",
    已盘: "primary",
    未出库: "warning",
    已出库: "success"
  };
  return map[status] || "info";
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    未下发: t("Scheduling.ShelterCount.statusNotIssued"),
    未开始: t("Scheduling.ShelterCount.statusNotStarted"),
    进行中: t("Scheduling.ShelterCount.statusInProgress"),
    待复核: t("Scheduling.ShelterCount.statusWaitReview"),
    已完成: t("Scheduling.ShelterCount.statusCompleted"),
    已作废: t("Scheduling.ShelterCount.statusVoid"),
    已终止: t("Scheduling.ShelterCount.statusTerminated")
  };
  return map[status] || status || "-";
};

const getLineStatusText = (status: string) => {
  const map: Record<string, string> = {
    未盘: t("Scheduling.ShelterCount.lineNotCounted"),
    已盘: t("Scheduling.ShelterCount.lineCounted"),
    未出库: t("Scheduling.ShelterCount.lineNotOut"),
    已出库: t("Scheduling.ShelterCount.lineOut")
  };
  return map[status] || status || "-";
};

const getPostModeText = (mode: string) => {
  if (!mode) return "-";
  const map: Record<string, string> = {
    按冻结差异: t("Scheduling.ShelterCount.postModeByBook"),
    按当前库存对齐: t("Scheduling.ShelterCount.postModeAlign"),
    不调账: t("Scheduling.ShelterCount.postModeNoAdjust")
  };
  return map[mode] || mode;
};

const formatDate = (val: any) => {
  if (!val) return "";
  if (typeof val === "string" && val.startsWith("1900-01-01")) return "";
  return dayjs(val).format("YYYY-MM-DD HH:mm:ss");
};

const formatQty = (val: any) => {
  if (val === null || val === undefined || val === "") return 0;
  const num = Number(val);
  return Number.isNaN(num) ? val : num.toLocaleString();
};

const formatSurplus = (val: any) => {
  const num = Number(val ?? 0);
  if (Number.isNaN(num) || num === 0) return 0;
  return num > 0 ? `+${num}` : num;
};

const formatShortage = (val: any) => {
  const num = Number(val ?? 0);
  if (Number.isNaN(num) || num === 0) return 0;
  return num > 0 ? `-${num}` : num;
};

// ===== 盘点单列表 =====
const queryList = () => {
  listLoading.value = true;
  return QueryShelterCountPage({
    CountNo: getForm.CountNo || "",
    Status: getForm.Status || "",
    CountType: getForm.CountType || "",
    PageIndex: getForm.PageIndex,
    PageSize: getForm.PageSize
  })
    .then((res: any) => {
      if (res.Success && res.Data) {
        tableData.value = Array.isArray(res.Data.rows) ? res.Data.rows : [];
        total.value = Number(res.Data.total) || 0;
      } else {
        tableData.value = [];
        total.value = 0;
      }
      const maxPage = Math.max(1, Math.ceil(total.value / getForm.PageSize));
      if (getForm.PageIndex > maxPage) {
        getForm.PageIndex = maxPage;
      }
      syncCurrentRow();
    })
    .catch(() => {
      tableData.value = [];
      total.value = 0;
      clearCurrent();
    })
    .finally(() => {
      listLoading.value = false;
    });
};

// 刷新列表后同步当前选中单的最新状态，并重新加载明细
const syncCurrentRow = () => {
  const countNo = currentRow.CountNo;
  if (!countNo) return;
  const row = tableData.value.find((item: any) => item.CountNo === countNo);
  if (row) {
    Object.keys(currentRow).forEach((key) => delete currentRow[key]);
    Object.assign(currentRow, row);
    loadDetail();
  } else {
    clearCurrent();
  }
};

const clearCurrent = () => {
  Object.keys(currentRow).forEach((key) => delete currentRow[key]);
  clearDetailSelection();
  detailData.value = [];
  detailTotal.value = 0;
};

const handleRowClick = (row: any) => {
  Object.keys(currentRow).forEach((key) => delete currentRow[key]);
  Object.assign(currentRow, row);
  detailForm.ReelId = "";
  detailForm.MaterialPn = "";
  detailForm.LineStatus = "";
  detailForm.PageIndex = 1;
  clearDetailSelection();
  loadDetail();
};

const handleQuery = () => {
  getForm.PageIndex = 1;
  queryList();
};

const resetQuery = () => {
  getForm.CountNo = "";
  getForm.Status = "";
  getForm.CountType = "";
  getForm.PageIndex = 1;
  clearCurrent();
  queryList();
};

const handleSizeChange = (val: number) => {
  getForm.PageSize = val;
  getForm.PageIndex = 1;
  queryList();
};

const handleCurrentChange = (val: number) => {
  getForm.PageIndex = val;
  queryList();
};

// ===== 盘点明细 =====
const detailTableRef = ref();
const detailLoading = ref(false);
const detailData = ref<any[]>([]);
const { getColumnWidth } = useTableColumnWidth(detailTableRef, detailData, {
  excludeLabels: [t('publicText.index')]
});
const detailTotal = ref(0);
const currentDetailRow = reactive<any>({});
const detailForm = reactive({
  ReelId: "",
  MaterialPn: "",
  LineStatus: "",
  PageIndex: 1,
  PageSize: 50
});

const clearDetailSelection = () => {
  Object.keys(currentDetailRow).forEach((key) => delete currentDetailRow[key]);
};

const loadDetail = () => {
  if (!currentRow.CountNo) {
    detailData.value = [];
    detailTotal.value = 0;
    return;
  }
  detailLoading.value = true;
  QueryShelterCountDetail({
    CountNo: currentRow.CountNo,
    ReelId: detailForm.ReelId || "",
    MaterialPn: detailForm.MaterialPn || "",
    LineStatus: detailForm.LineStatus || "",
    PageIndex: detailForm.PageIndex,
    PageSize: detailForm.PageSize
  })
    .then((res: any) => {
      if (res.Success && res.Data) {
        detailData.value = Array.isArray(res.Data.rows) ? res.Data.rows : [];
        detailTotal.value = Number(res.Data.total) || 0;
      } else {
        detailData.value = [];
        detailTotal.value = 0;
      }
      const maxPage = Math.max(1, Math.ceil(detailTotal.value / detailForm.PageSize));
      if (detailForm.PageIndex > maxPage) {
        detailForm.PageIndex = maxPage;
      }
      // 明细刷新后，若当前选中行仍在列表中则保留选中
      if (currentDetailRow.ReelId) {
        const row = detailData.value.find((item: any) => item.ReelId === currentDetailRow.ReelId);
        if (row) {
          Object.keys(currentDetailRow).forEach((key) => delete currentDetailRow[key]);
          Object.assign(currentDetailRow, row);
        } else {
          clearDetailSelection();
        }
      }
    })
    .catch(() => {
      detailData.value = [];
      detailTotal.value = 0;
    })
    .finally(() => {
      detailLoading.value = false;
    });
};

const queryDetail = () => {
  detailForm.PageIndex = 1;
  loadDetail();
};

const resetDetailQuery = () => {
  detailForm.ReelId = "";
  detailForm.MaterialPn = "";
  detailForm.LineStatus = "";
  detailForm.PageIndex = 1;
  loadDetail();
};

const handleDetailSizeChange = (val: number) => {
  detailForm.PageSize = val;
  detailForm.PageIndex = 1;
  loadDetail();
};

const handleDetailCurrentChange = (val: number) => {
  detailForm.PageIndex = val;
  loadDetail();
};

const handleDetailRowClick = (row: any) => {
  Object.keys(currentDetailRow).forEach((key) => delete currentDetailRow[key]);
  Object.assign(currentDetailRow, row);
};

// ===== 新建盘点单 =====
const createForm = reactive({
  visible: false,
  CountType: "全盘",
  PnList: [] as string[],
  SourceCountNo: ""
});
const createLoading = ref(false);
const materialLoading = ref(false);
const materialOptions = ref<string[]>([]);

const openCreate = () => {
  createForm.CountType = "全盘";
  createForm.PnList = [];
  createForm.SourceCountNo = "";
  createForm.visible = true;
};

const handleCountTypeChange = (val: any) => {
  if (val === "抽盘" && materialOptions.value.length === 0) {
    loadMaterialOptions("");
  }
};

const loadMaterialOptions = (keyword: string) => {
  materialLoading.value = true;
  QueryShelterMaterialOptions({ Keyword: keyword || "" })
    .then((res: any) => {
      materialOptions.value = res.Success && Array.isArray(res.Data) ? res.Data : [];
    })
    .catch(() => {
      materialOptions.value = [];
    })
    .finally(() => {
      materialLoading.value = false;
    });
};

const handleCreate = () => {
  if (createForm.CountType === "抽盘" && createForm.PnList.length === 0) {
    ElMessage.warning(t("Scheduling.ShelterCount.materialRequired"));
    return;
  }
  createLoading.value = true;
  CreateShelterCount({
    CountType: createForm.CountType,
    PnList: createForm.CountType === "抽盘" ? createForm.PnList : [],
    SourceCountNo: createForm.SourceCountNo || "",
    CreateUser: userStore.getUserInfo || ""
  })
    .then((res: any) => {
      if (res.Success) {
        ElMessage.success(res.Message || t("publicText.success"));
        createForm.visible = false;
        getForm.PageIndex = 1;
        queryList().then(() => {
          const countNo = res.Data?.CountNo;
          const row = tableData.value.find((item: any) => item.CountNo === countNo);
          if (row) handleRowClick(row);
        });
      } else {
        ElMessage.error(res.Message || t("publicText.failure"));
      }
    })
    .catch(() => { })
    .finally(() => {
      createLoading.value = false;
    });
};

// ===== 刷新 / 下发 / 导出 =====
const exporting = ref(false);

const confirmAction = (content: string) => {
  return ElMessageBox.confirm(content, t("publicText.tip"), {
    confirmButtonText: t("publicText.confirm"),
    cancelButtonText: t("publicText.cancel"),
    type: "warning"
  });
};

const handleRefresh = () => {
  if (!currentRow.CountNo) return;
  confirmAction(t("Scheduling.ShelterCount.confirmRefresh", [currentRow.CountNo]))
    .then(() => {
      RefreshShelterCount({
        CountNo: currentRow.CountNo,
        UserNo: userStore.getUserInfo || ""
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

const handleIssue = () => {
  if (!currentRow.CountNo) return;
  confirmAction(t("Scheduling.ShelterCount.confirmIssue", [currentRow.CountNo]))
    .then(() => {
      IssueShelterCount({
        CountNo: currentRow.CountNo,
        UserNo: userStore.getUserInfo || ""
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

const handleForceComplete = () => {
  if (!currentRow.CountNo) return;
  confirmAction(t("Scheduling.ShelterCount.confirmForceComplete", [currentRow.CountNo]))
    .then(() => {
      ForceCompleteShelterCount({
        CountNo: currentRow.CountNo,
        UserNo: userStore.getUserInfo || ""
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

const handleExport = () => {
  if (!currentRow.CountNo) return;
  exporting.value = true;
  ExportShelterCountDetail({ CountNo: currentRow.CountNo })
    .then(async (res: any) => {
      // 后端返回 JSON（如参数校验、服务异常）时，responseType 为 blob，需要单独识别
      const isJsonBlob = res instanceof Blob && res.type && res.type.includes("application/json");
      if (isJsonBlob) {
        const text = await res.text();
        let msg = t("publicText.failure");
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
      link.download = `${currentRow.CountNo}_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    })
    .catch(() => { })
    .finally(() => {
      exporting.value = false;
    });
};

// ===== 取消 / 终止 =====
const reasonDialog = reactive({
  visible: false,
  type: "" as "void" | "terminate" | "",
  title: "",
  tip: "",
  reason: ""
});
const reasonLoading = ref(false);

const openReasonDialog = (type: "void" | "terminate") => {
  if (!currentRow.CountNo) return;
  reasonDialog.type = type;
  reasonDialog.reason = "";
  if (type === "void") {
    reasonDialog.title = t("Scheduling.ShelterCount.voidTitle");
    reasonDialog.tip = t("Scheduling.ShelterCount.confirmVoid", [currentRow.CountNo]);
  } else {
    reasonDialog.title = t("Scheduling.ShelterCount.terminateTitle");
    reasonDialog.tip = t("Scheduling.ShelterCount.confirmTerminate", [currentRow.CountNo]);
  }
  reasonDialog.visible = true;
};

const handleReasonConfirm = () => {
  if (!reasonDialog.reason.trim()) {
    ElMessage.warning(t("Scheduling.ShelterCount.reasonRequired"));
    return;
  }
  const api = reasonDialog.type === "void" ? VoidShelterCount : TerminateShelterCount;
  reasonLoading.value = true;
  api({
    CountNo: currentRow.CountNo,
    Reason: reasonDialog.reason.trim(),
    UserNo: userStore.getUserInfo || ""
  })
    .then((res: any) => {
      if (res.Success) {
        ElMessage.success(res.Message || t("publicText.success"));
        reasonDialog.visible = false;
        queryList();
      } else {
        ElMessage.error(res.Message || t("publicText.failure"));
      }
    })
    .catch(() => { })
    .finally(() => {
      reasonLoading.value = false;
    });
};

// ===== 差异复核 =====
const reviewDialog = reactive({
  visible: false,
  Action: "退回重盘",
  Reason: ""
});
const reviewLoading = ref(false);

const openReview = () => {
  if (currentDetailRow.LineStatus !== "待复核") {
    ElMessage.warning(t("Scheduling.ShelterCount.selectReviewRow"));
    return;
  }
  reviewDialog.Action = "退回重盘";
  reviewDialog.Reason = "";
  reviewDialog.visible = true;
};

const handleReview = () => {
  if (reviewDialog.Action !== "退回重盘" && !reviewDialog.Reason.trim()) {
    ElMessage.warning(t("Scheduling.ShelterCount.reasonRequiredForNoAdjust"));
    return;
  }
  reviewLoading.value = true;
  ReviewShelterCount({
    CountNo: currentRow.CountNo,
    ReelId: currentDetailRow.ReelId,
    Action: reviewDialog.Action,
    Reason: reviewDialog.Reason.trim(),
    UserNo: userStore.getUserInfo || ""
  })
    .then((res: any) => {
      if (res.Success) {
        ElMessage.success(res.Message || t("publicText.success"));
        reviewDialog.visible = false;
        clearDetailSelection();
        queryList();
      } else {
        ElMessage.error(res.Message || t("publicText.failure"));
      }
    })
    .catch(() => { })
    .finally(() => {
      reviewLoading.value = false;
    });
};

const handleRetryPost = () => {
  if (!currentRow.CountNo) return;
  confirmAction(t("Scheduling.ShelterCount.confirmRetryPost", [currentRow.CountNo]))
    .then(() => {
      RetryPostShelterCount({
        CountNo: currentRow.CountNo,
        UserNo: userStore.getUserInfo || ""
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

// ===== 库存调整 =====
const adjustForm = reactive({
  visible: false,
  ReelId: "",
  TargetQty: undefined as number | undefined,
  Reason: ""
});
const adjustLoading = ref(false);

const openAdjust = () => {
  adjustForm.ReelId = currentDetailRow.ReelId || "";
  adjustForm.TargetQty = undefined;
  adjustForm.Reason = "";
  adjustForm.visible = true;
};

const handleAdjust = () => {
  if (!adjustForm.ReelId.trim()) {
    ElMessage.warning(t("Scheduling.ShelterCount.reelIdRequired"));
    return;
  }
  if (adjustForm.TargetQty === undefined || adjustForm.TargetQty === null || adjustForm.TargetQty < 0) {
    ElMessage.warning(t("Scheduling.ShelterCount.targetQtyRequired"));
    return;
  }
  if (!adjustForm.Reason.trim()) {
    ElMessage.warning(t("Scheduling.ShelterCount.reasonRequired"));
    return;
  }
  if (!currentRow.CountNo) return;
  adjustLoading.value = true;
  CreateShelterCountAdjust({
    SourceCountNo: currentRow.CountNo,
    ReelId: adjustForm.ReelId.trim(),
    TargetQty: adjustForm.TargetQty,
    Reason: adjustForm.Reason.trim(),
    UserNo: userStore.getUserInfo || ""
  })
    .then((res: any) => {
      if (res.Success) {
        ElMessage.success(res.Message || t("publicText.success"));
        adjustForm.visible = false;
        loadDetail();
      } else {
        ElMessage.error(res.Message || t("publicText.failure"));
      }
    })
    .catch(() => { })
    .finally(() => {
      adjustLoading.value = false;
    });
};

onMounted(() => {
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

.detail-tip {
  font-size: 12px;
  font-weight: normal;
  color: #909399;
}

.detail-filters {
  flex: 0 0 auto;
}

.count-no-link {
  color: #006487;
  text-decoration: underline;
  cursor: pointer;
}

.qty-surplus {
  color: #67c23a;
}

.qty-shortage {
  color: #f56c6c;
}

.dialog-tip {
  padding: 8px 12px;
  border: 1px solid #cfe3f0;
  border-radius: 3px;
  background: #eaf3fa;
  color: #2b6f96;
  font-size: 12px;
  line-height: 1.8;
}

.review-info {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  font-size: 13px;
  color: #606266;
}

.review-options {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}
</style>
