import { IsNotEmpty, IsNumber, IsString, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePartDto {
    @ApiProperty({ description: 'Job ID this part is for' })
    @IsNotEmpty()
    @IsNumber()
    jobId: number;

    @ApiProperty({ description: 'Part name/description' })
    @IsString()
    @IsNotEmpty()
    partName: string;

    @ApiProperty({ description: 'Cost per unit (must be >= 0)', minimum: 0 })
    @IsNotEmpty()
    @IsNumber()
    @Min(0, { message: 'Cost cannot be negative' })
    cost: number;

    @ApiProperty({ description: 'Quantity (must be > 0)', minimum: 1 })
    @IsNotEmpty()
    @IsInt()
    @Min(1, { message: 'Quantity must be at least 1' })
    quantity: number;
}
