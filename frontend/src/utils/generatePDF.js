import jsPDF from 'jspdf';

const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric'
});

const addPageBorder = (doc) => {
  doc.setDrawColor(59, 109, 17); // green
  doc.setLineWidth(0.5);
  doc.rect(10, 10, 190, 277);
};

const generateReportPDF = (report, reportType) => {
  const doc = new jsPDF();
  const isHostel = reportType === 'hostel';

  // ── Header bar
  doc.setFillColor(59, 109, 17);
  doc.rect(0, 0, 210, 28, 'F');

  // Logo text
  doc.setTextColor(234, 243, 222);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('UniMaint', 15, 17);

  // Header subtitle
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('University Infrastructure Maintenance System', 15, 23);

  // Report type badge (top right)
  doc.setFillColor(255, 255, 255, 0.2);
  doc.setTextColor(234, 243, 222);
  doc.setFontSize(8);
  doc.text(isHostel ? 'HOSTEL REPORT' : 'ACADEMIC REPORT', 195, 17, { align: 'right' });

  // ── Report ID and date
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const reportId = report._id?.toString().slice(-8).toUpperCase() || 'N/A';
  doc.text(`Report ID: #${reportId}`, 15, 38);
  doc.text(`Generated: ${formatDate(new Date())}`, 195, 38, { align: 'right' });

  // ── Status badge
  doc.setFillColor(234, 243, 222);
  doc.setDrawColor(59, 109, 17);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, 42, 50, 8, 2, 2, 'FD');
  doc.setTextColor(59, 109, 17);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('✓ FINAL APPROVED', 40, 47.5, { align: 'center' });

  // ── Divider
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(15, 55, 195, 55);

  // ── Title
  doc.setTextColor(26, 26, 26);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(report.title || 'Maintenance Report', 15, 65);

  // ── Section: Report details
  let y = 78;

  const sectionTitle = (text, yPos) => {
    doc.setFillColor(249, 250, 247);
    doc.rect(15, yPos - 5, 180, 8, 'F');
    doc.setTextColor(59, 109, 17);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(text.toUpperCase(), 17, yPos);
    return yPos + 8;
  };

  const fieldRow = (label, value, yPos) => {
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(label, 17, yPos);
    doc.setTextColor(26, 26, 26);
    doc.setFont('helvetica', 'bold');
    doc.text(String(value || '—'), 75, yPos);
    return yPos + 7;
  };

  // Report info section
  y = sectionTitle('Report Information', y);
  y += 2;

  if (isHostel) {
    y = fieldRow('Hostel block:', report.hostelBlock || '—', y);
    y = fieldRow('Room number:', report.roomNumber || '—', y);
    y = fieldRow('Submitted by:', report.student?.fullName || 'Student', y);
    y = fieldRow('Student email:', report.student?.email || '—', y);
  } else {
    y = fieldRow('Department:', report.department || '—', y);
    y = fieldRow('Location:', report.location || '—', y);
    y = fieldRow('Report type:', report.reportType?.replace('_', ' ') || '—', y);
    y = fieldRow('Submitted by:', report.staff?.fullName || 'Staff', y);
    y = fieldRow('Staff email:', report.staff?.email || '—', y);
  }

  y = fieldRow('Submitted on:', formatDate(report.createdAt), y);
  y += 6;

  // Description section
  y = sectionTitle('Description', y);
  y += 4;
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const descLines = doc.splitTextToSize(report.description || '—', 175);
  doc.text(descLines, 17, y);
  y += descLines.length * 5 + 8;

  // Checklist section
  if (report.checklistItems?.length > 0) {
    y = sectionTitle('Affected items', y);
    y += 4;
    report.checklistItems.forEach(item => {
      doc.setTextColor(59, 109, 17);
      doc.setFontSize(9);
      doc.text('✓', 17, y);
      doc.setTextColor(60, 60, 60);
      doc.text(item, 24, y);
      y += 6;
    });
    y += 4;
  }

  // Approval chain section
  y = sectionTitle('Approval chain', y);
  y += 4;

  const chain = isHostel
    ? ['Student submission', 'Porter verification', 'Head porter review', 'Super admin final approval']
    : ['Staff submission', 'HOD endorsement', 'Super admin final approval'];

  chain.forEach((step, i) => {
    // Green circle
    doc.setFillColor(59, 109, 17);
    doc.circle(20, y - 1.5, 2.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.text(String(i + 1), 20, y - 0.5, { align: 'center' });

    // Step label
    doc.setTextColor(26, 26, 26);
    doc.setFontSize(9);
    doc.setFont('helvetica', i === chain.length - 1 ? 'bold' : 'normal');
    doc.text(step, 27, y);

    // Connector line
    if (i < chain.length - 1) {
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.line(20, y + 1, 20, y + 5);
    }
    y += 10;
  });

  y += 4;

  // Footer
  doc.setFillColor(59, 109, 17);
  doc.rect(0, 282, 210, 15, 'F');
  doc.setTextColor(234, 243, 222);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('UniMaint — University Infrastructure Maintenance System', 105, 290, { align: 'center' });
  doc.text(`Approved report — ${formatDate(new Date())}`, 105, 294, { align: 'center' });

  // Page border
  addPageBorder(doc);

  // Save
  const filename = `UniMaint_Report_${reportId}_${Date.now()}.pdf`;
  doc.save(filename);
};

export default generateReportPDF;