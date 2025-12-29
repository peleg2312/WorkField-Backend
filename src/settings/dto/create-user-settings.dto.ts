import { IsNotEmpty, IsNumber, IsEnum, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InvoiceTemplate } from '../user-settings.entity';

export class CreateUserSettingsDto {
    @ApiProperty({ description: 'User ID these settings belong to' })
    @IsNotEmpty()
    @IsNumber()
    userId: number;

    @ApiPropertyOptional({
        enum: InvoiceTemplate,
        description: 'Default invoice template',
        default: InvoiceTemplate.STANDARD
    })
    @IsOptional()
    @IsEnum(InvoiceTemplate)
    defaultInvoiceTemplate?: InvoiceTemplate;

    @ApiPropertyOptional({
        description: 'Array of job sources',
        type: 'array',
        example: [{ name: 'Website', enabled: true }, { name: 'Phone', enabled: true }]
    })
    @IsOptional()
    @IsArray()
    jobSources?: any[];

    @ApiPropertyOptional({
        description: 'Array of technician details',
        type: 'array',
        example: [{ name: 'John Doe', specialization: 'Plumbing', phoneNumber: '050-1234567' }]
    })
    @IsOptional()
    @IsArray()
    technicianDetails?: any[];
}
