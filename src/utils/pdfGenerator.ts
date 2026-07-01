import { jsPDF } from 'jspdf';
import { CalculationResult, TimesheetEntry } from '../types';
import { minutesToTime, formatMinutesFriendly, formatDateFriendly, formatTime12 } from './timeUtils';

export function generateTimesheetReportPDF(entries: TimesheetEntry[]) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  
  const primaryColor = [30, 41, 59]; // slate-800
  const secondaryColor = [71, 85, 105]; // slate-600
  const accentColor = [16, 185, 129]; // emerald-500
  const lightBgColor = [248, 250, 252]; // slate-50
  const borderColor = [226, 232, 240]; // slate-200
  const textColorDark = [15, 23, 42]; // slate-900
  const textColorMuted = [100, 116, 139]; // slate-500

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 38, 'F');

  // Accent Line below banner
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(0, 38, pageWidth, 1.5, 'F');

  // Title inside banner
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MONTHLY TIMESHEET SUMMARY', 15, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(194, 205, 217);
  doc.text('Comprehensive timesheet record for the last 30 work postings', 15, 22);

  const now = new Date();
  const printDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const printTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  doc.text(`Generated: ${printDate} at ${printTime}`, pageWidth - 15, 16, { align: 'right' });
  doc.text(`Total Postings: ${entries.length} days`, pageWidth - 15, 22, { align: 'right' });

  let y = 48;

  // Calculate Cumulative Totals
  const totalNetMinutes = entries.reduce((sum, e) => sum + e.netMinutes, 0);
  const totalGrossMinutes = entries.reduce((sum, e) => sum + e.grossMinutes, 0);
  const totalBreakMinutes = entries.reduce((sum, e) => sum + e.totalBreakMinutes, 0);

  // Summary Metrics Bar
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.roundedRect(15, y, pageWidth - 30, 18, 2, 2, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, pageWidth - 30, 18, 2, 2, 'D');

  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('TOTAL GROSS WORK', 22, y + 6);
  doc.text('TOTAL BREAK TIME', 82, y + 6);
  doc.text('GRAND TOTAL NET HOURS', 142, y + 6);

  doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(formatMinutesFriendly(totalGrossMinutes, 'en'), 22, y + 13);
  doc.text(formatMinutesFriendly(totalBreakMinutes, 'en'), 82, y + 13);
  
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(formatMinutesFriendly(totalNetMinutes, 'en'), 142, y + 13);

  y += 28;

  // Draw Table Headers
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, y, pageWidth - 30, 7.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Date', 18, y + 5);
  doc.text('Start Time', 58, y + 5);
  doc.text('End Time', 93, y + 5);
  doc.text('Break Duration', 128, y + 5);
  doc.text('Net Work Hours', 168, y + 5);

  y += 7.5;

  // Table Body Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  if (entries.length === 0) {
    doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
    doc.text('No time postings logged yet.', 20, y + 8);
  } else {
    // Sort entries chronologically by date
    const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));

    sortedEntries.forEach((e, index) => {
      // Alternate row backgrounds
      if (index % 2 === 1) {
        doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
        doc.rect(15, y, pageWidth - 30, 6.5, 'F');
      }

      // Draw light horizontal divider lines
      doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.setLineWidth(0.15);
      doc.line(15, y + 6.5, pageWidth - 15, y + 6.5);

      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      
      // Date Formatting
      const formattedDate = new Date(e.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      doc.text(formattedDate, 18, y + 4.5);
      doc.text(formatTime12(e.startTime, 'en'), 58, y + 4.5);
      doc.text(formatTime12(e.endTime, 'en'), 93, y + 4.5);
      doc.text(formatMinutesFriendly(e.totalBreakMinutes, 'en'), 128, y + 4.5);
      
      doc.setFont('helvetica', 'bold');
      doc.text(minutesToTime(e.netMinutes), 168, y + 4.5);
      doc.setFont('helvetica', 'normal');

      y += 6.5;

      // Check if we need a page-break to prevent cutoff
      if (y > pageHeight - 25) {
        doc.addPage();
        y = 15; // reset top margin for new page

        // Redraw Table Headers on new page
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.rect(15, y, pageWidth - 30, 7.5, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text('Date', 18, y + 5);
        doc.text('Start Time', 58, y + 5);
        doc.text('End Time', 93, y + 5);
        doc.text('Break Duration', 128, y + 5);
        doc.text('Net Work Hours', 168, y + 5);

        y += 7.5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
      }
    });
  }

  // Draw Grand Total Summary Row
  y += 4;
  doc.setFillColor(textColorDark[0], textColorDark[1], textColorDark[2]);
  doc.roundedRect(15, y, pageWidth - 30, 10, 1.5, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('TOTAL BILLABLE HOURS', 18, y + 6.5);
  doc.text(`${minutesToTime(totalNetMinutes)}  (${formatMinutesFriendly(totalNetMinutes, 'en')})`, 140, y + 6.5);

  // Signatures Section
  y += 24;
  if (y > pageHeight - 35) {
    doc.addPage();
    y = 20;
  }

  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.4);
  doc.line(20, y, 75, y);
  doc.line(pageWidth - 75, y, pageWidth - 20, y);

  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Employee Signature', 47, y + 4, { align: 'center' });
  doc.text('Supervisor Signature', pageWidth - 47, y + 4, { align: 'center' });

  // Page Footer
  doc.text('Time Calculator App - High-precision compliant timesheets', pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Save File
  doc.save(`Monthly_Timesheet_Report_${now.getFullYear()}_${now.getMonth() + 1}.pdf`);
}

export function generateTimeReportPDF(result: CalculationResult) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Page width is 210mm, height is 297mm
  const pageWidth = 210;
  
  // 1. Color Palette Definitions (Cool Slate & Emerald Theme)
  const primaryColor = [30, 41, 59]; // slate-800
  const secondaryColor = [71, 85, 105]; // slate-600
  const accentColor = [16, 185, 129]; // emerald-500
  const lightBgColor = [248, 250, 252]; // slate-50
  const borderColor = [226, 232, 240]; // slate-200
  const textColorDark = [15, 23, 42]; // slate-900
  const textColorMuted = [100, 116, 139]; // slate-500

  // 2. Draw Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Subtle Accent Line below banner
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(0, 42, pageWidth, 2, 'F');

  // Title inside banner
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('TIME CALCULATION REPORT', 20, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(194, 205, 217);
  doc.text('Professional Timesheet Summary & Break Breakdown', 20, 26);

  // Print Date of Generation (aligned right)
  const now = new Date();
  const printDate = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const printTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
  doc.text(`Generated: ${printDate} at ${printTime}`, pageWidth - 20, 20, { align: 'right' });
  doc.text('System ID: TIME-CALC-PRO', pageWidth - 20, 26, { align: 'right' });

  // 3. Document Body
  let y = 58;

  // Metadata Card (Primary Information)
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.roundedRect(15, y, pageWidth - 30, 24, 3, 3, 'F');
  
  // Border for Metadata Card
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, pageWidth - 30, 24, 3, 3, 'D');

  // Write Metadata Content
  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('WORK DATE', 25, y + 8);
  doc.text('START TIME', 85, y + 8);
  doc.text('END TIME', 145, y + 8);

  doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(formatDateFriendly(result.date, 'en'), 25, y + 16);
  doc.text(formatTime12(result.startTime, 'en'), 85, y + 16);
  doc.text(formatTime12(result.endTime, 'en'), 145, y + 16);

  y += 36;

  // 4. Detailed Calculations & Break Table
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Time Breakdown & Timeline', 16, y);

  // Line below title
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.5);
  doc.line(16, y + 2, pageWidth - 16, y + 2);

  y += 10;

  // Draw Table Header
  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Item / Interval', 20, y + 5.5);
  doc.text('Start', 75, y + 5.5);
  doc.text('End', 115, y + 5.5);
  doc.text('Duration', 160, y + 5.5);

  y += 8;

  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);

  // Row 1: Gross Working Session
  doc.text('Gross Shift Duration', 20, y + 6);
  doc.text(formatTime12(result.startTime, 'en'), 75, y + 6);
  doc.text(formatTime12(result.endTime, 'en'), 115, y + 6);
  doc.text(formatMinutesFriendly(result.grossMinutes, 'en'), 160, y + 6);

  // Draw row separator
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.2);
  doc.line(15, y + 9, pageWidth - 15, y + 9);
  
  y += 9;

  // Row for each break
  if (result.breaks.length === 0) {
    doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
    doc.setFont('helvetica', 'italic');
    doc.text('No lunch/rest breaks recorded during this shift.', 20, y + 6);
    doc.setFont('helvetica', 'normal');
    
    doc.line(15, y + 9, pageWidth - 15, y + 9);
    y += 9;
  } else {
    result.breaks.forEach((b, index) => {
      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.text(`Rest Break #${index + 1}`, 20, y + 6);
      doc.text(formatTime12(b.startTime, 'en'), 75, y + 6);
      doc.text(formatTime12(b.endTime, 'en'), 115, y + 6);
      
      let startMin = b.startTime.split(':').map(Number);
      let endMin = b.endTime.split(':').map(Number);
      let totalMin = (endMin[0] * 60 + endMin[1]) - (startMin[0] * 60 + startMin[1]);
      if (totalMin < 0) totalMin += 24 * 60;
      
      doc.text(formatMinutesFriendly(totalMin, 'en'), 160, y + 6);

      doc.line(15, y + 9, pageWidth - 15, y + 9);
      y += 9;
    });
  }

  // Row: Total Break Time Sum
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.rect(15, y, pageWidth - 30, 9, 'F');
  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Total Deductible Breaks', 20, y + 6);
  doc.text('-', 75, y + 6);
  doc.text('-', 115, y + 6);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(`- ${formatMinutesFriendly(result.totalBreakMinutes, 'en')}`, 160, y + 6);

  doc.line(15, y + 9, pageWidth - 15, y + 9);
  y += 18;

  // 5. Grand Net Time Accent Block (The main KPI)
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.roundedRect(15, y, pageWidth - 30, 26, 4, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('FINAL BILLABLE NET WORK TIME', 25, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const netTimeStr = minutesToTime(result.netMinutes);
  const netFriendlyStr = formatMinutesFriendly(result.netMinutes, 'en');
  doc.text(`${netTimeStr}  (${netFriendlyStr})`, 25, y + 19);

  // Digital Badge on the right
  doc.setFillColor(255, 255, 255, 0.15);
  doc.roundedRect(pageWidth - 65, y + 5, 45, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('STATUS', pageWidth - 60, y + 10);
  doc.setFontSize(10);
  doc.text('CALCULATED', pageWidth - 60, y + 16);

  y += 45;

  // 6. Signatures and Notes Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
  doc.text('Important Notes:', 16, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.text('1. Net Time is calculated as: Gross Shift Duration (End Time - Start Time) minus Total Deductible Breaks.', 16, y + 5);
  doc.text('2. Overnight shift crossings are handled automatically if the End Time occurs chronologically before the Start Time.', 16, y + 9);
  doc.text('3. This document constitutes an official time tracking entry for the individual recording these times.', 16, y + 13);

  y += 32;

  // Signature lines
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.setLineWidth(0.5);
  doc.line(20, y, 75, y);
  doc.line(pageWidth - 75, y, pageWidth - 20, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Employee Signature', 47, y + 5, { align: 'center' });
  doc.text('Supervisor Signature', pageWidth - 47, y + 5, { align: 'center' });

  // 7. Small footer at bottom of page
  doc.setFontSize(8);
  doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
  doc.text('Time Calculator App - Designed for absolute precision and premium compliance.', pageWidth / 2, 285, { align: 'center' });

  // Save the PDF
  const filename = `Time_Report_${result.date || 'Unnamed'}.pdf`;
  doc.save(filename);
}
