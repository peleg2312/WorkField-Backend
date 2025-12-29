import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { Job, JobStatus } from './job.entity'; // We keep the entity class for types, but unused by TypeORM now
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { GetJobsFilterDto } from './dto/get-jobs-filter.dto';
import { LoggingService } from '../logging/logging.service';

@Injectable()
export class JobsService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
        private readonly loggingService: LoggingService,
    ) { }

    async create(createJobDto: CreateJobDto): Promise<any> {
        const { technicianId, ...jobData } = createJobDto;

        const { data, error } = await this.supabase
            .from('jobs')
            .insert({
                ...jobData,
                technicianId,
                status: jobData.status || JobStatus.PENDING,
            })
            .select()
            .single();

        if (error) {
            await this.loggingService.logError('CREATE_JOB_FAILED', error);
            throw new Error(error.message);
        }

        await this.loggingService.logAction(technicianId || 0, 'CREATE_JOB', { jobId: data.jobId });
        return data;
    }

    async findAll(filterDto: GetJobsFilterDto): Promise<any[]> {
        const { status, search, sort, scheduleDate } = filterDto;
        let query = this.supabase.from('jobs').select('*');

        if (status) {
            query = query.eq('status', status);
        }

        if (scheduleDate) {
            query = query.eq('scheduleDate', scheduleDate);
        }

        if (search) {
            query = query.or(`customerName.ilike.%${search}%,customerAddress.ilike.%${search}%`);
        }

        if (sort) {
            query = query.order('scheduleDate', { ascending: sort === 'ASC' });
        }

        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('jobs')
            .select('*')
            .eq('jobId', id)
            .maybeSingle();

        if (error) {
            console.error('Supabase Error in findOne:', error);
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            console.log(`No job found for jobId: ${id}`);
            throw new NotFoundException(`Job with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateJobDto: UpdateJobDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('jobs')
            .update(updateJobDto)
            .eq('jobId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('jobs')
            .delete()
            .eq('jobId', id);

        if (error) throw new Error(error.message);
    }
}
