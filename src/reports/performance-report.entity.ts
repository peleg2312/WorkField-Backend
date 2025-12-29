export class PerformanceReport {
    reportId: number;
    userId: number;
    startDate: Date;
    endDate: Date;
    jobMetrics: any;
    reportType: string;
    created_at?: Date;
}

export interface JobMetrics {
    totalJobs: number;
    completedJobs: number;
    pendingJobs: number;
    totalRevenue: number;
    totalCosts: number;
    profit: number;
    averageJobDuration?: number;
    technicianEfficiency?: number;
    customerSatisfaction?: number;
}
