import { EventEmitter } from 'events';
import { pdfService } from './pdf.service';

interface PdfJob {
  id: string;
  data: Record<string, string>;
  templateId?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  result?: string;
  error?: string;
}

/**
 * PDF Generation Queue
 *
 * Prevents event loop blocking by queuing PDF generation jobs.
 * Processes up to 3 concurrent jobs. Jobs idle in memory only (no persistence).
 * For production, use Bull/Redis for persistence across restarts.
 */
class PdfQueueService extends EventEmitter {
  private queue: PdfJob[] = [];
  private processing = 0;
  private readonly maxConcurrency = 3;
  private jobs: Map<string, PdfJob> = new Map();

  /**
   * Enqueue a PDF generation job. Returns job ID for polling.
   */
  enqueue(data: Record<string, string>, templateId?: string): string {
    const id = `pdf-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const job: PdfJob = { id, data, templateId, status: 'queued', createdAt: new Date() };
    this.jobs.set(id, job);
    this.queue.push(job);
    this.processQueue();
    return id;
  }

  /**
   * Get job status by ID.
   */
  getJob(id: string): PdfJob | undefined {
    return this.jobs.get(id);
  }

  /**
   * Process the queue with concurrency control.
   */
  private async processQueue() {
    while (this.queue.length > 0 && this.processing < this.maxConcurrency) {
      const job = this.queue.shift()!;
      this.processing++;
      job.status = 'processing';
      this.emit('job:start', job.id);

      try {
        const html = await pdfService.generateHtml(job.data, job.templateId);
        job.status = 'completed';
        job.completedAt = new Date();
        job.result = html;
        this.emit('job:complete', job.id);
      } catch (err: any) {
        job.status = 'failed';
        job.error = err.message;
        this.emit('job:error', job.id, err.message);
      } finally {
        this.processing--;
        this.processQueue(); // Continue processing remaining jobs
      }
    }
  }

  /**
   * Get queue stats.
   */
  getStats() {
    let queued = 0, processing = 0, completed = 0, failed = 0;
    this.jobs.forEach(j => {
      if (j.status === 'queued') queued++;
      else if (j.status === 'processing') processing++;
      else if (j.status === 'completed') completed++;
      else if (j.status === 'failed') failed++;
    });
    return { queued, processing, completed, failed, total: this.jobs.size };
  }
}

export const pdfQueueService = new PdfQueueService();
