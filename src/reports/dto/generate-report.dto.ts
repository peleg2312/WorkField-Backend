import { IsNotEmpty, IsNumber, IsDateString, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateReportDto {
    @ApiPropertyOptional({ description: 'User ID to filter jobs (optional, for technician-specific reports)' })
    @IsOptional()
    @IsNumber()
    userId?: number;

    @ApiProperty({
        description: 'Start date for the report period (ISO 8601 format)',
        example: '2025-01-01T00:00:00Z'
    })
    @IsDateString()
    @IsNotEmpty()
    startDate: string;

    @ApiProperty({
        description: 'End date for the report period (ISO 8601 format)',
        example: '2025-12-31T23:59:59Z'
    })
    @IsDateString()
    @IsNotEmpty()
    endDate: string;

    @ApiPropertyOptional({
        description: 'Type of report (e.g., General, Financial, Technician)',
        default: 'General'
    })
    @IsOptional()
    @IsString()
    reportType?: string;
}
