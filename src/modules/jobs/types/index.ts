export interface CronJob {
  name: string;
  pattern: string;
  nextRun: string;
  nextRunRelative: string;
}

export interface QueueStatus {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}

export interface JobExecution {
  id: string;
  name: string;
  processedAt: string | null;
  finishedAt: string | null;
}

export interface FailedJob {
  id: string;
  name: string;
  failedReason: string;
  attemptsMade: number;
  failedAt: string | null;
}

export interface CronStatusResponse {
  success: boolean;
  cronJobs: CronJob[];
  queueStatus: QueueStatus;
  recentJobs: JobExecution[];
  failedJobs: FailedJob[];
}

export interface TriggerJobRequest {
  jobName: string;
}

export interface TriggerJobResponse {
  success: boolean;
  message: string;
  jobId?: string;
  error?: string;
}
