import { ApiProperty } from '@nestjs/swagger';

export class PricingBreakdownDto {
    @ApiProperty({ description: 'Total cost of parts for this job' })
    partsCost: number;

    @ApiProperty({ description: 'Cost associated with the job source' })
    sourceCost: number;

    @ApiProperty({ description: 'Technician commission amount' })
    technicianCommision: number;

    @ApiProperty({ description: 'Technician commission rate (percentage)' })
    technicianRate: number;

    @ApiProperty({ description: 'Suggested total price (Parts + Source + Margin)' })
    suggestedTotal: number;

    @ApiProperty({ description: 'Explanation of the calculation' })
    breakdown?: string;
}
