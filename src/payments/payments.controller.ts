import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { GetPaymentsFilterDto } from './dto/get-payments-filter.dto';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { PaymentStatus } from './payment.entity';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new payment' })
    create(@Body() createPaymentDto: CreatePaymentDto) {
        return this.paymentsService.create(createPaymentDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all payments with optional filters' })
    @ApiQuery({ name: 'status', enum: PaymentStatus, required: false })
    @ApiQuery({ name: 'invoiceId', required: false, type: Number })
    findAll(@Query() filterDto: GetPaymentsFilterDto) {
        return this.paymentsService.findAll(filterDto);
    }

    @Get('invoice/:invoiceId')
    @ApiOperation({ summary: 'Get all payments for a specific invoice' })
    @ApiParam({ name: 'invoiceId', description: 'Invoice ID' })
    findByInvoiceId(@Param('invoiceId') invoiceId: string) {
        return this.paymentsService.findByInvoiceId(+invoiceId);
    }

    @Get('invoice/:invoiceId/summary')
    @ApiOperation({ summary: 'Get payment summary for an invoice' })
    @ApiParam({ name: 'invoiceId', description: 'Invoice ID' })
    getPaymentSummary(@Param('invoiceId') invoiceId: string) {
        return this.paymentsService.getPaymentSummaryForInvoice(+invoiceId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get payment by ID' })
    @ApiParam({ name: 'id', description: 'Payment ID' })
    findOne(@Param('id') id: string) {
        return this.paymentsService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a payment' })
    @ApiParam({ name: 'id', description: 'Payment ID' })
    update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
        return this.paymentsService.update(+id, updatePaymentDto);
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update payment status' })
    @ApiParam({ name: 'id', description: 'Payment ID' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: ['Completed', 'Pending', 'Failed', 'Refunded', 'Cancelled']
                }
            }
        }
    })
    updateStatus(@Param('id') id: string, @Body('status') status: PaymentStatus) {
        return this.paymentsService.updateStatus(+id, status);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a payment' })
    @ApiParam({ name: 'id', description: 'Payment ID' })
    remove(@Param('id') id: string) {
        return this.paymentsService.remove(+id);
    }

    // --- Stripe Endpoints ---

    @Post('stripe/create-intent')
    @ApiOperation({ summary: 'Create Stripe Payment Intent' })
    @ApiBody({ schema: { type: 'object', properties: { amount: { type: 'number' }, currency: { type: 'string' } } } })
    createStripeIntent(@Body() body: { amount: number, currency?: string }) {
        return this.paymentsService.createStripePaymentIntent(body.amount, body.currency);
    }

    // --- PayPal Endpoints ---

    @Post('paypal/create-order')
    @ApiOperation({ summary: 'Create PayPal Order' })
    @ApiBody({ schema: { type: 'object', properties: { amount: { type: 'number' }, currency: { type: 'string' } } } })
    createPaypalOrder(@Body() body: { amount: number, currency?: string }) {
        return this.paymentsService.createPaypalOrder(body.amount, body.currency);
    }

    @Post('paypal/capture-order')
    @ApiOperation({ summary: 'Capture PayPal Order' })
    @ApiBody({ schema: { type: 'object', properties: { orderId: { type: 'string' } } } })
    capturePaypalOrder(@Body() body: { orderId: string }) {
        return this.paymentsService.capturePaypalOrder(body.orderId);
    }
}
