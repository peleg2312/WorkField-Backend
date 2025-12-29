import { IsNotEmpty, IsNumber, IsArray, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EstimateItemDto {
    @ApiProperty({ description: 'Item name' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ description: 'Item price', minimum: 0 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;

    @ApiProperty({ description: 'Quantity', minimum: 1 })
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    quantity: number;

    @ApiProperty({ description: 'Is taxable' })
    @IsOptional()
    taxable?: boolean;

    @ApiProperty({ description: 'Discount amount or percentage' })
    @IsOptional()
    @IsNumber()
    discount?: number;

    @ApiProperty({ description: 'Image URL' })
    @IsOptional()
    @IsString()
    imageUrl?: string;
}

export class CreateJobEstimateDto {
    @ApiProperty({ description: 'Job ID this estimate is for' })
    @IsNotEmpty()
    @IsNumber()
    jobId: number;

    @ApiProperty({ description: 'Estimated amount (must be >= 0)', minimum: 0 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0, { message: 'Estimated amount cannot be negative' })
    estimatedAmount: number;

    @ApiProperty({
        description: 'Array of items included in the estimate',
        type: [EstimateItemDto]
    })
    @IsArray()
    items: EstimateItemDto[];

    @ApiPropertyOptional({ description: 'Terms and conditions for this estimate' })
    @IsOptional()
    @IsString()
    termsAndConditions?: string;
}
