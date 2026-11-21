// src/services/portal/pdf.js
// Builds a minimal single-page text PDF (ASCII only). Used for fictional seeded reports.

const escapeText = (text) => text.replace(/[^\x20-\x7E]/g, '').replace(/([\\()])/g, '\\$1');

// lines: Array<{ text: string, size?: number, bold?: boolean, gap?: number }>
export const makeTextPdf = (lines) => {
  let y = 800;
  const content = lines
    .map(({ text, size = 11, bold = false, gap = 0 }) => {
      y -= size + 8 + gap;
      return `BT /${bold ? 'F2' : 'F1'} ${size} Tf 50 ${y} Td (${escapeText(text)}) Tj ET`;
    })
    .join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
};
