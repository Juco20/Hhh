/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Type augmentation for jspdf-autotable
import { UserOptions } from 'jspdf-autotable';

interface jsPDFWithPlugin extends jsPDF {
  autoTable: (options: UserOptions) => jsPDF;
}

export const exportToPDF = async (title: string, headers: string[], data: any[][], filename: string) => {
  const doc = new jsPDF() as jsPDFWithPlugin;

  // Add Title
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text("JUCO SENTINEL PRO", 14, 22);
  
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(title.toUpperCase(), 14, 30);
  
  doc.setFontSize(8);
  doc.text(`Généré le: ${new Date().toLocaleString()}`, 14, 35);

  // Add Table
  doc.autoTable({
    startY: 45,
    head: [headers],
    body: data,
    theme: 'grid',
    headStyles: { 
      fillColor: [15, 23, 42], 
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 7
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    }
  });

  doc.save(`${filename}.pdf`);
};

export const exportComplianceReport = async (complianceData: any[]) => {
    const headers = ["Standard", "Status", "Coverage", "Controls Audited"];
    const rows = complianceData.map(c => [
        c.name,
        c.status.toUpperCase(),
        c.coverage,
        c.controls.toString()
    ]);
    
    await exportToPDF("Rapport de Conformité de Sécurité", headers, rows, "juco_compliance_report");
};

export const exportIncidentReport = async (incidents: any[]) => {
    const headers = ["ID", "Title", "Status", "Priority", "Assignee", "Date"];
    const rows = incidents.map(i => [
        i.id,
        i.title,
        i.status,
        i.priority,
        i.assignee,
        i.time
    ]);
    
    await exportToPDF("Rapport d'Incidents de Sécurité", headers, rows, "juco_incidents_report");
};
