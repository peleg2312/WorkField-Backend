import { IsNotEmpty, IsNumber, IsString, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RequestStatus } from '../community-member.entity';

export class CreateCommunityMemberDto {
    @ApiProperty({ description: 'User ID for this community member' })
    @IsNotEmpty()
    @IsNumber()
    userId: number;

    @ApiProperty({
        description: 'Role in the community (e.g., Technician, Specialist, Partner)',
        example: 'Technician'
    })
    @IsString()
    @IsNotEmpty()
    role: string;

    @ApiProperty({
        description: 'Commission rate percentage (0-100)',
        minimum: 0,
        maximum: 100,
        default: 0
    })
    @IsNumber()
    @Min(0, { message: 'Commission rate cannot be negative' })
    @Max(100, { message: 'Commission rate cannot exceed 100%' })
    commissionRate: number;

    @ApiPropertyOptional({
        enum: RequestStatus,
        description: 'Current request/membership status',
        default: RequestStatus.PENDING
    })
    @IsEnum(RequestStatus)
    requestStatus?: RequestStatus;
}
