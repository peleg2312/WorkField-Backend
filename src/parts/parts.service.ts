import { Injectable, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreatePartDto } from './dto/create-part.dto';
import { UpdatePartDto } from './dto/update-part.dto';

@Injectable()
export class PartsService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createPartDto: CreatePartDto): Promise<any> {
        // Verify the job exists
        const { data: job } = await this.supabase
            .from('jobs')
            .select('jobId')
            .eq('jobId', createPartDto.jobId)
            .single();

        if (!job) {
            throw new BadRequestException(`Job with ID "${createPartDto.jobId}" not found`);
        }

        const { data, error } = await this.supabase
            .from('parts')
            .insert(createPartDto)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async findAll(): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('parts')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findByJobId(jobId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('parts')
            .select('*')
            .eq('jobId', jobId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('parts')
            .select('*')
            .eq('partId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Part with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updatePartDto: UpdatePartDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('parts')
            .update(updatePartDto)
            .eq('partId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Part with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('parts')
            .delete()
            .eq('partId', id);

        if (error) throw new Error(error.message);
    }

    async getTotalCostByJobId(jobId: number): Promise<any> {
        const { data: parts, error } = await this.supabase
            .from('parts')
            .select('cost, quantity')
            .eq('jobId', jobId);

        if (error) throw new Error(error.message);

        const totalCost = (parts || []).reduce((sum, part) => {
            return sum + (Number(part.cost) * Number(part.quantity));
        }, 0);

        return {
            jobId,
            totalCost,
            partsCount: parts?.length || 0,
            parts: parts?.map(p => ({
                cost: Number(p.cost),
                quantity: Number(p.quantity),
                lineTotal: Number(p.cost) * Number(p.quantity)
            }))
        };
    }
}
