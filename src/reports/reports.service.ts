import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { GenerateReportDto } from './dto/generate-report.dto';

@Injectable()
export class ReportsService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async generateReport(generateReportDto: GenerateReportDto, generatedByUserId: number): Promise<any> {
        const { userId, startDate, endDate, reportType } = generateReportDto;

        // Verify dates
        if (new Date(startDate) > new Date(endDate)) {
            throw new BadRequestException('Start date must be before end date');
        }

        // Build job query
        let jobQuery = this.supabase
            .from('jobs')
            .select('*')
            .gte('created_at', startDate)
            .lte('created_at', endDate);

        if (userId) {
            jobQuery = jobQuery.eq('technicianId', userId);
        }

        const { data: jobs, error: jobsError } = await jobQuery;
        if (jobsError) throw new Error(jobsError.message);

        // Get invoices for the period
        const jobIds = jobs?.map(j => j.jobId) || [];
        let invoices: any[] = [];
        if (jobIds.length > 0) {
            const { data: invoicesData, error: invoicesError } = await this.supabase
                .from('invoices')
                .select('*')
                .in('jobId', jobIds);

            if (invoicesError) throw new Error(invoicesError.message);
            invoices = invoicesData || [];
        }

        // Get payments
        const invoiceIds = invoices.map(inv => inv.invoiceId);
        let payments: any[] = [];
        if (invoiceIds.length > 0) {
            const { data: paymentsData, error: paymentsError } = await this.supabase
                .from('payments')
                .select('*')
                .in('invoiceId', invoiceIds);

            if (paymentsError) throw new Error(paymentsError.message);
            payments = paymentsData || [];
        }

        // Get parts costs
        let parts: any[] = [];
        if (jobIds.length > 0) {
            const { data: partsData, error: partsError } = await this.supabase
                .from('parts')
                .select('*')
                .in('jobId', jobIds);

            if (partsError) throw new Error(partsError.message);
            parts = partsData || [];
        }

        // Calculate metrics
        const jobMetrics = this.calculateMetrics(jobs, invoices, payments, parts);

        // Save report to database
        const reportData = {
            userId: generatedByUserId,
            startDate,
            endDate,
            jobMetrics,
            reportType: reportType || 'General'
        };

        const { data: report, error: reportError } = await this.supabase
            .from('performance_reports')
            .insert(reportData)
            .select()
            .single();

        if (reportError) throw new Error(reportError.message);

        return {
            ...report,
            summary: jobMetrics,
            detailedData: {
                jobs: jobs?.length || 0,
                invoices: invoices.length,
                payments: payments.length,
                parts: parts.length
            }
        };
    }

    private calculateMetrics(jobs: any[], invoices: any[], payments: any[], parts: any[]): any {
        const totalJobs = jobs?.length || 0;
        const completedJobs = jobs?.filter(j => j.status === 'Completed').length || 0;
        const pendingJobs = jobs?.filter(j => j.status === 'Pending').length || 0;

        const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
        const totalPaid = payments
            .filter(p => p.status === 'Completed')
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);

        const totalCosts = parts.reduce((sum, part) => {
            return sum + (Number(part.cost || 0) * Number(part.quantity || 0));
        }, 0);

        const profit = totalRevenue - totalCosts;
        const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(2) : 0;

        // Group jobs by status
        const jobsByStatus: Record<string, number> = {};
        jobs?.forEach(job => {
            jobsByStatus[job.status] = (jobsByStatus[job.status] || 0) + 1;
        });

        // Calculate average invoice amount
        const averageInvoiceAmount = invoices.length > 0
            ? (totalRevenue / invoices.length).toFixed(2)
            : 0;

        return {
            totalJobs,
            completedJobs,
            pendingJobs,
            jobsByStatus,
            totalRevenue: Number(totalRevenue.toFixed(2)),
            totalPaid: Number(totalPaid.toFixed(2)),
            outstandingPayments: Number((totalRevenue - totalPaid).toFixed(2)),
            totalCosts: Number(totalCosts.toFixed(2)),
            profit: Number(profit.toFixed(2)),
            profitMargin: Number(profitMargin),
            averageInvoiceAmount: Number(averageInvoiceAmount),
            totalInvoices: invoices.length,
            totalPayments: payments.length,
            totalParts: parts.length,
            completionRate: totalJobs > 0 ? ((completedJobs / totalJobs) * 100).toFixed(2) : 0
        };
    }

    async findAll(): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('performance_reports')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findByUserId(userId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('performance_reports')
            .select('*')
            .eq('userId', userId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('performance_reports')
            .select('*')
            .eq('reportId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Report with ID "${id}" not found`);
        }
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('performance_reports')
            .delete()
            .eq('reportId', id);

        if (error) throw new Error(error.message);
    }

    async getTechnicianPerformance(technicianId: number, startDate: string, endDate: string): Promise<any> {
        // Get jobs for the technician
        const { data: jobs, error: jobsError } = await this.supabase
            .from('jobs')
            .select('*')
            .eq('technicianId', technicianId)
            .gte('created_at', startDate)
            .lte('created_at', endDate);

        if (jobsError) throw new Error(jobsError.message);

        const totalJobs = jobs?.length || 0;
        const completedJobs = jobs?.filter(j => j.status === 'Completed').length || 0;
        const efficiencyRate = totalJobs > 0 ? ((completedJobs / totalJobs) * 100).toFixed(2) : 0;

        return {
            technicianId,
            period: { startDate, endDate },
            totalJobs,
            completedJobs,
            efficiencyRate: Number(efficiencyRate),
            jobsList: jobs
        };
    }
    async getDashboardData(userId: number, startDate: string, endDate: string): Promise<any> {
        // userId here is the logged in user requesting the dashboard (likely Admin/Owner)
        // We need to fetch ALL Completed and Canceled jobs for the period

        const { data: jobs, error: jobsError } = await this.supabase
            .from('jobs')
            .select('*')
            .gte('created_at', startDate)
            .lte('created_at', endDate)
            .in('status', ['Completed', 'Canceled']);

        if (jobsError) throw new Error(jobsError.message);
        const jobIds = jobs?.map(j => j.jobId) || [];

        // Fetch Invoices (Revenue)
        let totalRevenue = 0;
        let invoices: any[] = [];
        if (jobIds.length > 0) {
            const { data: invData } = await this.supabase
                .from('invoices')
                .select('*')
                .in('jobId', jobIds);
            invoices = invData || [];
            totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
        }

        // Fetch Parts (Costs)
        let totalPartsCost = 0;
        let parts: any[] = [];
        if (jobIds.length > 0) {
            const { data: pData } = await this.supabase
                .from('parts')
                .select('*')
                .in('jobId', jobIds);
            parts = pData || [];
            totalPartsCost = parts.reduce((sum, part) => sum + (Number(part.cost) * Number(part.quantity)), 0);
        }

        // Fetch Settings for Job Sources
        const { data: settings } = await this.supabase
            .from('user_settings')
            .select('jobSources')
            .eq('userId', userId) // Assuming settings belong to the viewer
            .single();

        // Fetch All Tech Commission Rates
        // Optimization: Fetch all members instead of N+1
        const { data: members } = await this.supabase
            .from('community_members')
            .select('userId, commissionRate');

        const techRates = new Map<number, number>();
        members?.forEach((m: any) => techRates.set(m.userId, Number(m.commissionRate) || 0));

        // Calculate Cuts
        let totalTechCut = 0;
        let totalSourceCut = 0;

        jobs?.forEach(job => {
            // Find Invoice for this job to base % calculations on
            const jobInvoice = invoices.find(inv => inv.jobId === job.jobId);
            const jobRevenue = Number(jobInvoice?.totalAmount || 0);

            // Tech Cut
            if (job.technicianId && techRates.has(job.technicianId)) {
                const rate = techRates.get(job.technicianId) ?? 0;
                totalTechCut += jobRevenue * (rate / 100);
            }

            // Source Cut
            if (settings && settings.jobSources) {
                const sourceConfig = settings.jobSources.find((s: any) => s.name === job.jobSource);
                if (sourceConfig) {
                    if (sourceConfig.type === 'flat') {
                        totalSourceCut += Number(sourceConfig.value) || 0;
                    } else if (sourceConfig.type === 'percent') {
                        totalSourceCut += jobRevenue * ((Number(sourceConfig.value) || 0) / 100);
                    }
                }
            }
        });

        const totalJobs = jobs?.length || 0;
        const profit = totalRevenue - totalPartsCost - totalTechCut - totalSourceCut;

        // Return Metrics
        return {
            profit: Number(profit.toFixed(2)),
            totalSales: Number(totalRevenue.toFixed(2)),
            partsCost: Number(totalPartsCost.toFixed(2)),
            jobsCount: totalJobs,
            completionRate: totalJobs > 0 ? Number(((jobs.filter(j => j.status === 'Completed').length / totalJobs) * 100).toFixed(0)) : 0,
            jobReturn: totalJobs > 0 ? Number((profit / totalJobs).toFixed(2)) : 0,
            jobAvg: totalJobs > 0 ? Number((totalRevenue / totalJobs).toFixed(2)) : 0,
            techCut: Number(totalTechCut.toFixed(2)),
            sourceCut: Number(totalSourceCut.toFixed(2))
        };
    }
}
