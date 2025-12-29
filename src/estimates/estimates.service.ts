import { Injectable, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateJobEstimateDto } from './dto/create-job-estimate.dto';
import { UpdateJobEstimateDto } from './dto/update-job-estimate.dto';

@Injectable()
export class EstimatesService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createEstimateDto: CreateJobEstimateDto): Promise<any> {
        // Verify the job exists first
        const { data: job } = await this.supabase
            .from('jobs')
            .select('jobId')
            .eq('jobId', createEstimateDto.jobId)
            .single();

        if (!job) {
            throw new BadRequestException(`Job with ID "${createEstimateDto.jobId}" not found`);
        }

        // Calculate total from items to ensure data integrity
        const calculatedTotal = this.calculateTotal(createEstimateDto.items);

        // Optional: You could throw an error if createEstimateDto.estimatedAmount !== calculatedTotal
        // For now, we'll verify they are close (handling floating point) or just use the calculated one.
        // Let's use the calculated one to be safe, or just ensure it's correct.
        const estimateData = {
            ...createEstimateDto,
            estimatedAmount: calculatedTotal
        };

        const { data, error } = await this.supabase
            .from('job_estimates')
            .insert(estimateData)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    private calculateTotal(items: any[]): number {
        if (!items || !Array.isArray(items)) return 0;

        return items.reduce((total, item) => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 1;
            const discount = Number(item.discount) || 0;

            // Basic calculation: (Price * Qty) - Discount
            // Tax logic would be more complex (per item or global). 
            // Assuming tax is calculated elsewhere or not strictly required for this total yet 
            // UNLESS item.taxable is true. 
            // For this basic version, we will just sum line totals.

            let lineTotal = price * quantity;
            if (discount) {
                // If discount is small (< 1), assume percentage? Or usually strictly amount? 
                // The DTO says "amount or %", which is ambiguous. 
                // Let's assume absolute amount for simplicity for now, or if < 1 assume %? 
                // Better to assume amount for robust backend unless specified.
                lineTotal -= discount;
            }
            return total + (lineTotal > 0 ? lineTotal : 0);
        }, 0);
    }

    async findAll(): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('job_estimates')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findByJobId(jobId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('job_estimates')
            .select('*')
            .eq('jobId', jobId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('job_estimates')
            .select('*')
            .eq('estimateId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Estimate with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateEstimateDto: UpdateJobEstimateDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('job_estimates')
            .update(updateEstimateDto)
            .eq('estimateId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Estimate with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('job_estimates')
            .delete()
            .eq('estimateId', id);

        if (error) throw new Error(error.message);
    }
}
