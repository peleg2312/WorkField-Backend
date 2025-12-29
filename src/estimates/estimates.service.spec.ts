import { Test, TestingModule } from '@nestjs/testing';
import { EstimatesService } from './estimates.service';
import { BadRequestException } from '@nestjs/common';

const mockSupabaseClient = {
    from: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    single: jest.fn(),
};

describe('EstimatesService', () => {
    let service: EstimatesService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EstimatesService,
                { provide: 'SUPABASE_CLIENT', useValue: mockSupabaseClient },
            ],
        }).compile();

        service = module.get<EstimatesService>(EstimatesService);
        jest.clearAllMocks();
    });

    it('should create estimate and calculate total correctly', async () => {
        // Mock Job existence
        mockSupabaseClient.single
            .mockResolvedValueOnce({ data: { jobId: 1 }, error: null });

        // Mock Insert Return
        mockSupabaseClient.single
            .mockResolvedValueOnce({ data: { estimateId: 100, estimatedAmount: 250 }, error: null });

        mockSupabaseClient.from.mockImplementation((table) => {
            if (table === 'jobs') {
                return {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: { jobId: 1 }, error: null })
                } as any;
            } else if (table === 'job_estimates') {
                return {
                    insert: jest.fn().mockImplementation((data) => {
                        // Capture the data to verify calculation
                        expect(data.estimatedAmount).toBe(250);
                        return {
                            select: jest.fn().mockReturnThis(),
                            single: jest.fn().mockResolvedValue({ data: { ...data, estimateId: 100 }, error: null })
                        };
                    })
                } as any;
            }
            return mockSupabaseClient;
        });

        const dto = {
            jobId: 1,
            estimatedAmount: 0, // Should be ignored/overwritten
            items: [
                { name: 'A', price: 100, quantity: 2, discount: 0 },
                { name: 'B', price: 50, quantity: 1, discount: 0 }
            ],
            termsAndConditions: 'T&C'
        };

        const result = await service.create(dto as any);
        expect(result.estimateId).toBe(100);
    });

    it('should handle discount in calculation', async () => {
        mockSupabaseClient.from.mockImplementation((table) => {
            if (table === 'jobs') {
                return {
                    select: jest.fn().mockReturnThis(),
                    eq: jest.fn().mockReturnThis(),
                    single: jest.fn().mockResolvedValue({ data: { jobId: 1 }, error: null })
                } as any;
            } else if (table === 'job_estimates') {
                return {
                    insert: jest.fn().mockImplementation((data) => {
                        expect(data.estimatedAmount).toBe(180); // (100*2) - 20 = 180
                        return {
                            select: jest.fn().mockReturnThis(),
                            single: jest.fn().mockResolvedValue({ data: { ...data, estimateId: 101 }, error: null })
                        };
                    })
                } as any;
            }
            return mockSupabaseClient;
        });

        const dto = {
            jobId: 1,
            estimatedAmount: 0,
            items: [
                { name: 'A', price: 100, quantity: 2, discount: 20 }
            ]
        };
        await service.create(dto as any);
    });
});
