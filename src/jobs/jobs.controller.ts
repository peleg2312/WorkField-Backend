import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { PricingService } from './pricing.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { GetJobsFilterDto } from './dto/get-jobs-filter.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
    constructor(
        private readonly jobsService: JobsService,
        private readonly pricingService: PricingService
    ) { }

    @Post()
    @ApiOperation({ summary: 'Create a new job' })
    create(@Body() createJobDto: CreateJobDto) {
        return this.jobsService.create(createJobDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all jobs with filtering' })
    findAll(@Query() filterDto: GetJobsFilterDto) {
        return this.jobsService.findAll(filterDto);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a job by ID' })
    findOne(@Param('id') id: string) {
        return this.jobsService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a job' })
    update(@Param('id') id: string, @Body() updateJobDto: UpdateJobDto) {
        return this.jobsService.update(+id, updateJobDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a job' })
    remove(@Param('id') id: string) {
        return this.jobsService.remove(+id);
    }

    @Get(':id/price-suggestion')
    @ApiOperation({ summary: 'Get price suggestion for a job' })
    getPriceSuggestion(@Param('id') id: string, @Query('userId') userId?: string) {
        return this.pricingService.calculatePriceSuggestion(+id, userId ? +userId : undefined);
    }
}
