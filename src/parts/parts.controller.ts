import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PartsService } from './parts.service';
import { CreatePartDto } from './dto/create-part.dto';
import { UpdatePartDto } from './dto/update-part.dto';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';

@ApiTags('parts')
@Controller('parts')
export class PartsController {
    constructor(private readonly partsService: PartsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new part entry' })
    create(@Body() createPartDto: CreatePartDto) {
        return this.partsService.create(createPartDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all parts' })
    findAll() {
        return this.partsService.findAll();
    }

    @Get('job/:jobId')
    @ApiOperation({ summary: 'Get all parts for a specific job' })
    @ApiParam({ name: 'jobId', description: 'Job ID' })
    findByJobId(@Param('jobId') jobId: string) {
        return this.partsService.findByJobId(+jobId);
    }

    @Get('job/:jobId/total-cost')
    @ApiOperation({ summary: 'Get total cost of parts for a job' })
    @ApiParam({ name: 'jobId', description: 'Job ID' })
    getTotalCost(@Param('jobId') jobId: string) {
        return this.partsService.getTotalCostByJobId(+jobId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get part by ID' })
    @ApiParam({ name: 'id', description: 'Part ID' })
    findOne(@Param('id') id: string) {
        return this.partsService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a part' })
    @ApiParam({ name: 'id', description: 'Part ID' })
    update(@Param('id') id: string, @Body() updatePartDto: UpdatePartDto) {
        return this.partsService.update(+id, updatePartDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a part' })
    @ApiParam({ name: 'id', description: 'Part ID' })
    remove(@Param('id') id: string) {
        return this.partsService.remove(+id);
    }
}
