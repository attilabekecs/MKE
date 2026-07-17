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
  return [
    { sheet: "Mobile devices", data: rows },
    {
      sheet: "Consumer Electronics & Accesso",
      data: [
        ["SKU", "Item Group", "Product Name", "Required Count"],
        ["5", "Consoles", "Microsoft Xbox One S 500GB 1681", 2],
        ["6", "Apple Audio", "Apple AirPods 4", 3],
      ],
    },
    {
      sheet: "Wearables",
      data: [
        ["SKU", "Item Group", "Product Name", "Required Count"],
        ["7", "Smartwatches", "Apple Watch Series 6 40mm GPS Aluminum case", 4],
      ],
    },
    {
      sheet: "Cases and Covers",
      data: [
        ["SKU", "Item Group", "Product Name", "Required Count"],
        ["8", "Covers", "Apple iPhone SE (2022) - Silicone Case - Midnight", 1],
      ],
    },
  ];
}

test("minden munkalap termékeit kategóriánként összeadja", async () => {
  const fileResult = parseWorkbookSheets("minta.xlsx", makeWorkbookSheets());
  const result = combineFileResults([fileResult]);
  assert.equal(result.totalProducts, 26);
  assert.equal(result.summary.find((item) => item.category === "Apple iPhone X")?.count, 5);
  assert.equal(result.summary.find((item) => item.category === "Samsung Galaxy J széria")?.count, 4);
  assert.equal(result.summary.find((item) => item.category === "Apple iPad Air")?.count, 7);
  assert.equal(result.summary.find((item) => item.category === "Microsoft Xbox One S")?.count, 2);
  assert.equal(result.summary.find((item) => item.category === "Apple AirPods 4")?.count, 3);
  assert.equal(result.summary.find((item) => item.category === "Apple Watch Series 6 40mm GPS Aluminum case")?.count, 4);
  assert.equal(result.summary.find((item) => item.category === "Apple iPhone SE (2022) - Silicone Case")?.count, 1);
});
