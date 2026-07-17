const ACCESSORY_PATTERN = /\b(case|cover|silicone|tok|fólia|folia|screen protector|charger|töltő|tolto|cable|kábel|kabel|adapter|headphone|earphone|airpods|watch)\b/i;

const SERIES_LABELS = {
  S: "Galaxy S",
  J: "Galaxy J",
  A: "Galaxy A",
  XCOVER: "Galaxy XCover",
};

export function normalizeText(value) {
  return String(value ?? "")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function titleCaseAppleModel(model) {
  return model
    .split(" ")
    .map((token) => {
      const upper = token.toUpperCase();
      if (["X", "XR", "XS", "SE"].includes(upper)) return upper;
      if (upper === "PRO") return "Pro";
      if (upper === "MAX") return "Max";
      if (upper === "MINI") return "Mini";
      if (upper === "PLUS") return "Plus";
      return token;
    })
    .join(" ");
}

export function extractAppleModel(productName) {
  const normalized = normalizeText(productName);
  const match = normalized.match(/\bapple\s+iphone\s+(.+)$/i);
  if (!match) return null;

  const withoutVariant = match[1]
    .replace(/\s+-\s+.*$/, "")
    .replace(/\s+\d+(?:\.\d+)?\s*(?:GB|TB|MB)\b.*$/i, "")
    .replace(/\s+(?:5G|4G|LTE)\b.*$/i, "")
    .trim();

  if (!withoutVariant || ACCESSORY_PATTERN.test(withoutVariant)) return null;
  return `iPhone ${titleCaseAppleModel(withoutVariant)}`;
}

export function classifySamsung(productName) {
  const name = normalizeText(productName);
  if (!/\bsamsung\b/i.test(name)) return null;

  if (/\bx\s*cover\b/i.test(name)) return SERIES_LABELS.XCOVER;

  const galaxyModel = name.match(/\bgalaxy\s+(?:note\s+)?([SJA])\s*\d/i);
  if (galaxyModel) return SERIES_LABELS[galaxyModel[1].toUpperCase()];

  const directModel = name.match(/\bsamsung\s+([SJA])\s*\d/i);
  if (directModel) return SERIES_LABELS[directModel[1].toUpperCase()];

  return "Galaxy – egyéb";
}

export function classifyDevice(productName) {
  const name = normalizeText(productName);
  if (!name || ACCESSORY_PATTERN.test(name)) return null;

  const apple = extractAppleModel(name);
  if (apple) return apple;

  const samsung = classifySamsung(name);
  if (samsung) return samsung;

  if (/\bhuawei\b/i.test(name)) return "Huawei";
  if (/\b(xiaomi|redmi|poco)\b/i.test(name)) return "Xiaomi";

  return null;
}

export function canonicalizeProductName(productName) {
  const normalized = normalizeText(productName);
  if (!normalized) return null;

  const deviceCategory = classifyDevice(normalized);
  if (deviceCategory) return deviceCategory;

  const iPadMatch = normalized.match(
    /^Apple\s+iPad(?:\s+(Pro|Air|Mini))?(?:\s+(\d+(?:\.\d+)?)")?\s+(\d+)(?:st|nd|rd|th)\s+Gen\b/i,
  );
  if (iPadMatch) {
    const [, family, size, generation] = iPadMatch;
    if (/^Pro$/i.test(family ?? "")) return `iPad Pro ${size} ${generation}`;
    if (family) return `iPad ${titleCaseAppleModel(family)} ${generation}`;
    return `iPad ${generation}`;
  }

  const watchMatch = normalized.match(/^Apple\s+Watch\s+(Series\s+\d+|SE)(?:\s+(\d+)mm)?/i);
  if (watchMatch) {
    const model = titleCaseAppleModel(watchMatch[1]);
    const size = watchMatch[2] ? ` ${watchMatch[2]}mm` : "";
    return `Watch ${model}${size}`;
  }

  let category = normalized.replace(/\s+\d+(?:\.\d+)?\s*(?:GB|TB|MB)\b.*$/i, "").trim();
  if (ACCESSORY_PATTERN.test(category) && /\s+-\s+/.test(category)) {
    category = category.replace(/\s+-\s+[^-]+$/, "").trim();
  }

  category = category.replace(/^Apple\s+/i, "");
  return category || normalized;
}

function appleSortKey(label) {
  const model = label.replace(/^iPhone\s+/i, "");
  const firstNumber = Number.parseInt(model, 10);
  if (Number.isFinite(firstNumber)) return 1000 - firstNumber;

  const legacyOrder = { SE: 200, XS: 190, XR: 180, X: 170 };
  const key = Object.keys(legacyOrder).find((item) => model.toUpperCase().startsWith(item));
  return key ? legacyOrder[key] : 999;
}

export function categoryComparator(a, b) {
  const aApple = a.category.startsWith("iPhone");
  const bApple = b.category.startsWith("iPhone");
  if (aApple && bApple) {
    return appleSortKey(a.category) - appleSortKey(b.category) || a.category.localeCompare(b.category, "hu");
  }
  if (aApple) return -1;
  if (bApple) return 1;

  const order = [
    "Galaxy S",
    "Galaxy J",
    "Galaxy A",
    "Galaxy XCover",
    "Galaxy – egyéb",
    "Huawei",
    "Xiaomi",
  ];
  const aIndex = order.indexOf(a.category);
  const bIndex = order.indexOf(b.category);
  if (aIndex !== -1 || bIndex !== -1) {
    return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
  }
  return a.category.localeCompare(b.category, "hu");
}
