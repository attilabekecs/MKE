import { sortSummary } from "./results-view.js";

const HEADER_STYLE = {
  backgroundColor: "#315C47",
  textColor: "#FFFFFF",
  fontWeight: "bold",
  height: 28,
  borderColor: "#315C47",
  borderStyle: "thin",
  alignVertical: "center",
};

export function createExcelSheetData(summary) {
  const rows = sortSummary(summary).map((item, index) => {
    const backgroundColor = index % 2 === 0 ? "#F5F2EB" : "#FFFFFF";
    return [
      {
        value: item.category,
        backgroundColor,
        height: 23,
        bottomBorderColor: "#DCD8CE",
        bottomBorderStyle: "thin",
        alignVertical: "center",
      },
      {
        value: item.count,
        type: Number,
        format: "#,##0",
        backgroundColor,
        height: 23,
        bottomBorderColor: "#DCD8CE",
        bottomBorderStyle: "thin",
        align: "right",
        alignVertical: "center",
      },
    ];
  });

  return [
    [
      { value: "Kategória", ...HEADER_STYLE },
      { value: "Darabszám", ...HEADER_STYLE, align: "right" },
    ],
    ...rows,
  ];
}

export async function downloadExcel(summary) {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const date = new Date().toISOString().slice(0, 10);
  const data = createExcelSheetData(summary);

  await writeExcelFile(
    data,
    {
      sheet: "Összesítés",
      columns: [{ width: 46 }, { width: 16 }],
      stickyRowsCount: 1,
      showGridLines: false,
      zoomScale: 1.1,
    },
    { fontFamily: "Aptos", fontSize: 11 },
  ).toFile(`mke-osszesites-${date}.xlsx`);
}
