import { IsNotEmpty, IsNumber, IsString, IsEnum, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '../payment.entity';

export class CreatePaymentDto {
    @ApiProperty({ description: 'Invoice ID this payment is for' })
    @IsNotEmpty()
    @IsNumber()
    invoiceId: number;

    @ApiProperty({ description: 'Payment amount (must be >= 0)', minimum: 0 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0, { message: 'Payment amount cannot be negative' })
    amount: number;

    @ApiProperty({
        description: 'Payment method (e.g., Credit Card, Cash, Bank Transfer)',
        example: 'Credit Card'
    })
    @IsString()
    @IsNotEmpty()
    paymentMethod: string;

    @ApiPropertyOptional({
        enum: PaymentStatus,
        description: 'Payment status',
        default: PaymentStatus.PENDING
    })
    @IsEnum(PaymentStatus)
    status?: PaymentStatus;

    @ApiProperty({
        description: 'Transaction date and time (ISO 8601 format)',
        example: '2025-12-23T15:30:00Z'
    })
    @IsDateString()
    transactionDate: string;
}
