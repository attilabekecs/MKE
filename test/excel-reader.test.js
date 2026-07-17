import test from "node:test";
import assert from "node:assert/strict";
import { combineFileResults, parseWorkbookSheets } from "../src/excel-reader.js";

function makeWorkbookSheets() {
  const rows = [
    ["SKU", "Item Group", "Product Name", "Required Count"],
    ["1", "Mobiles", "Apple iPhone X 64GB", 2],
    ["2", "Mobiles", "Apple iPhone X 256GB", 3],
    ["3", "Mobiles", "Samsung Galaxy J5 (2017) J530F", 4],
    ["4", "Tablets", "Apple iPad Air 64GB", 7],
  ];
  return [{ sheet: "Mobile devices", data: rows }];
}

test("több sor darabszámát kategóriánként összeadja", async () => {
  const fileResult = parseWorkbookSheets("minta.xlsx", makeWorkbookSheets());
  const result = combineFileResults([fileResult]);
  assert.equal(result.totalDevices, 9);
  assert.deepEqual(
    result.summary.sort((a, b) => a.category.localeCompare(b.category)),
    [
      { category: "Apple iPhone X", count: 5 },
      { category: "Samsung Galaxy J széria", count: 4 },
    ],
  );
});
