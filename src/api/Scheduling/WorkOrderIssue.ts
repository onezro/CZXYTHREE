import request from "@/request/smtApplyRequest";
export function QueryReturnMaterials(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/QueryReturnMaterials",
    method: "post",
    data
  });
}

export function QueryReturnMaterialDetails(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/QueryReturnMaterialDetails",
    method: "post",
    data
  });
}

export function QueryIssueDetails(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/QueryIssueDetails",
    method: "post",
    data
  });
}

export function InitRecordsFromReceive(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/InitRecordsFromReceive",
    method: "post",
    data
  });
}
export function IssueMaterials(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/IssueMaterials",
    method: "post",
    data
  });
}

export function ResetIssueData(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/ResetIssueData",
    method: "post",
    data
  });
}

export function SendIssueData(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/SendIssueData",
    method: "post",
    data
  });
}

export function ConfirmIssueData(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/ConfirmIssueData",
    method: "post",
    data
  });
}

export function QueryMaterialBalanceSummary(data:any) {
  return request({
    url: "/api/WorkOrderGroupMaterialIssue/QueryMaterialBalanceSummary",
    method: "post",
    data
  });
}

// ===== 物料平衡（新接口 WorkOrderBalanceNew）=====

// 查询工单组物料平衡列表
export function QueryWorkOrderBalance(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/Query",
    method: "post",
    data
  });
}

// 查询料损明细
export function QueryWorkOrderBalanceDetails(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/QueryDetails",
    method: "post",
    data
  });
}

// 重传自动上传
export function RetryAutoUpload(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/RetryAutoUpload",
    method: "post",
    data
  });
}

// 计算料损
export function CalculateMaterialLoss(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/CalculateMaterialLoss",
    method: "post",
    data
  });
}

// 二次确认料损
export function ConfirmMaterialLoss(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/ConfirmMaterialLoss",
    method: "post",
    data
  });
}

// 下发料损到WMS
export function SendMaterialLossToWms(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/SendMaterialLossToWms",
    method: "post",
    data
  });
}

// 重置料损
export function ResetMaterialLoss(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/ResetMaterialLoss",
    method: "post",
    data
  });
}

// 查询扣账履历
export function QueryDeductHistory(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/QueryDeductHistory",
    method: "post",
    data
  });
}

// 撤销扣账
export function RevokeDeduct(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/RevokeDeduct",
    method: "post",
    data
  });
}

// 查询退料明细
export function QueryWorkOrderBalanceReturnDetails(data: any) {
  return request({
    url: "/api/WorkOrderBalanceNew/QueryReturnMaterialDetails",
    method: "post",
    data
  });
}
