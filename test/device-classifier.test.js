import test from "node:test";
import assert from "node:assert/strict";
import { canonicalizeProductName, classifyDevice, extractAppleModel } from "../src/device-classifier.js";

test("az iPhone modelleket Apple előtag, tárhely és szín nélkül különíti el", () => {
  assert.equal(extractAppleModel("Apple iPhone X 256GB"), "iPhone X");
  assert.equal(extractAppleModel("Apple iPhone Xs 64GB"), "iPhone XS");
  assert.equal(extractAppleModel("Apple iPhone 13 Mini 128GB"), "iPhone 13 Mini");
  assert.equal(extractAppleModel("Apple iPhone SE (2022) 64GB"), "iPhone SE (2022)");
});

test("a Samsung modelleket a kért szériák szerint csoportosítja", () => {
  assert.equal(classifyDevice("Samsung Galaxy S24 Ultra 256GB"), "Galaxy S");
  assert.equal(classifyDevice("Samsung Galaxy J5 (2017) J530F"), "Galaxy J");
  assert.equal(classifyDevice("Samsung Galaxy A54 5G 128GB"), "Galaxy A");
  assert.equal(classifyDevice("Samsung Galaxy XCover 6 Pro"), "Galaxy XCover");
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
    "iPad Air 4",
  );
  assert.equal(canonicalizeProductName("Microsoft Xbox One S 500GB 1681"), "Microsoft Xbox One S");
  assert.equal(
    canonicalizeProductName("Apple iPhone SE (2022) - Silicone Case - Midnight"),
    "iPhone SE (2022) - Silicone Case",
  );
  assert.equal(
    canonicalizeProductName("Apple iPad Pro 11&quot; 4th Gen (2022) 256GB WiFi"),
    "iPad Pro 11 4",
  );
  assert.equal(
    canonicalizeProductName("Apple Watch Series 5 40mm GPS Aluminum Case"),
    "Watch Series 5 40mm",
  );
  assert.equal(canonicalizeProductName("Apple AirPods 4"), "AirPods 4");
});
