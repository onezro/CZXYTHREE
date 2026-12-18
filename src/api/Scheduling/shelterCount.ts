import request from "@/request/smtApplyRequest";

// 创建盘点单
export function CreateShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Create",
    method: "post",
    data
  });
}

// 查询抽盘料号
export function QueryShelterMaterialOptions(data: any) {
  return request({
    url: "/api/mes/shelter/count/MaterialOptions",
    method: "post",
    data
  });
}

// 查询盘点单（分页）
export function QueryShelterCountPage(data: any) {
  return request({
    url: "/api/mes/shelter/count/QueryPage",
    method: "post",
    data
  });
}

// 查询盘点明细（分页）
export function QueryShelterCountDetail(data: any) {
  return request({
    url: "/api/mes/shelter/count/QueryDetail",
    method: "post",
    data
  });
}

// 导出盘点明细
export function ExportShelterCountDetail(data: any) {
  return request({
    url: "/api/mes/shelter/count/Export",
    method: "post",
    data,
    responseType: "blob"
  });
}

// 刷新盘点单
export function RefreshShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Refresh",
    method: "post",
    data
  });
}

// 下发盘点单
export function IssueShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Issue",
    method: "post",
    data
  });
}

// 取消盘点单
export function VoidShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Void",
    method: "post",
    data
  });
}

// 终止盘点单
export function TerminateShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Terminate",
    method: "post",
    data
  });
}

// 强制盘点完成
export function ForceCompleteShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/ForceComplete",
    method: "post",
    data
  });
}

// 差异复核
export function ReviewShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/Review",
    method: "post",
    data
  });
}

// 重新过账
export function RetryPostShelterCount(data: any) {
  return request({
    url: "/api/mes/shelter/count/RetryPost",
    method: "post",
    data
  });
}

// 库存调整
export function CreateShelterCountAdjust(data: any) {
  return request({
    url: "/api/mes/shelter/count/CreateAdjust",
    method: "post",
    data
  });
}
