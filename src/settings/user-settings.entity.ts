export enum InvoiceTemplate {
    STANDARD = 'standard',
    DETAILED = 'detailed',
    SIMPLE = 'simple',
    PROFESSIONAL = 'professional'
}

export class UserSettings {
    id: number;
    userId: number;
    defaultInvoiceTemplate: InvoiceTemplate;
    jobSources: any[]; // Array of job source objects
    technicianDetails: any[]; // Array of technician detail objects
    created_at?: Date;
    updated_at?: Date;
}
