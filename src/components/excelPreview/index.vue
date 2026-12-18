<template>
  <div style="position: relative; width: 100%; height: 100%">
    <div
      v-if="isLoading"
      style="
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
      "
    >
      正在加载 Excel 文件...
    </div>
    <div
      :id="containerId"
      style="margin: 0; padding: 0; width: 100%; height: 100%"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import JSZip from "jszip";
import LuckyExcel from "luckyexcel";

const props = defineProps<{
  base64String: string;
  ncVersion?: string;
}>();

const emit = defineEmits<{
  (event: "update:ncVersion", value: string): void;
}>();

type ImageTransform = {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
};

const REL_NS =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

const isLoading = ref(false);
const containerId = `luckysheet-container-${Math.random()
  .toString(36)
  .slice(2)}`;

const normalizeBase64 = (base64: string) =>
  base64.includes("base64,") ? base64.split("base64,")[1] : base64;

const base64ToBlob = (base64: string): Blob => {
  const pureBase64 = normalizeBase64(base64);
  const byteCharacters = atob(pureBase64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  return new Blob([new Uint8Array(byteNumbers)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
};

const isElementNode = (node: Node): node is Element =>
  node.nodeType === Node.ELEMENT_NODE;

const getElementsByLocalName = (root: ParentNode, localName: string) =>
  Array.from(root.querySelectorAll("*")).filter(
    (node): node is Element =>
      isElementNode(node) && node.localName === localName,
  );

const getFirstElementByLocalName = (root: ParentNode, localName: string) =>
  getElementsByLocalName(root, localName)[0];

const hasTransform = ({ rotation, flipH, flipV }: ImageTransform) =>
  rotation % 360 !== 0 || flipH || flipV;

const readImageTransform = (anchor: Element): ImageTransform => {
  const pic = getFirstElementByLocalName(anchor, "pic");
  const xfrm = pic && getFirstElementByLocalName(pic, "xfrm");

  if (!xfrm) {
    return {
      rotation: 0,
      flipH: false,
      flipV: false,
    };
  }

  const rawRotation = Number(xfrm.getAttribute("rot") || 0);

  return {
    rotation: rawRotation / 60000,
    flipH: xfrm.getAttribute("flipH") === "1",
    flipV: xfrm.getAttribute("flipV") === "1",
  };
};

const resolveDrawingTarget = (target: string) => {
  const normalized = target.replace(/\\/g, "/");

  if (normalized.startsWith("/")) {
    return normalized.replace(/^\/+/, "");
  }

  return `xl/drawings/${normalized}`
    .split("/")
    .reduce<string[]>((parts, part) => {
      if (!part || part === ".") return parts;
      if (part === "..") {
        parts.pop();
        return parts;
      }
      parts.push(part);
      return parts;
    }, [])
    .join("/");
};

const readRelationshipMap = (relsText: string) => {
  const rels = new DOMParser().parseFromString(relsText, "application/xml");
  const relationshipMap = new Map<string, string>();

  getElementsByLocalName(rels, "Relationship").forEach((relationship) => {
    const id = relationship.getAttribute("Id");
    const target = relationship.getAttribute("Target");

    if (id && target) {
      relationshipMap.set(id, resolveDrawingTarget(target));
    }
  });

  return relationshipMap;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const transformImageDataUrl = async (
  src: string,
  transform: ImageTransform,
) => {
  if (!hasTransform(transform)) {
    return src;
  }

  const image = await loadImage(src);
  const rotation = ((transform.rotation % 360) + 360) % 360;
  const shouldSwapSize = rotation === 90 || rotation === 270;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    return src;
  }

  canvas.width = shouldSwapSize ? image.naturalHeight : image.naturalWidth;
  canvas.height = shouldSwapSize ? image.naturalWidth : image.naturalHeight;

  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.scale(transform.flipH ? -1 : 1, transform.flipV ? -1 : 1);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);

  return canvas.toDataURL("image/png");
};

const collectTransformedImages = async (blob: Blob) => {
  const zip = await JSZip.loadAsync(blob);
  const fixedImages = new Map<string, string>();
  const drawingFiles = Object.keys(zip.files).filter(
    (fileName) =>
      /^xl\/drawings\/drawing\d+\.xml$/i.test(fileName) &&
      !zip.files[fileName].dir,
  );

  for (const drawingFileName of drawingFiles) {
    const drawingFile = zip.file(drawingFileName);
    const relsFileName = drawingFileName.replace(
      /^xl\/drawings\/(.+)$/i,
      "xl/drawings/_rels/$1.rels",
    );
    const relsFile = zip.file(relsFileName);

    if (!drawingFile || !relsFile) {
      continue;
    }

    const [drawingText, relsText] = await Promise.all([
      drawingFile.async("text"),
      relsFile.async("text"),
    ]);
    const drawing = new DOMParser().parseFromString(
      drawingText,
      "application/xml",
    );
    const relationshipMap = readRelationshipMap(relsText);
    const anchors = [
      ...getElementsByLocalName(drawing, "twoCellAnchor"),
      ...getElementsByLocalName(drawing, "oneCellAnchor"),
      ...getElementsByLocalName(drawing, "absoluteAnchor"),
    ];

    for (const anchor of anchors) {
      const blip = getFirstElementByLocalName(anchor, "blip");
      const rid =
        blip?.getAttribute("r:embed") ||
        blip?.getAttributeNS(REL_NS, "embed") ||
        blip?.getAttribute("embed");
      const mediaPath = rid ? relationshipMap.get(rid) : undefined;
      const mediaFile = mediaPath ? zip.file(mediaPath) : null;
      const transform = readImageTransform(anchor);

      if (!mediaFile || !hasTransform(transform)) {
        continue;
      }

      const suffix = mediaPath?.split(".").pop()?.toLowerCase() || "png";
      const originalSrc = `data:image/${suffix};base64,${await mediaFile.async(
        "base64",
      )}`;
      const fixedSrc = await transformImageDataUrl(originalSrc, transform);

      fixedImages.set(originalSrc, fixedSrc);
    }
  }

  return fixedImages;
};

const patchSheetImages = (
  sheets: Array<{ images?: Record<string, { src?: string }> }>,
  fixedImages: Map<string, string>,
) => {
  if (fixedImages.size === 0) {
    return;
  }

  sheets.forEach((sheet) => {
    Object.values(sheet.images || {}).forEach((image) => {
      if (image.src && fixedImages.has(image.src)) {
        image.src = fixedImages.get(image.src);
      }
    });
  });
};

const createLuckysheet = (exportJson: any) => {
  (window as any).luckysheet?.destroy?.();
  (window as any).luckysheet.create({
    container: containerId,
    data: exportJson.sheets,
    title: exportJson.info?.name || "Excel Preview",
    lang: "zh",
    showtoolbar: false,
    showinfobar: false,
    // 只允许编辑 NC 版本单元格，其余单元格在 cellUpdated 里还原
    allowEdit: true,
    enableAddRow: false,
    enableAddCol: false,
    // 底部统计栏仅含 Excel 缩放控件（- / +）
    showstatisticBar: true,
    hook: {
      cellUpdated: (row: number, column: number, oldValue: any, newValue: any) => {
        handleCellUpdated(row, column, oldValue, newValue);
      },
    },
  });

  // 初始化阶段的单元格更新不算用户编辑
  cellHooksEnabled = false;
  window.setTimeout(() => {
    cellHooksEnabled = true;
  }, 800);
};

const getActiveSheetIndex = (sheets: any[]) =>
  sheets.findIndex((sheet: any) => Number(sheet.status) === 1);

const getCellRawValue = (value: any) => {
  if (value == null) return "";
  if (typeof value === "object") {
    const inner = value.v ?? value.m;
    return inner == null ? "" : String(inner).trim();
  }

  return String(value).trim();
};

let cellHooksEnabled = false;
let lastProgrammaticWriteAt = 0;

// 只允许直接编辑 “NC 版本” 参数单元格，其他单元格编辑后立即还原
const handleCellUpdated = (
  row: number,
  column: number,
  oldValue: any,
  newValue: any,
) => {
  if (!cellHooksEnabled || Date.now() - lastProgrammaticWriteAt < 150) return;

  const luckysheet = (window as any).luckysheet;
  const sheets = luckysheet?.getluckysheetfile?.();

  if (!sheets) return;

  const info = sheetFilterInfo.get(getActiveSheetIndex(sheets));
  const isInputCell =
    info?.inputCell.row === row && info?.inputCell.column === column;

  if (!isInputCell) {
    lastProgrammaticWriteAt = Date.now();
    luckysheet.setCellValue(row, column, getCellRawValue(oldValue), {
      isRefresh: true,
    });
    return;
  }

  const text = getCellRawValue(newValue);
  emit("update:ncVersion", text);
  applyNcVersionFilter(text);
};

const getCellText = (cell: any): string => {
  if (!cell) return "";
  const value = cell.m ?? cell.v;
  return value == null ? "" : String(value).trim();
};

const isNumericText = (text: string) =>
  text !== "" && !Number.isNaN(Number.parseFloat(text));

type NcVersionCell = { row: number; column: number; value: string; prefixed: boolean };

// 定位各工作表顶部摘要里 “NC 版本 / 输入NC版本号 / 请输入版本号” 右侧的参数单元格（表内公式的取值来源）
const findNcVersionInputCells = (rows: any[][]): NcVersionCell[] => {
  const maxRow = Math.min(rows.length, 12);
  const result: NcVersionCell[] = [];

  for (let rowIndex = 0; rowIndex < maxRow; rowIndex++) {
    const row = rows[rowIndex] || [];
    const hasBoardHeader = row.some((cell) => {
      const text = getCellText(cell).replace(/\s+/g, "");
      return text === "板号" || text === "编码";
    });

    if (hasBoardHeader) continue;

    for (let column = 0; column < row.length - 1; column++) {
      const label = getCellText(row[column]).replace(/\s+/g, "");
      const prefixed = /^(请输入|输入)(NC)?版本(号)?[:：]?$/.test(label);
      const plain = /^(NC)?版本(号)?[:：]?$/.test(label);

      if (!prefixed && !plain) continue;

      // 参数值可能在标签右侧 1~3 列内
      for (let offset = 1; offset <= 3; offset++) {
        const valueCell = row[column + offset];
        if (!valueCell) continue;
        if (valueCell.f) break;

        const text = getCellText(valueCell);
        if (text === "") continue;
        if (!isNumericText(text)) break;

        result.push({
          row: rowIndex,
          column: column + offset,
          value: text,
          prefixed,
        });
        break;
      }
    }
  }

  return result;
};

type FormulaCell = { row: number; column: number; formula: string };

type SheetFilterInfo = {
  inputCell: NcVersionCell;
  formulaCells: FormulaCell[];
};

// 另一种格式：没有参数单元格，表格里逐行标注版本，按版本列隐藏其他版本的行
type SheetColumnFilterInfo = {
  rowVersions: Map<number, string>;
};

const sheetFilterInfo = new Map<number, SheetFilterInfo>();
const sheetColumnFilterInfo = new Map<number, SheetColumnFilterInfo>();

const columnToIndex = (letters: string) =>
  letters
    .toUpperCase()
    .split("")
    .reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;

const parseCellRef = (reference: string) => {
  const matched = reference.match(/^\$?([A-Za-z]+)\$?(\d+)$/);

  if (!matched) return null;

  return {
    row: Number.parseInt(matched[2], 10) - 1,
    column: columnToIndex(matched[1]),
  };
};

const SIMPLE_REF_PATTERN =
  /^=\s*(?:'?([^'!]+)'?!\s*)?\$?([A-Za-z]+)\$?(\d+)\s*$/;
const VLOOKUP_PATTERN =
  /^=\s*VLOOKUP\(\s*(\$?[A-Za-z]+\$?\d+)\s*,\s*'?([^'!]+)'?!\s*([^,]+?)\s*,\s*(\d+)\s*,/i;

const buildSheetRows = (sheet: any): any[][] => {
  const rows: any[][] = [];

  // celldata 才保留公式信息，优先使用
  (sheet.celldata || []).forEach((item: any) => {
    if (!item) return;
    rows[item.r] = rows[item.r] || [];
    rows[item.r][item.c] = item.v && typeof item.v === "object" ? item.v : item;
  });

  if (rows.length > 0) {
    return rows;
  }

  return sheet.data || [];
};

// 查找形如“NC 版本 | 板号 | 编码 ...”的表头行，并记录表头下方每行所属版本
const findVersionColumnInfo = (rows: any[][]): SheetColumnFilterInfo | null => {
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex] || [];
    const versionColumn = row.findIndex((cell) =>
      /^NC版本[:：]?$/.test(getCellText(cell).replace(/\s+/g, "")),
    );

    if (versionColumn < 0) continue;

    const hasTableHeader = row.some((cell) => {
      const text = getCellText(cell).replace(/\s+/g, "");
      return text === "板号" || text === "编码";
    });

    if (!hasTableHeader) continue;

    const rowVersions = new Map<number, string>();
    let currentVersion = "";

    for (let r = rowIndex + 1; r < rows.length; r++) {
      const cells = rows[r] || [];
      const versionText = getCellText(cells[versionColumn]);

      if (versionText && isNumericText(versionText)) {
        currentVersion = versionText;
      }

      const hasContent = cells.some((cell) => getCellText(cell) !== "");
      if (currentVersion && hasContent) {
        rowVersions.set(r, currentVersion);
      }
    }

    return rowVersions.size > 0 ? { rowVersions } : null;
  }

  return null;
};

const cacheNcVersionCells = (sheets: any[]) => {
  sheetFilterInfo.clear();
  sheetColumnFilterInfo.clear();

  const sheetRows = sheets.map((sheet) => buildSheetRows(sheet));
  const candidates = sheetRows.map((rows) => findNcVersionInputCells(rows));
  // 有“输入/请输入版本号”这类明确提示时，只用这类表，避免误改其他表的版本展示值
  const preferPrefixed = candidates.some((list) => list.some((item) => item.prefixed));

  sheetRows.forEach((rows, sheetIndex) => {
    const inputCell = candidates[sheetIndex].find((item) => !preferPrefixed || item.prefixed);

    if (inputCell) {
      const formulaCells: FormulaCell[] = [];

      rows.forEach((row, rowIndex) => {
        (row || []).forEach((cell, columnIndex) => {
          if (cell?.f) {
            formulaCells.push({
              row: rowIndex,
              column: columnIndex,
              formula: String(cell.f),
            });
          }
        });
      });

      sheetFilterInfo.set(sheetIndex, { inputCell, formulaCells });
      return;
    }

    const columnInfo = findVersionColumnInfo(rows);

    if (columnInfo) {
      sheetColumnFilterInfo.set(sheetIndex, columnInfo);
    }
  });
};

// 预览只读，移除公式避免 Luckysheet 自动重算（不支持 VLOOKUP，会变成 #NAME?）
const stripSheetFormulas = (sheets: any[]) => {
  sheets.forEach((sheet) => {
    (sheet.celldata || []).forEach((item: any) => {
      const cell = item?.v && typeof item.v === "object" ? item.v : item;
      if (cell?.f) delete cell.f;
    });

    (sheet.data || []).forEach((row: any[]) => {
      (row || []).forEach((cell: any) => {
        if (cell?.f) delete cell.f;
      });
    });
  });
};

const normalizeCellValue = (value: string) => value.trim();

const isSameCellValue = (left: string, right: string) => {
  if (normalizeCellValue(left) === normalizeCellValue(right)) return true;

  const leftNumber = Number.parseFloat(left);
  const rightNumber = Number.parseFloat(right);

  return !Number.isNaN(leftNumber) && !Number.isNaN(rightNumber) && leftNumber === rightNumber;
};

// 预览端不支持 VLOOKUP 重算，这里按原公式从数据源表取值回填
const evaluateFormula = (
  formula: string,
  readCell: (row: number, column: number) => string,
  findSheet: (name: string) => any,
): string | null => {
  const simpleRef = formula.match(SIMPLE_REF_PATTERN);

  if (simpleRef) {
    const position = parseCellRef(`${simpleRef[2]}${simpleRef[3]}`);
    if (!position) return null;

    const sheetName = simpleRef[1];
    if (!sheetName) {
      return readCell(position.row, position.column);
    }

    const sourceSheet = findSheet(sheetName);
    const cell = sourceSheet?.data?.[position.row]?.[position.column];

    return cell ? String(cell.v ?? cell.m ?? "").trim() : "";
  }

  // 兼容 =IFERROR(VLOOKUP(...),"") 这类外层包装
  const lookupIndex = formula.toUpperCase().indexOf("VLOOKUP(");
  const lookup =
    lookupIndex >= 0 ? (`=${formula.slice(lookupIndex)}`.match(VLOOKUP_PATTERN)) : null;

  if (!lookup) return null;

  const keyPosition = parseCellRef(lookup[1].replace(/\$/g, ""));
  if (!keyPosition) return null;

  const key = readCell(keyPosition.row, keyPosition.column);
  const sourceSheet = findSheet(lookup[2]);

  if (!sourceSheet || key === "") return "";

  // 支持 A:C 这类列区间，也支持 1:1048576 这类整行区间（从 A 列开始）
  const rangeStart = lookup[3].replace(/\$/g, "").split(":")[0].trim();
  const startColumn = /^[A-Za-z]+$/.test(rangeStart) ? columnToIndex(rangeStart) : 0;
  const resultColumn = startColumn + Number.parseInt(lookup[4], 10) - 1;
  const sourceRows: any[][] = sourceSheet.data || [];


  for (const row of sourceRows) {
    if (!row) continue;

    const cell = row[startColumn];
    const text = cell ? String(cell.v ?? cell.m ?? "").trim() : "";

    if (isSameCellValue(text, key)) {
      const resultCell = row[resultColumn];
      return resultCell ? String(resultCell.v ?? resultCell.m ?? "").trim() : "";
    }
  }

  return "";
};

// 版本列模式：只显示匹配版本的行，其余行隐藏
const applyRowVisibility = (
  luckysheet: any,
  sheet: any,
  rowVersions: Map<number, string>,
  targetVersion: string,
) => {
  const isActive = Number(sheet?.status) === 1;
  const rows = Array.from(rowVersions.keys()).sort((a, b) => a - b);

  const setRangeVisible = (from: number, to: number, visible: boolean) => {
    if (isActive) {
      if (visible) luckysheet.showRow(from, to);
      else luckysheet.hideRow(from, to);
      return;
    }

    const config = sheet.config || (sheet.config = {});
    const hidden = config.rowhidden || (config.rowhidden = {});

    for (let r = from; r <= to; r++) {
      if (visible) delete hidden[r];
      else hidden[r] = 1;
    }
  };

  let rangeStart = -1;
  let rangeEnd = -1;
  let rangeVisible = true;

  rows.forEach((row) => {
    const visible =
      !targetVersion || isSameCellValue(rowVersions.get(row) || "", targetVersion);

    if (rangeStart < 0) {
      rangeStart = row;
      rangeEnd = row;
      rangeVisible = visible;
      return;
    }

    if (visible === rangeVisible && row === rangeEnd + 1) {
      rangeEnd = row;
      return;
    }

    setRangeVisible(rangeStart, rangeEnd, rangeVisible);
    rangeStart = row;
    rangeEnd = row;
    rangeVisible = visible;
  });

  if (rangeStart >= 0) {
    setRangeVisible(rangeStart, rangeEnd, rangeVisible);
  }
};

// 与 Excel 一致：写入 “NC 版本” 单元格，并重算依赖它的查表公式
const applyNcVersionFilter = (version?: string) => {
  const luckysheet = (window as any).luckysheet;
  const sheets = luckysheet?.getluckysheetfile?.();

  if (!sheets) return;

  const targetVersion = (version || "").trim();

  sheetFilterInfo.forEach(({ inputCell, formulaCells }, sheetIndex) => {
    // setCellValue 可能替换底层 data 数组，每次读取都取最新数据
    const readCell = (row: number, column: number) => {
      const cell = sheets[sheetIndex]?.data?.[row]?.[column];
      return cell ? String(cell.v ?? cell.m ?? "").trim() : "";
    };

    const writeCell = (row: number, column: number, value: string | number) => {
      lastProgrammaticWriteAt = Date.now();
      luckysheet.setCellValue(row, column, value, {
        order: sheetIndex,
        isRefresh: true,
      });
    };

    const rawVersion = targetVersion || inputCell.value;
    writeCell(inputCell.row, inputCell.column, rawVersion);

    const findSheet = (name: string) =>
      sheets.find(
        (item: any) => String(item.name || "").replace(/\s+/g, "") === name.replace(/\s+/g, ""),
      );

    // 公式存在前后依赖（如编码 → 规格），多轮计算直到结果稳定
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;

      formulaCells.forEach(({ row, column, formula }) => {
        const nextValue = evaluateFormula(formula, readCell, findSheet);

        if (nextValue == null || readCell(row, column) === nextValue) return;

        // 按文本写入，避免长编码被格式化成科学计数法
        writeCell(row, column, nextValue);
        changed = true;
      });

      if (!changed) break;
    }
  });

  // 版本列模式（文件里没有参数单元格时）
  if (sheetFilterInfo.size === 0) {
    sheetColumnFilterInfo.forEach(({ rowVersions }, sheetIndex) => {
      const sheet = sheets[sheetIndex];

      if (sheet) {
        applyRowVisibility(luckysheet, sheet, rowVersions, targetVersion);
      }
    });
  }
};

let ncVersionTimer: number | undefined;

const previewExcel = async (base64: string) => {
  isLoading.value = true;

  try {
    const blob = base64ToBlob(base64);
    const fixedImages = await collectTransformedImages(blob);
    const file = new File([blob], "preview.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    LuckyExcel.transformExcelToLucky(
      file,
      (exportJson: any) => {
        if (exportJson.sheets == null || exportJson.sheets.length === 0) {
          console.error("无法解析 Excel 文件。");
          isLoading.value = false;
          return;
        }

        patchSheetImages(exportJson.sheets, fixedImages);
        cacheNcVersionCells(exportJson.sheets);
        stripSheetFormulas(exportJson.sheets);
        createLuckysheet(exportJson);
        isLoading.value = false;

        if ((props.ncVersion || "").trim()) {
          window.setTimeout(() => applyNcVersionFilter(props.ncVersion), 0);
        }
      },
      (error: any) => {
        console.error("Excel 转换失败:", error);
        isLoading.value = false;
        alert("文件预览失败，请检查文件格式是否正确。");
      },
    );
  } catch (error) {
    console.error("Excel 预览失败:", error);
    alert("处理文件时发生错误，请联系管理员。");
    isLoading.value = false;
  }
};

watch(
  () => props.base64String,
  (newBase64) => {
    if (newBase64) {
      previewExcel(newBase64);
    }
  },
);

watch(
  () => props.ncVersion,
  (value) => {
    window.clearTimeout(ncVersionTimer);
    ncVersionTimer = window.setTimeout(() => {
      applyNcVersionFilter(value);
    }, 250);
  },
);

onMounted(() => {
  if (props.base64String) {
    previewExcel(props.base64String);
  }
});

onBeforeUnmount(() => {
  window.clearTimeout(ncVersionTimer);
  (window as any).luckysheet?.destroy?.();
});
</script>
