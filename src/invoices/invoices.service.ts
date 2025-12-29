import { Injectable, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { GetInvoicesFilterDto } from './dto/get-invoices-filter.dto';

@Injectable()
export class InvoicesService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createInvoiceDto: CreateInvoiceDto): Promise<any> {
        // Verify the job exists
        const { data: job } = await this.supabase
            .from('jobs')
            .select('jobId, customerName')
            .eq('jobId', createInvoiceDto.jobId)
            .single();

        if (!job) {
            throw new BadRequestException(`Job with ID "${createInvoiceDto.jobId}" not found`);
        }

        // Calculate total from line items and validate
        const calculatedTotal = createInvoiceDto.lineItems.reduce(
            (sum, item) => sum + item.total,
            0
        );

        // Allow small floating point differences
        if (Math.abs(calculatedTotal - createInvoiceDto.totalAmount) > 0.01) {
            throw new BadRequestException(
                `Total amount (${createInvoiceDto.totalAmount}) does not match sum of line items (${calculatedTotal})`
            );
        }

        const invoiceData = {
            ...createInvoiceDto,
            status: createInvoiceDto.status || 'Pending',
        };

        const { data, error } = await this.supabase
            .from('invoices')
            .insert(invoiceData)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async findAll(filterDto?: GetInvoicesFilterDto): Promise<any[]> {
        let query = this.supabase
            .from('invoices')
            .select('*')
            .order('created_at', { ascending: false });

        if (filterDto?.status) {
            query = query.eq('status', filterDto.status);
        }

        if (filterDto?.jobId) {
            query = query.eq('jobId', filterDto.jobId);
        }

        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    }

    async findByJobId(jobId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('invoices')
            .select('*')
            .eq('jobId', jobId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('invoices')
            .select('*')
            .eq('invoiceId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Invoice with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateInvoiceDto: UpdateInvoiceDto): Promise<any> {
        // If updating line items and total, validate they match
        if (updateInvoiceDto.lineItems && updateInvoiceDto.totalAmount !== undefined) {
            const calculatedTotal = updateInvoiceDto.lineItems.reduce(
                (sum, item) => sum + item.total,
                0
            );

            if (Math.abs(calculatedTotal - updateInvoiceDto.totalAmount) > 0.01) {
                throw new BadRequestException(
                    `Total amount (${updateInvoiceDto.totalAmount}) does not match sum of line items (${calculatedTotal})`
                );
            }
        }

        const { data, error } = await this.supabase
            .from('invoices')
            .update(updateInvoiceDto)
            .eq('invoiceId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Invoice with ID "${id}" not found`);
        return data;
    }

    async updateStatus(id: number, status: string): Promise<any> {
        const { data, error } = await this.supabase
            .from('invoices')
            .update({ status })
            .eq('invoiceId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Invoice with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('invoices')
            .delete()
            .eq('invoiceId', id);

        if (error) throw new Error(error.message);
    }
}
