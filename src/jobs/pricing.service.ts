import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { PricingBreakdownDto } from './dto/job-pricing.dto';

@Injectable()
export class PricingService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async calculatePriceSuggestion(jobId: number, userId?: number): Promise<PricingBreakdownDto> {
        // 1. Fetch Job Details
        const { data: job, error: jobError } = await this.supabase
            .from('jobs')
            .select('jobId, jobSource, technicianId')
            .eq('jobId', jobId)
            .single();

        if (jobError || !job) {
            throw new NotFoundException(`Job with ID "${jobId}" not found`);
        }

        // 2. Fetch Parts Cost
        const { data: parts, error: partsError } = await this.supabase
            .from('parts')
            .select('cost, quantity')
            .eq('jobId', jobId);

        let totalPartsCost = 0;
        if (parts) {
            totalPartsCost = parts.reduce((sum, part) => sum + (part.cost * part.quantity), 0);
        }

        // Initialize variables for calculation
        let technicianRate = 0;
        let sourceCost = 0;
        let sourceRate = 0;

        // 3. Fetch Technician Commission
        if (job.technicianId) {
            const { data: member } = await this.supabase
                .from('community_members')
                .select('commissionRate')
                .eq('userId', job.technicianId)
                .single();

            if (member) {
                technicianRate = Number(member.commissionRate) || 0;
            }
        }

        // 4. Fetch User Settings for Job Source logic
        // Only if userId is provided
        if (userId) {
            const { data: settings } = await this.supabase
                .from('user_settings')
                .select('jobSources')
                .eq('userId', userId)
                .single();

            if (settings && settings.jobSources) {
                const sourceConfig = settings.jobSources.find((s: any) => s.name === job.jobSource);
                if (sourceConfig) {
                    if (sourceConfig.type === 'flat') {
                        sourceCost = Number(sourceConfig.value) || 0;
                        sourceRate = 0;
                    } else if (sourceConfig.type === 'percent') {
                        sourceCost = 0;
                        sourceRate = Number(sourceConfig.value) || 0;
                    }
                }
            }
        }

        const totalFixedCost = totalPartsCost + sourceCost;
        const totalRate = technicianRate + sourceRate;

        let suggestedTotal = 0;
        if (totalRate < 100) {
            suggestedTotal = totalFixedCost / (1 - (totalRate / 100));
        } else {
            // If rates >= 100%, costs cannot be covered. Return fixed costs as fallback.
            suggestedTotal = totalFixedCost;
        }

        return {
            partsCost: totalPartsCost,
            sourceCost: sourceCost,
            technicianCommision: suggestedTotal * (technicianRate / 100),
            technicianRate,
            suggestedTotal: Math.ceil(suggestedTotal),
            breakdown: `Fixed Costs: $${totalFixedCost} (Parts: $${totalPartsCost}, Source: $${sourceCost}). Revenue Share: ${totalRate}% (Tech: ${technicianRate}%, Source: ${sourceRate}%), Total Suggested Total: $${Math.ceil(suggestedTotal)}`
        };
    }
}
