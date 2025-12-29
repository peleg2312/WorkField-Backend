import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service';
import { SupabaseClient } from '@supabase/supabase-js';

// Mock Supabase Client
const mockSupabase = {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    single: jest.fn(),
};

describe('ReportsService', () => {
    let service: ReportsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReportsService,
                { provide: 'SUPABASE_CLIENT', useValue: mockSupabase },
            ],
        }).compile();

        service = module.get<ReportsService>(ReportsService);
        jest.clearAllMocks();
    });

    it('should calculate dashboard metrics correctly', async () => {
        // Mock Data
        const mockJobs = [
            { jobId: 1, status: 'Completed', technicianId: 101, jobSource: 'Google' },
            { jobId: 2, status: 'Completed', technicianId: 102, jobSource: 'Yelp' },
            { jobId: 3, status: 'Canceled', technicianId: null, jobSource: 'Google' } // Canceled job
        ];

        const mockInvoices = [
            { jobId: 1, totalAmount: 200 }, // Job 1 Revenue
            { jobId: 2, totalAmount: 150 }, // Job 2 Revenue
            { jobId: 3, totalAmount: 0 }    // Canceled job revenue (usually 0)
        ];

        const mockParts = [
            { jobId: 1, cost: 20, quantity: 2 }, // Job 1 Parts: 40
            { jobId: 2, cost: 10, quantity: 1 }  // Job 2 Parts: 10
        ];

        const mockSettings = {
            jobSources: [
                { name: 'Google', type: 'flat', value: 10 }, // Flat $10 cut
                { name: 'Yelp', type: 'percent', value: 10 } // 10% cut
            ]
        };

        const mockMembers = [
            { userId: 101, commissionRate: 20 }, // 20% cut
            { userId: 102, commissionRate: 10 }  // 10% cut
        ];

        // Mock Implementation
        mockSupabase.from.mockImplementation((table) => {
            const chain = {
                select: jest.fn().mockReturnThis(),
                gte: jest.fn().mockReturnThis(),
                lte: jest.fn().mockReturnThis(),
                in: jest.fn().mockReturnThis(),
                eq: jest.fn().mockReturnThis(),
                single: jest.fn(),
                order: jest.fn().mockReturnThis(),
            };

            if (table === 'jobs') {
                chain.in.mockResolvedValue({ data: mockJobs, error: null });
            }
            if (table === 'invoices') {
                // Return invoices matching IDs
                chain.in.mockResolvedValue({ data: mockInvoices, error: null });
            }
            if (table === 'parts') {
                chain.in.mockResolvedValue({ data: mockParts, error: null });
            }
            if (table === 'user_settings') {
                chain.single.mockResolvedValue({ data: mockSettings, error: null });
            }
            if (table === 'community_members') {
                // In actual code, select returns promise directly if not chaining correctly?
                // The code is: members = await this.supabase...select()
                // So select needs to resolve.
                chain.select.mockResolvedValue({ data: mockMembers, error: null });
                return { select: () => Promise.resolve({ data: mockMembers, error: null }) };
            }
            return chain;
        });

        // Adjust for specific structure in ReportsService (chaining)
        // We need to match the specific chain calls.

        // Jobs chain: from('jobs').select().gte().lte().in()
        mockSupabase.from.mockReturnValue({
            select: () => ({
                gte: () => ({
                    lte: () => ({
                        in: () => Promise.resolve({ data: mockJobs, error: null })
                    })
                })
            })
        });

        // Invoices chain: from('invoices').select().in()
        // Parts chain: from('parts').select().in()
        // Settings chain: from('user_settings').select().eq().single()
        // Members chain: from('community_members').select()

        mockSupabase.from.mockImplementation((table) => {
            if (table === 'jobs') return { select: () => ({ gte: () => ({ lte: () => ({ in: () => Promise.resolve({ data: mockJobs, error: null }) }) }) }) };
            if (table === 'invoices') return { select: () => ({ in: () => Promise.resolve({ data: mockInvoices, error: null }) }) };
            if (table === 'parts') return { select: () => ({ in: () => Promise.resolve({ data: mockParts, error: null }) }) };
            if (table === 'user_settings') return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: mockSettings, error: null }) }) }) };
            if (table === 'community_members') return { select: () => Promise.resolve({ data: mockMembers, error: null }) };
            return {};
        });


        const result = await service.getDashboardData(1, '2024-01-01', '2024-01-31');

        // Calculations:
        // Revenue: 200 + 150 + 0 = 350
        // Parts: (20*2) + (10*1) = 40 + 10 = 50

        // Tech Cuts:
        // Job 1 (Tech 101, 20%): 200 * 0.20 = 40
        // Job 2 (Tech 102, 10%): 150 * 0.10 = 15
        // Job 3 (No Tech): 0
        // Total Tech Cut = 55

        // Source Cuts:
        // Job 1 (Google, Flat $10): 10
        // Job 2 (Yelp, 10%): 150 * 0.10 = 15
        // Job 3 (Google, Flat $10): 10? Revenue is 0. 
        //   Code says: "if flat... += value". If revenue is 0, do we still pay lead fee? Usually yes for leads. 
        //   Let's check code: "totalSourceCut += Number(sourceConfig.value)". Yes, it adds flat fee regardless of revenue.
        // Total Source Cut = 10 + 15 + 10 = 35

        // Profit:
        // 350 - 50 (parts) - 55 (tech) - 35 (source) = 210

        // Job Return: 210 / 3 = 70
        // Job Avg: 350 / 3 = 116.67
        // Completion Rate: 2/3 = 67%

        expect(result.profit).toBe(210);
        expect(result.partsCost).toBe(50);
        expect(result.techCut).toBe(55);
        expect(result.sourceCut).toBe(35);
        expect(result.jobsCount).toBe(3);
        expect(result.completionRate).toBe(67);
    });
});
