export enum TransactionType {
    DEPOSIT = 'Deposit',
    PAYMENT = 'Payment',
    WITHDRAWAL = 'Withdrawal',
    REFUND = 'Refund',
    COMMISSION = 'Commission'
}

export class WalletTransaction {
    transactionId: number;
    userId: number;
    amount: number;
    transactionType: TransactionType;
    transactionDate: Date;
    created_at?: Date;
}
