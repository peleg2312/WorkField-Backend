import { IsOptional, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType } from '../wallet-transaction.entity';

export class GetWalletTransactionsFilterDto {
    @ApiPropertyOptional({ description: 'Filter by user ID' })
    @IsOptional()
    @IsNumber()
    userId?: number;

    @ApiPropertyOptional({ enum: TransactionType, description: 'Filter by transaction type' })
    @IsOptional()
    @IsEnum(TransactionType)
    transactionType?: TransactionType;

    @ApiPropertyOptional({ description: 'Filter from date' })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiPropertyOptional({ description: 'Filter to date' })
    @IsOptional()
    @IsDateString()
    endDate?: string;
}
