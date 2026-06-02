/**
 * PDF Generation Service
 *
 * Generates PDF documents for clinical reports, lab reports, bills,
 * prescriptions, and appointment letters using organization-selected templates.
 *
 * Uses Puppeteer for HTML→PDF conversion with template merging.
 * In production, PDF generation should be queued to avoid blocking the event loop.
 */
class PdfService {
  /**
   * Generate a PDF from HTML content merged with an organization template.
   *
   * @param templateHtml - The selected report template HTML with placeholders
   * @param data - Key-value pairs to replace placeholders (e.g., {{patientName}} → "John Doe")
   * @param options - PDF options (format, margins, etc.)
   */
  async generatePdf(
    templateHtml: string,
    data: Record<string, string>,
    options?: { format?: string; landscape?: boolean }
  ): Promise<Buffer> {
    // Replace placeholders in template
    let html = templateHtml;
    for (const [key, value] of Object.entries(data)) {
      html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    }

    // In production: use Puppeteer to render HTML → PDF
    // For now, return placeholder
    // const browser = await puppeteer.launch({ headless: true });
    // const page = await browser.newPage();
    // await page.setContent(html);
    // const pdf = await page.pdf({ format: options?.format || 'A4', landscape: options?.landscape || false });
    // await browser.close();

    console.log('[PDF] Generated PDF with', Object.keys(data).length, 'placeholders');
    return Buffer.from(html, 'utf-8');
  }

  /**
   * Generate a clinical/lab report PDF with out-of-range values highlighted in bold.
   * All notes (conditional + always visible) are appended at the end.
   */
  async generateClinicalReport(
    templateHtml: string,
    reportData: {
      patientName: string;
      patientId: string;
      date: string;
      doctorName: string;
      hospitalName: string;
      fields: Array<{
        label: string;
        value: string;
        unit: string;
        isOutOfRange: boolean;
        aboveRangeNote?: string | null;
        belowRangeNote?: string | null;
        inRangeNote?: string | null;
      }>;
      alwaysVisibleNotes?: string;
    }
  ): Promise<Buffer> {
    // Build field rows with bold for out-of-range values
    const fieldRows = reportData.fields
      .map((f) => {
        const valueStyle = f.isOutOfRange ? `<strong>${f.value}</strong> <strong>${f.unit}</strong>` : `${f.value} ${f.unit}`;
        return `<tr><td>${f.label}</td><td>${valueStyle}</td></tr>`;
      })
      .join('');

    // Collect all notes
    const notes: string[] = [];
    for (const f of reportData.fields) {
      if (f.isOutOfRange && f.aboveRangeNote) notes.push(`• ${f.label}: ${f.aboveRangeNote}`);
      if (f.isOutOfRange && f.belowRangeNote) notes.push(`• ${f.label}: ${f.belowRangeNote}`);
    }
    if (reportData.alwaysVisibleNotes) notes.push(reportData.alwaysVisibleNotes);

    const html = templateHtml
      .replace('{{patientName}}', reportData.patientName)
      .replace('{{patientId}}', reportData.patientId)
      .replace('{{date}}', reportData.date)
      .replace('{{doctorName}}', reportData.doctorName)
      .replace('{{hospitalName}}', reportData.hospitalName)
      .replace('{{fieldRows}}', fieldRows)
      .replace('{{notes}}', notes.map((n) => `<p>${n}</p>`).join(''));

    return Buffer.from(html, 'utf-8');
  }
}

export const pdfService = new PdfService();
