import * as ExcelJS from "exceljs";

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadTableAsExcel(
  tableData: string[][],
  fileName: string,
) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Report");

  tableData.forEach((row, rowIndex) => {
    worksheet.addRow(row);

    if (rowIndex === 0) {
      row.forEach((_, columnIndex) => {
        const cell = worksheet.getRow(1).getCell(columnIndex + 1);
        cell.font = { bold: true };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFEDE9FE" },
        };
      });
    }
  });

  worksheet.columns.forEach((column) => {
    column.width = 20;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  triggerDownload(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${fileName}.xlsx`,
  );
}

export function downloadTableAsCsv(tableData: string[][], fileName: string) {
  const escapeCell = (cell: string) => {
    const normalized = cell.replace(/"/g, '""');
    return /[",\r\n]/.test(normalized) ? `"${normalized}"` : normalized;
  };
  const csv = tableData.map((row) => row.map(escapeCell).join(",")).join("\r\n");
  triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${fileName}.csv`);
}

export function downloadTableAsJson(tableData: string[][], fileName: string) {
  if (tableData.length === 0) return;
  const headers = tableData[0];
  const jsonData = tableData
    .slice(1)
    .map((row) => Object.fromEntries(row.map((cell, index) => [headers[index] ?? `Column${index + 1}`, cell])));

  triggerDownload(
    new Blob([JSON.stringify(jsonData, null, 2)], { type: "application/json" }),
    `${fileName}.json`,
  );
}
