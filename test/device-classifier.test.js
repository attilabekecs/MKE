import test from "node:test";
import assert from "node:assert/strict";
import { canonicalizeProductName, classifyDevice, extractAppleModel } from "../src/device-classifier.js";

test("az Apple modelleket tárhely és szín nélkül különíti el", () => {
  assert.equal(extractAppleModel("Apple iPhone X 256GB"), "Apple iPhone X");
  assert.equal(extractAppleModel("Apple iPhone Xs 64GB"), "Apple iPhone XS");
  assert.equal(extractAppleModel("Apple iPhone 13 Mini 128GB"), "Apple iPhone 13 Mini");
  assert.equal(extractAppleModel("Apple iPhone SE (2022) 64GB"), "Apple iPhone SE (2022)");
});

test("a Samsung modelleket a kért szériák szerint csoportosítja", () => {
  assert.equal(classifyDevice("Samsung Galaxy S24 Ultra 256GB"), "Samsung Galaxy S széria");
  assert.equal(classifyDevice("Samsung Galaxy J5 (2017) J530F"), "Samsung Galaxy J széria");
  assert.equal(classifyDevice("Samsung Galaxy A54 5G 128GB"), "Samsung Galaxy A széria");
  assert.equal(classifyDevice("Samsung Galaxy XCover 6 Pro"), "Samsung Galaxy XCover széria");
});

test("a Huawei és Xiaomi almárkák egy-egy közös csoportot kapnak", () => {
  assert.equal(classifyDevice("Huawei P30 Pro 128GB"), "Huawei");
  assert.equal(classifyDevice("Xiaomi 13T 256GB"), "Xiaomi");
  assert.equal(classifyDevice("Redmi Note 12 128GB"), "Xiaomi");
  assert.equal(classifyDevice("POCO X6 Pro 512GB"), "Xiaomi");
});

test("a tartozékokat nem számolja készüléknek", () => {
  assert.equal(classifyDevice("Apple iPhone 15 Silicone Case"), null);
  assert.equal(classifyDevice("Samsung Galaxy S23 screen protector"), null);
});

test("a nem mobil termékekből egységes terméknevet készít", () => {
  assert.equal(
    canonicalizeProductName('Apple iPad Air 10.9" 4th Gen (2020) 64GB WiFi'),
    'Apple iPad Air 10.9" 4th Gen (2020)',
  );
  assert.equal(canonicalizeProductName("Microsoft Xbox One S 500GB 1681"), "Microsoft Xbox One S");
  assert.equal(
    canonicalizeProductName("Apple iPhone SE (2022) - Silicone Case - Midnight"),
    "Apple iPhone SE (2022) - Silicone Case",
  );
  assert.equal(
    canonicalizeProductName("Apple iPad Pro 11&quot; 4th Gen (2022) 256GB WiFi"),
    'Apple iPad Pro 11" 4th Gen (2022)',
  );
});
