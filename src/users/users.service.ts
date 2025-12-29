import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateUserProfileDto } from './dto/create-user-profile.dto';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';

@Injectable()
export class UsersService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async create(createUserDto: CreateUserProfileDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_profiles')
            .insert(createUserDto)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    }

    async findAll(): Promise<any[]> {
        const { data, error } = await this.supabase
            .from('user_profiles')
            .select('*');

        if (error) throw new Error(error.message);
        return data;
    }

    async findOne(id: number): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_profiles')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            throw new NotFoundException(`User with ID "${id}" not found`);
        }
        return data;
    }

    async update(id: number, updateUserDto: UpdateUserProfileDto): Promise<any> {
        const { data, error } = await this.supabase
            .from('user_profiles')
            .update(updateUserDto)
            .eq('id', id)
            .select()
            .single();
        if (error) throw new Error(error.message);
        return data;
    }

    async remove(id: number): Promise<void> {
        const { error } = await this.supabase
            .from('user_profiles')
            .delete()
            .eq('id', id);
        if (error) throw new Error(error.message);
    }
}
