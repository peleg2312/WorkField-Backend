
export interface LineItem {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export class Invoice {
    invoiceId: number;
    jobId: number;
    customerName: string;
    totalAmount: number;
    status: string;
    lineItems: LineItem[];
    created_at?: Date;
    updated_at?: Date;
}
