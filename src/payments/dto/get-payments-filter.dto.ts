import { IsOptional, IsEnum, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '../payment.entity';

export class GetPaymentsFilterDto {
    @ApiPropertyOptional({ enum: PaymentStatus, description: 'Filter by payment status' })
    @IsOptional()
    @IsEnum(PaymentStatus)
    status?: PaymentStatus;

    @ApiPropertyOptional({ description: 'Filter by invoice ID' })
    @IsOptional()
    @IsNumber()
    invoiceId?: number;
}
