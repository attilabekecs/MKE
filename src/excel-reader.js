import { classifyDevice, normalizeText } from "./device-classifier.js";

const PRODUCT_HEADERS = ["product name", "termék neve", "termek neve", "készülék", "keszulek", "model", "modell"];
const COUNT_HEADERS = ["required count", "quantity", "qty", "darabszám", "darabszam", "mennyiség", "mennyiseg"];
const GROUP_HEADERS = ["item group", "category", "kategória", "kategoria", "termékcsoport", "termekcsoport"];

function normalizeHeader(value) {
  return normalizeText(value).toLocaleLowerCase("hu-HU");
}

function findColumn(row, candidates) {
  const normalized = row.map(normalizeHeader);
  return normalized.findIndex((value) => candidates.includes(value));
}

function findHeader(rows) {
  const searchLimit = Math.min(rows.length, 15);
  for (let rowIndex = 0; rowIndex < searchLimit; rowIndex += 1) {
    const productIndex = findColumn(rows[rowIndex], PRODUCT_HEADERS);
    if (productIndex === -1) continue;
    return {
      rowIndex,
      productIndex,
      countIndex: findColumn(rows[rowIndex], COUNT_HEADERS),
      groupIndex: findColumn(rows[rowIndex], GROUP_HEADERS),
    };
  }
  return null;
}

function isMobileGroup(value) {
  const group = normalizeHeader(value);
  return !group || /\b(mobile|mobiles|phone|phones|telefon|okostelefon)\b/.test(group);
}

function parseCount(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, value);
  const parsed = Number.parseFloat(String(value).replace(",", "."));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 1;
}

function readSheet(rows, fileName, sheetName) {
  const header = findHeader(rows);
  if (!header) {
    return { entries: [], ignoredRows: 0, warning: `${fileName} · ${sheetName}: nincs felismerhető terméknév oszlop.` };
  }

  const entries = [];
  let ignoredRows = 0;
  for (let index = header.rowIndex + 1; index < rows.length; index += 1) {
    const row = rows[index];
    const productName = normalizeText(row[header.productIndex]);
    if (!productName) continue;
    if (header.groupIndex >= 0 && !isMobileGroup(row[header.groupIndex])) continue;

    const category = classifyDevice(productName);
    if (!category) {
      ignoredRows += 1;
      continue;
    }

    entries.push({
      category,
      count: header.countIndex >= 0 ? parseCount(row[header.countIndex]) : 1,
      productName,
      fileName,
      sheetName,
    });
  }

  return { entries, ignoredRows, warning: null };
}

export async function readWorkbookFile(file) {
  const { default: readExcelFile } = await import("read-excel-file/browser");
  const sheets = await readExcelFile(file);
  return parseWorkbookSheets(file.name, sheets);
}

export function parseWorkbookSheets(fileName, sheets) {
  const result = { fileName, entries: [], ignoredRows: 0, warnings: [] };

  for (const sheet of sheets) {
    const sheetResult = readSheet(sheet.data, fileName, sheet.sheet);
    result.entries.push(...sheetResult.entries);
    result.ignoredRows += sheetResult.ignoredRows;
    if (sheetResult.warning) result.warnings.push(sheetResult.warning);
  }

  return result;
}

export function combineFileResults(fileResults) {
  const categoryCounts = new Map();
  for (const result of fileResults) {
    for (const entry of result.entries) {
      categoryCounts.set(entry.category, (categoryCounts.get(entry.category) ?? 0) + entry.count);
    }
  }

  const summary = Array.from(categoryCounts, ([category, count]) => ({ category, count }));
  return {
    summary,
    fileResults,
    totalDevices: summary.reduce((total, item) => total + item.count, 0),
    ignoredRows: fileResults.reduce((total, item) => total + item.ignoredRows, 0),
  };
}

export async function summarizeFiles(files) {
  const fileResults = [];

  for (const file of files) {
    const result = await readWorkbookFile(file);
    fileResults.push(result);
  }
  return combineFileResults(fileResults);
}
