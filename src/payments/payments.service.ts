import { Injectable, NotFoundException, Inject, BadRequestException, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import * as paypal from '@paypal/checkout-server-sdk';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { GetPaymentsFilterDto } from './dto/get-payments-filter.dto';
import { PaymentStatus } from './payment.entity';

@Injectable()
export class PaymentsService {
    private stripeClient: Stripe;
    private paypalClient: any;
    private readonly logger = new Logger(PaymentsService.name);

    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
        private readonly configService: ConfigService,
    ) {
        // Initialize Stripe
        const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY') || 'sk_test_placeholder';
        this.stripeClient = new Stripe(stripeKey, {
            apiVersion: '2024-12-18.acacia' as any,
        });

        // Initialize PayPal
        const clientId = this.configService.get<string>('PAYPAL_CLIENT_ID') || 'clientId';
        const clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET') || 'clientSecret';
        const environment = this.configService.get<string>('NODE_ENV') === 'production'
            ? new paypal.core.LiveEnvironment(clientId, clientSecret)
            : new paypal.core.SandboxEnvironment(clientId, clientSecret);

        this.paypalClient = new paypal.core.PayPalHttpClient(environment);
    }

    async create(createPaymentDto: CreatePaymentDto): Promise<any> {
        // Verify the invoice exists
        const { data: invoice } = await this.supabase
            .from('invoices')
            .select('invoiceId, totalAmount, status')
            .eq('invoiceId', createPaymentDto.invoiceId)
            .single();

        if (!invoice) {
            throw new BadRequestException(`Invoice with ID "${createPaymentDto.invoiceId}" not found`);
        }

        // Check if payment amount exceeds invoice total
        const { data: existingPayments } = await this.supabase
            .from('payments')
            .select('amount')
            .eq('invoiceId', createPaymentDto.invoiceId)
            .eq('status', PaymentStatus.COMPLETED);

        const totalPaid = (existingPayments || []).reduce((sum, p) => sum + Number(p.amount), 0);
        const newTotal = totalPaid + createPaymentDto.amount;

        if (newTotal > Number(invoice.totalAmount)) {
            throw new BadRequestException(
                `Payment amount (${createPaymentDto.amount}) would exceed invoice total. Invoice: ${invoice.totalAmount}, Already Paid: ${totalPaid}`
            );
        }

        const paymentData = {
            ...createPaymentDto,
            status: createPaymentDto.status || PaymentStatus.PENDING,
        };

        const { data, error } = await this.supabase
            .from('payments')
            .insert(paymentData)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }

        // If payment is completed and total is now equal to invoice amount, update invoice status
        if (paymentData.status === PaymentStatus.COMPLETED && newTotal === Number(invoice.totalAmount)) {
            await this.supabase
                .from('invoices')
                .update({ status: 'Paid' })
                .eq('invoiceId', createPaymentDto.invoiceId);
        }

        return data;
    }

    async findAll(filterDto?: GetPaymentsFilterDto): Promise<any[]> {
        let query = this.supabase
            .from('payments')
            .select('*')
            .order('transactionDate', { ascending: false });

        if (filterDto?.status) {
            query = query.eq('status', filterDto.status);
        }

        if (filterDto?.invoiceId) {
            query = query.eq('invoiceId', filterDto.invoiceId);
        }

        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    }

    async findByInvoiceId(invoiceId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('payments')
            .select('*')
            .eq('invoiceId', invoiceId)
            .order('transactionDate', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('payments')
            .select('*')
            .eq('paymentId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Payment with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updatePaymentDto: UpdatePaymentDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('payments')
            .update(updatePaymentDto)
            .eq('paymentId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Payment with ID "${id}" not found`);
        return data;
    }

    async updateStatus(id: number, status: PaymentStatus): Promise<any> {
        const { data, error } = await this.supabase
            .from('payments')
            .update({ status })
            .eq('paymentId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Payment with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('payments')
            .delete()
            .eq('paymentId', id);

        if (error) throw new Error(error.message);
    }

    async getPaymentSummaryForInvoice(invoiceId: number): Promise<any> {
        const { data: payments, error } = await this.supabase
            .from('payments')
            .select('amount, status')
            .eq('invoiceId', invoiceId);

        if (error) throw new Error(error.message);

        const summary = {
            totalPaid: 0,
            totalPending: 0,
            totalFailed: 0,
            paymentCount: payments?.length || 0
        };

        payments?.forEach(payment => {
            const amount = Number(payment.amount);
            if (payment.status === PaymentStatus.COMPLETED) {
                summary.totalPaid += amount;
            } else if (payment.status === PaymentStatus.PENDING) {
                summary.totalPending += amount;
            } else if (payment.status === PaymentStatus.FAILED) {
                summary.totalFailed += amount;
            }
        });

        return summary;
    }

    // --- Stripe Integration ---

    async createStripePaymentIntent(amount: number, currency: string = 'usd'): Promise<any> {
        try {
            const paymentIntent = await this.stripeClient.paymentIntents.create({
                amount: Math.round(amount * 100), // Stripe expects cents
                currency,
                automatic_payment_methods: {
                    enabled: true,
                },
            });

            return {
                clientSecret: paymentIntent.client_secret,
                id: paymentIntent.id,
            };
        } catch (error) {
            this.logger.error(`Stripe Error: ${error.message}`);
            throw new BadRequestException('Failed to create Stripe payment intent');
        }
    }

    // --- PayPal Integration ---

    async createPaypalOrder(amount: number, currency: string = 'USD'): Promise<any> {
        const request = new paypal.orders.OrdersCreateRequest();
        request.prefer("return=representation");
        request.requestBody({
            intent: 'CAPTURE',
            purchase_units: [{
                amount: {
                    currency_code: currency,
                    value: amount.toString(),
                },
            }],
        });

        try {
            const order = await this.paypalClient.execute(request);
            return {
                orderId: order.result.id,
                links: order.result.links,
            };
        } catch (error) {
            this.logger.error(`PayPal Create Order Error: ${error.message}`);
            throw new BadRequestException('Failed to create PayPal order');
        }
    }

    async capturePaypalOrder(orderId: string): Promise<any> {
        const request = new paypal.orders.OrdersCaptureRequest(orderId);
        request.requestBody({} as any);

        try {
            const capture = await this.paypalClient.execute(request);
            return {
                status: capture.result.status,
                id: capture.result.id,
            };
        } catch (error) {
            this.logger.error(`PayPal Capture Error: ${error.message}`);
            throw new BadRequestException('Failed to capture PayPal order');
        }
    }
}
