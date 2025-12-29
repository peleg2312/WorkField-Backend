import { IsString, IsNotEmpty, IsDateString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JobStatus } from '../job.entity';

export class CreateJobDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    customerName: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    customerPhone: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    customerAddress: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    jobSource: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    jobType: string;

    @ApiPropertyOptional({ enum: JobStatus })
    @IsOptional()
    @IsEnum(JobStatus)
    status?: JobStatus;

    @ApiProperty()
    @IsDateString()
    scheduleDate: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    arrivalTime: string;

    @ApiPropertyOptional()
    @IsOptional()
    technicianId?: number;
}
