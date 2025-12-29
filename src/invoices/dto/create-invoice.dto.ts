import { IsNotEmpty, IsNumber, IsString, IsEnum, IsArray, ValidateNested, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class LineItemDto {
    @ApiProperty({ description: 'Description of the line item' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ description: 'Quantity', minimum: 0 })
    @IsNumber()
    @Min(0)
    quantity: number;

    @ApiProperty({ description: 'Unit price', minimum: 0 })
    @IsNumber()
    @Min(0)
    unitPrice: number;

    @ApiProperty({ description: 'Total (quantity * unitPrice)', minimum: 0 })
    @IsNumber()
    @Min(0)
    total: number;
}

export class CreateInvoiceDto {
    @ApiProperty({ description: 'Job ID this invoice is for' })
    @IsNotEmpty()
    @IsNumber()
    jobId: number;

    @ApiProperty({ description: 'Customer name' })
    @IsString()
    @IsNotEmpty()
    customerName: string;

    @ApiProperty({ description: 'Total amount (must be >= 0)', minimum: 0 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0, { message: 'Total amount cannot be negative' })
    totalAmount: number;

    @ApiPropertyOptional({
        description: 'Invoice status',
        default: 'Pending'
    })
    @ApiPropertyOptional()
    status?: string;

    @ApiProperty({
        description: 'Array of line items',
        type: [LineItemDto],
        example: [
            { description: 'Labor', quantity: 2, unitPrice: 100, total: 200 },
            { description: 'Parts', quantity: 5, unitPrice: 20, total: 100 }
        ]
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LineItemDto)
    lineItems: LineItemDto[];
}
