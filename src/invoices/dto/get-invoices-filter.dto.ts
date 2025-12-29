import { IsOptional, IsEnum, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetInvoicesFilterDto {
    @ApiPropertyOptional({ description: 'Filter by status' })
    @IsOptional()
    status?: string;

    @ApiPropertyOptional({ description: 'Filter by job ID' })
    @IsOptional()
    @IsNumber()
    jobId?: number;
}
