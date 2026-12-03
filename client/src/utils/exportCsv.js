/**
 * Exports an array of objects to an Excel-compatible UTF-8 CSV file download.
 * @param {string} filename - Output filename (with or without .csv)
 * @param {Array<{ key: string, label: string }>} columns - Column headers & keys
 * @param {Array<Record<string, any>>} rows - Data rows
 */
export function exportToCsv(filename, columns, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return false;

  const escapeCell = (value) => {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = columns.map((col) => escapeCell(col.label)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((col) => escapeCell(row[col.key])).join(',')
  );

  // Prefix UTF-8 BOM so Microsoft Excel properly renders INR (₹) and Devanagari text
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
