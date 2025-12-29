import { Injectable, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateWalletTransactionDto } from './dto/create-wallet-transaction.dto';
import { UpdateWalletTransactionDto } from './dto/update-wallet-transaction.dto';
import { GetWalletTransactionsFilterDto } from './dto/get-wallet-transactions-filter.dto';

@Injectable()
export class WalletService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createTransactionDto: CreateWalletTransactionDto): Promise<any> {
        // Verify the user exists
        const { data: user } = await this.supabase
            .from('user_profiles')
            .select('id')
            .eq('id', createTransactionDto.userId)
            .single();

        if (!user) {
            throw new BadRequestException(`User with ID "${createTransactionDto.userId}" not found`);
        }

        const { data, error } = await this.supabase
            .from('wallet_transactions')
            .insert(createTransactionDto)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async findAll(filterDto?: GetWalletTransactionsFilterDto): Promise<any[]> {
        let query = this.supabase
            .from('wallet_transactions')
            .select('*')
            .order('transactionDate', { ascending: false });

        if (filterDto?.userId) {
            query = query.eq('userId', filterDto.userId);
        }

        if (filterDto?.transactionType) {
            query = query.eq('transactionType', filterDto.transactionType);
        }

        if (filterDto?.startDate) {
            query = query.gte('transactionDate', filterDto.startDate);
        }

        if (filterDto?.endDate) {
            query = query.lte('transactionDate', filterDto.endDate);
        }

        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    }

    async findByUserId(userId: number): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('wallet_transactions')
            .select('*')
            .eq('userId', userId)
            .order('transactionDate', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('wallet_transactions')
            .select('*')
            .eq('transactionId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Transaction with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateTransactionDto: UpdateWalletTransactionDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('wallet_transactions')
            .update(updateTransactionDto)
            .eq('transactionId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Transaction with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('wallet_transactions')
            .delete()
            .eq('transactionId', id);

        if (error) throw new Error(error.message);
    }

    async getBalanceByUserId(userId: number): Promise<any> {
        const { data: transactions, error } = await this.supabase
            .from('wallet_transactions')
            .select('amount, transactionType')
            .eq('userId', userId);

        if (error) throw new Error(error.message);

        let balance = 0;
        let totalDeposits = 0;
        let totalWithdrawals = 0;

        transactions?.forEach(transaction => {
            const amount = Number(transaction.amount);

            if (transaction.transactionType === 'Deposit' || transaction.transactionType === 'Payment' || transaction.transactionType === 'Refund') {
                balance += amount;
                totalDeposits += amount;
            } else if (transaction.transactionType === 'Withdrawal' || transaction.transactionType === 'Commission') {
                balance -= amount;
                totalWithdrawals += amount;
            }
        });

        return {
            userId,
            balance: Number(balance.toFixed(2)),
            totalDeposits: Number(totalDeposits.toFixed(2)),
            totalWithdrawals: Number(totalWithdrawals.toFixed(2)),
            transactionCount: transactions?.length || 0
        };
    }

    async getTransactionHistory(userId: number, startDate?: string, endDate?: string): Promise<any> {
        let query = this.supabase
            .from('wallet_transactions')
            .select('*')
            .eq('userId', userId);

        if (startDate) {
            query = query.gte('transactionDate', startDate);
        }

        if (endDate) {
            query = query.lte('transactionDate', endDate);
        }

        query = query.order('transactionDate', { ascending: false });

        const { data: transactions, error } = await query;
        if (error) throw new Error(error.message);

        // Group by transaction type
        const summary: Record<string, any> = {};
        transactions?.forEach(transaction => {
            const type = transaction.transactionType;
            if (!summary[type]) {
                summary[type] = {
                    type,
                    count: 0,
                    totalAmount: 0
                };
            }
            summary[type].count++;
            summary[type].totalAmount += Number(transaction.amount);
        });

        return {
            userId,
            period: { startDate: startDate || 'all', endDate: endDate || 'now' },
            transactions,
            summary: Object.values(summary).map((s: any) => ({
                ...s,
                totalAmount: Number(s.totalAmount.toFixed(2))
            }))
        };
    }
}
