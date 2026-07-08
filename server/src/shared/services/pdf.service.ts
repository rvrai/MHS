import { Response } from 'express';
import { ReportTemplate } from '../models/report-template.model';

/**
 * PDF Generation Service
 *
 * Generates PDF documents for clinical observations, lab reports,
 * prescriptions, bills, birth/operation reports, and payslips.
 *
 * Template variables: {{hospitalName}}, {{hospitalAddress}}, {{patientName}},
 * {{patientAge}}, {{doctorName}}, {{date}}, {{reportTitle}}, {{content}}, {{notes}}
 *
 * In production, use Puppeteer for proper PDF rendering.
 * Current implementation returns print-ready HTML that can be printed via browser.
 */
class PdfService {
  private defaultTemplate = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>{{reportTitle}}</title>
<style>body{font-family:Arial,sans-serif;padding:20px;max-width:800px;margin:auto;color:#333}
.header{border-bottom:2px solid #2563eb;padding-bottom:15px;margin-bottom:20px}
.header h1{margin:0;color:#1e3a5f}.header p{margin:5px 0 0;color:#666;font-size:12px}
.meta{margin:15px 0}.meta p{margin:3px 0;font-size:13px}
table{width:100%;border-collapse:collapse;margin:15px 0}
td{padding:8px;border-bottom:1px solid #eee;font-size:13px}
.out-of-range{color:#dc2626;font-weight:bold}
.footer{margin-top:30px;border-top:1px solid #ddd;padding-top:10px;font-size:11px;color:#888}
@media print{body{padding:0}}
</style></head><body>
<div class="header"><h1>{{hospitalName}}</h1><p>{{hospitalAddress}} | {{hospitalPhone}}</p></div>
<h2>{{reportTitle}}</h2>
<div class="meta"><p><strong>Patient:</strong> {{patientName}} | <strong>Age:</strong> {{patientAge}} | <strong>Gender:</strong> {{patientGender}}</p>
<p><strong>Doctor:</strong> {{doctorName}} | <strong>Date:</strong> {{date}}</p></div>
{{content}}
{{notes}}
<div class="footer"><p>Computer-generated document · {{hospitalName}} · {{date}}</p></div>
</body></html>`;

  private readonly placeholderVars = [
    'hospitalName', 'hospitalAddress', 'hospitalPhone',
    'patientName', 'patientAge', 'patientGender',
    'doctorName', 'reportTitle', 'date',
    'content', 'notes', 'fieldRows',
  ];

  /**
   * Generate HTML by merging data with a template.
   */
  async generateHtml(data: Record<string, string>, templateId?: string): Promise<string> {
    let templateHtml = this.defaultTemplate;
    if (templateId) {
      try {
        const template = await ReportTemplate.findById(templateId).lean();
        if (template) templateHtml = (template as any).html || this.defaultTemplate;
      } catch { /* fallback to default */ }
    }

    let html = templateHtml;
    const defaults: Record<string, string> = {
      hospitalName: 'MHS Hospital',
      hospitalAddress: '',
      hospitalPhone: '',
      patientName: '—',
      patientAge: '—',
      patientGender: '—',
      doctorName: '—',
      reportTitle: 'Report',
      date: new Date().toLocaleDateString('en-IN'),
      content: '',
      notes: '',
      fieldRows: '',
    };

    for (const [key, defaultVal] of Object.entries(defaults)) {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), data[key] || defaultVal);
    }
    return html;
  }

  /**
   * Build an HTML table from observation form values.
   */
  buildObservationTable(fields: Array<{ label: string; value: any; unit?: string; outOfRange?: boolean }>): string {
    const rows = fields.map(f => {
      const cls = f.outOfRange ? ' class="out-of-range"' : '';
      const unit = f.unit ? ` <span style="font-size:11px;color:#888">${f.unit}</span>` : '';
      return `<tr><td>${f.label}</td><td${cls}>${f.value ?? '—'}${unit}</td></tr>`;
    }).join('');
    return `<table>${rows}</table>`;
  }

  /**
   * Build notes section from conditional notes.
   */
  buildNotesSection(notes: string[]): string {
    if (!notes.length) return '';
    return `<div style="margin-top:15px;padding:10px;background:#fef3c7;border-left:3px solid #f59e0b;font-size:12px">${notes.map(n => `<p style="margin:4px 0">• ${n}</p>`).join('')}</div>`;
  }

  /**
   * Send print-ready HTML response.
   */
  sendHtml(res: Response, html: string, filename?: string): void {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (filename) res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.send(html);
  }
}

export const pdfService = new PdfService();
