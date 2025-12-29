import { IsOptional, IsString, IsEnum } from 'class-validator';
import { JobStatus } from '../job.entity';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetJobsFilterDto {
    @ApiPropertyOptional({ enum: JobStatus })
    @IsOptional()
    @IsEnum(JobStatus)
    status?: JobStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
    @IsOptional()
    @IsString() // 'ASC' or 'DESC'
    sort?: 'ASC' | 'DESC';

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    scheduleDate?: string;
}
