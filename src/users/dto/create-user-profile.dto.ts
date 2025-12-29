import { IsString, IsNotEmpty, IsOptional, IsArray, IsUrl, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserProfileDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    lastName: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    email: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUrl()
    profileImage?: string;

    @ApiProperty({ type: [String] })
    @IsArray()
    @IsString({ each: true })
    cities: string[];

    @ApiProperty({ type: [String] })
    @IsArray()
    @IsString({ each: true })
    skills: string[];

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    about?: string;
}
