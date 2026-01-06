// lib/exportUtils.ts
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ExportFilters, DateRangeFilter } from '@/types/export';

export class ExportUtils {
  /**
   * Generate CSV from data
   */
  static generateCSV(data: any[], headers: Record<string, string>): string {
    if (!data || data.length === 0) {
      return '';
    }

    const csvHeaders = Object.values(headers).join(',');
    const csvRows = data.map(row => {
      return Object.keys(headers).map(key => {
        const value = row[key];
        // Escape quotes and wrap in quotes if contains comma
        const stringValue = value?.toString() || '';
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(',');
    });

    return [csvHeaders, ...csvRows].join('\n');
  }

  /**
   * Generate Excel from data
   */
  static generateExcel(data: any[], headers: Record<string, string>, sheetName: string = 'Data'): Buffer {
    if (!data || data.length === 0) {
      // Create empty workbook
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([Object.values(headers)]);
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      return Buffer.from(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
    }

    // Transform data to match headers
    const transformedData = data.map(row => {
      const transformedRow: any = {};
      Object.keys(headers).forEach(key => {
        transformedRow[headers[key]] = row[key] || '';
      });
      return transformedRow;
    });

    const ws = XLSX.utils.json_to_sheet(transformedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    return Buffer.from(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
  }

  /**
   * Generate PDF from data
   */
  static generatePDF(
    data: any[],
    headers: Record<string, string>,
    title: string = 'Export Data',
    orientation: 'portrait' | 'landscape' = 'landscape'
  ): Buffer {
    const doc = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4'
    });

    // Add title
    doc.setFontSize(16);
    doc.text(title, 14, 22);

    // Add generation date
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, 14, 30);

    if (!data || data.length === 0) {
      doc.text('No hay datos para mostrar', 14, 45);
      return Buffer.from(doc.output('arraybuffer'));
    }

    // Prepare table data
    const tableHeaders = Object.values(headers);
    const tableData = data.map(row =>
      Object.keys(headers).map(key => row[key]?.toString() || '')
    );

    // Add table
    autoTable(doc, {
      head: [tableHeaders],
      body: tableData,
      startY: 40,
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold'
      },
      columnStyles: {
        // Adjust column widths based on content
      },
      margin: { top: 40, right: 14, bottom: 20, left: 14 },
      tableWidth: 'auto',
      theme: 'striped'
    });

    return Buffer.from(doc.output('arraybuffer'));
  }

  /**
   * Generate filename with timestamp
   */
  static generateFilename(baseName: string, format: string): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
    const extension = format === 'excel' ? 'xlsx' : format;
    return `${baseName}_${timestamp}.${extension}`;
  }

  /**
   * Get MIME type for format
   */
  static getMimeType(format: string): string {
    const mimeTypes: Record<string, string> = {
      csv: 'text/csv',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      pdf: 'application/pdf'
    };
    return mimeTypes[format] || 'application/octet-stream';
  }

  /**
   * Format date range for filename
   */
  static formatDateRangeForFilename(dateRange?: DateRangeFilter): string {
    if (!dateRange || (!dateRange.startDate && !dateRange.endDate)) {
      return '';
    }

    const start = dateRange.startDate ? new Date(dateRange.startDate).toISOString().slice(0, 10) : '';
    const end = dateRange.endDate ? new Date(dateRange.endDate).toISOString().slice(0, 10) : '';

    if (start && end) {
      return `_${start}_to_${end}`;
    } else if (start) {
      return `_from_${start}`;
    } else if (end) {
      return `_until_${end}`;
    }

    return '';
  }
}