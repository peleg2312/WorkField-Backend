import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { GetInvoicesFilterDto } from './dto/get-invoices-filter.dto';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';

@ApiTags('invoices')
@Controller('invoices')
export class InvoicesController {
    constructor(private readonly invoicesService: InvoicesService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new invoice' })
    create(@Body() createInvoiceDto: CreateInvoiceDto) {
        return this.invoicesService.create(createInvoiceDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all invoices with optional filters' })
    @ApiQuery({ name: 'status', type: String, required: false })
    @ApiQuery({ name: 'jobId', required: false, type: Number })
    findAll(@Query() filterDto: GetInvoicesFilterDto) {
        return this.invoicesService.findAll(filterDto);
    }

    @Get('job/:jobId')
    @ApiOperation({ summary: 'Get all invoices for a specific job' })
    @ApiParam({ name: 'jobId', description: 'Job ID' })
    findByJobId(@Param('jobId') jobId: string) {
        return this.invoicesService.findByJobId(+jobId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get invoice by ID' })
    @ApiParam({ name: 'id', description: 'Invoice ID' })
    findOne(@Param('id') id: string) {
        return this.invoicesService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an invoice' })
    @ApiParam({ name: 'id', description: 'Invoice ID' })
    update(@Param('id') id: string, @Body() updateInvoiceDto: UpdateInvoiceDto) {
        return this.invoicesService.update(+id, updateInvoiceDto);
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update invoice status' })
    @ApiParam({ name: 'id', description: 'Invoice ID' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: ['Paid', 'Pending', 'Overdue', 'Cancelled']
                }
            }
        }
    })
    updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.invoicesService.updateStatus(+id, status);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an invoice' })
    @ApiParam({ name: 'id', description: 'Invoice ID' })
    remove(@Param('id') id: string) {
        return this.invoicesService.remove(+id);
    }
}
