import { categoryComparator } from "./device-classifier.js";

const numberFormatter = new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 2 });

function escapeCsv(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function sortSummary(summary) {
  return [...summary].sort(categoryComparator);
}

export function createCsv(summary) {
  const rows = [["Kategória", "Darabszám"], ...sortSummary(summary).map((item) => [item.category, item.count])];
  return `\uFEFF${rows.map((row) => row.map(escapeCsv).join(";")).join("\r\n")}`;
}

export function renderResults(result, elements) {
  const sorted = sortSummary(result.summary);
  elements.totalProducts.textContent = numberFormatter.format(result.totalProducts);
  elements.totalCategories.textContent = numberFormatter.format(sorted.length);
  elements.totalFiles.textContent = numberFormatter.format(result.fileResults.length);
  elements.resultCaption.textContent = `${numberFormatter.format(result.totalProducts)} termék`;
  elements.resultsBody.replaceChildren();

  const maxCount = Math.max(...sorted.map((item) => item.count), 1);
  for (const item of sorted) {
    const row = document.createElement("tr");
    const categoryCell = document.createElement("td");
    categoryCell.innerHTML = `<span class="category-name"></span>`;
    categoryCell.querySelector("span").textContent = item.category;

    const barCell = document.createElement("td");
    barCell.innerHTML = `<div class="bar-track" aria-hidden="true"><span></span></div>`;
    barCell.querySelector("span").style.width = `${Math.max(4, (item.count / maxCount) * 100)}%`;

    const countCell = document.createElement("td");
    countCell.className = "numeric count-value";
    countCell.textContent = numberFormatter.format(item.count);
    row.append(categoryCell, barCell, countCell);
    elements.resultsBody.append(row);
  }

  elements.detailsContent.replaceChildren();
  const list = document.createElement("ul");
  for (const file of result.fileResults) {
    const item = document.createElement("li");
    const productCount = file.entries.reduce((total, entry) => total + entry.count, 0);
    item.textContent = `${file.fileName}: ${numberFormatter.format(productCount)} termék, ${numberFormatter.format(file.ignoredRows)} nem besorolt sor`;
    list.append(item);
  }
  elements.detailsContent.append(list);

  const warnings = result.fileResults.flatMap((file) => file.warnings);
  if (warnings.length) {
    const warningTitle = document.createElement("p");
    warningTitle.className = "warning-title";
    warningTitle.textContent = "Megjegyzések";
    const warningList = document.createElement("ul");
    warnings.forEach((warning) => {
      const item = document.createElement("li");
      item.textContent = warning;
      warningList.append(item);
    });
    elements.detailsContent.append(warningTitle, warningList);
  }
}
