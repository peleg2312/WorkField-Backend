import { IsNotEmpty, IsNumber, IsEnum, IsDateString, IsString, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType } from '../wallet-transaction.entity';

export class CreateWalletTransactionDto {
    @ApiProperty({ description: 'User ID for this transaction' })
    @IsNotEmpty()
    @IsNumber()
    userId: number;

    @ApiProperty({
        description: 'Transaction amount (must be > 0)',
        minimum: 0.01
    })
    @IsNotEmpty()
    @IsNumber()
    @Min(0.01, { message: 'Amount must be greater than 0' })
    amount: number;

    @ApiProperty({
        enum: TransactionType,
        description: 'Type of transaction'
    })
    @IsEnum(TransactionType)
    transactionType: TransactionType;

    @ApiProperty({
        description: 'Transaction date and time (ISO 8601 format)',
        example: '2025-12-23T15:30:00Z'
    })
    @IsDateString()
    transactionDate: string;
}
