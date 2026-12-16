import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Complaint } from '../types';

function formatDate(d: Date | null): string {
  if (!d) return '—';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function buildRows(complaints: Complaint[]) {
  return complaints.map((c) => ({
    'Tracking ID': c.trackingId,
    Title: c.title,
    Student: c.studentName,
    Email: c.studentEmail,
    Department: c.departmentName,
    Category: c.categoryName,
    Priority: c.priority.toUpperCase(),
    Status: c.status.replace('_', ' ').toUpperCase(),
    Assigned: c.assignedAdminName || 'Unassigned',
    Submitted: formatDate(c.createdAt),
    Updated: formatDate(c.updatedAt),
  }));
}

export function exportComplaintsCSV(complaints: Complaint[], filename = 'kust-complaints-report.csv') {
  const rows = buildRows(complaints);
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String((row as Record<string, string>)[h] ?? '');
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportComplaintsExcel(complaints: Complaint[], filename = 'kust-complaints-report.xlsx') {
  const rows = buildRows(complaints);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Complaints Report');
  XLSX.writeFile(workbook, filename);
}

export function exportComplaintsPDF(
  complaints: Complaint[],
  summary: {
    total: number;
    resolved: number;
    pending: number;
    inProgress: number;
    rejected: number;
    resolutionRate: string;
  },
  filename = 'kust-complaints-report.pdf'
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFontSize(16);
  doc.setTextColor(15, 41, 74);
  doc.text('KUST University — Official Complaint Management Report', 40, 42);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Generated: ${new Date().toLocaleString()}   |   Total: ${summary.total}   |   Resolved: ${summary.resolved} (${summary.resolutionRate})   |   Pending: ${summary.pending}   |   In Progress: ${summary.inProgress}   |   Rejected: ${summary.rejected}`,
    40,
    62
  );

  const tableBody = complaints.map((c) => [
    c.trackingId,
    c.title.slice(0, 42) + (c.title.length > 42 ? '…' : ''),
    c.studentName,
    c.departmentName,
    c.categoryName,
    c.priority.toUpperCase(),
    c.status.replace('_', ' ').toUpperCase(),
    formatDate(c.createdAt),
  ]);

  autoTable(doc, {
    startY: 78,
    head: [['Tracking ID', 'Title', 'Student', 'Department', 'Category', 'Priority', 'Status', 'Submitted']],
    body: tableBody,
    styles: { fontSize: 8, cellPadding: 5 },
    headStyles: { fillColor: [15, 41, 74], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  doc.save(filename);
}
