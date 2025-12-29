import { Injectable, NotFoundException, Inject, ConflictException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateUserSettingsDto } from './dto/create-user-settings.dto';
import { UpdateUserSettingsDto } from './dto/update-user-settings.dto';
import { InvoiceTemplate } from './user-settings.entity';

@Injectable()
export class SettingsService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createSettingsDto: CreateUserSettingsDto): Promise<any> {
        // Verify the user exists
        const { data: user } = await this.supabase
            .from('user_profiles')
            .select('id')
            .eq('id', createSettingsDto.userId)
            .single();

        if (!user) {
            throw new BadRequestException(`User with ID "${createSettingsDto.userId}" not found`);
        }

        // Check if settings already exist for this user
        const { data: existing } = await this.supabase
            .from('user_settings')
            .select('id')
            .eq('userId', createSettingsDto.userId)
            .maybeSingle();

        if (existing) {
            throw new ConflictException(`Settings already exist for user ${createSettingsDto.userId}`);
        }

        // Set defaults if not provided
        const settingsData = {
            ...createSettingsDto,
            defaultInvoiceTemplate: createSettingsDto.defaultInvoiceTemplate || InvoiceTemplate.STANDARD,
            jobSources: createSettingsDto.jobSources || [],
            technicianDetails: createSettingsDto.technicianDetails || []
        };

        const { data, error } = await this.supabase
            .from('user_settings')
            .insert(settingsData)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async findAll(): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('user_settings')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return data;
    }

    async findByUserId(userId: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_settings')
            .select('*')
            .eq('userId', userId)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        // If no settings exist, return default settings
        if (!data) {
            return {
                userId,
                defaultInvoiceTemplate: InvoiceTemplate.STANDARD,
                jobSources: [],
                technicianDetails: [],
                message: 'No settings found, returning defaults'
            };
        }

        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_settings')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error) {
            throw new Error(`Database error: ${error.message}`);
        }

        if (!data) {
            throw new NotFoundException(`Settings with ID "${id}" not found`);
        }
        return data;
    }

    async updateByUserId(userId: number, updateSettingsDto: UpdateUserSettingsDto): Promise<any> {
        // First try to find existing settings
        const { data: existing } = await this.supabase
            .from('user_settings')
            .select('id')
            .eq('userId', userId)
            .maybeSingle();

        if (!existing) {
            // If no settings exist, create them with the update data
            return this.create({ userId, ...updateSettingsDto });
        }

        // Update existing settings
        const { data, error } = await this.supabase
            .from('user_settings')
            .update(updateSettingsDto)
            .eq('userId', userId)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    }

    async update(id: number, updateSettingsDto: UpdateUserSettingsDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_settings')
            .update(updateSettingsDto)
            .eq('id', id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new NotFoundException(`Settings with ID "${id}" not found`);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('user_settings')
            .delete()
            .eq('id', id);

        if (error) throw new Error(error.message);
    }

    async removeByUserId(userId: number): Promise<void> {
        const { error } = await this.supabase
            .from('user_settings')
            .delete()
            .eq('userId', userId);

        if (error) throw new Error(error.message);
    }
}
