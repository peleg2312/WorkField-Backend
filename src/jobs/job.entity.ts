export class Job {
    jobId: number;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    jobSource: string;
    jobType: string;
    status: string;
    scheduleDate: Date;
    arrivalTime: string;
    technicianId?: number;
    technicianName?: string;
    created_at?: Date;
    updated_at?: Date;
}
export enum JobStatus {
    PENDING = 'PENDING',
    SCHEDULED = 'SCHEDULED',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}
