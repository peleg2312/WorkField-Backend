import { ApiProperty } from '@nestjs/swagger';

export class DashboardMetricsDto {
    @ApiProperty({ description: 'Net profit after subtracting all cuts and costs' })
    profit: number;

    @ApiProperty({ description: 'Total sales (Gross Revenue)' })
    totalSales: number;

    @ApiProperty({ description: 'Total parts costs' })
    partsCost: number;

    @ApiProperty({ description: 'Total number of jobs (Completed + Canceled)' })
    jobsCount: number;

    @ApiProperty({ description: 'Percentage of jobs that are completed' })
    completionRate: number;

    @ApiProperty({ description: 'Average profit per job (Profit / Total Jobs)' })
    jobReturn: number;

    @ApiProperty({ description: 'Average revenue per job (Sales / Total Jobs)' })
    jobAvg: number;

    @ApiProperty({ description: 'Total paid to technicians' })
    techCut: number;

    @ApiProperty({ description: 'Total paid to job sources' })
    sourceCut: number;
}
