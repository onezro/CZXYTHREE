import request from "@/request/deviceRequest";

// 备料间货架库存查询（分页）
export function QueryPrepRoomRackStockPage(data: any) {
  return request({
    url: "/api/PrepRoomRackStock/QueryPage",
    method: "post",
    data,
  });
}

// 备料间货架库存明细
export function QueryPrepRoomRackStockDetail(data: any) {
  return request({
    url: "/api/PrepRoomRackStock/QueryDetail",
    method: "post",
    data,
  });
}

// 备料间货架料盘信息
export function QueryPrepRoomRackStockMaterials(data: any) {
  return request({
    url: "/api/PrepRoomRackStock/QueryMaterials",
    method: "post",
    data,
  });
}
