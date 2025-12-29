export enum PaymentStatus {
    COMPLETED = 'Completed',
    PENDING = 'Pending',
    FAILED = 'Failed',
    REFUNDED = 'Refunded',
    CANCELLED = 'Cancelled'
}

export class Payment {
    paymentId: number;
    invoiceId: number;
    amount: number;
    paymentMethod: string;
    status: PaymentStatus;
    transactionDate: Date;
    created_at?: Date;
    updated_at?: Date;
}
