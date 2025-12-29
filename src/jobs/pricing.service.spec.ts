import { Test, TestingModule } from '@nestjs/testing';
import { PricingService } from './pricing.service';
import { SupabaseClient } from '@supabase/supabase-js';

// Mock Supabase Client
const mockSupabaseClient = {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn(),
    maybeSingle: jest.fn(),
};

describe('PricingService', () => {
    let service: PricingService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PricingService,
                { provide: 'SUPABASE_CLIENT', useValue: mockSupabaseClient },
            ],
        }).compile();

        service = module.get<PricingService>(PricingService);
        jest.clearAllMocks();
    });

    it('should calculate price suggestion correctly', async () => {
        // Mock Job
        mockSupabaseClient.single
            .mockResolvedValueOnce({ data: { jobId: 1, jobSource: 'Referral', technicianId: 10 }, error: null }); // Job query

        // Mock Parts
        mockSupabaseClient.select.mockReturnThis();
        mockSupabaseClient.eq.mockReturnThis();
        // Since we chain calls, we need to be careful with mocks.
        // We can just rely on the order of execution or specific mock implementation.
        // Let's refine the mock to handle multiple calls.

        mockSupabaseClient.from.mockImplementation((table) => {
            const chain = {
                select: jest.fn().mockReturnThis(),
                eq: jest.fn().mockReturnThis(),
                single: jest.fn(),
                maybeSingle: jest.fn(),
            };

            if (table === 'jobs') {
                chain.single.mockResolvedValue({ data: { jobId: 1, jobSource: 'Referral', technicianId: 10 }, error: null });
            } else if (table === 'parts') {
                // Return query builder that resolves to list
                chain.eq.mockReturnValue({
                    then: (resolve) => resolve({ data: [{ cost: 100, quantity: 2 }, { cost: 50, quantity: 1 }], error: null })
                } as any);
            } else if (table === 'user_settings') {
                chain.single.mockResolvedValue({
                    data: { jobSources: [{ name: 'Referral', type: 'flat', value: 50 }] },
                    error: null
                });
            } else if (table === 'community_members') {
                chain.single.mockResolvedValue({
                    data: { commissionRate: 20 },
                    error: null
                });
            }
            return chain;
        });

        const result = await service.calculatePriceSuggestion(1, 1);

        // Parts: (100*2) + (50*1) = 250
        // Source: 50 (flat) -> sourceCost = 50, sourceRate = 0
        // Tech Rate: 20 -> technicianRate = 20

        // Total Fixed: 300
        // Total Rate: 20%
        // Formula: 300 / (1 - 0.2) = 300 / 0.8 = 375

        expect(result.partsCost).toBe(250);
        expect(result.sourceCost).toBe(50);
        expect(result.technicianRate).toBe(20);
        expect(result.suggestedTotal).toBe(375); // Updated from 390
    });
});
