import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Global()
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: 'SUPABASE_CLIENT',
            useFactory: (configService: ConfigService) => {
                try {
                    const url = configService.get('SUPABASE_URL') as string;
                    const key = configService.get('SUPABASE_KEY') as string;
                    console.log('Supabase Config:', { url, key });
                    if (!url || !key) throw new Error('Missing Supabase URL or Key');
                    return createClient(url, key);
                } catch (e) { console.error('Supabase Init Error:', e); throw e; }
            },
            inject: [ConfigService],
        },
    ],
    exports: ['SUPABASE_CLIENT'],
})
export class SupabaseModule { }
