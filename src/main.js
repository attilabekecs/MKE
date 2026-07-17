import "./styles.css";
import { summarizeFiles } from "./excel-reader.js";
import { downloadExcel } from "./excel-exporter.js";
import { createCsv, renderResults } from "./results-view.js";

const elements = {
  dropZone: document.querySelector("#drop-zone"),
  fileInput: document.querySelector("#file-input"),
  fileListSection: document.querySelector("#file-list-section"),
  fileList: document.querySelector("#file-list"),
  fileCountTitle: document.querySelector("#file-count-title"),
  clearButton: document.querySelector("#clear-button"),
  processButton: document.querySelector("#process-button"),
  errorMessage: document.querySelector("#error-message"),
  results: document.querySelector("#results"),
  resultsBody: document.querySelector("#results-body"),
  totalProducts: document.querySelector("#total-products"),
  totalCategories: document.querySelector("#total-categories"),
  totalFiles: document.querySelector("#total-files"),
  resultCaption: document.querySelector("#result-caption"),
  processingDetails: document.querySelector("#processing-details"),
  detailsContent: document.querySelector("#details-content"),
  csvDownloadButton: document.querySelector("#csv-download-button"),
  excelDownloadButton: document.querySelector("#excel-download-button"),
};

let selectedFiles = [];
let latestResult = null;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function isAcceptedFile(file) {
  return /\.xlsx$/i.test(file.name);
}

function setError(message = "") {
  elements.errorMessage.textContent = message;
  elements.errorMessage.hidden = !message;
}

function renderFileList() {
  elements.fileList.replaceChildren();
  elements.fileListSection.hidden = selectedFiles.length === 0;
  elements.fileCountTitle.textContent = `${selectedFiles.length} kiválasztott fájl`;

  selectedFiles.forEach((file, index) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <span class="file-icon" aria-hidden="true">XLS</span>
      <span class="file-info"><strong></strong><small></small></span>
      <button type="button" class="remove-button" aria-label="Fájl eltávolítása">×</button>
    `;
    item.querySelector("strong").textContent = file.name;
    item.querySelector("small").textContent = formatFileSize(file.size);
    item.querySelector("button").addEventListener("click", () => {
      selectedFiles.splice(index, 1);
      renderFileList();
    });
    elements.fileList.append(item);
  });
}

function addFiles(fileList) {
  const incoming = Array.from(fileList);
  const invalid = incoming.filter((file) => !isAcceptedFile(file));
  const valid = incoming.filter(isAcceptedFile);

  for (const file of valid) {
    const duplicate = selectedFiles.some(
      (current) => current.name === file.name && current.size === file.size && current.lastModified === file.lastModified,
    );
    if (!duplicate) selectedFiles.push(file);
  }

  setError(invalid.length ? "Csak .xlsx Excel-fájl tölthető fel." : "");
  renderFileList();
}

elements.dropZone.addEventListener("click", () => elements.fileInput.click());
elements.dropZone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    elements.fileInput.click();
  }
});
elements.fileInput.addEventListener("change", () => {
  addFiles(elements.fileInput.files);
  elements.fileInput.value = "";
});

for (const eventName of ["dragenter", "dragover"]) {
  elements.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropZone.classList.add("is-dragging");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  elements.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropZone.classList.remove("is-dragging");
  });
}
elements.dropZone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));

elements.clearButton.addEventListener("click", () => {
  selectedFiles = [];
  latestResult = null;
  elements.results.hidden = true;
  setError();
  renderFileList();
});

elements.processButton.addEventListener("click", async () => {
  if (!selectedFiles.length) return;
  setError();
  elements.processButton.disabled = true;
  elements.processButton.querySelector("span").textContent = "Feldolgozás…";

  try {
    latestResult = await summarizeFiles(selectedFiles);
    if (!latestResult.summary.length) {
      throw new Error("A fájlokban nem találtam besorolható terméket.");
    }
    renderResults(latestResult, elements);
    elements.results.hidden = false;
    elements.results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    setError(error instanceof Error ? error.message : "A fájlok feldolgozása nem sikerült.");
  } finally {
    elements.processButton.disabled = false;
    elements.processButton.querySelector("span").textContent = "Összesítés indítása";
  }
});

elements.csvDownloadButton.addEventListener("click", () => {
  if (!latestResult) return;
  const blob = new Blob([createCsv(latestResult.summary)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `mke-osszesites-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

elements.excelDownloadButton.addEventListener("click", async () => {
  if (!latestResult) return;
  setError();
  elements.excelDownloadButton.disabled = true;
  elements.excelDownloadButton.textContent = "Excel készítése…";
  try {
    await downloadExcel(latestResult.summary);
  } catch (error) {
    setError(error instanceof Error ? error.message : "Az Excel-fájl elkészítése nem sikerült.");
  } finally {
    elements.excelDownloadButton.disabled = false;
    elements.excelDownloadButton.textContent = "Excel letöltése";
  }
});
