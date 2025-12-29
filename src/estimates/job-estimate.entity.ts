export class JobEstimate {
    estimateId: number;
    jobId: number;
    estimatedAmount: number;
    items: any[]; // Array of estimate items (can be any structure)
    termsAndConditions?: string;
    created_at?: Date;
    updated_at?: Date;
}
