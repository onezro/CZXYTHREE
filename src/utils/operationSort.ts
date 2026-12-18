// 工序显示顺序（按现场工艺流程顺序，兼容单板和双面板工序命名）
const OPERATION_ORDER_GROUPS: string[][] = [
  ["laser", "laser-bot"],
  ["printer", "printer-bot", "dek-bot"],
  ["spi", "spi-bot"],
  ["mounter", "mounter-bot", "npm-bot"],
  ["aoi1", "aoi-1", "aoi-1-bot"],
  ["reflow", "reflow-bot"],
  ["aoi2", "aoi-2", "aoi-2-bot"],
  ["ict", "ict-bot"],
  ["laser-top"],
  ["printer-top", "dek-top"],
  ["spi-top"],
  ["mounter-top", "npm-top"],
  ["aoi-1-top"],
  ["reflow-top"],
  ["aoi-2-top"],
  ["ict-top"],
  ["depanel"],
  ["eol"],
];

const operationRankMap = new Map<string, number>();
OPERATION_ORDER_GROUPS.forEach((group, index) => {
  group.forEach((name) => operationRankMap.set(name, index));
});

const getOperationKey = (name: string) => String(name ?? "").trim().toLowerCase();

const getOperationRank = (name: string) => {
  const rank = operationRankMap.get(getOperationKey(name));
  return rank === undefined ? Number.MAX_SAFE_INTEGER : rank;
};

/**
 * 按工艺顺序对工序名称排序，未在预置顺序中的工序排在最后并保持原有顺序
 */
export const sortOperationNames = (names: string[]): string[] => {
  return names
    .map((name, index) => ({ name, index, rank: getOperationRank(name) }))
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.index - b.index))
    .map((item) => item.name);
};

/**
 * 是否为带面别的双面板工序（Laser-Bot / Laser-TOP 等）
 */
export const isDoubleSideOperation = (name: string) => /-(bot|top)$/i.test(String(name ?? "").trim());

/**
 * 根据工单行包含的工序判断是否双面板工单
 */
export const isDoubleSideRow = (row: Record<string, any>): boolean => {
  return Object.keys(row).some((key) => key !== "OrderName" && isDoubleSideOperation(key));
};
