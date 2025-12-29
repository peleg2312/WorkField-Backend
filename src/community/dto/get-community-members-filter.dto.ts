import { IsOptional, IsString, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { RequestStatus } from '../community-member.entity';

export class GetCommunityMembersFilterDto {
    @ApiPropertyOptional({ description: 'Filter by role' })
    @IsOptional()
    @IsString()
    role?: string;

    @ApiPropertyOptional({ enum: RequestStatus, description: 'Filter by request status' })
    @IsOptional()
    @IsEnum(RequestStatus)
    requestStatus?: RequestStatus;

    @ApiPropertyOptional({ description: 'Minimum commission rate' })
    @IsOptional()
    @IsNumber()
    @Min(0)
    minCommissionRate?: number;

    @ApiPropertyOptional({ description: 'Maximum commission rate' })
    @IsOptional()
    @IsNumber()
    @Max(100)
    maxCommissionRate?: number;
}
