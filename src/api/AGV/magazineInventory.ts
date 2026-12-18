import request from "@/request/deviceRequest";

// 查询可抽盘工单
export function QueryMagazineInventoryWorkOrders(data: any) {
  return request({
    url: "/api/MagazineInventory/QueryWorkOrders",
    method: "post",
    data,
  });
}

// 查询杂志盘点可用的 AGV 终点
export function QueryMagazineInventoryDestinationPoints() {
  return request({
    url: "/api/MagazineInventory/QueryDestinationPoints",
    method: "get",
  });
}

// 创建盘点单
export function CreateMagazineInventory(data: any) {
  return request({
    url: "/api/MagazineInventory/Create",
    method: "post",
    data,
  });
}

// 查询盘点单列表
export function QueryMagazineInventoryPlans(data: any) {
  return request({
    url: "/api/MagazineInventory/QueryPlans",
    method: "post",
    data,
  });
}

// 查询盘点单详情
export function GetMagazineInventoryPlanDetail(params: any) {
  return request({
    url: "/api/MagazineInventory/GetPlanDetail",
    method: "get",
    params,
  });
}

// AGV出库下发
export function DispatchMagazineInventory(data: any) {
  return request({
    url: "/api/MagazineInventory/Dispatch",
    method: "post",
    data,
  });
}

// 完成盘点
export function FinishMagazineInventory(data: any) {
  return request({
    url: "/api/MagazineInventory/Finish",
    method: "post",
    data,
  });
}

// 取消盘点单
export function CancelMagazineInventory(data: any) {
  return request({
    url: "/api/MagazineInventory/Cancel",
    method: "post",
    data,
  });
}
