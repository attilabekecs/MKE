import test from "node:test";
import assert from "node:assert/strict";
import { createExcelSheetData } from "../src/excel-exporter.js";

test("az Excel export fejlécet és numerikus darabszámokat készít", () => {
  const data = createExcelSheetData([
    { category: "Huawei", count: 3 },
    { category: "Apple iPhone X", count: 2 },
  ]);

  assert.equal(data[0][0].value, "Kategória");
  assert.equal(data[0][1].value, "Darabszám");
  assert.equal(data[1][0].value, "Apple iPhone X");
  assert.equal(data[1][1].value, 2);
  assert.equal(data[1][1].type, Number);
});
