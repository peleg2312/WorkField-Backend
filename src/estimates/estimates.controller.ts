import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { EstimatesService } from './estimates.service';
import { CreateJobEstimateDto } from './dto/create-job-estimate.dto';
import { UpdateJobEstimateDto } from './dto/update-job-estimate.dto';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';

@ApiTags('estimates')
@Controller('estimates')
export class EstimatesController {
    constructor(private readonly estimatesService: EstimatesService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new job estimate' })
    create(@Body() createEstimateDto: CreateJobEstimateDto) {
        return this.estimatesService.create(createEstimateDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all estimates' })
    @ApiQuery({ name: 'jobId', required: false, description: 'Filter by job ID' })
    findAll(@Query('jobId') jobId?: string) {
        if (jobId) {
            return this.estimatesService.findByJobId(+jobId);
        }
        return this.estimatesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get estimate by ID' })
    @ApiParam({ name: 'id', description: 'Estimate ID' })
    findOne(@Param('id') id: string) {
        return this.estimatesService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an estimate' })
    @ApiParam({ name: 'id', description: 'Estimate ID' })
    update(@Param('id') id: string, @Body() updateEstimateDto: UpdateJobEstimateDto) {
        return this.estimatesService.update(+id, updateEstimateDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an estimate' })
    @ApiParam({ name: 'id', description: 'Estimate ID' })
    remove(@Param('id') id: string) {
        return this.estimatesService.remove(+id);
    }
}
