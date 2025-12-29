import { Injectable, NotFoundException, Inject, ConflictException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateCommunityMemberDto } from './dto/create-community-member.dto';
import { UpdateCommunityMemberDto } from './dto/update-community-member.dto';
import { GetCommunityMembersFilterDto } from './dto/get-community-members-filter.dto';
import { RequestStatus } from './community-member.entity';

@Injectable()
export class CommunityService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createMemberDto: CreateCommunityMemberDto): Promise<any> {
        // Verify the user exists
        const { data: user } = await this.supabase
            .from('user_profiles')
            .select('id')
            .eq('id', createMemberDto.userId)
            .single();

        if (!user) {
            throw new BadRequestException(`User with ID "${createMemberDto.userId}" not found`);
        }

        // Check if user is already a community member
        const { data: existing } = await this.supabase
            .from('community_members')
            .select('memberId')
            .eq('userId', createMemberDto.userId)
            .maybeSingle();

        if (existing) {
            throw new ConflictException(`User ${createMemberDto.userId} is already a community member`);
        }

        const memberData = {
            ...createMemberDto,
            requestStatus: createMemberDto.requestStatus || RequestStatus.PENDING,
        };

        const { data, error } = await this.supabase
            .from('community_members')
            .insert(memberData)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async findAll(filterDto?: GetCommunityMembersFilterDto): Promise<any[]> {
        let query = this.supabase
            .from('community_members')
            .select('*')
            .order('created_at', { ascending: false });

        if (filterDto?.role) {
            query = query.eq('role', filterDto.role);
        }

        if (filterDto?.requestStatus) {
            query = query.eq('requestStatus', filterDto.requestStatus);
        }

        if (filterDto?.minCommissionRate !== undefined) {
            query = query.gte('commissionRate', filterDto.minCommissionRate);
        }

        if (filterDto?.maxCommissionRate !== undefined) {
            query = query.lte('commissionRate', filterDto.maxCommissionRate);
        }

        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    }

    async findByUserId(userId: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('community_members')
            .select('*')
            .eq('userId', userId)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Community member for user ${userId} not found`);
        }
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('community_members')
            .select('*')
            .eq('memberId', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Community member with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateMemberDto: UpdateCommunityMemberDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('community_members')
            .update(updateMemberDto)
            .eq('memberId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Community member with ID "${id}" not found`);
        return data;
    }

    async updateStatus(id: number, status: RequestStatus): Promise<any> {
        const { data, error } = await this.supabase
            .from('community_members')
            .update({ requestStatus: status })
            .eq('memberId', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Community member with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('community_members')
            .delete()
            .eq('memberId', id);

        if (error) throw new Error(error.message);
    }

    async getStatsByRole(): Promise<any> {
        const { data: members, error } = await this.supabase
            .from('community_members')
            .select('role, requestStatus, commissionRate');

        if (error) throw new Error(error.message);

        const stats: Record<string, any> = {};

        members?.forEach(member => {
            if (!stats[member.role]) {
                stats[member.role] = {
                    role: member.role,
                    totalMembers: 0,
                    activeMembers: 0,
                    pendingMembers: 0,
                    averageCommissionRate: 0,
                    totalCommissionRate: 0
                };
            }

            stats[member.role].totalMembers++;
            stats[member.role].totalCommissionRate += Number(member.commissionRate);

            if (member.requestStatus === RequestStatus.ACTIVE) {
                stats[member.role].activeMembers++;
            } else if (member.requestStatus === RequestStatus.PENDING) {
                stats[member.role].pendingMembers++;
            }
        });

        // Calculate averages
        Object.values(stats).forEach((stat: any) => {
            stat.averageCommissionRate = stat.totalCommissionRate / stat.totalMembers;
            delete stat.totalCommissionRate;
        });

        return Object.values(stats);
    }
}
