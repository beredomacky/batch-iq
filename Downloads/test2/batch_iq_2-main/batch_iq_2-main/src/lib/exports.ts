// src/lib/create-excel.ts
import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

export async function saveToExcel(data: any[], sheetName = "Sheet1") {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const exportDir = path.join(process.cwd(), 'exports');
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }

  const filePath = path.join(exportDir, `Report_${Date.now()}.xlsx`);
  XLSX.writeFile(wb, filePath);

  console.log(`✅ Excel file saved to: ${filePath}`);
  return filePath;
}

module.exports = {
  saveToExcel,
};